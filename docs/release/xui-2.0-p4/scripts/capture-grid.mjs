#!/usr/bin/env node
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { platform, release } from 'node:os'

const WORKSPACE = process.env.X_WORKSPACE_ROOT ?? '/home/xun/orca/workspaces/xui/xui-p4-grid-terminal'
const require = createRequire(`${WORKSPACE}/package.json`)
const { chromium } = require('@playwright/test')
const EVIDENCE_ROOT = process.env.X_EVIDENCE_DIR ?? '/var/tmp/xui-p4-81-baseline-5d2ce99-20261214'
const OUT = `${EVIDENCE_ROOT}/grid`
const SHOTS = `${OUT}/shots`
mkdirSync(SHOTS, { recursive: true })
const FIXTURE = process.env.X_FIXTURE_BASE ?? 'http://127.0.0.1:4310'
const DOCS = process.env.X_DOCS_BASE ?? 'http://127.0.0.1:4190'
const VITE_FIXTURE = process.env.X_VITE_FIXTURE_BASE ?? 'http://127.0.0.1:4173'
const sha = process.argv[2] ?? '5d2ce999990d53d77396937b6df602fb64682de9'
const images = []
const gaps = []
const failures = []

function pngSize(buffer) { return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) } }
function safeName(input) { return input.replace(/[^a-zA-Z0-9._-]+/g, '__').replace(/__+/g, '__').slice(0, 200) }
async function settle(page) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}
async function genericMetrics(page, targetLocator = null) {
  return page.evaluate((hasTarget) => {
    const target = hasTarget ? document.querySelector('[data-testid="fixture-root"]') : null
    const targetRect = target === null ? null : target.getBoundingClientRect()
    return {
      pageOverflow: {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      },
      targetRect: targetRect === null ? null : { x: targetRect.x, y: targetRect.y, width: targetRect.width, height: targetRect.height },
      title: document.title,
      dataTheme: document.documentElement.getAttribute('data-x-theme'),
    }
  }, targetLocator !== null).catch(() => null)
}

const browser = await chromium.launch()
const browserVersion = forVersion(browser.version())
function forVersion(v) { return `Playwright Chromium ${v}` }

async function capture({ name, url, contextOptions = {}, init = null, target = null, fullPage = false, beforeShot = null, metricsFn = null, meta = {} }) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    locale: meta.lang === 'en' ? 'en-US' : 'zh-CN',
    timezoneId: 'UTC',
    ...contextOptions,
  })
  if (init !== null) {
    await context.addInitScript(init, { theme: meta.theme, density: meta.density, lang: meta.lang })
  }
  const page = await context.newPage()
  const pageErrors = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  const consoleErrors = []
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  const startedAt = new Date().toISOString()
  try {
    await page.goto(url, { waitUntil: 'load' })
    await settle(page)
    if (beforeShot !== null) await beforeShot(page)
    await settle(page)
    let extra = null
    if (metricsFn !== null) extra = await metricsFn(page)
    let locator = null
    if (target !== null) {
      locator = typeof target === 'string' ? page.locator(target) : target(page)
      await locator.first().waitFor({ state: 'visible', timeout: 15000 })
      if (!fullPage) await settle(page)
    }
    const file = `${safeName(name)}.png`
    const path = `${SHOTS}/${file}`
    const options = { path, animations: 'disabled', caret: 'hide' }
    if (locator === null || fullPage) await page.screenshot({ ...options, fullPage })
    else await locator.first().screenshot(options)
    const buffer = readFileSync(path)
    const { width, height } = pngSize(buffer)
    const entry = {
      order: images.length + 1,
      file,
      name,
      sha256: createHash('sha256').update(buffer).digest('hex'),
      bytes: statSync(path).size,
      pixels: { width, height },
      url,
      startedAt,
      endedAt: new Date().toISOString(),
      viewport: contextOptions.viewport ?? { width: 1440, height: 900 },
      deviceScaleFactor: contextOptions.deviceScaleFactor ?? 1,
      browser: browserVersion,
      sourceSha: sha,
      pageErrors,
      consoleErrors,
      ...meta,
      metrics: extra,
    }
    images.push(entry)
    console.log(`[ok] ${images.length} ${file} ${width}x${height}`)
  } catch (error) {
    failures.push({ name, url, error: String(error?.stack ?? error), pageErrors, consoleErrors })
    console.error(`[FAIL] ${name}: ${error?.message ?? error}`)
  } finally {
    await context.close()
  }
}

