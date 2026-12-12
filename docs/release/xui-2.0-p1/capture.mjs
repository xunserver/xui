#!/usr/bin/env node
/*
 * Reproducible P1 (#78) capture matrix for the 18 basic action/form components.
 *
 * Usage:
 *   pnpm docs:build
 *   pnpm --filter @xunserver/xui-docs exec vite preview \
 *     --host 127.0.0.1 --port 43210 --strictPort
 *   node docs/release/xui-2.0-p1/capture.mjs \
 *     --base http://127.0.0.1:43210 \
 *     --out docs/release/xui-2.0-p1/before-6dc9176 \
 *     --prefix before-6dc9176 \
 *     --sha 6dc9176 --mode before
 *
 * Modes: before | after | pairs | demos | all
 *   before  component example crops, component pages, overlay open states,
 *           design-system #controls and full page (scenes that exist at 6dc9176)
 *   after   all of `before` plus the three P1 composition demos and the P1 matrix
 *   pairs   the stable example crops only (fast rerun)
 *   demos   the three P1 composition examples only
 *
 * Environment: Playwright Chromium, DPR 1, reducedMotion: reduce, animations
 * disabled, bundled Noto Sans SC from the docs build. Every image is recorded in
 * manifest.json with route, theme, density, viewport, state, language, size,
 * bytes and SHA-256.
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
const base = args.base ?? 'http://127.0.0.1:43210'
const out = args.out
const prefix = args.prefix
const sha = args.sha ?? 'unknown'
const mode = args.mode ?? 'all'
if (!out || !prefix) {
  console.error('--out and --prefix are required')
  process.exit(1)
}
mkdirSync(out, { recursive: true })

const themes = ['trading-dark', 'trading-light']
const densities = ['compact', 'default', 'comfortable']

const COMPONENTS = [
  ['button', 'variants'],
  ['icon-button', 'states'],
  ['button-group', 'basic'],
  ['toggle', 'states'],
  ['toggle-group', 'multiple'],
  ['input', 'states'],
  ['input-group', 'basic'],
  ['field', 'validation'],
  ['textarea', 'states'],
  ['number-field', 'states'],
  ['checkbox', 'states'],
  ['radio-group', 'states'],
  ['switch', 'states'],
  ['select', 'controlled'],
  ['native-select', 'states'],
  ['combobox', 'basic'],
  ['calendar', 'basic'],
  ['date-picker', 'basic'],
]

const images = []

const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`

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
  const entry = {
    order: images.length + 1,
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
  images.push(entry)
  return entry
}

function meta(name, scene, route, theme, density, viewport, state = 'full', lang = 'zh', checks = []) {
  return { name, scene, route, theme, density, viewport, state, lang, checks }
}

async function captureExampleCrops() {
  for (const theme of themes) {
    for (const [slug, example] of COMPONENTS) {
      const route = `/components/${slug}/`
      const { context, page } = await open(theme, 'default')
      await page.goto(base + route)
      await settle(page)
      const target = page.getByTestId(`example-${slug}-${example}`)
      await target.waitFor()
      const checks = []
      const rect = await target.evaluate((element) => {
        const box = element.getBoundingClientRect()
        return { width: box.width, height: box.height }
      })
      checks.push(`example visible: ${Math.round(rect.width)}x${Math.round(rect.height)}`)
      await shot(
        page,
        meta(
          `${slug}-example__${theme}__default__1440x900__state`,
          `${slug}-example`,
          route,
          theme,
          'default',
          '1440x900',
          'state',
          'en',
          checks,
        ),
        false,
        target,
      )
      await context.close()
    }
  }
}

async function captureComponentPages() {
  for (const theme of themes) {
    for (const [slug] of COMPONENTS) {
      const route = `/components/${slug}/`
      const { context, page } = await open(theme, 'default')
      await page.goto(base + route)
      await settle(page)
      await shot(
        page,
        meta(`${slug}__${theme}__default__1440x900__full`, slug, route, theme, 'default', '1440x900', 'full', 'en'),
        true,
      )
      await context.close()
    }
  }
}

async function captureOverlayStates() {
  const overlays = [
    {
      name: 'select-open',
      route: '/components/select/',
      open: async (page) => {
        await page.getByTestId('example-select-controlled').getByRole('combobox', { name: 'Symbol' }).click()
        await page.getByRole('listbox').waitFor()
        await page.getByRole('listbox').getByRole('option', { name: 'NVIDIA' }).hover()
      },
      checks: ['listbox visible', 'option hovered'],
    },
    {
      name: 'combobox-open',
      route: '/components/combobox/',
      open: async (page) => {
        await page.getByTestId('example-combobox-basic').getByRole('combobox').click()
        await page.getByRole('listbox').waitFor()
      },
      checks: ['listbox visible'],
    },
    {
      name: 'date-picker-open',
      route: '/components/date-picker/',
      open: async (page) => {
        await page.getByTestId('date-picker-trigger').click()
        await page.getByRole('grid').waitFor()
      },
      checks: ['calendar grid visible'],
    },
  ]
  for (const theme of themes) {
    for (const overlay of overlays) {
      const { context, page } = await open(theme, 'default')
      await page.goto(base + overlay.route)
      await settle(page)
      await overlay.open(page)
      await shot(
        page,
        meta(`${overlay.name}__${theme}__default__1440x900__open`, overlay.name, overlay.route, theme, 'default', '1440x900', 'open', 'en', overlay.checks),
        true,
      )
      await context.close()
    }
  }
}

async function captureControlsSection() {
  for (const theme of themes) {
    for (const density of densities) {
      const route = '/design-system/'
      const { context, page } = await open(theme, density)
      await page.goto(base + route)
      await settle(page)
      const target = page.locator('#controls')
      await shot(
        page,
        { ...meta(`design-system-controls__${theme}__${density}__1440x900__section`, 'design-system-controls', route, theme, density, '1440x900', 'section'), padding: 12 },
        false,
        target,
      )
      await context.close()
    }
  }
}

async function captureShowcasePages() {
  const configs = [
    ['zh', 'trading-dark', 'default', 1440, 900],
    ['zh', 'trading-light', 'default', 1440, 900],
    ['zh', 'trading-dark', 'compact', 1440, 900],
    ['zh', 'trading-dark', 'comfortable', 1440, 900],
    ['zh', 'trading-dark', 'default', 1280, 800],
    ['zh', 'trading-light', 'default', 1280, 800],
    ['en', 'trading-dark', 'default', 1440, 900],
    ['en', 'trading-light', 'default', 1440, 900],
    ['zh', 'trading-dark', 'default', 390, 844],
    ['zh', 'trading-dark', 'default', 320, 844],
  ]
  for (const [lang, theme, density, width, height] of configs) {
    const route = lang === 'en' ? '/en/design-system/' : '/design-system/'
    const { context, page } = await open(theme, density, width, height, lang)
    await page.goto(base + route)
    await settle(page)
    const checks = []
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    if (width <= 390) checks.push(`page overflow: ${overflow}`)
    await shot(
      page,
      meta(
        `design-system__${lang}__${theme}__${density}__${width}x${height}__full`,
        'design-system',
        route,
        theme,
        density,
        `${width}x${height}`,
        'full',
        lang,
        checks,
      ),
      true,
    )
    await context.close()
  }
}

async function captureDemos() {
  const demos = [
    ['p1-compact-toolbar', 'p1-compact-toolbar'],
    ['p1-settings-panel', 'p1-settings-panel'],
    ['p1-time-filter', 'p1-time-filter'],
  ]
  for (const theme of themes) {
    for (const density of densities) {
      const route = '/design-system/'
      const { context, page } = await open(theme, density)
      await page.goto(base + route)
      await settle(page)
      const target = page.getByTestId('p1-composition-demos')
      await target.waitFor()
      for (const [name, testId] of demos) {
        const demo = page.getByTestId(testId)
        await demo.waitFor()
        await shot(
          page,
          meta(`${name}__${theme}__${density}__1440x900__demo`, name, route, theme, density, '1440x900', 'demo'),
          false,
          demo,
          12,
        )
      }
      await context.close()
    }
  }
  // The P1 state matrix, both themes.
  for (const theme of themes) {
    const { context, page } = await open(theme, 'default')
    await page.goto(base + '/design-system/')
    await settle(page)
    const target = page.getByTestId('p1-component-matrix')
    await target.waitFor()
    await shot(
      page,
      { ...meta(`p1-matrix__${theme}__default__1440x900__matrix`, 'p1-matrix', '/design-system/', theme, 'default', '1440x900', 'matrix'), padding: 12 },
      false,
      target,
    )
    await context.close()
  }
}

if (mode === 'before' || mode === 'after' || mode === 'all') {
  await captureExampleCrops()
  await captureComponentPages()
  await captureOverlayStates()
  await captureControlsSection()
  await captureShowcasePages()
}
if (mode === 'after' || mode === 'demos' || mode === 'all') {
  await captureDemos()
}
if (mode === 'pairs') {
  await captureExampleCrops()
}

await browser.close()
writeFileSync(
  `${out}/manifest.json`,
  `${JSON.stringify(
    {
      schemaVersion: 1,
      issue: 78,
      base,
      sha,
      prefix,
      browser: browserVersion,
      capturedAt: new Date().toISOString(),
      settings: {
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
        animations: 'disabled',
        fonts: 'bundled Noto Sans SC from the docs build',
      },
      images,
    },
    null,
    2,
  )}\n`,
)
const sums = images.map((image) => `${image.sha256}  ${image.file}`).join('\n')
writeFileSync(`${out}/SHA256SUMS`, `${sums}\n`)
console.log(`captured ${images.length} images into ${out}`)
