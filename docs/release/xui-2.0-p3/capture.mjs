#!/usr/bin/env node
/*
 * Reproducible P3 (#80) browser-evidence capture.
 *
 * Usage (before, from an isolated ce807e4 snapshot):
 *   node docs/release/xui-2.0-p3/capture.mjs \
 *     --base http://127.0.0.1:43211 \
 *     --out docs/release/xui-2.0-p3/before-ce807e4 \
 *     --prefix before-ce807e4 \
 *     --sha ce807e4d67a9ace69dc80c94ce00943b10340ad7 \
 *     --source-version 1.0.0-rc.0 \
 *     --mode before
 *
 * Usage (after, once the P3 showcase is assembled):
 *   node docs/release/xui-2.0-p3/capture.mjs \
 *     --base http://127.0.0.1:43211 \
 *     --out docs/release/xui-2.0-p3/after-<sha> \
 *     --prefix after-<sha> --sha <sha> --source-version <version> --mode after
 *
 * Modes: before | after
 *   before  comparable scenes that exist at ce807e4: the 15 component basic
 *           examples (2 themes x 3 densities), narrow 320/390 crops, the
 *           bilingual design-system pages, and the existing workbench section.
 *   after   the same comparable scenes plus the P3 #navigation, #desktop,
 *           #data, #display, and rebuilt #workbench sections when present.
 *
 * Environment: Playwright Chromium, DPR 1, reducedMotion: reduce, animations
 * disabled, bundled Noto Sans SC. Every image is recorded in manifest.json
 * with source version/SHA, scene, criterion, route, theme, density, viewport,
 * state, language, pixels, bytes, page overflow, and SHA-256.
 */
import { chromium } from '@playwright/test'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { platform, release } from 'node:os'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const base = args.base ?? 'http://127.0.0.1:43211'
const out = args.out
const prefix = args.prefix
const sha = args.sha ?? 'unknown'
const sourceVersion = args['source-version'] ?? 'unknown'
const mode = args.mode ?? 'before'
if (!out || !prefix) {
  console.error('--out and --prefix are required')
  process.exit(1)
}
if (mode !== 'before' && mode !== 'after') {
  console.error('--mode must be before or after')
  process.exit(1)
}
mkdirSync(out, { recursive: true })

const themes = ['trading-dark', 'trading-light']
const densities = ['compact', 'default', 'comfortable']
const viewports = [
  { width: 390, height: 844, label: '390x844' },
  { width: 320, height: 844, label: '320x844' },
]

// Each component keeps its existing docs example id at the P3 baseline. The
// criterion is the first #80 acceptance item for that component; density and
// narrow crops carry the same criterion with a different state.
const COMPONENTS = [
  { slug: 'tabs', scene: 'tabs-basic', criterion: 'TB-01' },
  { slug: 'accordion', scene: 'accordion-basic', criterion: 'AC-01' },
  { slug: 'collapsible', scene: 'collapsible-basic', criterion: 'CO-01' },
  { slug: 'breadcrumb', scene: 'breadcrumb-basic', criterion: 'BC-01' },
  { slug: 'pagination', scene: 'pagination-basic', criterion: 'PN-01' },
  { slug: 'panel', scene: 'panel-basic', criterion: 'PL-01' },
  { slug: 'toolbar', scene: 'toolbar-basic', criterion: 'TL-01' },
  { slug: 'resizable', scene: 'resizable-basic', criterion: 'RS-01' },
  { slug: 'table', scene: 'table-basic', criterion: 'TA-01' },
  { slug: 'card', scene: 'card-basic', criterion: 'CA-01' },
  { slug: 'description-list', scene: 'description-list-basic', criterion: 'DS-01' },
  { slug: 'avatar', scene: 'avatar-basic', criterion: 'AV-01' },
  { slug: 'badge', scene: 'badge-basic', criterion: 'BD-01' },
  { slug: 'kbd', scene: 'kbd-basic', criterion: 'KB-01' },
  { slug: 'separator', scene: 'separator-basic', criterion: 'SE-01' },
]