async function fixtureMetrics(page) {
  return page.evaluate(() => window.__xuiFixture?.getMetrics?.() ?? null)
}
async function focusMetrics(page) {
  const metrics = await fixtureMetrics(page)
  const extra = await page.evaluate(() => {
    const focused = document.querySelector('[data-testid="fixture-grid"] [data-focused]')
    return {
      focusedCell: focused === null ? null : { rowId: focused.getAttribute('data-row-id'), columnId: focused.getAttribute('data-column-id') },
      ariaSort: [...document.querySelectorAll('[data-testid="fixture-grid"] [role="columnheader"]')].map((el) => ({ id: el.getAttribute('data-column-id'), ariaSort: el.getAttribute('aria-sort') })),
    }
  })
  return { ...metrics, ...extra }
}
function fixtureTarget(page) { return page.getByTestId('fixture-root') }
function fixtureUrl(params) {
  const search = new URLSearchParams({ mode: 'showcase', ...params })
  return `${FIXTURE}/?${search.toString()}`
}
async function waitFixture(page) {
  await page.getByTestId('fixture-grid').waitFor({ state: 'visible' })
  await settle(page)
}

const LANG_COPY = { zh: { scene: '基础展示与密度' }, en: {} }
const officialThemes = ['trading-dark', 'trading-light']
const densities = ['compact', 'default', 'comfortable']

// 1) Official theme x density x language basic matrix (DG-A01, DG-A03)
for (const theme of officialThemes) {
  for (const density of densities) {
    for (const lang of ['zh', 'en']) {
      await capture({
        name: `grid-basic__${lang}__${theme}__${density}__1440x900__dp1`,
        url: fixtureUrl({ scene: 'basic', lang, theme, density, width: '960', height: '420' }),
        target: fixtureTarget,
        beforeShot: waitFixture,
        metricsFn: fixtureMetrics,
        meta: { surface: 'external-fixture', scene: 'basic', category: 'DG-A01', lang, theme, density, viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, state: 'default' },
      })
    }
  }
}

// 2) Custom independent theme comparison (DG-A07)
for (const [scene, criteria] of [['basic', 'DG-A07'], ['long', 'DG-B05'], ['states', 'DG-C02']]) {
  await capture({
    name: `grid-custom-theme__zh__custom-probe__default__1440x900__${scene}`,
    url: fixtureUrl({ scene, lang: 'zh', theme: 'custom-probe', density: 'default', width: scene === 'states' ? '1280' : '960', height: scene === 'states' ? '560' : '420' }),
    target: fixtureTarget,
    beforeShot: waitFixture,
    metricsFn: fixtureMetrics,
    meta: { surface: 'external-fixture', scene: `custom-${scene}`, category: criteria, lang: 'zh', theme: 'custom-probe', density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, state: 'default' },
  })
}

// 3) Long headers and narrow 60px column (DG-B05), both languages/themes
for (const theme of officialThemes) {
  for (const lang of ['zh', 'en']) {
    await capture({
      name: `grid-long-header__${lang}__${theme}__default__1440x900__default`,
      url: fixtureUrl({ scene: 'long', lang, theme, density: 'default', width: '960', height: '420' }),
      target: fixtureTarget,
      beforeShot: waitFixture,
      metricsFn: fixtureMetrics,
      meta: { surface: 'external-fixture', scene: 'long-header', category: 'DG-B05', lang, theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, state: 'default' },
    })
  }
}

