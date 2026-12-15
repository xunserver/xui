#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(scriptDirectory, '../../..')
const require = createRequire(path.join(workspace, 'package.json'))
const { chromium } = require('@playwright/test')

const sha = process.argv[2] ?? 'unknown'
const outDir = process.argv[3] ?? path.join(scriptDirectory, `p4-after-${sha.slice(0, 7)}`)
const shotsDir = path.join(outDir, 'shots')
mkdirSync(shotsDir, { recursive: true })

const DOCS = process.env.X_DOCS_BASE ?? 'http://127.0.0.1:4290'
const TERMINAL = process.env.X_TERMINAL_BASE ?? 'http://127.0.0.1:4280'
const evidenceRoot = process.env.X_EVIDENCE_ROOT ?? path.resolve(outDir, '..')

const images = []
const failures = []

function safeName(value) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, '__').replace(/__+/g, '__').slice(0, 180)
}

async function settle(page) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
}

const browser = await chromium.launch()
const browserLabel = `Playwright Chromium ${browser.version()}`

async function capture({
  name,
  url,
  contextOptions = {},
  init = null,
  target = null,
  before = null,
  meta = {},
}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    locale: 'zh-CN',
    timezoneId: 'UTC',
    ...contextOptions,
  })
  if (init !== null) {
    await context.addInitScript(
      (prefs) => {
        localStorage.setItem('x-docs-theme', prefs.theme)
        localStorage.setItem('x-docs-density', prefs.density)
        localStorage.setItem('x-docs-lang', prefs.lang)
      },
      init,
    )
  }
  const page = await context.newPage()
  const pageErrors = []
  const consoleErrors = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  const startedAt = new Date().toISOString()
  try {
    await page.goto(url, { waitUntil: 'load' })
    await settle(page)
    if (before !== null) {
      await before(page)
      await settle(page)
    }
    const metrics = await page.evaluate(() => ({
      pageOverflow: {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      },
      devicePixelRatio: window.devicePixelRatio,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      cssZoom: document.documentElement.style.zoom || '',
      rootTheme: document.documentElement.getAttribute('data-x-theme'),
      rootDensity: document.documentElement.getAttribute('data-x-density'),
    }))
    const file = `${safeName(name)}.png`
    const filePath = path.join(shotsDir, file)
    const options = { path: filePath, animations: 'disabled', caret: 'hide' }
    if (target !== null) {
      const locator = page.locator(target).first()
      await locator.waitFor({ state: 'visible', timeout: 20000 })
      await locator.scrollIntoViewIfNeeded()
      await settle(page)
      await locator.screenshot(options)
    } else {
      await page.screenshot({ ...options, fullPage: false })
    }
    const buffer = readFileSync(filePath)
    images.push({
      order: images.length + 1,
      file,
      name,
      sha256: createHash('sha256').update(buffer).digest('hex'),
      bytes: statSync(filePath).size,
      url,
      startedAt,
      endedAt: new Date().toISOString(),
      viewport: contextOptions.viewport ?? { width: 1440, height: 900 },
      deviceScaleFactor: contextOptions.deviceScaleFactor ?? 1,
      browser: browserLabel,
      sourceSha: sha,
      pageErrors,
      consoleErrors,
      ...meta,
      metrics,
    })
    console.log(`[ok] ${images.length} ${file}`)
  } catch (error) {
    failures.push({ name, url, error: String(error?.stack ?? error), pageErrors, consoleErrors })
    console.error(`[FAIL] ${name}: ${error?.message ?? error}`)
  } finally {
    await context.close()
  }
}

const docsInit = (theme, density, lang = 'zh') => ({ theme, density, lang })

const themes = ['trading-dark', 'trading-light']
const densities = ['compact', 'default', 'comfortable']