const missingScenes = []
const images = []
const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`

async function open(theme, density, width = 1440, height = 900, lang = 'zh', options = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: options.deviceScaleFactor ?? 1,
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
  return { context, page: await context.newPage() }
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

async function pageOverflow(page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }))
}

async function shot(page, meta, fullPage = false, target = null) {
  const file = `${prefix}__${meta.name}.png`
  const path = `${out}/${file}`
  const options = { path, animations: 'disabled', caret: 'hide' }
  if (target === null) {
    await page.screenshot({ ...options, fullPage })
  } else {
    await target.waitFor()
    await target.scrollIntoViewIfNeeded()
    await target.screenshot(options)
  }
  const { width, height } = pngSize(path)
  const bytes = statSync(path).size
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex')
  const entry = {
    order: images.length + 1,
    file,
    scene: meta.scene,
    component: meta.component ?? null,
    criterion: meta.criterion ?? null,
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
    overflow: await pageOverflow(page),
    probes: meta.probes ?? [],
  }
  images.push(entry)
  return entry
}

function meta(name, scene, route, theme, density, viewport, state = 'full', lang = 'zh', extra = {}) {
  return { name, scene, route, theme, density, viewport, state, lang, ...extra }
}

function example(page, slug, id) {
  return page.getByTestId(`docs-example-${slug}-${id}`)
}

async function captureComponentDensityMatrix() {
  for (const theme of themes) {
    for (const density of densities) {
      for (const component of COMPONENTS) {
        const route = `/components/${component.slug}/`
        const { context, page } = await open(theme, density)
        await page.goto(base + route)
        await settle(page)
        const target = example(page, component.slug, 'basic')
        await target.waitFor()
        await shot(
          page,
          meta(
            `${component.scene}__zh__${theme}__${density}__1440x900__state`,
            component.scene,
            route,
            theme,
            density,
            '1440x900',
            'state',
            'zh',
            {
              component: component.slug,
              criterion: component.criterion,
              probes: [`docs-example-${component.slug}-basic visible`],
            },
          ),
          false,
          target,
        )
        await context.close()
      }
    }
  }
}

async function captureComponentNarrow() {
  for (const viewport of viewports) {
    for (const theme of themes) {
      for (const component of COMPONENTS) {
        const route = `/components/${component.slug}/`
        const { context, page } = await open(theme, 'default', viewport.width, viewport.height)
        await page.goto(base + route)
        await settle(page)
        const target = example(page, component.slug, 'basic')
        await target.waitFor()
        await shot(
          page,
          meta(
            `${component.scene}__zh__${theme}__default__${viewport.label}__state`,
            component.scene,
            route,
            theme,
            'default',
            viewport.label,
            'state',
            'zh',
            {
              component: component.slug,
              criterion: component.criterion,
              probes: [`docs-example-${component.slug}-basic inside ${viewport.label}`],
            },
          ),
          false,
          target,
        )
        await context.close()
      }
    }
  }
}

async function captureDesignSystemPages() {
  const routes = [
    { lang: 'zh', route: '/design-system/' },
    { lang: 'en', route: '/en/design-system/' },
  ]
  for (const { lang, route } of routes) {
    for (const theme of themes) {
      for (const density of densities) {
        const { context, page } = await open(theme, density, 1280, 800, lang)
        await page.goto(base + route)
        await settle(page)
        await shot(
          page,
          meta(
            `design-system__${lang}__${theme}__${density}__1280x800__full`,
            'design-system-page',
            route,
            theme,
            density,
            '1280x800',
            'full',
            lang,
            { probes: ['full page', 'no page-level horizontal overflow'] },
          ),
          true,
        )
        await context.close()
      }
    }
  }
}

async function captureWorkbenchSection() {
  for (const lang of ['zh', 'en']) {
    const route = lang === 'zh' ? '/design-system/' : '/en/design-system/'
    for (const theme of themes) {
      const { context, page } = await open(theme, 'default', 1440, 900, lang)
      await page.goto(base + route)
      await settle(page)
      const section = page.locator('#workbench')
      if ((await section.count()) === 0) {
        missingScenes.push({
          scene: 'workbench-section',
          lang,
          reason: '#workbench is absent',
        })
      } else {
        await shot(
          page,
          meta(
            `workbench__${lang}__${theme}__default__1440x900__section`,
            'workbench-section',
            route,
            theme,
            'default',
            '1440x900',
            'section',
            lang,
            { probes: ['existing workbench composition'] },
          ),
          false,
          section,
        )
      }
      await context.close()
    }
  }
}

async function captureAfterSections() {
  for (const lang of ['zh', 'en']) {
    const route = lang === 'zh' ? '/design-system/' : '/en/design-system/'
    for (const theme of themes) {
      for (const density of densities) {
        const { context, page } = await open(theme, density, 1440, 900, lang)
        await page.goto(base + route)
        await settle(page)
        for (const sectionId of ['navigation', 'desktop', 'data', 'display', 'tools', 'workbench']) {
          const sectionScene =
            sectionId === 'workbench' ? 'p3-workbench-section' : `${sectionId}-section`
          const section = page.locator(`#${sectionId}`)
          if ((await section.count()) === 0) {
            missingScenes.push({
              scene: sectionScene,
              lang,
              theme,
              density,
              reason: `#${sectionId} is absent at this SHA`,
            })
            continue
          }
          await page.addStyleTag({ content: '.docs-header { position: static !important; }' })
          await shot(
            page,
            meta(
              `p3-${sectionId}__${lang}__${theme}__${density}__1440x900__section`,
              sectionScene,
              route,
              theme,
              density,
              '1440x900',
              'section',
              lang,
              { probes: [`P3 #${sectionId} section`] },
            ),
            false,
            section,
          )        }
        await context.close()
      }
    }
  }
}