// 4) Focus + selected + hover states (DG-C02), dual theme, DPR 1 and DPR 2
for (const theme of officialThemes) {
  for (const dpr of [1, 2]) {
    await capture({
      name: `grid-states__zh__${theme}__default__1440x900__dp${dpr}__focus-selected`,
      url: fixtureUrl({ scene: 'states', lang: 'zh', theme, density: 'default', width: '1280', height: '560' }),
      contextOptions: { deviceScaleFactor: dpr },
      target: fixtureTarget,
      beforeShot: async (page) => {
        await waitFixture(page)
        await page.waitForFunction(() => document.querySelectorAll('[data-testid="fixture-grid"] [data-focused]').length === 1, null, { timeout: 5000 })
      },
      metricsFn: focusMetrics,
      meta: { surface: 'external-fixture', scene: 'states', category: 'DG-C02', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr, rowHeightSetting: 'default', seed: 81, state: 'focus+selected' },
    })
    if (dpr === 1) {
      await capture({
        name: `grid-states__zh__${theme}__default__1440x900__hover`,
        url: fixtureUrl({ scene: 'states', lang: 'zh', theme, density: 'default', width: '1280', height: '560' }),
        target: fixtureTarget,
        beforeShot: async (page) => {
          await waitFixture(page)
          await page.waitForFunction(() => document.querySelectorAll('[data-testid="fixture-grid"] [data-focused]').length === 1, null, { timeout: 5000 })
          const row = page.locator('[data-testid="fixture-grid"] [role="row"][data-row-id="row-00007"]')
          await row.hover()
        },
        metricsFn: focusMetrics,
        meta: { surface: 'external-fixture', scene: 'states', category: 'DG-C02', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, state: 'hover+selected+focus' },
      })
    }
  }
}

// 5) Sorted state (DG-B02, DG-B03)
for (const theme of officialThemes) {
  await capture({
    name: `grid-sorted__zh__${theme}__default__1440x900__price-asc`,
    url: fixtureUrl({ scene: 'sorted', lang: 'zh', theme, density: 'default', width: '960', height: '420' }),
    target: fixtureTarget,
    beforeShot: async (page) => {
      await waitFixture(page)
      await page.waitForFunction(() => document.querySelector('[data-testid="fixture-grid"] [role="columnheader"][data-column-id="price"]')?.getAttribute('aria-sort') === 'ascending', null, { timeout: 5000 })
    },
    metricsFn: focusMetrics,
    meta: { surface: 'external-fixture', scene: 'sorted', category: 'DG-B02/DG-B03', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, state: 'price-ascending' },
  })
}

// 6) Pinned left/right + horizontal scroll positions (DG-D05, DG-D06)
for (const theme of officialThemes) {
  for (const scroll of ['left', 'middle', 'right']) {
    await capture({
      name: `grid-pinned__zh__${theme}__default__1440x900__scroll-${scroll}`,
      url: fixtureUrl({ scene: 'pinned', lang: 'zh', theme, density: 'default', width: '1280', height: '560', scroll }),
      target: fixtureTarget,
      beforeShot: async (page) => {
        await waitFixture(page)
        await page.waitForFunction((mode) => {
          const viewport = document.querySelector('[data-testid="fixture-grid"] .x-data-grid-viewport')
          if (!viewport) return false
          const max = viewport.scrollWidth - viewport.clientWidth
          if (mode === 'left') return viewport.scrollLeft <= 1
          if (mode === 'right') return viewport.scrollLeft >= max - 2
          return Math.abs(viewport.scrollLeft - max / 2) <= 4
        }, scroll, { timeout: 5000 })
      },
      metricsFn: fixtureMetrics,
      meta: { surface: 'external-fixture', scene: 'pinned', category: 'DG-D05/DG-D06', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, state: `scroll-${scroll}` },
    })
  }
}

