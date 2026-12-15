#!/usr/bin/env node
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync, renameSync } from 'node:fs'
import { platform, release } from 'node:os'

const WORKSPACE = process.env.X_WORKSPACE_ROOT ?? '/home/xun/orca/workspaces/xui/xui-p4-grid-terminal'
const require = createRequire(`${WORKSPACE}/package.json`)
const { chromium } = require('@playwright/test')
const EVIDENCE_ROOT = process.env.X_EVIDENCE_DIR ?? '/var/tmp/xui-p4-81-baseline-5d2ce99-20261214'
const OUT = `${EVIDENCE_ROOT}/terminal`
const SHOTS = `${OUT}/shots-d`
const VIDEOS = `${OUT}/videos`
mkdirSync(SHOTS, { recursive: true })
mkdirSync(VIDEOS, { recursive: true })
const BASE = process.env.X_TERMINAL_BASE ?? 'http://127.0.0.1:4180'
const sha = process.argv[2] ?? '5d2ce999990d53d77396937b6df602fb64682de9'
const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`
const images = []
const flows = []

function pngSize(buffer) { return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) } }
function safeName(input) { return input.replace(/[^a-zA-Z0-9._-]+/g, '__').replace(/__+/g, '__').slice(0, 200) }
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function runFlow(skin) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC',
    recordVideo: { dir: VIDEOS, size: { width: 1440, height: 900 } },
  })
  const page = await context.newPage()
  const pageErrors = []
  const consoleErrors = []
  page.on('pageerror', (e) => pageErrors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  const events = []
  const startedAt = new Date().toISOString()
  const url = `${BASE}/?skin=${skin}`
  let order = 0
  const record = async (step, data = {}) => {
    const snapshot = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="terminal-root"]')
      const status = document.querySelector('[data-testid="status-bar"]')
      const toast = document.querySelector('.x-toast')
      const drawer = document.querySelector('[data-testid="order-detail-drawer"]')
      const dialog = document.querySelector('[data-testid="order-confirm-dialog"]')
      const buttons = [...document.querySelectorAll('[data-testid="watchlist-row-AAPL"] td, [data-testid="watchlist-row-NVDA"] td')].map((el) => el.textContent)
      return {
        at: new Date().toISOString(),
        theme: root?.getAttribute('data-x-theme') ?? null,
        density: root?.getAttribute('data-x-density') ?? null,
        statusBar: status?.textContent ?? null,
        streamButton: document.querySelector('[data-testid="stream-toggle"]')?.textContent ?? null,
        orderCount: document.querySelector('[data-testid="order-count"]')?.textContent ?? null,
        toast: toast?.textContent ?? null,
        dialog: dialog?.textContent ?? null,
        drawer: drawer?.textContent ?? null,
        selectedWatchlist: [...document.querySelectorAll('.terminal-watchlist-row[data-selected="true"]')].map((el) => el.getAttribute('data-testid')),
        watchlistText: document.querySelector('[data-testid="watchlist-row-AAPL"]')?.textContent ?? null,
        watchlistNVDA: document.querySelector('[data-testid="watchlist-row-NVDA"]')?.textContent ?? null,
        orderbookLast: document.querySelector('[data-testid="orderbook-last"]')?.textContent ?? null,
        firstPositionRow: document.querySelector('[data-testid="positions-grid"] .x-data-grid-row')?.textContent ?? null,
      }
    })
    events.push({ step, ...data, snapshot })
    return snapshot
  }
  const shot = async (label) => {
    order += 1
    const file = `terminal-d-${label}__${skin}__live__1440x900.png`
    const path = `${SHOTS}/${file}`
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path, animations: 'disabled', caret: 'hide' })
    const buffer = readFileSync(path)
    const { width, height } = pngSize(buffer)
    images.push({
      order: images.length + 1,
      file,
      name: `terminal-d-${label}__${skin}__live__1440x900`,
      sha256: createHash('sha256').update(buffer).digest('hex'),
      bytes: statSync(path).size,
      pixels: { width, height },
      url,
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      browser: browserVersion,
      sourceSha: sha,
      meta: { surface: 'terminal-d', scene: 'dynamic-D-flow', category: 'T01-T11', skin, density: 'compact', viewportLabel: '1440x900', dpr: 1, lang: 'en', seed: 20261207, streamSeed: 424242, state: label },
    })
  }
  const quoteText = async (symbol) => page.locator(`[data-testid="watchlist-row-${symbol}"] td`).nth(1).textContent()
  const waitQuoteChange = async (symbol, before, timeout = 5000) => {
    await page.waitForFunction(({ symbol, before }) => {
      const row = document.querySelector(`[data-testid="watchlist-row-${symbol}"]`)
      const value = row?.querySelectorAll('td')[1]?.textContent ?? null
      return value !== null && value !== before
    }, { symbol, before }, { timeout })
    return quoteText(symbol)
  }

  try {
    await page.goto(url, { waitUntil: 'load' })
    await page.getByTestId('terminal-root').waitFor()
    await page.getByTestId('app-shell').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await sleep(500)
    const initialBefore = await quoteText('AAPL')
    await sleep(800)
    const initialAfter = await quoteText('AAPL')
    await record('start-live', { quotedInitialBefore: initialBefore, quotedInitialAfter: initialAfter, liveChanged: initialAfter !== initialBefore })
    await shot('01-live-start')

    // Switch symbol through SymbolPicker
    await page.getByTestId('symbol-picker-input').click()
    await page.getByTestId('symbol-picker-input').fill('nv')
    await page.getByRole('option', { name: /NVDA/ }).click()
    await page.waitForFunction(() => document.querySelector('[data-testid="watchlist-row-NVDA"]')?.getAttribute('data-selected') === 'true')
    await sleep(300)
    const switched = await record('switch-symbol-NVDA', { input: 'nv -> option NVDA', beforeSymbol: 'AAPL', expectedSymbol: 'NVDA' })
    await shot('02-switched-NVDA')

    // Pause
    await page.getByTestId('stream-toggle').click()
    await page.waitForFunction(() => document.querySelector('[data-testid="stream-toggle"]')?.textContent === 'Resume')
    const pausedBefore = await quoteText('NVDA')
    const bookPausedBefore = await page.getByTestId('orderbook-last').textContent()
    await sleep(900)
    const pausedAfter = await quoteText('NVDA')
    const bookPausedAfter = await page.getByTestId('orderbook-last').textContent()
    const paused = await record('pause', { pausedBefore, pausedAfter, quoteStable: pausedBefore === pausedAfter, bookPausedBefore, bookPausedAfter, bookStable: bookPausedBefore === bookPausedAfter })
    await shot('03-paused')

    // Tick once while paused
    const tickBefore = await quoteText('NVDA')
    await page.getByTestId('top-toolbar').getByRole('button', { name: 'Tick' }).click()
    const tickAfter = await waitQuoteChange('NVDA', tickBefore, 3000)
    const tickBook = await page.getByTestId('orderbook-last').textContent()
    await record('tick-single-step', { tickBefore, tickAfter, changed: tickBefore !== tickAfter, tickBook })
    await shot('04-tick-once')

    // Resume
    await page.getByTestId('stream-toggle').click()
    await page.waitForFunction(() => document.querySelector('[data-testid="stream-toggle"]')?.textContent === 'Pause')
    const resumeBefore = await quoteText('NVDA')
    const resumeAfter = await waitQuoteChange('NVDA', resumeBefore, 5000)
    await record('resume', { resumeBefore, resumeAfter, liveChanged: resumeAfter !== resumeBefore })
    await sleep(300)
    await shot('05-resumed')

    // Legal order form, cancel first
    await page.getByTestId('order-quantity').fill('25')
    await page.getByTestId('order-price').fill('190.50')
    const countBeforeCancel = Number(await page.getByTestId('order-count').textContent())
    await page.getByTestId('order-buy').click()
    await page.getByTestId('order-confirm-dialog').waitFor({ state: 'visible' })
    const dialogText = await page.getByTestId('order-confirm-dialog').textContent()
    await shot('06-confirm-dialog')
    await page.getByTestId('order-confirm-dialog').getByRole('button', { name: 'Cancel' }).click()
    await page.getByTestId('order-confirm-dialog').waitFor({ state: 'detached' })
    await sleep(250)
    const countAfterCancel = Number(await page.getByTestId('order-count').textContent())
    await record('cancel-order', { dialogText, countBeforeCancel, countAfterCancel, unchanged: countBeforeCancel === countAfterCancel })
    await shot('07-after-cancel')

    // Confirm once
    await page.getByTestId('order-buy').click()
    await page.getByTestId('order-confirm-dialog').waitFor({ state: 'visible' })
    await page.getByTestId('order-confirm').click()
    await page.locator('.x-toast').waitFor({ state: 'visible', timeout: 5000 })
    await page.waitForFunction((before) => Number(document.querySelector('[data-testid="order-count"]')?.textContent) === before + 1, countAfterCancel, { timeout: 5000 })
    const countAfterConfirm = Number(await page.getByTestId('order-count').textContent())
    const toastText = await page.locator('.x-toast').textContent()
    await record('confirm-order-once', { countAfterCancel, countAfterConfirm, delta: countAfterConfirm - countAfterCancel, toastText, quantity: 25, price: '190.50', symbol: 'NVDA' })
    await shot('08-order-submitted-toast')

    // Orders tab and new order
    await page.getByRole('tab', { name: 'Orders' }).click()
    await page.getByTestId('blotter-grid').waitFor()
    await sleep(200)
    const firstOrderRow = await page.locator('[data-testid="blotter-grid"] .x-data-grid-row').first().innerText()
    const orderRows1 = await page.locator('[data-testid="blotter-grid"] .x-data-grid-row').count()
    await record('orders-tab-new-row', { firstOrderRow, orderRows: orderRows1 })
    await shot('09-orders-tab')

    // Order detail drawer
    await page.locator('[data-testid="blotter-grid"] .x-data-grid-row').first().getByRole('gridcell').first().click()
    await page.keyboard.press('Enter')
    await page.getByTestId('order-detail-drawer').waitFor({ state: 'visible' })
    const detailText = await page.getByTestId('order-detail-drawer').textContent()
    await record('order-detail-drawer', { detailText })
    await shot('10-order-detail')
    await page.keyboard.press('Escape')
    await page.getByTestId('order-detail-drawer').waitFor({ state: 'detached' })

    // Activity log
    await page.getByRole('tab', { name: 'Log' }).click()
    await page.getByRole('region', { name: 'Activity log' }).waitFor()
    await sleep(150)
    const firstLogRow = await page.locator('[role="region"][aria-label="Activity log"] tbody tr').first().innerText()
    await record('activity-log', { firstLogRow })
    await shot('11-log-tab')

    // Resize layout
    const handle = page.getByRole('separator', { name: 'Resize watchlist' })
    const hb = await handle.boundingBox()
    const widthBefore = await page.getByTestId('watchlist-panel').evaluate((el) => el.getBoundingClientRect().width)
    if (!hb) throw new Error('missing resize handle')
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2)
    await page.mouse.down()
    await page.mouse.move(hb.x + hb.width / 2 + 80, hb.y + hb.height / 2, { steps: 8 })
    await page.mouse.up()
    await sleep(250)
    const widthAfter = await page.getByTestId('watchlist-panel').evaluate((el) => el.getBoundingClientRect().width)
    const layoutAfterResize = await page.evaluate(() => localStorage.getItem('xui.trading-terminal.layout.v1'))
    await record('resize-layout', { widthBefore, widthAfter, delta: widthAfter - widthBefore, layoutAfterResize })
    await shot('12-layout-resized')

    // Reload restore
    await page.reload({ waitUntil: 'load' })
    await page.getByTestId('terminal-root').waitFor()
    await page.getByTestId('app-shell').waitFor()
    await sleep(400)
    const widthReloaded = await page.getByTestId('watchlist-panel').evaluate((el) => el.getBoundingClientRect().width)
    const layoutAfterReload = await page.evaluate(() => localStorage.getItem('xui.trading-terminal.layout.v1'))
    await record('reload-restore-layout', { widthAfterResize: widthAfter, widthReloaded, restored: Math.abs(widthReloaded - widthAfter) < 4, layoutAfterReload })
    await shot('13-reloaded-restored')

    // Reset layout
    await page.getByTestId('reset-layout').click()
    await sleep(300)
    const widthReset = await page.getByTestId('watchlist-panel').evaluate((el) => el.getBoundingClientRect().width)
    const layoutAfterReset = await page.evaluate(() => localStorage.getItem('xui.trading-terminal.layout.v1'))
    await record('reset-layout', { widthReloaded, widthReset, resetDelta: widthReset - widthReloaded, layoutAfterReset })
    await shot('14-layout-reset')
  } catch (error) {
    events.push({ step: 'ERROR', error: String(error?.stack ?? error) })
    console.error(`[FAIL] ${skin}: ${error?.message ?? error}`)
  }
  const video = page.video()
  await context.close()
  let videoPath = null
  try {
    if (video !== null) {
      const raw = await video.path()
      const target = `${VIDEOS}/terminal-d-flow__${skin}__1440x900.webm`
      renameSync(raw, target)
      videoPath = target
    }
  } catch (error) {
    events.push({ step: 'VIDEO-SAVE-ERROR', error: String(error) })
  }
  return {
    skin,
    url,
    startedAt,
    endedAt: new Date().toISOString(),
    video: videoPath,
    pageErrors,
    consoleErrors,
    events,
  }
}

for (const skin of ['trading-dark', 'company']) {
  const flow = await runFlow(skin)
  flows.push(flow)
  console.log(`[done] ${skin} events=${flow.events.length} video=${flow.video}`)
}
await browser.close()
const manifest = {
  generatedAt: new Date().toISOString(),
  sourceSha: sha,
  environment: { platform: `${platform()} ${release()}`, node: process.version, browser: browserVersion },
  seed: 20261207,
  streamSeed: 424242,
  flows,
  images,
}
writeFileSync(`${OUT}/terminal-d-manifest.json`, JSON.stringify(manifest, null, 2))
console.log(`DONE flows=${flows.length} images=${images.length}`)
