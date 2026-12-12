#!/usr/bin/env node
/*
 * Reproducible capture matrix for the P0 review fixes.
 *
 * Usage:
 *   pnpm docs:build
 *   pnpm docs:preview            # serves http://127.0.0.1:4190
 *   pnpm exec node docs/release/xui-2.0-p0-fixes/capture-matrix.mjs \
 *     --base http://127.0.0.1:4190 \
 *     --out docs/release/xui-2.0-p0-fixes/after-<sha> \
 *     --prefix after-<sha> \
 *     --sha <sha> \
 *     --mode all
 *
 * Modes: core | workbench | fullpage | states | selected-scroll | evidence | all
 * (`evidence` and `all` capture the complete set; use one mode for a targeted rerun)
 *
 * Routes and scenes:
 * - core: /components/{button,input,select,dialog,alert-dialog,data-grid}/ at 1440×900
 * - workbench: /design-system/ and /en/design-system/ at 1440×900, 1280×800,
 *   390/320 open Dialog/Select, filtered-empty, two-row selected
 * - fullpage: / and /design-system/ full page at 1440×900 in both themes
 * - states: #controls per theme × density, plus per-state crops at default
 * - selected-scroll: 320/390, two selected rows, focus outside, scrollLeft 0 → 200
 *
 * Environment: Playwright Chromium 1.55.0, DPR 1, reduced-motion reduce,
 * bundled Noto Sans SC, animations disabled. The manifest records the route,
 * theme, density, viewport, state and SHA-256 for every image.
 */