// 7) Real pointer drag resize and column reorder (DG-D01, DG-D03)
for (const theme of officialThemes) {
  await capture({
    name: `grid-resized-reordered__zh__${theme}__default__1440x900__after-drag`,
    url: fixtureUrl({ scene: 'resized', lang: 'zh', theme, density: 'default', width: '1280', height: '560' }),
    target: fixtureTarget,
    beforeShot: async (page) => {
      await waitFixture(page)
      const header = page.locator('[data-testid="fixture-grid"] [role="columnheader"][data-column-id="price"]')
      const handle = header.locator('.x-data-grid-resize-handle')
      const before = await header.boundingBox()
      const grip = await handle.boundingBox()
      if (!before || !grip) throw new Error('missing resize handle geometry')
      await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2)
      await page.mouse.down()
      await page.mouse.move(grip.x + grip.width / 2 + 60, grip.y + grip.height / 2, { steps: 10 })
      await page.mouse.up()
      await page.waitForFunction((targetWidth) => {
        const cell = document.querySelector('[data-testid="fixture-grid"] [role="columnheader"][data-column-id="price"]')
        return cell !== null && Math.abs(cell.getBoundingClientRect().width - targetWidth) < 3
      }, before.width + 60, { timeout: 5000 })
      // Reorder Name before Venue using real HTML5 drag where supported.
      let reordered = false
      try {
        const source = page.locator('[data-testid="fixture-grid"] [role="columnheader"][data-column-id="name"] .x-data-grid-header-label')
        const target = page.locator('[data-testid="fixture-grid"] [role="columnheader"][data-column-id="venue"]')
        await source.dragTo(target)
        await page.waitForFunction(() => {
          const state = window.__xuiFixture.getState?.() ?? window.__xuiFixture.getMetrics?.().state
          const order = state?.columnOrder ?? []
          return order.indexOf('name') > order.indexOf('status')
        }, null, { timeout: 3000 })
        reordered = true
      } catch {
        reordered = false
      }
      if (!reordered) {
        await page.evaluate(() => window.__xuiFixture.handle.moveColumn('name', 6))
        await page.waitForFunction(() => {
          const state = window.__xuiFixture.getState?.() ?? window.__xuiFixture.getMetrics?.().state
          const order = state?.columnOrder ?? []
          return order.indexOf('name') > order.indexOf('status')
        }, null, { timeout: 3000 })
        gaps.push({ item: 'real-drag-column-reorder', note: 'Playwright dragTo did not trigger HTML5 reorder in this run; fixture fallback called handle.moveColumn(6) and recorded it.' })
      }
      await settle(page)
    },
    metricsFn: async (page) => {
      const metrics = await fixtureMetrics(page)
      const extra = await page.evaluate(() => {
        const focused = document.querySelector('[data-testid="fixture-grid"] [data-focused]')
        return {
          focusedCell: focused === null ? null : { rowId: focused.getAttribute('data-row-id'), columnId: focused.getAttribute('data-column-id') },
          ariaSort: [...document.querySelectorAll('[data-testid="fixture-grid"] [role="columnheader"]')].map((el) => ({ id: el.getAttribute('data-column-id'), ariaSort: el.getAttribute('aria-sort') })),
        }
      })
      return { ...metrics, ...extra }
    },
    meta: { surface: 'external-fixture', scene: 'resized+reordered', category: 'DG-D01/DG-D03', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, state: 'after-drag-resize+reorder' },
  })
}

// 8) Empty states including ReactNode message (DG-A05)
for (const theme of officialThemes) {
  for (const custom of [false, true]) {
    await capture({
      name: `grid-empty__zh__${theme}__default__1440x900__${custom ? 'custom-node' : 'default-message'}`,
      url: fixtureUrl({ scene: 'empty', lang: 'zh', theme, density: 'default', width: '960', height: '420', ...(custom ? { emptyNode: '1' } : {}) }),
      target: fixtureTarget,
      beforeShot: waitFixture,
      metricsFn: fixtureMetrics,
      meta: { surface: 'external-fixture', scene: 'empty', category: 'DG-A05', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, state: custom ? 'custom-ReactNode' : 'default-emptyMessage' },
    })
  }
}

