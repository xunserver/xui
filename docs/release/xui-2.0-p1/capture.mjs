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
 *   before  zh example crops, zh/en component pages, overlays, controls,
 *           showcase pages, and button loading (scenes that exist at 6dc9176)
 *   after   all of `before` plus P1 demos, segmented matrix, error states,
 *           narrow open overlays, toolbar focus ends, and forced colors
 *   pairs   the stable zh example crops only (fast rerun)
 *   demos   the after-only P1 review scenes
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
          `${slug}-example__zh__${theme}__default__1440x900__state`,
          `${slug}-example`,
          route,
          theme,
          'default',
          '1440x900',
          'state',
          'zh',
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
  const runs = [
    ...themes.map((theme) => ({ lang: 'zh', theme, route: (slug) => `/components/${slug}/` })),
    { lang: 'en', theme: 'trading-dark', route: (slug) => `/en/components/${slug}/` },
  ]
  for (const run of runs) {
    for (const [slug] of COMPONENTS) {
      const route = run.route(slug)
      const { context, page } = await open(run.theme, 'default', 1440, 900, run.lang)
      await page.goto(base + route)
      await settle(page)
      await shot(
        page,
        meta(
          `${slug}__${run.lang}__${run.theme}__default__1440x900__full`,
          slug,
          route,
          run.theme,
          'default',
          '1440x900',
          'full',
          run.lang,
        ),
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
      open: async (page) => {
        await page.getByTestId('example-select-controlled').getByRole('combobox', { name: 'Symbol' }).click()
        await page.getByRole('listbox').waitFor()
        await page.getByRole('listbox').getByRole('option', { name: 'NVIDIA' }).hover()
      },
      checks: ['listbox visible', 'option hovered'],
    },
    {
      name: 'combobox-open',
      open: async (page) => {
        await page.getByTestId('example-combobox-basic').getByRole('combobox').click()
        await page.getByRole('listbox').waitFor()
      },
      checks: ['listbox visible'],
    },
    {
      name: 'date-picker-open',
      open: async (page) => {
        await page.getByTestId('date-picker-trigger').click()
        await page.getByRole('grid').waitFor()
      },
      checks: ['calendar grid visible'],
    },
  ]
  const runs = [
    ...themes.map((theme) => ({ lang: 'zh', theme })),
    { lang: 'en', theme: 'trading-dark' },
  ]
  for (const run of runs) {
    for (const overlay of overlays) {
      const slug = overlay.name.replace('-open', '')
      const route = `${run.lang === 'en' ? '/en' : ''}/components/${slug}/`
      const { context, page } = await open(run.theme, 'default', 1440, 900, run.lang)
      await page.goto(base + route)
      await settle(page)
      await overlay.open(page)
      await shot(
        page,
        meta(
          `${overlay.name}__${run.lang}__${run.theme}__default__1440x900__open`,
          overlay.name,
          route,
          run.theme,
          'default',
          '1440x900',
          'open',
          run.lang,
          overlay.checks,
        ),
        true,
      )
      await context.close()
    }
  }
}

async function captureButtonLoading() {
  for (const theme of themes) {
    const { context, page } = await open(theme, 'default')
    await page.goto(base + '/design-system/')
    await settle(page)
    const button = page.getByTestId('loading-button')
    await button.waitFor()
    await shot(
      page,
      {
        ...meta(
          `button-loading__zh__${theme}__default__1440x900__state`,
          'button-loading',
          '/design-system/',
          theme,
          'default',
          '1440x900',
          'state',
          'zh',
          ['aria-busy true', 'spinner ::after'],
        ),
        padding: 12,
      },
      false,
      button,
    )
    await context.close()
  }
}