import { chromium } from '@playwright/test'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const base = args.base ?? 'http://127.0.0.1:4190'
const out = args.out
const prefix = args.prefix
const mode = args.mode ?? 'all'
const sha = args.sha ?? 'unknown'
const role = args.role ?? 'P0 review fixes'
if (!out || !prefix) {
  console.error('--out and --prefix are required')
  process.exit(1)
}
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`
const themes = ['trading-dark', 'trading-light']
const densities = ['compact', 'default', 'comfortable']
const images = []
let sequence = 0

async function open(theme, density, width = 1440, height = 900, lang = 'zh') {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  })
  await context.addInitScript(
    ({ theme, density, lang }) => {
      localStorage.setItem('x-docs-theme', theme)
      localStorage.setItem('x-docs-density', density)
      localStorage.setItem('x-docs-lang', lang)
    },
    { theme, density, lang },
  )
  const page = await context.newPage()
  return { context, page }
}

async function settle(page) {
  await page.waitForLoadState('load')
  await page.locator('h1').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}

function pngSize(path) {
  const buffer = readFileSync(path)
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

async function shot(page, meta, fullPage = false, target = null) {
  sequence += 1
  const file = `${prefix}__${meta.name}.png`
  const path = `${out}/${file}`
  const options = { path, animations: 'disabled', caret: 'hide' }
  if (target === null) {
    await page.screenshot({ ...options, fullPage })
  } else {
    await target.waitFor()
    await target.screenshot(options)
  }
  const { width, height } = pngSize(path)
  const bytes = statSync(path).size
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex')
  images.push({
    order: sequence,
    file,
    scene: meta.scene,
    route: meta.route,
    theme: meta.theme,
    density: meta.density,
    viewport: meta.viewport,
    state: meta.state,
    lang: meta.lang ?? 'zh',
    width,
    height,
    bytes,
    sha256: digest,
  })
}

async function core() {
  const pages = [
    ['button', '/components/button/'],
    ['input', '/components/input/'],
    ['select', '/components/select/'],
    ['dialog', '/components/dialog/'],
    ['alert-dialog', '/components/alert-dialog/'],
    ['data-grid', '/components/data-grid/'],
  ]
  for (const theme of themes) {
    for (const [slug, route] of pages) {
      const { context, page } = await open(theme, 'default')
      await page.goto(base + route)
      await settle(page)
      await shot(page, { name: `${slug}__${theme}__default__1440x900__full`, scene: slug, route, theme, density: 'default', viewport: '1440x900', state: 'full' }, true)
      await context.close()
    }
    const { context, page } = await open(theme, 'default')
    await page.goto(base + '/components/alert-dialog/')
    await settle(page)
    await page.locator('[data-testid="docs-example-alert-dialog-basic"] button').first().click()
    await page.getByRole('alertdialog').waitFor()
    await shot(page, { name: `alert-dialog__${theme}__default__1440x900__open`, scene: 'alert-dialog', route: '/components/alert-dialog/', theme, density: 'default', viewport: '1440x900', state: 'open' })
    await context.close()
  }
}

async function workbench() {
  for (const lang of ['zh', 'en']) {
    const route = lang === 'zh' ? '/design-system/' : '/en/design-system/'
    const suffix = lang === 'zh' ? '' : '-en'
    for (const theme of themes) {
      for (const density of densities) {
        const { context, page } = await open(theme, density, 1440, 900, lang)
        await page.goto(base + route)
        await settle(page)
        await page.locator('#workbench').scrollIntoViewIfNeeded()
        await shot(page, { name: `workbench${suffix}__${theme}__${density}__1440x900__full`, scene: `workbench-element${suffix}`, route, theme, density, viewport: '1440x900', state: 'full', lang }, false, page.locator('#workbench'))
        await context.close()
      }

      const { context, page } = await open(theme, 'default', 1280, 800, lang)
      await page.goto(base + route)
      await settle(page)
      await page.locator('#workbench').scrollIntoViewIfNeeded()
      await shot(page, { name: `workbench${suffix}__${theme}__default__1280x800__full`, scene: `workbench-element${suffix}`, route, theme, density: 'default', viewport: '1280x800', state: 'full', lang }, false, page.locator('#workbench'))
      await context.close()

      const empty = await open(theme, 'default', 1440, 900, lang)
      await empty.page.goto(base + route)
      await settle(empty.page)
      await empty.page.locator('.ds-workbench-tools .x-input').fill('ZZZZ_DOES_NOT_EXIST')
      await empty.page.waitForTimeout(200)
      await shot(empty.page, { name: `workbench-filter-empty${suffix}__${theme}__default__1440x900__filtered`, scene: `workbench-filter-empty${suffix}`, route, theme, density: 'default', viewport: '1440x900', state: 'filtered-empty', lang }, false, empty.page.locator('#workbench'))
      await empty.context.close()

      const selected = await open(theme, 'default', 1440, 900, lang)
      await selected.page.goto(base + route)
      await settle(selected.page)
      await selected.page.locator('#workbench').scrollIntoViewIfNeeded()
      await selected.page.locator('.x-data-grid-row').first().click()
      await selected.page.locator('.ds-workbench-tools .x-input').focus()
      await shot(selected.page, { name: `workbench-selected${suffix}__${theme}__default__1440x900__selected`, scene: `workbench-selected${suffix}`, route, theme, density: 'default', viewport: '1440x900', state: 'one-row-selected-focus-outside', lang }, false, selected.page.locator('#workbench'))
      await selected.context.close()
    }
  }

  for (const theme of themes) {
    for (const width of [320, 390]) {
      const viewport = `${width}x844`
      const dialog = await open(theme, 'default', width, 844)
      await dialog.page.goto(base + '/design-system/')
      await settle(dialog.page)
      await dialog.page.locator('#overlays .x-dialog-trigger').click()
      await dialog.page.getByRole('dialog').waitFor()
      await shot(dialog.page, { name: `design-system-dialog-open__${theme}__default__${viewport}__open`, scene: 'design-system-dialog-open', route: '/design-system/', theme, density: 'default', viewport, state: 'dialog-open' })
      await dialog.context.close()

      const select = await open(theme, 'default', width, 844)
      await select.page.goto(base + '/design-system/')
      await settle(select.page)
      const venue = select.page.locator('.ds-workbench-tools .x-select-trigger')
      await venue.scrollIntoViewIfNeeded()
      await venue.click()
      await select.page.getByRole('listbox').waitFor()
      await shot(select.page, { name: `design-system-select-open__${theme}__default__${viewport}__open`, scene: 'design-system-select-open', route: '/design-system/', theme, density: 'default', viewport, state: 'select-open' })
      await select.context.close()
    }
  }
}

async function fullpage() {
  for (const theme of themes) {
    for (const [scene, route] of [
      ['home-fullpage', '/'],
      ['design-system-fullpage', '/design-system/'],
    ]) {
      const { context, page } = await open(theme, 'default')
      await page.goto(base + route)
      await settle(page)
      await shot(page, { name: `${scene}__${theme}__default__1440x900__full`, scene, route, theme, density: 'default', viewport: '1440x900', state: 'full-page' }, true)
      await context.close()
    }
  }
}

async function states() {
  for (const theme of themes) {
    for (const density of densities) {
      const { context, page } = await open(theme, density)
      await page.goto(base + '/design-system/')
      await settle(page)
      await page.locator('#controls').scrollIntoViewIfNeeded()
      await shot(page, { name: `controls-states__${theme}__${density}__1440x900__all`, scene: 'controls-states', route: '/design-system/', theme, density, viewport: '1440x900', state: 'default-hover-pressed-disabled-invalid-loading' }, false, page.locator('#controls'))
      await context.close()
    }

    const { context, page } = await open(theme, 'default')
    await page.goto(base + '/design-system/')
    await settle(page)
    const route = '/design-system/'
    const meta = (name, state) => ({ name: `state__${name}__${theme}__default__1440x900__${state}`, scene: `state-${name}`, route, theme, density: 'default', viewport: '1440x900', state })

    const primary = page.getByTestId('primary-button')
    await primary.scrollIntoViewIfNeeded()
    await shot(page, meta('button-primary', 'default'), false, primary)
    await primary.hover()
    await page.waitForTimeout(200)
    await shot(page, meta('button-primary', 'hover'), false, primary)
    const box = await primary.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.waitForTimeout(100)
    await shot(page, meta('button-primary', 'pressed'), false, primary)
    await page.mouse.up()
    await primary.focus()
    await shot(page, meta('button-primary', 'focus'), false, primary)
    await shot(page, meta('button-primary', 'disabled'), false, page.getByTestId('disabled-button'))
    await shot(page, meta('button-primary', 'loading'), false, page.getByTestId('loading-button'))

    const longInput = page.getByTestId('long-input')
    await longInput.scrollIntoViewIfNeeded()
    await longInput.focus()
    await shot(page, meta('input-long', 'focus'), false, longInput)
    await shot(page, meta('input-invalid', 'invalid'), false, page.getByTestId('invalid-input'))
    await shot(page, meta('input-disabled', 'disabled'), false, page.getByTestId('disabled-input'))
    await shot(page, meta('input-readonly', 'readonly'), false, page.getByTestId('readonly-input'))
    await shot(page, meta('checkbox', 'disabled'), false, page.getByTestId('disabled-checkbox'))

    const select = page.locator('#controls').getByRole('combobox', { name: '交易场所' })
    await select.scrollIntoViewIfNeeded()
    await select.click()
    const listbox = page.getByRole('listbox')
    await listbox.waitFor()
    await shot(page, meta('select-long-option', 'open'), false, listbox)
    await context.close()
  }
}

async function selectedScroll() {
  for (const theme of themes) {
    for (const width of [320, 390]) {
      const viewport = `${width}x844`
      const { context, page } = await open(theme, 'default', width, 844)
      await page.goto(base + '/design-system/')
      await settle(page)
      await page.locator('#workbench').scrollIntoViewIfNeeded()
      const rows = page.locator('.x-data-grid-row')
      const first = rows.first()
      const second = rows.nth(1)
      await first.click()
      await second.click()
      await page.locator('.ds-workbench-tools .x-input').focus()
      const scroll = page.locator('.x-data-grid-viewport')
      await scroll.evaluate((element) => {
        element.scrollLeft = 0
      })
      await shot(page, { name: `workbench-selected-scroll__${theme}__default__${viewport}__start`, scene: 'workbench-selected-scroll', route: '/design-system/', theme, density: 'default', viewport, state: 'two-selected-focus-outside-scroll-start' }, false, page.locator('#workbench'))
      await scroll.evaluate((element) => {
        element.scrollLeft = 200
      })
      await page.waitForTimeout(100)
      await shot(page, { name: `workbench-selected-scroll__${theme}__default__${viewport}__end`, scene: 'workbench-selected-scroll', route: '/design-system/', theme, density: 'default', viewport, state: 'two-selected-focus-outside-scroll-end' }, false, page.locator('#workbench'))
      await shot(page, { name: `workbench-selected-grid__${theme}__default__${viewport}__end`, scene: 'workbench-selected-grid', route: '/design-system/', theme, density: 'default', viewport, state: 'two-selected-focus-outside-scroll-end' }, false, scroll)
      await context.close()
    }
  }
}

const run = (name) => mode === 'all' || mode === 'evidence' || mode === name
if (run('core')) await core()
if (run('workbench')) await workbench()
if (run('fullpage')) await fullpage()
if (run('states')) await states()
if (run('selected-scroll')) await selectedScroll()
await browser.close()

const manifest = {
  sha,
  role,
  browser: browserVersion,
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
  capturedAt: new Date().toISOString().slice(0, 10),
  base,
  mode,
  images,
}
writeFileSync(`${out}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n')
writeFileSync(
  `${out}/SHA256SUMS`,
  images.map((image) => `${image.sha256}  ${image.file}`).join('\n') + '\n',
)
console.log(`${images.length} images -> ${out}`)