// Scene A: runnable docs showcase blocks, both official themes and three densities.
const showcaseBlocks = [
  ['basic', 'p4-grid-basic-block'],
  ['long-header', 'p4-grid-long-header-block'],
  ['selection', 'p4-grid-selection-block'],
  ['theme', 'p4-grid-theme-block'],
]
const extraBlocks = [
  ['panel', 'p4-grid-panel-block'],
  ['rowheight', 'p4-grid-rowheight-block'],
  ['width', 'p4-grid-width-block'],
  ['dataset', 'p4-grid-dataset-block'],
  ['aria', 'p4-grid-aria-block'],
  ['columns', 'p4-grid-columns-block'],
  ['sort', 'p4-grid-sort-block'],
  ['controlled', 'p4-grid-controlled-block'],
  ['realtime', 'p4-grid-realtime-block'],
]

for (const theme of themes) {
  for (const density of densities) {
    for (const [label, testId] of showcaseBlocks) {
      await capture({
        name: `p4-scene-a-${label}__zh__${theme}__${density}__1440x900`,
        url: `${DOCS}/design-system/#grid`,
        contextOptions: { locale: 'zh-CN' },
        init: docsInit(theme, density),
        target: `[data-testid="${testId}"]`,
        meta: { surface: 'docs-showcase-a', scene: `scene-a-${label}`, lang: 'zh', theme, density, viewportLabel: '1440x900', dpr: 1 },
      })
    }
  }
}
for (const [label, testId] of extraBlocks) {
  await capture({
    name: `p4-scene-a-${label}__zh__trading-dark__default__1440x900`,
    url: `${DOCS}/design-system/#grid`,
    init: docsInit('trading-dark', 'default'),
    target: `[data-testid="${testId}"]`,
    meta: { surface: 'docs-showcase-a', scene: `scene-a-${label}`, lang: 'zh', theme: 'trading-dark', density: 'default', viewportLabel: '1440x900', dpr: 1 },
  })
}
for (const theme of themes) {
  await capture({
    name: `p4-scene-a-basic__en__${theme}__default__1440x900`,
    url: `${DOCS}/en/design-system/#grid`,
    contextOptions: { locale: 'en-US' },
    init: docsInit(theme, 'default', 'en'),
    target: '[data-testid="p4-grid-basic-block"]',
    meta: { surface: 'docs-showcase-a', scene: 'scene-a-basic', lang: 'en', theme, density: 'default', viewportLabel: '1440x900', dpr: 1 },
  })
}

// Scene A narrow container proof (docs page must not overflow).
await capture({
  name: 'p4-scene-a-basic__zh__trading-light__default__390x844',
  url: `${DOCS}/design-system/#grid`,
  contextOptions: { viewport: { width: 390, height: 844 }, locale: 'zh-CN' },
  init: docsInit('trading-light', 'default'),
  target: '[data-testid="p4-grid-basic-block"]',
  meta: { surface: 'docs-showcase-a', scene: 'scene-a-basic', lang: 'zh', theme: 'trading-light', density: 'default', viewportLabel: '390x844', dpr: 1 },
})

// Scene B: stress scene pauses its simulation only for deterministic screenshots.
const stressSetup = (theme, density) => async (page) => {
  const grid = page.locator('[data-testid="p4-stress-grid"]')
  await grid.waitFor({ state: 'visible', timeout: 20000 })
  await page.locator('[data-testid="p4-stress-toggle"]').click()
  await page.waitForTimeout(150)
}
for (const theme of themes) {
  for (const density of densities) {
    await capture({
      name: `p4-scene-b-stress__zh__${theme}__${density}__1440x900`,
      url: `${DOCS}/design-system/#grid-stress`,
      init: docsInit(theme, density),
      before: stressSetup(theme, density),
      target: '[data-testid="p4-grid-stress-showcase"]',
      meta: { surface: 'docs-showcase-b', scene: 'scene-b-stress', lang: 'zh', theme, density, viewportLabel: '1440x900', dpr: 1 },
    })
  }
}
for (const [viewName, view] of [
  ['middle', async (page) => {
    await page.locator('[data-testid="p4-stress-goto-50000"]').click()
    await page.waitForTimeout(200)
  }],
  ['last', async (page) => {
    await page.locator('[data-testid="p4-stress-goto-99999"]').click()
    await page.waitForTimeout(200)
  }],
  ['hidden-column', async (page) => {
    await page.locator('[data-testid="p4-stress-toggle-mark"]').click()
    await page.waitForTimeout(150)
  }],
]) {
  await capture({
    name: `p4-scene-b-stress-${viewName}__zh__trading-dark__default__1440x900`,
    url: `${DOCS}/design-system/#grid-stress`,
    init: docsInit('trading-dark', 'default'),
    before: async (page) => {
      await stressSetup('trading-dark', 'default')(page)
      await view(page)
    },
    target: '[data-testid="p4-grid-stress-showcase"]',
    meta: { surface: 'docs-showcase-b', scene: `scene-b-stress-${viewName}`, lang: 'zh', theme: 'trading-dark', density: 'default', viewportLabel: '1440x900', dpr: 1 },
  })
}