async function captureControlsSection() {
  const runs = [
    ...themes.map((theme) => ({ lang: 'zh', theme })),
    { lang: 'en', theme: 'trading-dark' },
    { lang: 'en', theme: 'trading-light' },
  ]
  for (const run of runs) {
    for (const density of densities) {
      const route = run.lang === 'en' ? '/en/design-system/' : '/design-system/'
      const { context, page } = await open(run.theme, density, 1440, 900, run.lang)
      await page.goto(base + route)
      await settle(page)
      const target = page.locator('#controls')
      await shot(
        page,
        {
          ...meta(
            `design-system-controls__${run.lang}__${run.theme}__${density}__1440x900__section`,
            'design-system-controls',
            route,
            run.theme,
            density,
            '1440x900',
            'section',
            run.lang,
          ),
          padding: 12,
        },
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
  const demoRuns = [
    ...themes.flatMap((theme) =>
      densities.map((density) => ({ lang: 'zh', theme, density })),
    ),
    ...themes.map((theme) => ({ lang: 'en', theme, density: 'default' })),
  ]
  for (const run of demoRuns) {
    const route = run.lang === 'en' ? '/en/design-system/' : '/design-system/'
    const { context, page } = await open(run.theme, run.density, 1440, 900, run.lang)
    await page.goto(base + route)
    await settle(page)
    await page.getByTestId('p1-composition-demos').waitFor()
    for (const [name, testId] of demos) {
      const demo = page.getByTestId(testId)
      await demo.waitFor()
      await shot(
        page,
        {
          ...meta(
            `${name}__${run.lang}__${run.theme}__${run.density}__1440x900__demo`,
            name,
            route,
            run.theme,
            run.density,
            '1440x900',
            'demo',
            run.lang,
          ),
          padding: 12,
        },
        false,
        demo,
      )
    }
    if (run.theme === 'trading-dark' && run.density === 'default') {
      const settings = page.getByTestId('p1-settings-panel')
      await settings.getByRole('button', { name: run.lang === 'en' ? 'Save settings' : '保存设置' }).click()
      await settings
        .getByRole('textbox', { name: run.lang === 'en' ? 'Display name' : '显示名称' })
        .fill('')
      await settings.getByRole('button', { name: run.lang === 'en' ? 'Save settings' : '保存设置' }).click()
      await expectVisible(settings.locator('.x-field-error'))
      await shot(
        page,
        {
          ...meta(
            `p1-settings-error__${run.lang}__${run.theme}__default__1440x900__error`,
            'p1-settings-error',
            route,
            run.theme,
            'default',
            '1440x900',
            'error',
            run.lang,
          ),
          padding: 12,
        },
        false,
        settings,
      )

      const filter = page.getByTestId('p1-time-filter')
      const startPicker = filter.locator('.x-date-picker').first()
      await startPicker.locator('.x-date-picker-trigger').click()
      const grid = page.getByTestId('date-picker-content').getByRole('grid')
      await grid.waitFor()
      await grid.locator('.x-calendar-day[data-date="2026-03-10"]').click()
      await expectVisible(page.getByTestId('p1-range-error'))
      await shot(
        page,
        {
          ...meta(
            `p1-time-filter-error__${run.lang}__${run.theme}__default__1440x900__error`,
            'p1-time-filter-error',
            route,
            run.theme,
            'default',
            '1440x900',
            'error',
            run.lang,
          ),
          padding: 12,
        },
        false,
        filter,
      )
    }
    await context.close()
  }

  // Segmented matrix captures: every group is shown from its heading to its last
  // control, and the sticky site header is kept outside the element crop.
  for (const lang of ['zh', 'en']) {
    for (const theme of themes) {
      const route = lang === 'en' ? '/en/design-system/' : '/design-system/'
      const { context, page } = await open(theme, 'default', 1440, 900, lang)
      await page.goto(base + route)
      await settle(page)
      for (const [name, testId] of [
        ['p1-group-actions', 'p1-group-actions'],
        ['p1-group-inputs', 'p1-group-inputs'],
        ['p1-group-selection', 'p1-group-selection'],
      ]) {
        const target = page.getByTestId(testId)
        await target.waitFor()
        await target.evaluate((element) => {
          const top = element.getBoundingClientRect().top + window.scrollY
          window.scrollTo(0, Math.max(0, top - 80))
        })
        await shot(
          page,
          meta(
            `${name}__${lang}__${theme}__default__1440x900__matrix-segment`,
            name,
            route,
            theme,
            'default',
            '1440x900',
            'matrix-segment',
            lang,
            ['segment starts at its group heading', 'sticky header outside the crop'],
          ),
          false,
          target,
        )
      }
      await context.close()
    }
  }

  // Narrow open overlays and toolbar focus at the scroll end.
  for (const width of [320, 390]) {
    for (const lang of ['zh', 'en']) {
      for (const theme of themes) {
        const route = lang === 'en' ? '/en/design-system/' : '/design-system/'
        const { context, page } = await open(theme, 'default', width, 844, lang)
        await page.goto(base + route)
        await settle(page)
        const toolbar = page.getByTestId('p1-compact-toolbar')
        await toolbar.scrollIntoViewIfNeeded()
        const names =
          lang === 'en'
            ? { venue: 'Venue', symbol: 'Symbol', start: 'Start date', apply: 'Apply' }
            : { venue: '交易场所', symbol: '标的', start: '开始日期', apply: '应用' }
        const openers = [
          ['select-narrow', async () => {
            await toolbar.getByRole('combobox', { name: names.venue }).click()
            await page.getByRole('listbox').waitFor()
          }],
          ['combobox-narrow', async () => {
            await toolbar.getByRole('combobox', { name: names.symbol }).click()
            await page.getByRole('listbox').waitFor()
          }],
          ['date-picker-narrow', async () => {
            await page
              .getByTestId('p1-time-filter')
              .locator('.x-date-picker-trigger')
              .first()
              .click()
            await page.getByTestId('date-picker-content').getByRole('grid').waitFor()
          }],
        ]
        for (const [name, openOverlay] of openers) {
          await openOverlay()
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          )
          await shot(
            page,
            meta(
              `${name}__${lang}__${theme}__default__${width}x844__open`,
              name,
              route,
              theme,
              'default',
              `${width}x844`,
              'open',
              lang,
              [`page overflow: ${overflow}`],
            ),
            false,
          )
          await page.keyboard.press('Escape')
        }
        await toolbar.getByRole('button', { name: names.apply }).focus()
        await shot(
          page,
          meta(
            `p1-toolbar-focus-end__${lang}__${theme}__default__${width}x844__focus`,
            'p1-toolbar-focus-end',
            route,
            theme,
            'default',
            `${width}x844`,
            'focus',
            lang,
            ['Apply is focused and fully scrolled into view'],
          ),
          false,
          page.getByTestId('p1-toolbar-scroll'),
        )
        await context.close()
      }
    }
  }

  // Bidirectional edge focus: forward and reverse Tab at the scrollport edges.
  const edgeRuns = [
    { lang: 'zh', theme: 'trading-dark', density: 'compact', width: 320, target: '标的', state: 'reverse-symbol' },
    { lang: 'en', theme: 'trading-light', density: 'compact', width: 390, target: 'Symbol', state: 'reverse-symbol' },
    { lang: 'zh', theme: 'trading-light', density: 'compact', width: 320, target: '应用', state: 'forward-apply' },
    { lang: 'en', theme: 'trading-dark', density: 'default', width: 390, target: 'Apply', state: 'forward-apply' },
    { lang: 'zh', theme: 'trading-light', density: 'comfortable', width: 390, target: '刷新', state: 'reverse-refresh' },
    { lang: 'en', theme: 'trading-dark', density: 'compact', width: 320, target: 'Apply', state: 'forward-apply' },
  ]
  for (const run of edgeRuns) {
    const route = run.lang === 'en' ? '/en/design-system/' : '/design-system/'
    const { context, page } = await open(run.theme, run.density, run.width, 844, run.lang)
    await page.goto(base + route)
    await settle(page)
    const toolbar = page.getByTestId('p1-compact-toolbar')
    const scroll = page.getByTestId('p1-toolbar-scroll')
    await toolbar.scrollIntoViewIfNeeded()
    const apply = toolbar.getByRole('button', {
      name: run.lang === 'en' ? 'Apply' : '应用',
    })
    const split = toolbar.getByRole('button', {
      name: run.lang === 'en' ? 'Split' : '拆分',
    })
    if (run.state.startsWith('reverse')) {
      await apply.focus()
      for (let step = 0; step < 10; step += 1) {
        const active = page.locator(':focus')
        const label = (await active.getAttribute('aria-label')) ?? (await active.innerText())
        if (label === run.target) break
        await page.keyboard.press('Shift+Tab')
      }
    } else {
      await split.focus()
      for (let step = 0; step < 12; step += 1) {
        const active = page.locator(':focus')
        const label = (await active.getAttribute('aria-label')) ?? (await active.innerText())
        if (label === run.target) break
        await page.keyboard.press('Tab')
      }
    }
    const active = page.locator(':focus')
    const label = (await active.getAttribute('aria-label')) ?? (await active.innerText())
    const geometry = await active.evaluate((element) => {
      const box = element.getBoundingClientRect()
      const container = element.closest('.ds-demo-toolbar-scroll').getBoundingClientRect()
      return {
        fits:
          box.left - 4 >= container.left &&
          box.right + 4 <= container.right &&
          box.top - 4 >= container.top &&
          box.bottom + 4 <= container.bottom,
        left: Math.round(box.left),
        right: Math.round(box.right),
        containerLeft: Math.round(container.left),
        containerRight: Math.round(container.right),
      }
    })
    await shot(
      page,
      meta(
        `p1-toolbar-focus-edge__${run.lang}__${run.theme}__${run.density}__${run.width}x844__${run.state}`,
        'p1-toolbar-focus-edge',
        route,
        run.theme,
        run.density,
        `${run.width}x844`,
        run.state,
        run.lang,
        [`focused: ${label}`, `ring inside scrollport: ${geometry.fits}`, JSON.stringify(geometry)],
      ),
      false,
      scroll,
    )
    await context.close()
  }

  // Forced colors: both system schemes, masked icons remain visible.
  for (const colorScheme of ['light', 'dark']) {
    const { context, page } = await open('trading-dark', 'default', 1440, 900, 'zh')
    await context.addInitScript(() => {
      window.localStorage.setItem('x-docs-theme', 'trading-light')
    })
    await page.emulateMedia({ forcedColors: 'active', colorScheme })
    await page.goto(base + '/design-system/')
    await settle(page)
    const target = page.getByTestId('p1-group-selection')
    await target.evaluate((element) => {
      const top = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo(0, Math.max(0, top - 80))
    })
    await shot(
      page,
      meta(
        `p1-forced-colors__zh__${colorScheme}__default__1440x900__forced-colors`,
        'p1-forced-colors',
        '/design-system/',
        'trading-light',
        'default',
        '1440x900',
        `forced-colors-${colorScheme}`,
        'zh',
        ['Select chevron, DatePicker trigger and clear icons use CanvasText'],
      ),
      false,
      target,
    )
    await context.close()
  }
}

async function expectVisible(locator) {
  await locator.first().waitFor({ state: 'visible' })
  return locator
}

if (mode === 'before' || mode === 'after' || mode === 'all') {
  await captureExampleCrops()
  await captureComponentPages()
  await captureOverlayStates()
  await captureControlsSection()
  await captureShowcasePages()
  await captureButtonLoading()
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
