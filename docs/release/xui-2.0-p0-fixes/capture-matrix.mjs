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
 * Options:
 *   --fullpage home|both  fullpage mode routes (default both; use home for 039f577)
 *   --merge               merge captured files into an existing manifest by filename
 *
 * Routes and scenes:
 * - core: /components/{button,input,select,dialog,alert-dialog,data-grid}/ at 1440×900
 * - workbench: /design-system/ and /en/design-system/ at 1440×900, 1280×800,
 *   390/320 open Dialog/Select, filtered-empty, two-row selected
 * - fullpage: / and/or /design-system/ full page at 1440×900 in both themes
 * - states: #controls overview plus per-state crops at every theme × density;
 *   hover/pressed/focus-visible/disabled/invalid/loading are really triggered and
 *   asserted before the screenshot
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
const fullpageRoutes = args.fullpage === 'home' ? ['home-fullpage'] : ['home-fullpage', 'design-system-fullpage']
const merge = args.merge !== undefined
if (!out || !prefix) {
  console.error('--out and --prefix are required')
  process.exit(1)
}
mkdirSync(out, { recursive: true })

const existing = new Map()
let sequence = 0
if (merge) {
  try {
    const previous = JSON.parse(readFileSync(`${out}/manifest.json`, 'utf8'))
    for (const image of previous.images ?? []) {
      existing.set(image.file, image)
      sequence = Math.max(sequence, image.order ?? 0)
    }
  } catch {
    // No previous manifest: start a fresh one.
  }
}
const images = []