// Layout-equivalent 200% emulation: half CSS viewport with DPR 2, no CSS zoom;
// native Chromium HostZoomMap 200% verification is documented separately in README.
for (const theme of themes) {
  await capture({
    name: `p4-scene-b-stress-zoom200__zh__${theme}__default__720x450-dpr2`,
    url: `${DOCS}/design-system/#grid-stress`,
    contextOptions: { viewport: { width: 720, height: 450 }, deviceScaleFactor: 2, locale: 'zh-CN' },
    init: docsInit(theme, 'default'),
    before: async (page) => {
      const grid = page.locator('[data-testid="p4-stress-grid"]')
      await grid.waitFor({ state: 'visible', timeout: 20000 })
      await page.locator('[data-testid="p4-stress-toggle"]').click()
      await page.waitForTimeout(150)
      await page.getByTestId('p4-stress-focus-cell').click()
      await page.waitForTimeout(250)
    },
    meta: { surface: 'docs-showcase-b', scene: 'scene-b-zoom200', lang: 'zh', theme, density: 'default', viewportLabel: '720x450', dpr: 2, zoom: 'layout-emulated-200-percent' },
  })
  await capture({
    name: `p4-scene-b-stress-zoom200-last__zh__${theme}__default__720x450-dpr2`,
    url: `${DOCS}/design-system/#grid-stress`,
    contextOptions: { viewport: { width: 720, height: 450 }, deviceScaleFactor: 2, locale: 'zh-CN' },
    init: docsInit(theme, 'default'),
    before: async (page) => {
      const grid = page.locator('[data-testid="p4-stress-grid"]')
      await grid.waitFor({ state: 'visible', timeout: 20000 })
      await page.locator('[data-testid="p4-stress-toggle"]').click()
      await page.waitForTimeout(150)
      await page.getByTestId('p4-stress-goto-99999').click()
      await page.waitForTimeout(250)
    },
    meta: { surface: 'docs-showcase-b', scene: 'scene-b-zoom200-last', lang: 'zh', theme, density: 'default', viewportLabel: '720x450', dpr: 2, zoom: 'layout-emulated-200-percent' },
  })
}

