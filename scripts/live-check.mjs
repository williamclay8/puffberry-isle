import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { chromium } from 'playwright'

const serve = process.argv.includes('--serve')
const shotDir = '/tmp/puff-live'
const port = 4175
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

let server
let origin = process.argv.find((arg) => arg.startsWith('http'))
if (serve) {
  const root = new URL('../dist', import.meta.url).pathname
  server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1')
    let rel = decodeURIComponent(url.pathname)
    if (!rel.startsWith('/puffberry-isle')) {
      res.writeHead(404)
      res.end('not found')
      return
    }
    rel = rel.slice('/puffberry-isle'.length) || '/'
    if (rel.endsWith('/')) rel += 'index.html'
    const file = normalize(join(root, rel))
    if (!file.startsWith(root)) {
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
  origin = `http://127.0.0.1:${port}/puffberry-isle/`
}
if (!origin) throw new Error('Pass a URL or --serve')

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/opt/google/chrome/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  timezoneId: 'America/New_York',
})
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))

async function shot(name) {
  await page.screenshot({ path: join(shotDir, name) })
}

await page.goto(origin, { waitUntil: 'networkidle' })
await page.getByTestId('player-name').waitFor()
const player = await page.getByTestId('player-name').inputValue()
const giver = await page.getByTestId('giver-name').inputValue()
if (player !== 'Sophia' || giver !== 'Clay') throw new Error(`defaults ${player} / ${giver}`)
await shot('live_onboarding.png')
await page.getByTestId('onboard-next').click()
await page.getByRole('button', { name: 'Next' }).click()
await page.getByTestId('onboard-begin').click()
await page.getByRole('button', { name: 'Open' }).click()
await page.getByRole('button', { name: 'To the island' }).click()
await page.getByTestId('clock').waitFor()

const clock = await page.evaluate(() => {
  const shown = document.querySelector('[data-testid="clock"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
  const now = new Date()
  const local = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
    .format(now)
    .replace(/\s+/g, ' ')
    .trim()
  const utc = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  })
    .format(now)
    .replace(/\s+/g, ' ')
    .trim()
  return {
    shown,
    local,
    utc,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }
})
if (clock.tz !== 'America/New_York') throw new Error(`timezone was ${clock.tz}`)
if (clock.shown !== clock.local) throw new Error(`clock ${clock.shown} != local ${clock.local}`)
if (clock.shown === clock.utc) throw new Error(`clock matched UTC: ${clock.shown}`)
if (!/EST|EDT/.test(clock.shown)) throw new Error(`clock zone was ${clock.shown}`)
await shot('live_main_island.png')

await page.getByTestId('nav-quests').click()
await page.getByRole('button', { name: /Step outside for two minutes/ }).click()
await page.getByTestId('delete-quest').click()
await page.getByText(/Delete “Step outside for two minutes”\?/).waitFor()
await shot('live_delete_confirm.png')
await page.getByRole('button', { name: 'Keep it' }).click()
await page.getByTestId('delete-quest').waitFor()
await page.keyboard.press('Escape')
await page.getByTestId('delete-quest').waitFor({ state: 'hidden' })

await page.getByTestId('nav-explore').click()
await page.getByTestId('did-it').click()
await page.getByTestId('reward-card').waitFor()
await page.waitForTimeout(400)
await shot('live_quest_reward.png')
await page.getByRole('button', { name: 'Wonderful' }).click()
await page.reload({ waitUntil: 'networkidle' })
await page.getByTestId('quest-title').waitFor()
const after = await page.getByTestId('quest-title').innerText()
if (after === 'Drink a glass of water') throw new Error('completed quest was still next after reload')

const manifest = await page.evaluate(async () => {
  const res = await fetch(new URL('manifest.webmanifest', document.baseURI))
  return { ok: res.ok, body: await res.json(), href: res.url }
})
if (!manifest.ok || manifest.body.start_url !== './' || manifest.body.scope !== './') {
  throw new Error(`manifest ${JSON.stringify(manifest)}`)
}
const sw = await page.evaluate(async () => {
  const reg = await navigator.serviceWorker.ready
  return { scope: reg.scope, script: reg.active?.scriptURL ?? '' }
})
if (!sw.scope.endsWith('/puffberry-isle/')) throw new Error(`sw scope ${sw.scope}`)

const siteRoot = new URL(origin)
const expectedStart = `${siteRoot.origin}${siteRoot.pathname.replace(/index\.html$/, '')}`
await page.goto(`${expectedStart}#/giver`)
await page.getByTestId('giver-from').waitFor()
const from = await page.getByTestId('giver-from').inputValue()
if (from !== 'Clay') throw new Error(`giver from ${from}`)
await page.getByTestId('giver-title').fill('Bring a lantern')
await page.getByTestId('giver-copy').click()
await page.getByTestId('share-link').waitFor()
const link = await page.getByTestId('share-link').inputValue()
if (!link.startsWith(expectedStart)) throw new Error(`share link ${link} did not start with ${expectedStart}`)
if (!link.includes('#gift?d=')) throw new Error(`share link ${link}`)
await shot('live_giver_link.png')
await page.goto(link)
await page.getByTestId('gift-accept').click()
await page.getByRole('heading', { name: 'Mailbox' }).waitFor()
await page.getByText('Bring a lantern').waitFor()
await page.reload({ waitUntil: 'networkidle' })
await page.getByText('Bring a lantern').waitFor()
await shot('live_mailbox.png')

if (errors.length) console.log('page errors', errors)
console.log(JSON.stringify({ origin, player, clock, after, link, sw, manifest: manifest.href }, null, 2))
await browser.close()
server?.closeAllConnections?.()
server?.close()
console.log('live check ok')