// 9) Realtime state, active and paused (DG-F01..F04 baseline snapshots)
for (const theme of officialThemes) {
  for (const rt of ['on', 'off']) {
    await capture({
      name: `grid-realtime__zh__${theme}__default__1440x900__${rt === 'on' ? 'running-250ms' : 'inactive'}`,
      url: fixtureUrl({ scene: 'realtime', lang: 'zh', theme, density: 'default', width: '960', height: '420', rows: '1000', ...(rt === 'off' ? { rt: 'off' } : {}) }),
      target: fixtureTarget,
      beforeShot: async (page) => {
        await waitFixture(page)
        if (rt === 'on') {
          await page.waitForFunction(() => (window.__xuiFixture?.store?.stats?.().ticks ?? 0) >= 2, null, { timeout: 5000 })
        }
        await settle(page)
      },
      metricsFn: async (page) => {
        const metrics = await fixtureMetrics(page)
        const firstRow = await page.locator('[data-testid="fixture-grid"] .x-data-grid-row[data-row-id="row-00000"]').innerText().catch(() => null)
        return { ...metrics, firstRowText: firstRow }
      },
      meta: { surface: 'external-fixture', scene: 'realtime', category: 'DG-F01/DG-F02/DG-F03', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: 'default', seed: 81, streamSeed: 424242, state: rt === 'on' ? 'running-250ms' : 'active-false' },
    })
  }
}

// 10) Default and explicit 24/28/32/40 rowHeight across both themes and all densities (DG-A03)
for (const theme of officialThemes) {
  for (const density of densities) {
    for (const rowHeight of ['default', '24', '28', '32', '40']) {
      await capture({
        name: `grid-rowheight__zh__${theme}__${density}__1440x900__rh-${rowHeight}`,
        url: fixtureUrl({ scene: 'basic', lang: 'zh', theme, density, width: '960', height: '420', ...(rowHeight === 'default' ? {} : { rowHeight }) }),
        target: fixtureTarget,
        beforeShot: waitFixture,
        metricsFn: fixtureMetrics,
        meta: { surface: 'external-fixture', scene: 'row-height', category: 'DG-A03', lang: 'zh', theme, density, viewportLabel: '1440x900', dpr: 1, rowHeightSetting: rowHeight, expectedRowHeight: rowHeight === 'default' ? 32 : Number(rowHeight), seed: 81, state: `rowHeight-${rowHeight}` },
      })
    }
  }
}

// 11) Narrow container widths 320/390/640/960/1440 (DG-A04)
for (const width of [320, 390, 640, 960, 1440]) {
  for (const theme of officialThemes) {
    await capture({
      name: `grid-width__zh__${theme}__default__${width}x800__container-${width}`,
      url: fixtureUrl({ scene: 'basic', lang: 'zh', theme, density: 'default', width: String(width), height: '420' }),
      contextOptions: { viewport: { width, height: 800 } },
      target: fixtureTarget,
      beforeShot: waitFixture,
      metricsFn: fixtureMetrics,
      meta: { surface: 'external-fixture', scene: 'container-width', category: 'DG-A04', lang: 'zh', theme, density: 'default', viewportLabel: `${width}x800`, dpr: 1, rowHeightSetting: 'default', seed: 81, state: `width-${width}px` },
    })
  }
}

