import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import os from 'node:os'
import { chromium } from '@playwright/test'

/**
 * Misura riproducibile di avvio e bundle (PERF-001).
 *
 * Uso:
 *   npm run build:web && node scripts/perf-baseline.mjs --update
 *   node scripts/perf-baseline.mjs            # confronta con la baseline
 *
 * La baseline dichiara gli obiettivi. Se avvio o bundle peggiorano di oltre il
 * 20% rispetto alla baseline, lo script esce con codice 1.
 */

const BASELINE_PATH = resolve(process.cwd(), 'docs/performance/baseline.json')
const DIST = resolve(process.cwd(), 'dist')
const PORT = 4399
const THRESHOLD = 0.2

const GOALS = {
  startupMs: 2500,
  mainBundleKb: 1200,
  heapMb: 120,
  note:
    'Obiettivi dichiarati, non misure di riferimento assolute: valgono sul dispositivo di misura e vanno rivalutati su hardware reale. Il chunk della sintesi vocale locale è escluso dal bundle principale perché caricato solo su richiesta.',
}

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('dist/index.html mancante: esegui prima npm run build:web.')
  process.exit(1)
}

function bundleSizes() {
  const assets = join(DIST, 'assets')
  const sizes = { mainBundleKb: 0, lazyTtsKb: 0, totalBundleKb: 0 }
  if (!existsSync(assets)) return sizes
  for (const entry of readdirSync(assets)) {
    const file = join(assets, entry)
    if (!statSync(file).isFile() || !['.js', '.css'].includes(extname(entry))) continue
    const kb = Math.round(statSync(file).size / 1024)
    if (entry.startsWith('piper-tts')) sizes.lazyTtsKb += kb
    else sizes.mainBundleKb += kb
    sizes.totalBundleKb += kb
  }
  return sizes
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${PORT}`)
  let file = join(DIST, decodeURIComponent(url.pathname))
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html')
  try {
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    response.end(readFileSync(file))
  } catch {
    response.writeHead(404)
    response.end('not found')
  }
})

await new Promise((done) => server.listen(PORT, '127.0.0.1', done))

const browser = await chromium.launch()
const page = await browser.newPage()
const started = Date.now()
await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' })
await page.waitForSelector('.app-header', { timeout: 20_000 })
const startupMs = Date.now() - started
const metrics = await page.evaluate(() => {
  const navigation = performance.getEntriesByType('navigation')[0]
  const memory = performance.memory
  return {
    domContentLoadedMs:
      navigation && 'domContentLoadedEventEnd' in navigation ? Math.round(navigation.domContentLoadedEventEnd) : null,
    heapMb: memory ? Math.round(memory.usedJSHeapSize / 1024 / 1024) : null,
  }
})
await browser.close()
await new Promise((done) => server.close(done))

const current = {
  measuredAt: new Date().toISOString(),
  environment: {
    platform: `${os.platform()} ${os.release()}`,
    arch: os.arch(),
    cpu: os.cpus()[0]?.model ?? 'sconosciuta',
    note: 'Una sola macchina. Le tre configurazioni hardware e il dataset di 500 tentativi non sono automatizzati.',
  },
  dataset: 'profilo vuoto; caricamento della home del bambino non misurato',
  startupMs,
  domContentLoadedMs: metrics.domContentLoadedMs,
  ...bundleSizes(),
  heapMb: metrics.heapMb,
  goals: GOALS,
}

const previous = existsSync(BASELINE_PATH) ? JSON.parse(readFileSync(BASELINE_PATH, 'utf8')) : null
const update = process.argv.includes('--update') || !previous

console.log(JSON.stringify(current, null, 2))

if (update) {
  mkdirSync(resolve(process.cwd(), 'docs/performance'), { recursive: true })
  writeFileSync(BASELINE_PATH, JSON.stringify(current, null, 2) + '\n', 'utf8')
  console.log(`\nBaseline scritta in ${BASELINE_PATH}`)
  process.exit(0)
}

const regressions = []
for (const key of ['startupMs', 'mainBundleKb']) {
  if (previous[key] && current[key] > previous[key] * (1 + THRESHOLD)) {
    regressions.push(`${key}: ${previous[key]} → ${current[key]} (oltre il ${THRESHOLD * 100}%)`)
  }
}
if (current.startupMs > GOALS.startupMs) regressions.push(`avvio oltre l'obiettivo: ${current.startupMs} ms`)
if (current.mainBundleKb > GOALS.mainBundleKb)
  regressions.push(`bundle principale oltre l'obiettivo: ${current.mainBundleKb} KB`)

if (regressions.length) {
  console.error('\nRegressioni misurate:')
  for (const line of regressions) console.error(`- ${line}`)
  process.exit(1)
}
console.log('\nNessuna regressione oltre il 20% e obiettivi rispettati.')