async function captureAfterScenes() {
  for (const theme of themes) {
    {
      const { context, page } = await open(theme, 'default', 1440, 900, 'zh')
      await page.goto(base + '/design-system/#workbench')
      await settle(page)
      const sceneA = page.getByTestId('p3-workbench')
      await sceneA.scrollIntoViewIfNeeded()
      await shot(
        page,
        meta(
          `p3-scene-a__zh__${theme}__default__1440x900__default`,
          'p3-scene-a',
          '/design-system/',
          theme,
          'default',
          '1440x900',
          'default',
          'zh',
          { criterion: 'TB-07', probes: ['three columns', '10 rows', '53 records'] },
        ),
        false,
        sceneA,
      )

      await sceneA.getByRole('tab', { name: '运行中' }).click()
      await shot(
        page,
        meta(
          `p3-scene-a-tabs__zh__${theme}__default__1440x900__filtered`,
          'p3-scene-a-tabs',
          '/design-system/',
          theme,
          'default',
          '1440x900',
          'filtered',
          'zh',
          { criterion: 'TB-07', probes: ['Running tab filters the table'] },
        ),
        false,
        sceneA,
      )

      await sceneA.getByRole('tab', { name: '全部' }).click()
      await page
        .getByTestId('p3w-pagination')
        .getByRole('button', { name: '2', exact: true })
        .click()
      await shot(
        page,
        meta(
          `p3-scene-a-pagination__zh__${theme}__default__1440x900__page-2`,
          'p3-scene-a-pagination',
          '/design-system/',
          theme,
          'default',
          '1440x900',
          'page-2',
          'zh',
          { criterion: 'TB-07', probes: ['pagination moves to the second page'] },
        ),
        false,
        sceneA,
      )

      await page
        .getByTestId('p3w-pagination')
        .getByRole('button', { name: '1', exact: true })
        .click()
      await sceneA.getByTestId('p3w-row-STR-003').getByRole('button').click()
      await shot(
        page,
        meta(
          `p3-scene-a-detail__zh__${theme}__default__1440x900__selected`,
          'p3-scene-a-detail',
          '/design-system/',
          theme,
          'default',
          '1440x900',
          'selected',
          'zh',
          { criterion: 'PL-04', probes: ['details follow the selected row'] },
        ),
        false,
        sceneA,
      )

      const handle = await page.getByTestId('p3w-handle-nav').boundingBox()
      if (handle !== null) {
        await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2)
        await page.mouse.down()
        await page.mouse.move(handle.x + handle.width / 2 + 60, handle.y + handle.height / 2, {
          steps: 8,
        })
        await page.mouse.up()
      }
      await shot(
        page,
        meta(
          `p3-scene-a-resize__zh__${theme}__default__1440x900__resized`,
          'p3-scene-a-resize',
          '/design-system/',
          theme,
          'default',
          '1440x900',
          'resized',
          'zh',
          { criterion: 'RS-06', probes: ['real handle drag keeps the three panes usable'] },
        ),
        false,
        sceneA,
      )
      await context.close()
    }

    {
      const { context, page } = await open(theme, 'default', 1440, 900, 'zh')
      await page.goto(base + '/design-system/#navigation')
      await settle(page)
      const sceneB = page.getByTestId('p3-scene-b')
      await sceneB.scrollIntoViewIfNeeded()
      await sceneB.locator('.x-collapsible-trigger').first().click()
      await shot(
        page,
        meta(
          `p3-scene-b__zh__${theme}__default__1440x900__expanded`,
          'p3-scene-b',
          '/design-system/',
          theme,
          'default',
          '1440x900',
          'expanded',
          'zh',
          { criterion: 'CO-05', probes: ['advanced options keep their values'] },
        ),
        false,
        sceneB,
      )
      await context.close()
    }

    {
      const { context, page } = await open(theme, 'default', 1440, 900, 'zh')
      await page.goto(base + '/design-system/#data')
      await settle(page)
      const data = page.getByTestId('p3-data-showcase')
      await data.scrollIntoViewIfNeeded()
      for (const state of ['ready', 'loading', 'empty', 'error']) {
        await page.getByTestId(`p3-state-${state}`).click()
        await page.waitForTimeout(80)
        await shot(
          page,
          meta(
            `p3-scene-c-${state}__zh__${theme}__default__1440x900__${state}`,
            'p3-scene-c',
            '/design-system/',
            theme,
            'default',
            '1440x900',
            state,
            'zh',
            {
              criterion: 'TA-07',
              probes: [`scene C ${state} state`],
            },
          ),
          false,
          data,
        )
      }
      await context.close()
    }
  }

  for (const viewport of [
    { width: 390, height: 844, label: '390x844' },
    { width: 320, height: 844, label: '320x844' },
  ]) {
    for (const theme of themes) {
      const { context, page } = await open(theme, 'default', viewport.width, viewport.height)
      await page.goto(base + '/design-system/#workbench')
      await settle(page)
      const sceneA = page.getByTestId('p3-workbench')
      await sceneA.scrollIntoViewIfNeeded()
      await shot(
        page,
        meta(
          `p3-scene-a-narrow__zh__${theme}__default__${viewport.label}__default`,
          'p3-scene-a-narrow',
          '/design-system/',
          theme,
          'default',
          viewport.label,
          'default',
          'zh',
          { criterion: 'RS-07', probes: ['scene A scrolls locally without page overflow'] },
        ),
        false,
        sceneA,
      )
      await context.close()
    }
  }

  for (const theme of themes) {
    const { context, page } = await open(theme, 'default', 720, 450, 'zh', {
      deviceScaleFactor: 2,
    })
    await page.goto(base + '/design-system/#workbench')
    await settle(page)
    const sceneA = page.getByTestId('p3-workbench')
    await sceneA.scrollIntoViewIfNeeded()
    await shot(
      page,
      meta(
        `p3-scene-a-zoom__zh__${theme}__default__720x450-dpr2__default`,
        'p3-scene-a-zoom',
        '/design-system/',
        theme,
        'default',
        '720x450@2x',
        'default',
        'zh',
        { criterion: 'RS-07', probes: ['200% zoom equivalent keeps scene A scrollable'] },
      ),
      false,
      sceneA,
    )
    await context.close()
  }
}