// 12) Data sizes 0/1/10/10000/100000 and 100000 bottom reachability (DG-A05, DG-E01)
for (const rowCount of [0, 1, 10, 10000, 100000]) {
  for (const theme of officialThemes) {
    await capture({
      name: `grid-rows-${rowCount}__zh__${theme}__default__1440x900__top`,
      url: fixtureUrl({ scene: 'sizes', lang: 'zh', theme, density: 'default', width: '1280', height: '520', rows: String(rowCount), ...(rowCount >= 10000 ? { rowHeight: '28' } : {}) }),
      target: fixtureTarget,
      beforeShot: waitFixture,
      metricsFn: fixtureMetrics,
      meta: { surface: 'external-fixture', scene: 'data-size', category: 'DG-A05/DG-E01', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: rowCount >= 10000 ? '28' : 'default', rowCount, seed: 81, state: 'top' },
    })
  }
}
for (const theme of officialThemes) {
  await capture({
    name: `grid-rows-100000__zh__${theme}__default__1440x900__bottom`,
    url: fixtureUrl({ scene: 'sizes', lang: 'zh', theme, density: 'default', width: '1280', height: '520', rows: '100000', rowHeight: '28' }),
    target: fixtureTarget,
    beforeShot: async (page) => {
      await waitFixture(page)
      await page.evaluate(() => {
        const viewport = document.querySelector('[data-testid="fixture-grid"] .x-data-grid-viewport')
        if (viewport) viewport.scrollTop = viewport.scrollHeight
      })
      await page.waitForTimeout(150)
      await page.waitForFunction(() => document.querySelector('[data-testid="fixture-grid"] [data-row-id="row-99999"]') !== null, null, { timeout: 10000 })
    },
    metricsFn: fixtureMetrics,
    meta: { surface: 'external-fixture', scene: 'data-size', category: 'DG-A05/DG-E01', lang: 'zh', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, rowHeightSetting: '28', rowCount: 100000, seed: 81, state: 'bottom-last-row' },
  })
}

// 13) Existing docs DataGrid page (real consumer): bilingual x theme x density
for (const lang of ['zh', 'en']) {
  for (const theme of officialThemes) {
    for (const density of densities) {
      const route = lang === 'zh' ? '/components/data-grid/' : '/en/components/data-grid/'
      await capture({
        name: `docs-data-grid-page__${lang}__${theme}__${density}__1440x900__full`,
        url: `${DOCS}${route}`,
        contextOptions: {},
        init: ({ theme, density, lang }) => {
          localStorage.setItem('x-docs-theme', theme)
          localStorage.setItem('x-docs-density', density)
          localStorage.setItem('x-docs-lang', lang)
        },
        beforeShot: async (page) => {
          await page.locator('h1').first().waitFor({ timeout: 15000 })
        },
        fullPage: true,
        meta: { surface: 'docs-site', scene: 'docs-data-grid-page', category: 'A/DG-A01..DG-F04-baseline', lang, theme, density, viewportLabel: '1440x900', dpr: 1, seed: 81, state: 'full-page-default' },
        metricsFn: async (page) => {
          const ids = await page.evaluate(() => [...document.querySelectorAll('[data-testid^="docs-example-data-grid-"]')].map((el) => el.getAttribute('data-testid')))
          return { ...(await genericMetrics(page)), examples: ids, pageOverflow: await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth })) }
        },
      })
    }
  }
}
for (const lang of ['zh', 'en']) {
  const route = lang === 'zh' ? '/components/data-grid/' : '/en/components/data-grid/'
  await capture({
    name: `docs-data-grid-page__${lang}__trading-dark__default__390x844__full`,
    url: `${DOCS}${route}`,
    contextOptions: { viewport: { width: 390, height: 844 } },
    init: ({ theme, density, lang }) => {
      localStorage.setItem('x-docs-theme', theme)
      localStorage.setItem('x-docs-density', density)
      localStorage.setItem('x-docs-lang', lang)
    },
    beforeShot: async (page) => { await page.locator('h1').first().waitFor({ timeout: 15000 }) },
    fullPage: true,
    meta: { surface: 'docs-site', scene: 'docs-data-grid-page-narrow', category: 'DG-A04', lang, theme: 'trading-dark', density: 'default', viewportLabel: '390x844', dpr: 1, seed: 81, state: 'narrow-full-page' },
    metricsFn: async (page) => ({ ...(await genericMetrics(page)), pageOverflow: await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth })) }),
  })
}

