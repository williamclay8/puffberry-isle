import { createServer } from 'node:http'
import { readFile, mkdir, cp } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { chromium } from 'playwright'

const hostRoot = '/tmp/puff-host'
const shotDir = '/tmp/puff-shots'
const port = 4173
const prefix = '/play/isle'
const origin = `http://127.0.0.1:${port}${prefix}/`

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}

await mkdir(shotDir, { recursive: true })
await mkdir(join(hostRoot, 'play/isle'), { recursive: true })
await cp('dist', join(hostRoot, 'play/isle'), { recursive: true })

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  let rel = decodeURIComponent(url.pathname)
  if (rel.endsWith('/')) rel += 'index.html'
  const file = normalize(join(hostRoot, rel))
  if (!file.startsWith(hostRoot)) {
    res.writeHead(403)
    res.end()
    return
  }
  try {
    const data = await readFile(file)
    res.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream')
    res.end(data)
  } catch {
    res.writeHead(404)
    res.end('not found')
  }
})
await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve))

const browser = await chromium.launch({
  executablePath: '/opt/google/chrome/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
})
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text())
})

async function shot(name) {
  await page.screenshot({ path: join(shotDir, name) })
}

await page.clock.install({ time: new Date('2026-12-17T15:00:00Z') })
await page.goto(origin, { waitUntil: 'networkidle' })
await page.getByTestId('player-name').waitFor()
const player = await page.getByTestId('player-name').inputValue()
const giver = await page.getByTestId('giver-name').inputValue()
const island = await page.getByTestId('island-name').inputValue()
if (player !== 'Sophia' || giver !== 'Clay' || island !== 'Cloudberry Cove') {
  throw new Error(`defaults were ${player} / ${island} / ${giver}`)
}
await shot('00-onboarding.png')
await page.getByTestId('onboard-next').click()
await page.getByRole('button', { name: 'Next' }).click()
await page.getByTestId('onboard-begin').click()
await page.getByRole('button', { name: 'Open' }).click()
await page.getByRole('button', { name: 'To the island' }).click()
await page.getByTestId('quest-title').waitFor()
await shot('01-main-island.png')

await page.getByTestId('nav-quests').click()
await page.getByRole('heading', { name: 'Quests' }).waitFor()
await shot('02-quest-log.png')

await page.getByTestId('nav-outfits').click()
await page.getByRole('heading', { name: 'Outfits' }).waitFor()
await shot('03-outfits.png')

await page.getByTestId('nav-fly').click()
await page.getByRole('heading', { name: 'Fly' }).waitFor()
await shot('04-island-map.png')

await page.getByTestId('nav-explore').click()
await page.getByTestId('did-it').click()
await page.getByTestId('reward-card').waitFor()
await page.waitForTimeout(400)
await shot('05-reward.png')
await page.getByRole('button', { name: 'Wonderful' }).click()

await page.reload({ waitUntil: 'networkidle' })
await page.getByTestId('quest-title').waitFor()
const after = await page.getByTestId('quest-title').innerText()
if (after === 'Drink a glass of water') throw new Error('completed quest was still next after reload')

await page.goto(`${origin}#/giver`)
await page.getByTestId('giver-title').fill('Bring a cocoa')
await page.getByTestId('giver-copy').click()
await page.getByTestId('share-link').waitFor()
const link = await page.getByTestId('share-link').inputValue()
const linkUrl = new URL(link)
if (`${linkUrl.origin}${linkUrl.pathname}` !== origin.replace(/\/$/, '') && linkUrl.href.split('#')[0] !== origin) {
  throw new Error(`share link did not follow the subpath: ${link}`)
}
if (!linkUrl.hash.startsWith('#gift?d=')) throw new Error(`missing gift hash: ${link}`)
await page.goto(link)
await page.getByTestId('gift-accept').click()
await page.getByRole('heading', { name: 'Mailbox' }).waitFor()
await page.getByText('Bring a cocoa').waitFor()
await page.reload({ waitUntil: 'networkidle' })
await page.getByText('Bring a cocoa').waitFor()

const manifest = await page.evaluate(async () => {
  const res = await fetch(new URL('manifest.webmanifest', document.baseURI))
  return { ok: res.ok, body: await res.json(), href: res.url }
})
if (!manifest.ok || manifest.body.start_url !== './' || manifest.body.scope !== './') {
  throw new Error(`manifest was not subpath-safe: ${JSON.stringify(manifest)}`)
}

const sw = await page.evaluate(async () => {
  const reg = await navigator.serviceWorker.ready
  return { scope: reg.scope, script: reg.active?.scriptURL ?? '' }
})
if (!sw.scope.endsWith('/play/isle/')) throw new Error(`unexpected sw scope ${sw.scope}`)

await context.setOffline(true)
await page.reload({ waitUntil: 'domcontentloaded' })
await page.getByRole('heading', { name: 'Mailbox' }).waitFor({ timeout: 8000 })
await context.setOffline(false)

if (errors.length) console.log('page errors', errors)
console.log(JSON.stringify({ player, after, link, sw, manifest: manifest.href }, null, 2))

await browser.close()
server.closeAllConnections?.()
server.close()
console.log('smoke ok')
