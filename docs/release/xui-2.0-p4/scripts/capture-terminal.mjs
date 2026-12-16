#!/usr/bin/env node
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { platform, release } from 'node:os'

const WORKSPACE = process.env.X_WORKSPACE_ROOT ?? '/home/xun/orca/workspaces/xui/xui-p4-grid-terminal'
const require = createRequire(`${WORKSPACE}/package.json`)
const { chromium } = require('@playwright/test')
const EVIDENCE_ROOT = process.env.X_EVIDENCE_DIR ?? '/var/tmp/xui-p4-81-baseline-5d2ce99-20261214'
const OUT = `${EVIDENCE_ROOT}/terminal`
const SHOTS = `${OUT}/shots`
mkdirSync(SHOTS, { recursive: true })
const BASE = process.env.X_TERMINAL_BASE ?? 'http://127.0.0.1:4180'
const sha = process.argv[2] ?? '5d2ce999990d53d77396937b6df602fb64682de9'
const images = []
const failures = []
const skippedScenes = [
  { item: 'trading-light terminal skin', reason: 'Pre-change App.tsx only supports trading-dark and company; trading-light terminal demo is a P4 after-only deliverable.' },
]

function pngSize(buffer) { return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) } }
function safeName(input) { return input.replace(/[^a-zA-Z0-9._-]+/g, '__').replace(/__+/g, '__').slice(0, 200) }
async function settle(page) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}
function terminalUrl(skin, extra = '', density = null) {
  const params = new URLSearchParams()
  if (extra.startsWith('?')) extra = extra.slice(1)
  const extraParams = new URLSearchParams(extra)
  for (const [key, value] of extraParams) params.set(key, value)
  if (!params.has('static') && !params.has('widget') && !extra.includes('nostatic=1')) params.set('static', '1')
  params.delete('nostatic')
  if (skin === 'company') params.set('skin', 'company')
  else params.delete('skin')
  if (density !== null) params.set('density', density)
  return `${BASE}/?${params.toString()}`
}
async function terminalMetrics(page) {
  return page.evaluate(() => {
    const root = document.querySelector('[data-testid="terminal-root"]')
    const rect = (selector) => {
      const el = document.querySelector(selector)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) }
    }
    return {
      theme: root?.getAttribute('data-x-theme') ?? null,
      density: root?.getAttribute('data-x-density') ?? null,
      pageOverflow: {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        scrollHeight: document.documentElement.scrollHeight,
        clientHeight: document.documentElement.clientHeight,
      },
      statusBar: document.querySelector('[data-testid="status-bar"]')?.textContent ?? null,
      toolbarHeight: rect('[data-testid="top-toolbar"]')?.height ?? null,
      statusBarRect: rect('[data-testid="status-bar"]'),
      panels: {
        watchlist: rect('[data-testid="watchlist-panel"]'),
        chart: rect('[data-testid="chart-panel"]'),
        orderbook: rect('[data-testid="orderbook-panel"]'),
        orderentry: rect('[data-testid="order-entry-panel"]'),
        blotter: rect('[data-testid="blotter-panel"]'),
      },
      layoutStorage: localStorage.getItem('xui.trading-terminal.layout.v1'),
      skinStorage: localStorage.getItem('xui.trading-terminal.skin'),
      densityStorage: localStorage.getItem('xui.trading-terminal.density'),
      orderCount: document.querySelector('[data-testid="order-count"]')?.textContent ?? null,
      toastCount: document.querySelectorAll('.x-toast').length,
      drawerCount: document.querySelectorAll('[data-testid="order-detail-drawer"], [data-testid="strategy-drawer"]').length,
      visibleFocus: document.activeElement === null ? null : {
        tag: document.activeElement.tagName,
        testId: document.activeElement.getAttribute('data-testid'),
        role: document.activeElement.getAttribute('role'),
        text: (document.activeElement.textContent ?? '').trim().slice(0, 60),
      },
    }
  })
}
const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`

async function capture({ name, skin, density = null, extra = '', viewport = { width: 1440, height: 900 }, dpr = 1, beforeShot = null, target = null, fullPage = false, meta = {}, metricsFn = terminalMetrics }) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: dpr,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC',
  })
  await context.addInitScript(() => localStorage.clear())
  const page = await context.newPage()
  const pageErrors = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  const consoleErrors = []
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  const url = terminalUrl(skin, extra, density)
  const startedAt = new Date().toISOString()
  try {
    await page.goto(url, { waitUntil: 'load' })
    await page.getByTestId('terminal-root').waitFor({ state: 'visible', timeout: 15000 })
    if (extra.includes('widget=')) {
      const widget = new URLSearchParams(extra.replace(/^\?/, '')).get('widget')
      await page.getByTestId(`widget-${widget}-probe`).waitFor({ state: 'visible', timeout: 15000 })
    } else {
      await page.getByTestId('app-shell').waitFor({ state: 'visible', timeout: 15000 })
    }
    await settle(page)
    if (beforeShot !== null) await beforeShot(page)
    await settle(page)
    const extraMetrics = metricsFn === null ? null : await metricsFn(page)
    const file = `${safeName(name)}.png`
    const path = `${SHOTS}/${file}`
    const options = { path, animations: 'disabled', caret: 'hide' }
    if (target !== null && !fullPage) {
      const locator = typeof target === 'string' ? page.locator(target) : target(page)
      await locator.first().waitFor({ state: 'visible', timeout: 15000 })
      await locator.first().screenshot(options)
    } else {
      await page.screenshot({ ...options, fullPage })
    }
    const buffer = readFileSync(path)
    const { width, height } = pngSize(buffer)
    images.push({
      order: images.length + 1,
      file,
      name,
      sha256: createHash('sha256').update(buffer).digest('hex'),
      bytes: statSync(path).size,
      pixels: { width, height },
      url,
      startedAt,
      endedAt: new Date().toISOString(),
      viewport,
      deviceScaleFactor: dpr,
      browser: browserVersion,
      sourceSha: sha,
      pageErrors,
      consoleErrors,
      ...meta,
      metrics: extraMetrics,
    })
    console.log(`[ok] ${images.length} ${file} ${width}x${height}`)
  } catch (error) {
    failures.push({ name, url, error: String(error?.stack ?? error), pageErrors, consoleErrors })
    console.error(`[FAIL] ${name}: ${error?.message ?? error}`)
  } finally {
    await context.close()
  }
}

async function dragHandle(page, label, dx, dy) {
  const handle = page.getByRole('separator', { name: label })
  const box = await handle.boundingBox()
  if (!box) throw new Error(`missing handle ${label}`)
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  await page.mouse.move(cx + dx, cy + dy, { steps: 8 })
  await page.mouse.up()
  await settle(page)
}
async function keyboardFocus(page, target) {
  await page.mouse.click(1, 1)
  for (let index = 0; index < 100; index += 1) {
    await page.keyboard.press('Tab')
    if (await target.evaluate((element) => element === document.activeElement)) return
  }
  throw new Error('keyboardFocus target not reached')
}

const SKINS = ['trading-dark', 'company']
const DENSITIES = ['compact', 'default', 'comfortable']

// 1) 1440x900 skin x density matrix (existing two skins only before development)
for (const skin of SKINS) {
  for (const density of DENSITIES) {
    await capture({
      name: `terminal-default__${skin}__${density}__1440x900`,
      skin,
      density,
      meta: { surface: 'terminal', scene: 'skin-density-matrix', category: 'T12', skin, density, viewportLabel: '1440x900', dpr: 1, lang: 'en', seed: 20261207, streamSeed: 424242, state: 'static-default', terminalLight: 'gap-after-only' },
    })
  }
}

// 2) 1280x800 and 1920x1080 default and adjusted layout for both skins
for (const skin of SKINS) {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 1920, height: 1080 }]) {
    const label = `${viewport.width}x${viewport.height}`
    await capture({
      name: `terminal-layout-default__${skin}__compact__${label}`,
      skin,
      viewport,
      meta: { surface: 'terminal', scene: 'desktop-layout', category: 'T02', skin, density: 'compact', viewportLabel: label, dpr: 1, lang: 'en', seed: 20261207, state: 'default-layout' },
    })
    await capture({
      name: `terminal-layout-adjusted__${skin}__compact__${label}`,
      skin,
      viewport,
      beforeShot: async (page) => {
        await dragHandle(page, 'Resize watchlist', 60, 0)
        await dragHandle(page, 'Resize right column', -50, 0)
        await dragHandle(page, 'Resize chart and blotter', 0, 50)
        await dragHandle(page, 'Resize order book and order entry', 0, -40)
      },
      meta: { surface: 'terminal', scene: 'desktop-layout', category: 'T02', skin, density: 'compact', viewportLabel: label, dpr: 1, lang: 'en', seed: 20261207, state: 'adjusted-layout' },
    })
  }
}

// 3) C full static set on both existing skins (compact default)
async function clickTab(page, name) {
  await page.getByRole('tab', { name }).click()
  await settle(page)
}
for (const skin of SKINS) {
  const common = { surface: 'terminal', scene: 'static-C-set', skin, density: 'compact', viewportLabel: '1440x900', dpr: 1, lang: 'en', seed: 20261207, streamSeed: 424242 }
  await capture({
    name: `terminal-c-default-positions__${skin}__compact__1440x900`,
    skin,
    meta: { ...common, category: 'T07/T08', state: 'AAPL-default-positions' },
  })
  await capture({
    name: `terminal-c-orders__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => { await page.getByRole('tab', { name: 'Orders' }).waitFor(); await clickTab(page, 'Orders'); await page.getByTestId('blotter-grid').waitFor() },
    metricsFn: async (page) => ({ ...(await terminalMetrics(page)), orderRows: await page.locator('[data-testid="blotter-grid"] .x-data-grid-row').count() }),
    meta: { ...common, category: 'T07', state: 'orders-tab' },
  })
  await capture({
    name: `terminal-c-log__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => { await clickTab(page, 'Log'); await page.getByRole('region', { name: 'Activity log' }).waitFor() },
    metricsFn: async (page) => ({ ...(await terminalMetrics(page)), logRows: await page.locator('[role="region"][aria-label="Activity log"] tbody tr').count() }),
    meta: { ...common, category: 'T09', state: 'log-tab' },
  })
  await capture({
    name: `terminal-c-orders-selected__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await clickTab(page, 'Orders')
      const row = page.getByTestId('blotter-grid').getByRole('row').nth(1)
      await row.getByRole('gridcell').first().click()
      await page.waitForFunction(() => document.querySelectorAll('[data-testid="blotter-grid"] [data-selected]').length >= 1)
    },
    metricsFn: async (page) => ({ ...(await terminalMetrics(page)), selectedRows: await page.locator('[data-testid="blotter-grid"] [data-selected]').count() }),
    meta: { ...common, category: 'T07', state: 'orders-row-selected' },
  })
  await capture({
    name: `terminal-c-order-detail__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await clickTab(page, 'Orders')
      const row = page.getByTestId('blotter-grid').getByRole('row').nth(1)
      await row.getByRole('gridcell').first().click()
      await page.keyboard.press('Enter')
      await page.getByTestId('order-detail-drawer').waitFor({ state: 'visible' })
    },
    meta: { ...common, category: 'T07', state: 'order-detail-drawer' },
  })
  await capture({
    name: `terminal-c-confirm-dialog__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('order-buy').click()
      await page.getByTestId('order-confirm-dialog').waitFor({ state: 'visible' })
    },
    meta: { ...common, category: 'T06', state: 'confirm-dialog' },
  })
  await capture({
    name: `terminal-c-strategy-drawer__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('strategy-trigger').click()
      await page.getByTestId('strategy-drawer').waitFor({ state: 'visible' })
    },
    meta: { ...common, category: 'T10', state: 'strategy-drawer-open' },
  })
  await capture({
    name: `terminal-c-strategy-advanced-menu__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('strategy-trigger').click()
      await page.getByTestId('strategy-drawer').waitFor({ state: 'visible' })
      await page.getByTestId('strategy-more').click()
      await page.getByRole('menu').waitFor({ state: 'visible' })
    },
    meta: { ...common, category: 'T10', state: 'strategy-advanced-menu' },
  })
  await capture({
    name: `terminal-c-view-menu__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('view-menu-trigger').click()
      await page.getByRole('menu').waitFor({ state: 'visible' })
    },
    meta: { ...common, category: 'T01', state: 'view-menu-open' },
  })
  await capture({
    name: `terminal-c-symbol-picker-open__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('symbol-picker-input').click()
      await page.getByTestId('symbol-picker-content').waitFor({ state: 'visible' }).catch(async () => {
        await page.getByRole('option').first().waitFor({ state: 'visible' })
      })
    },
    meta: { ...common, category: 'T01', state: 'symbol-picker-open' },
  })
  await capture({
    name: `terminal-c-symbol-picker-filter__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('symbol-picker-input').click()
      await page.getByTestId('symbol-picker-input').fill('nv')
      await page.waitForFunction(() => document.querySelectorAll('[role="option"]').length === 1)
    },
    meta: { ...common, category: 'T01', state: 'symbol-picker-filter-nv' },
  })
  await capture({
    name: `terminal-c-symbol-picker-nomatch__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('symbol-picker-input').click()
      await page.getByTestId('symbol-picker-input').fill('zzz')
      await page.waitForTimeout(200)
    },
    meta: { ...common, category: 'T01', state: 'symbol-picker-no-match' },
  })
  await capture({
    name: `terminal-c-empty-positions__${skin}__compact__1440x900`,
    skin,
    extra: 'static=1&empty=1',
    beforeShot: async (page) => { await page.getByTestId('positions-grid').waitFor() },
    meta: { ...common, category: 'T08', state: 'empty-positions' },
  })
  await capture({
    name: `terminal-c-invalid-form__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('order-quantity').fill('0')
      await page.getByTestId('order-buy').click()
      await page.getByText('Quantity must be greater than zero').waitFor({ state: 'visible' })
    },
    meta: { ...common, category: 'T06', state: 'invalid-form' },
  })
  await capture({
    name: `terminal-c-resized__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => { await dragHandle(page, 'Resize watchlist', 90, 0) },
    meta: { ...common, category: 'T02', state: 'resized-watchlist' },
  })
  await capture({
    name: `terminal-c-grid-selected__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await clickTab(page, 'Orders')
      await page.getByRole('columnheader', { name: 'Price' }).click()
      await page.getByTestId('blotter-grid').getByRole('row').nth(2).click()
      await page.waitForFunction(() => document.querySelectorAll('[data-testid="blotter-grid"] [data-selected]').length >= 1)
    },
    metricsFn: async (page) => ({ ...(await terminalMetrics(page)), selectedRows: await page.locator('[data-testid="blotter-grid"] [data-selected]').count() }),
    meta: { ...common, category: 'T07', state: 'orders-sorted-selected' },
  })
  await capture({
    name: `terminal-c-paused__${skin}__compact__1440x900`,
    skin,
    beforeShot: async (page) => {
      await page.getByTestId('stream-toggle').click()
      await page.waitForFunction(() => document.querySelector('[data-testid="stream-toggle"]')?.textContent === 'Resume')
    },
    meta: { ...common, category: 'T11', state: 'static-paused-control' },
  })
}

// 4) Domain widget probes, both skins, all relevant states
const WIDGET_STATES = {
  'buy-button': ['default', 'hover', 'focus-visible', 'active', 'disabled', 'loading'],
  'sell-button': ['default', 'hover', 'focus-visible', 'active', 'disabled', 'loading'],
  'price-input': ['default', 'focus-visible', 'invalid', 'disabled'],
  'pnl-cell': ['positive', 'negative', 'zero', 'muted'],
  'order-book': ['default', 'bid-hover', 'ask-hover', 'live'],
  'order-entry': ['default', 'invalid', 'submitting', 'success'],
  'position-panel': ['rows', 'empty', 'selected', 'pnl'],
  'strategy-editor': ['closed', 'open', 'dirty', 'saved'],
  'symbol-picker': ['closed', 'open', 'filter', 'selected', 'empty'],
}
for (const skin of SKINS) {
  for (const [widget, states] of Object.entries(WIDGET_STATES)) {
    for (const state of states) {
      const extra = `widget=${widget}&state=${state === 'rows' || state === 'selected' || state === 'pnl' ? 'default' : state}`
      await capture({
        name: `terminal-widget-${widget}--${state}__${skin}__compact__1440x900`,
        skin,
        extra,
        target: widget === 'symbol-picker' && state !== 'closed'
          ? null
          : widget === 'strategy-editor' && state !== 'closed'
            ? null
            : widget === 'order-entry' && state === 'success'
              ? null
              : `[data-testid="widget-${widget}"]`,
        fullPage: false,
        beforeShot: async (page) => {
          if (widget === 'buy-button' || widget === 'sell-button') {
            const button = page.getByTestId(`widget-${widget}`).getByRole('button')
            if (state === 'hover') await button.hover()
            if (state === 'focus-visible') await keyboardFocus(page, button)
            if (state === 'active') {
              const box = await button.boundingBox()
              if (!box) throw new Error('missing button')
              await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
              await page.mouse.down()
            }
            if (state === 'loading') await page.getByTestId(`widget-${widget}`).locator('.terminal-button-spinner').waitFor()
          } else if (widget === 'price-input' && state === 'focus-visible') {
            await keyboardFocus(page, page.getByTestId('widget-price-input-control'))
          } else if (widget === 'order-book') {
            if (state === 'bid-hover' || state === 'ask-hover') {
              const row = page.locator(`.terminal-orderbook-row[data-side="${state === 'bid-hover' ? 'bid' : 'ask'}"]`).first()
              await row.scrollIntoViewIfNeeded()
              await row.hover()
            }
            if (state === 'live') await page.getByTestId('widget-tick').click()
          } else if (widget === 'order-entry') {
            if (state === 'invalid') {
              await page.getByTestId('order-quantity').fill('0')
              await page.getByTestId('order-buy').click()
              await page.getByText('Quantity must be greater than zero').waitFor()
            }
            if (state === 'submitting' || state === 'success') {
              await page.getByTestId('order-buy').click()
              await page.getByTestId('order-confirm').click()
              if (state === 'submitting') {
                await page.getByTestId('order-confirm').waitFor()
                await page.waitForFunction(() => document.querySelector('[data-testid="order-confirm"]')?.hasAttribute('data-loading'))
              } else {
                await page.locator('.x-toast').waitFor()
                await page.locator('.x-toast').waitFor({ state: 'visible' })
              }
            }
          } else if (widget === 'position-panel') {
            if (state === 'selected') await page.getByTestId('widget-position-panel').getByRole('row').nth(1).click()
          } else if (widget === 'strategy-editor') {
            if (state !== 'closed') {
              await page.getByTestId('strategy-trigger').click()
              await page.getByTestId('strategy-drawer').waitFor()
            }
            if (state === 'dirty') await page.getByTestId('strategy-name').fill('Momentum v2')
            if (state === 'saved') {
              await page.getByTestId('strategy-name').fill('Momentum v2')
              await page.getByTestId('strategy-save').click()
              await page.locator('.x-toast').waitFor()
            }
          } else if (widget === 'symbol-picker') {
            if (state !== 'closed') {
              await page.getByTestId('symbol-picker-input').click()
              await page.waitForTimeout(120)
            }
            if (state === 'filter' || state === 'empty') await page.getByTestId('symbol-picker-input').fill(state === 'empty' ? 'zzz' : 'nv')
            if (state === 'selected') {
              await page.getByTestId('symbol-picker-input').fill('nv')
              await page.getByRole('option', { name: /NVDA/ }).click()
            }
          }
          await settle(page)
        },
        meta: {
          surface: 'terminal', scene: `widget-${widget}`, category: 'T12', skin, density: 'compact', viewportLabel: '1440x900', dpr: 1, lang: 'en', seed: 20261207, streamSeed: 424242, state, widget,
          ...(widget === 'position-panel' && state === 'pnl' ? { targetNote: 'widget wrapper captured; pnl cell visible inside' } : {}),
        },
        metricsFn: async (page) => {
          const base = await terminalMetrics(page)
          const widgetMetrics = await page.evaluate((widgetName) => {
            const probe = document.querySelector(`[data-testid="widget-${widgetName}-probe"]`)
            if (!probe) return null
            const button = probe.querySelector('button')
            const pnl = probe.querySelector('.terminal-pnl')
            const firstRow = probe.querySelector('.terminal-orderbook-row')
            const input = probe.querySelector('input')
            return {
              probePresent: true,
              button: button === null ? null : {
                background: getComputedStyle(button).backgroundColor,
                color: getComputedStyle(button).color,
                height: button.getBoundingClientRect().height,
                focusVisible: button.matches(':focus-visible'),
                disabled: button.disabled,
              },
              pnl: pnl === null ? null : { text: pnl.textContent, color: getComputedStyle(pnl).color, opacity: getComputedStyle(pnl).opacity, dataState: pnl.getAttribute('data-state') },
              orderbookRow: firstRow === null ? null : { background: getComputedStyle(firstRow).backgroundColor, color: getComputedStyle(firstRow).color },
              input: input === null ? null : { value: input.value, ariaInvalid: input.getAttribute('aria-invalid'), focusVisible: input.matches(':focus-visible') },
              options: [...probe.querySelectorAll('[role="option"]')].map((el) => el.textContent?.trim()),
                text: (probe.textContent ?? '').trim().slice(0, 220),
            }
          }, widget)
          return { ...base, widget: widgetMetrics }
        },
      })
    }
  }
}

await browser.close()
const manifest = {
  generatedAt: new Date().toISOString(),
  sourceSha: sha,
  environment: { platform: `${platform()} ${release()}`, node: process.version, browser: browserVersion },
  seed: 20261207,
  streamSeed: 424242,
  images,
  failures,
  skippedScenes,
}
writeFileSync(`${OUT}/terminal-manifest.json`, JSON.stringify(manifest, null, 2))
console.log(`DONE images=${images.length} failures=${failures.length}`)
if (failures.length > 0) process.exitCode = 2