// 14) Existing design-system workbench real DataGrid
for (const theme of officialThemes) {
  for (const density of densities) {
    await capture({
      name: `docs-workbench-grid__zh__${theme}__${density}__1440x900__state`,
      url: `${DOCS}/design-system/`,
      init: ({ theme, density }) => {
        localStorage.setItem('x-docs-theme', theme)
        localStorage.setItem('x-docs-density', density)
        localStorage.setItem('x-docs-lang', 'zh')
      },
      target: page => page.getByTestId('workbench'),
      beforeShot: async (page) => {
        await page.getByTestId('workbench').waitFor({ timeout: 15000 })
        await page.getByTestId('workbench').scrollIntoViewIfNeeded()
      },
      metricsFn: async (page) => ({ ...(await genericMetrics(page)) }),
      meta: { surface: 'docs-site', scene: 'design-system-workbench', category: 'DG-A07-real-consumer', lang: 'zh', theme, density, viewportLabel: '1440x900', dpr: 1, seed: 81, state: 'default' },
    })
  }
}

// 15) Existing vite-react fixture probe (real consumer, 1000 rows + realtime grid)
for (const theme of officialThemes) {
  await capture({
    name: `vite-react-fixture-datagrid__en__${theme}__default__1440x900__state`,
    url: `${VITE_FIXTURE}/?theme=${theme}`,
    target: page => page.getByTestId('data-grid-probe'),
    beforeShot: async (page) => {
      await page.getByTestId('data-grid-probe').waitFor({ timeout: 15000 })
      await page.getByTestId('data-grid-probe').scrollIntoViewIfNeeded()
    },
    metricsFn: async (page) => ({ ...(await genericMetrics(page)), mountedRows: await page.locator('[data-testid="data-grid"] .x-data-grid-row').count(), subscriptionCount: await page.getByTestId('subscription-count').textContent().catch(() => null) }),
    meta: { surface: 'vite-react-fixture', scene: 'existing-datagrid-probe', category: 'DG-A07/DG-F01-real-consumer', lang: 'en', theme, density: 'default', viewportLabel: '1440x900', dpr: 1, seed: 81, state: 'default' },
  })
}
await capture({
  name: 'vite-react-fixture-datagrid__en__trading-dark__default__1440x900__empty',
  url: `${VITE_FIXTURE}/?theme=trading-dark&empty=1`,
  target: page => page.getByTestId('data-grid-probe'),
  beforeShot: async (page) => {
    await page.getByTestId('data-grid-probe').waitFor({ timeout: 15000 })
    await page.getByTestId('data-grid-probe').scrollIntoViewIfNeeded()
  },
  metricsFn: async (page) => ({ ...(await genericMetrics(page)) }),
  meta: { surface: 'vite-react-fixture', scene: 'existing-datagrid-probe-empty', category: 'DG-A05-real-consumer', lang: 'en', theme: 'trading-dark', density: 'default', viewportLabel: '1440x900', dpr: 1, seed: 81, state: 'empty' },
})

await browser.close()
const manifest = {
  generatedAt: new Date().toISOString(),
  sourceSha: sha,
  fixtureVersion: JSON.parse(readFileSync(`${process.env.X_FIXTURE_DIST ?? `${EVIDENCE_ROOT}/fixture-dist`}/build-manifest.json`, 'utf8')),
  environment: { platform: `${platform()} ${release()}`, node: process.version, browser: browserVersion },
  images,
  failures,
  gaps,
}
writeFileSync(`${OUT}/grid-manifest.json`, JSON.stringify(manifest, null, 2))
console.log(`DONE images=${images.length} failures=${failures.length} gaps=${gaps.length}`)
if (failures.length > 0) process.exitCode = 2