await captureComponentDensityMatrix()
await captureComponentNarrow()
await captureDesignSystemPages()
await captureWorkbenchSection()
if (mode === 'after') {
  await captureAfterSections()
  await captureAfterScenes()
}

const imageKey = (image) =>
  [image.scene, image.theme, image.density, image.viewport, image.state, image.lang ?? 'zh'].join('|')
const keyCounts = new Map()
for (const image of images) {
  const key = imageKey(image)
  keyCounts.set(key, (keyCounts.get(key) ?? 0) + 1)
}
const duplicateKeys = [...keyCounts.entries()].filter(([, count]) => count > 1)
if (duplicateKeys.length > 0) {
  throw new Error(
    `duplicate capture keys: ${duplicateKeys.map(([key, count]) => `${key} x${count}`).join(', ')}`,
  )
}

const manifest = {
  issue: 80,
  umbrella: 53,
  mode,
  source: {
    sha,
    package: '@xunserver/xui',
    version: sourceVersion,
    branch: 'xunserver/xui-2-p3-desktop',
  },
  capture: {
    base,
    browser: browserVersion,
    node: process.version,
    playwright: '1.55.0',
    platform: `${platform()} ${release()}`,
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    animations: 'disabled',
    fonts: 'bundled Noto Sans SC',
    themes,
    densities,
    components: COMPONENTS.map((component) => component.slug),
  },
  coverage: {
    beforeComparable: [
      '15 component basic examples: 2 themes x 3 densities at 1440x900',
      '15 component basic examples: 2 themes x 320/390 narrow crops',
      'bilingual design-system pages: 2 languages x 2 themes x 3 densities at 1280x800',
      'existing #workbench section: 2 languages x 2 themes at 1440x900',
    ],
    afterOnly: [
      'P3 #navigation, #desktop, #data, #display, #tools showcase sections',
      'scene A–D integrated workbench states',
      'open/selected/dragged/focused state matrices added by T17–T20',
    ],
    missingAtBaseline: [
      'The P3 showcase sections and scenes A–D do not exist at ce807e4; only the comparable component, design-system, and workbench captures above can be paired.',
      'P3-specific states (manual tabs, keepMounted inputs, drag/focus probes) are covered by after-only captures and browser assertions, not by the before baseline.',
    ],
  },
  missingScenes,
  uniqueKeys: keyCounts.size,
  images,
}
writeFileSync(`${out}/manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`)
writeFileSync(
  `${out}/SHA256SUMS`,
  `${images.map((image) => `${image.sha256}  ${image.file}`).join('\n')}\n`,
)
writeFileSync(
  `${out}/counts.json`,
  `${JSON.stringify(
    {
      total: images.length,
      byScene: Object.fromEntries(
        [...new Set(images.map((image) => image.scene))]
          .sort()
          .map((scene) => [scene, images.filter((image) => image.scene === scene).length]),
      ),
      byTheme: Object.fromEntries(
        themes.map((theme) => [theme, images.filter((image) => image.theme === theme).length]),
      ),
      byDensity: Object.fromEntries(
        densities.map((density) => [
          density,
          images.filter((image) => image.density === density).length,
        ]),
      ),
      overflows: images.filter((image) => image.overflow.overflows).map((image) => image.file),
    },
    null,
    2,
  )}\n`,
)

await browser.close()
console.log(`captured ${images.length} images into ${out}`)
if (missingScenes.length > 0) {
  console.log(`recorded ${missingScenes.length} missing after-only scenes`)
}