// Terminal: new application-level trading-light matrix, layouts and layout-emulated 200% zoom.
for (const density of densities) {
  await capture({
    name: `p4-terminal-light__trading-light__${density}__1440x900`,
    url: `${TERMINAL}/?static=1&skin=trading-light&density=${density}`,
    contextOptions: { locale: 'en-US' },
    meta: { surface: 'terminal', scene: 'skins-density', skin: 'trading-light', density, viewportLabel: '1440x900', dpr: 1, state: 'static-default', newInP4: true },
  })
}
for (const [viewWidth, viewHeight] of [
  [1280, 800],
  [1920, 1080],
]) {
  await capture({
    name: `p4-terminal-light__trading-light__default__${viewWidth}x${viewHeight}`,
    url: `${TERMINAL}/?static=1&skin=trading-light&density=default`,
    contextOptions: { viewport: { width: viewWidth, height: viewHeight }, locale: 'en-US' },
    meta: { surface: 'terminal', scene: 'layout', skin: 'trading-light', density: 'default', viewportLabel: `${viewWidth}x${viewHeight}`, dpr: 1, state: 'static-default', newInP4: true },
  })
}
for (const [stateName, query] of [
  ['empty-positions', '?static=1&skin=trading-light&density=default&empty=1'],
  ['empty-orders', '?static=1&skin=trading-light&density=default&fixture=empty-orders'],
  ['invalid-form', '?static=1&skin=trading-light&density=default'],
]) {
  await capture({
    name: `p4-terminal-light-${stateName}__trading-light__default__1440x900`,
    url: `${TERMINAL}/${query}`,
    contextOptions: { locale: 'en-US' },
    before: async (page) => {
      if (stateName === 'empty-orders') {
        await page.getByRole('tab', { name: 'Orders' }).click()
      }
      if (stateName === 'invalid-form') {
        await page.getByTestId('order-quantity').fill('0')
        await page.getByTestId('order-buy').click()
        await page.waitForTimeout(150)
      }
    },
    meta: { surface: 'terminal', scene: `state-${stateName}`, skin: 'trading-light', density: 'default', viewportLabel: '1440x900', dpr: 1, state: stateName, newInP4: true },
  })
}
await capture({
  name: 'p4-terminal-real-zoom200__trading-light__default__640x400-dpr2',
  url: `${TERMINAL}/?static=1&skin=trading-light&density=default`,
  contextOptions: { viewport: { width: 640, height: 400 }, deviceScaleFactor: 2, locale: 'en-US' },
  before: async (page) => {
    await page.getByTestId('order-quantity').scrollIntoViewIfNeeded()
    await page.getByTestId('order-buy').click()
    await page.getByTestId('order-confirm').scrollIntoViewIfNeeded()
    await page.getByTestId('order-confirm-dialog').waitFor()
  },
  meta: { surface: 'terminal', scene: 'zoom200', skin: 'trading-light', density: 'default', viewportLabel: '640x400', dpr: 2, zoom: 'layout-emulated-200-percent', newInP4: true },
})

// Company skin DataGrid evidence (terminal Orders grid uses the independent company theme).
await capture({
  name: 'p4-company-orders-grid__company__default__1440x900',
  url: `${TERMINAL}/?static=1&skin=company&density=default`,
  contextOptions: { locale: 'en-US' },
  before: async (page) => {
    await page.getByRole('tab', { name: 'Orders' }).click()
    await page.getByTestId('blotter-grid').waitFor({ state: 'visible' })
  },
  target: '[data-testid="blotter-grid"]',
  meta: { surface: 'terminal', scene: 'company-datagrid', skin: 'company', density: 'default', viewportLabel: '1440x900', dpr: 1, state: 'orders', newInP4: true },
})

// Domain widget probes: all nine widgets × three skins × three densities.
const widgetNames = [
  'buy-button',
  'sell-button',
  'price-input',
  'pnl-cell',
  'symbol-picker',
  'order-book',
  'order-entry',
  'position-panel',
  'strategy-editor',
]
for (const widget of widgetNames) {
  for (const skin of ['trading-dark', 'trading-light', 'company']) {
    for (const density of densities) {
      await capture({
        name: `p4-terminal-widget-${widget}__${skin}__${density}__1440x900`,
        url: `${TERMINAL}/?static=1&widget=${widget}&skin=${skin}&density=${density}`,
        contextOptions: { locale: 'en-US' },
        before: async (page) => {
          await page.getByTestId(`widget-${widget}-probe`).waitFor({ state: 'visible' })
        },
        target: `[data-testid="widget-${widget}-probe"]`,
        meta: { surface: 'terminal', scene: `widget-${widget}`, skin, density, viewportLabel: '1440x900', dpr: 1, state: 'default', newInP4: true },
      })
    }
  }
}

await browser.close()

const manifest = {
  generatedAt: new Date().toISOString(),
  sourceSha: sha,
  surface: 'p4-after-only',
  environment: {
    platform: `${process.platform} ${process.version}`,
    browser: browserLabel,
  },
  evidenceRoot,
  counts: { images: images.length, failures: failures.length },
  images,
  failures,
}
writeFileSync(path.join(outDir, 'p4-manifest.json'), JSON.stringify(manifest, null, 2))
if (failures.length > 0) process.exitCode = 1
console.log(`DONE images=${images.length} failures=${failures.length}`)