const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`
const themes = ['trading-dark', 'trading-light']
const densities = ['compact', 'default', 'comfortable']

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
  const file = `${prefix}__${meta.name}.png`
  const path = `${out}/${file}`
  const options = { path, animations: 'disabled', caret: 'hide' }
  if (target === null) {
    await page.screenshot({ ...options, fullPage })
  } else if (meta.padding !== undefined) {
    await target.waitFor()
    await target.scrollIntoViewIfNeeded()
    const box = await target.boundingBox()
    if (box === null) throw new Error(`${meta.name}: no bounding box for padded crop`)
    const padding = meta.padding
    await page.screenshot({
      ...options,
      clip: {
        x: Math.max(0, box.x - padding),
        y: Math.max(0, box.y - padding),
        width: box.width + padding * 2,
        height: box.height + padding * 2,
      },
    })
  } else {
    await target.waitFor()
    await target.screenshot(options)
  }
  const { width, height } = pngSize(path)
  const bytes = statSync(path).size
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex')
  const previous = existing.get(file)
  const order = previous?.order ?? ++sequence
  const entry = {
    order,
    file,
    scene: meta.scene,
    route: meta.route,
    theme: meta.theme,
    density: meta.density,
    viewport: meta.viewport,
    state: meta.state,
    checks: meta.checks ?? [],
    lang: meta.lang ?? 'zh',
    width,
    height,
    bytes,
    sha256: digest,
  }
  existing.set(file, entry)
  const index = images.findIndex((image) => image.file === file)
  if (index === -1) images.push(entry)
  else images[index] = entry
  sequence = Math.max(sequence, order)
}

async function assertState(locator, label, check) {
  const result = await check(locator)
  if (!result.ok) throw new Error(`${label} was not triggered: ${result.detail}`)
  return `${label}: ${result.detail}`
}

async function focusWithKeyboard(page, locator, label, maxTabs = 180) {
  for (let tab = 0; tab < maxTabs; tab += 1) {
    await page.keyboard.press('Tab')
    if (await locator.evaluate((element) => element === document.activeElement)) break
  }
  const active = await locator.evaluate((element) => element === document.activeElement)
  if (!active) throw new Error(`${label}: keyboard focus did not reach the target`)
  const focusVisible = await locator.evaluate((element) => element.matches(':focus-visible'))
  if (!focusVisible) throw new Error(`${label}: target is focused but does not match :focus-visible`)
  return `${label}: keyboard Tab focus; activeElement matches; :focus-visible true`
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
  const routes = [
    ['home-fullpage', '/'],
    ['design-system-fullpage', '/design-system/'],
  ].filter(([scene]) => fullpageRoutes.includes(scene))
  for (const theme of themes) {
    for (const [scene, route] of routes) {
      const { context, page } = await open(theme, 'default')
      await page.goto(base + route)
      await settle(page)
      await shot(page, { name: `${scene}__${theme}__default__1440x900__full`, scene, route, theme, density: 'default', viewport: '1440x900', state: 'full-page', checks: [`route ${route} rendered; document.fonts.ready`] }, true)
      await context.close()
    }
  }
}

async function states() {
  const route = '/design-system/'
  const viewport = '1440x900'
  for (const theme of themes) {
    for (const density of densities) {
      const { context, page } = await open(theme, density)
      await page.goto(base + route)
      await settle(page)
      await page.locator('#controls').scrollIntoViewIfNeeded()
      const meta = (name, state, checks) => ({
        name: `state__${name}__${theme}__${density}__${viewport}__${state}`,
        scene: `state-${name}`,
        route,
        theme,
        density,
        viewport,
        state,
        checks,
      })

      await shot(
        page,
        meta('controls-overview', 'default-disabled-loading-invalid-readonly-long', [
          'overview: static default, disabled, loading, invalid, readonly and long-text controls are in frame',
          'overview does not claim hover, focus-visible or pressed; those are the per-state crops below',
        ]),
        false,
        page.locator('#controls'),
      )

      const primary = page.getByTestId('primary-button')
      await primary.scrollIntoViewIfNeeded()
      const defaultStyle = await primary.evaluate((element) => {
        const style = getComputedStyle(element)
        return { background: style.backgroundColor, color: style.color }
      })
      await shot(
        page,
        meta('button-primary', 'default', [
          `static default background ${defaultStyle.background}`,
        ]),
        false,
        primary,
      )

      // Keyboard first: :focus-visible must come from a keyboard interaction.
      const focusCheck = await focusWithKeyboard(page, primary, 'button focus-visible')
      const focusStyle = await primary.evaluate((element) => {
        const style = getComputedStyle(element)
        return { outlineWidth: style.outlineWidth, outlineStyle: style.outlineStyle, boxShadow: style.boxShadow }
      })
      if (focusStyle.outlineStyle === 'none' && focusStyle.boxShadow === 'none') {
        throw new Error('button focus-visible has no visible outline or shadow')
      }
      await shot(
        page,
        { ...meta('button-primary', 'focus-visible', [
          focusCheck,
          `outline ${focusStyle.outlineWidth} ${focusStyle.outlineStyle}; box-shadow ${focusStyle.boxShadow}`,
        ]), padding: 6 },
        false,
        primary,
      )

      await primary.hover()
      await page.waitForTimeout(200)
      const hoverCheck = await assertState(primary, 'button hover', async (element) => {
        const hovered = await element.evaluate((node) => node.matches(':hover'))
        const background = await element.evaluate((node) => getComputedStyle(node).backgroundColor)
        return {
          ok: hovered && background !== defaultStyle.background,
          detail: `matches(:hover)=${hovered}; background ${defaultStyle.background} -> ${background}`,
        }
      })
      await shot(page, meta('button-primary', 'hover', [hoverCheck]), false, primary)

      const box = await primary.boundingBox()
      if (box === null) throw new Error('primary button has no bounding box')
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await page.waitForTimeout(100)
      const pressedCheck = await assertState(primary, 'button pressed', async (element) => {
        const active = await element.evaluate((node) => node.matches(':active'))
        const background = await element.evaluate((node) => getComputedStyle(node).backgroundColor)
        return { ok: active, detail: `matches(:active)=${active}; background ${background}` }
      })
      await shot(page, meta('button-primary', 'pressed', [pressedCheck]), false, primary)
      await page.mouse.up()

      const disabledButton = page.getByTestId('disabled-button')
      const disabledButtonCheck = await assertState(disabledButton, 'button disabled', async (element) => {
        const disabled = await element.evaluate((node) => node.disabled === true)
        const style = await element.evaluate((node) => {
          const computed = getComputedStyle(node)
          return { opacity: computed.opacity, cursor: computed.cursor }
        })
        return {
          ok: disabled && style.opacity === '0.7' && style.cursor === 'not-allowed',
          detail: `disabled=${disabled}; opacity ${style.opacity}; cursor ${style.cursor}`,
        }
      })
      await shot(
        page,
        meta('button-primary', 'disabled', [disabledButtonCheck]),
        false,
        disabledButton,
      )

      const loadingButton = page.getByTestId('loading-button')
      const loadingCheck = await assertState(loadingButton, 'button loading', async (element) => {
        const busy = await element.evaluate((node) => node.getAttribute('aria-busy') === 'true')
        const loading = await element.evaluate((node) => node.hasAttribute('data-loading'))
        return { ok: busy && loading, detail: `aria-busy=${busy}; data-loading=${loading}` }
      })
      await shot(page, meta('button-primary', 'loading', [loadingCheck]), false, loadingButton)

      const longInput = page.getByTestId('long-input')
      await longInput.scrollIntoViewIfNeeded()
      const inputFocusCheck = await focusWithKeyboard(page, longInput, 'input focus-visible')
      const inputFocusStyle = await longInput.evaluate((element) => {
        const style = getComputedStyle(element)
        return { outlineWidth: style.outlineWidth, outlineStyle: style.outlineStyle, boxShadow: style.boxShadow }
      })
      await shot(
        page,
        { ...meta('input-long', 'focus-visible', [
          inputFocusCheck,
          `outline ${inputFocusStyle.outlineWidth} ${inputFocusStyle.outlineStyle}; box-shadow ${inputFocusStyle.boxShadow}`,
        ]), padding: 6 },
        false,
        longInput,
      )

      const longBorder = await longInput.evaluate((element) => getComputedStyle(element).borderTopColor)
      const invalidInput = page.getByTestId('invalid-input')
      const invalidCheck = await assertState(invalidInput, 'input invalid', async (element) => {
        const invalid = await element.evaluate((node) => node.getAttribute('aria-invalid') === 'true')
        const border = await element.evaluate((node) => getComputedStyle(node).borderTopColor)
        return {
          ok: invalid && border !== longBorder,
          detail: `aria-invalid=${invalid}; border ${longBorder} -> ${border}`,
        }
      })
      await shot(page, meta('input-invalid', 'invalid', [invalidCheck]), false, invalidInput)

      const disabledInput = page.getByTestId('disabled-input')
      const disabledInputCheck = await assertState(disabledInput, 'input disabled', async (element) => {
        const disabled = await element.evaluate((node) => node.disabled === true)
        const cursor = await element.evaluate((node) => getComputedStyle(node).cursor)
        return { ok: disabled && cursor === 'not-allowed', detail: `disabled=${disabled}; cursor ${cursor}` }
      })
      await shot(page, meta('input-disabled', 'disabled', [disabledInputCheck]), false, disabledInput)

      const readonlyInput = page.getByTestId('readonly-input')
      const readonlyCheck = await assertState(readonlyInput, 'input readonly', async (element) => {
        const readonly = await element.evaluate((node) => node.readOnly === true)
        return { ok: readonly, detail: `readOnly=${readonly}` }
      })
      await shot(page, meta('input-readonly', 'readonly', [readonlyCheck]), false, readonlyInput)

      const disabledCheckbox = page.getByTestId('disabled-checkbox')
      const checkboxCheck = await assertState(disabledCheckbox, 'checkbox disabled', async (element) => {
        const disabled = await element.evaluate((node) => node.disabled === true)
        return { ok: disabled, detail: `disabled=${disabled}` }
      })
      await shot(page, meta('checkbox', 'disabled', [checkboxCheck]), false, disabledCheckbox)

      const select = page.locator('#controls').getByRole('combobox', { name: '交易场所' })
      await select.scrollIntoViewIfNeeded()
      await select.click()
      const listbox = page.getByRole('listbox')
      await listbox.waitFor()
      const selectCheck = await assertState(listbox, 'select open', async (element) => {
        const visible = await element.isVisible()
        const options = await element.getByRole('option').count()
        return { ok: visible && options > 0, detail: `visible=${visible}; options=${options}` }
      })
      await shot(page, meta('select-long-option', 'open', [selectCheck]), false, listbox)
      await context.close()
    }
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

const finalImages = (merge ? [...existing.values()] : images).sort(
  (a, b) => a.order - b.order || a.file.localeCompare(b.file),
)
const manifest = {
  sha,
  role,
  browser: browserVersion,
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
  capturedAt: new Date().toISOString().slice(0, 10),
  base,
  mode,
  fullpageRoutes,
  images: finalImages,
}
writeFileSync(`${out}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n')
writeFileSync(
  `${out}/SHA256SUMS`,
  finalImages.map((image) => `${image.sha256}  ${image.file}`).join('\n') + '\n',
)
console.log(`${finalImages.length} images -> ${out}`)
