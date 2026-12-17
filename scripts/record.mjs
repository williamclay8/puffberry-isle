import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { chromium } from 'playwright'

const root = new URL('../dist', import.meta.url).pathname
const videoDir = '/tmp/puff-video'
const port = 4174
const origin = `http://127.0.0.1:${port}/`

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

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  let rel = decodeURIComponent(url.pathname)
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

const browser = await chromium.launch({
  executablePath: '/opt/google/chrome/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const setup = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
})
const prep = await setup.newPage()
await prep.clock.install({ time: new Date('2026-12-17T15:00:00Z') })
await prep.goto(origin, { waitUntil: 'networkidle' })
await prep.getByTestId('onboard-next').click()
await prep.getByRole('button', { name: 'Next' }).click()
await prep.getByTestId('onboard-begin').click()
await prep.getByRole('button', { name: 'Open' }).click()
await prep.getByRole('button', { name: 'To the island' }).click()
await prep.getByTestId('did-it').waitFor()
const storage = await prep.evaluate(() => ({ ...localStorage }))
await setup.close()

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  recordVideo: { dir: videoDir, size: { width: 390, height: 844 } },
})
await context.addInitScript((data) => {
  for (const [key, value] of Object.entries(data)) localStorage.setItem(key, value)
}, storage)
const page = await context.newPage()
await page.clock.install({ time: new Date('2026-12-17T15:00:00Z') })
await page.goto(origin, { waitUntil: 'networkidle' })
await page.getByTestId('did-it').waitFor()
await page.waitForTimeout(700)
await page.getByTestId('did-it').click()
await page.getByTestId('reward-card').waitFor()
await page.waitForTimeout(1400)
await page.getByRole('button', { name: 'Wonderful' }).click()
await page.getByText('Send a kind note').waitFor()
await page.waitForTimeout(700)
const video = page.video()
await context.close()
const path = await video?.path()
await browser.close()
server.closeAllConnections?.()
server.close()
console.log(path)
