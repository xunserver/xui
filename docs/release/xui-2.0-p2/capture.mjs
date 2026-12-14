#!/usr/bin/env node
/*
 * Reproducible P2 (#79) capture matrix for the 13 overlay, menu, and feedback
 * components plus the bilingual Overlays & Feedback showcase.
 *
 * Usage:
 *   pnpm docs:build
 *   pnpm --filter @xunserver/xui-docs exec vite preview \
 *     --host 127.0.0.1 --port 43210 --strictPort
 *   node docs/release/xui-2.0-p2/capture.mjs \
 *     --base http://127.0.0.1:43210 \
 *     --out docs/release/xui-2.0-p2/before-5c4f74b \
 *     --prefix before-5c4f74b --sha 5c4f74b --mode before
 *
 * Modes: before | after | pairs | all
 *   before  scenes that also exist at 5c4f74b: example crops, open overlays,
 *           narrow overlays, and design-system pages
 *   after   all of `before` plus the P2 showcase sections and the integrated
 *           workspace states
 *
 * Environment: Playwright Chromium, DPR 1, reducedMotion: reduce, animations
 * disabled, bundled Noto Sans SC. Every image is recorded in manifest.json
 * with route, theme, density, viewport, state, language, pixels, bytes, and
 * SHA-256.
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
const COMPONENT_EXAMPLES = [
  ['alert-dialog', 'basic'],
  ['context-menu', 'basic'],
  ['dialog', 'basic'],
  ['drawer', 'basic'],
  ['dropdown-menu', 'basic'],
  ['popover', 'basic'],
  ['tooltip', 'basic'],
  ['alert', 'tones'],
  ['empty-state', 'basic'],
  ['progress', 'values'],
  ['skeleton', 'basic'],
  ['spinner', 'sizes'],
  ['toast', 'tones'],
]

const images = []
const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`

async function open(theme, density, width = 1440, height = 900, lang = 'zh', options = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: options.deviceScaleFactor ?? 1,
    hasTouch: options.hasTouch ?? false,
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
  if (options.initScript !== undefined) await context.addInitScript(options.initScript)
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

function example(page, slug, id) {
  return page.getByTestId(`docs-example-${slug}-${id}`)
}

async function captureExampleCrops() {
  for (const theme of themes) {
    for (const [slug, id] of COMPONENT_EXAMPLES) {
      const route = `/components/${slug}/`
      const { context, page } = await open(theme, 'default')
      await page.goto(base + route)
      await settle(page)
      const target = example(page, slug, id)
      await target.waitFor()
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
          [`example ${id} visible`],
        ),
        false,
        target,
      )
      await context.close()
    }
  }
}

const openScenes = [
  {
    name: 'dialog-open',
    slug: 'dialog',
    run: async (page) => {
      await example(page, 'dialog', 'basic').getByRole('button', { name: 'Edit trade' }).click()
      const dialog = page.getByRole('dialog', { name: 'Edit trade' })
      await dialog.waitFor()
      return dialog
    },
  },
  {
    name: 'alert-dialog-open',
    slug: 'alert-dialog',
    run: async (page) => {
      await example(page, 'alert-dialog', 'basic').getByRole('button', { name: 'Delete trade' }).click()
      return page.getByRole('alertdialog', { name: 'Delete trade?' })
    },
  },
  {
    name: 'drawer-open',
    slug: 'drawer',
    run: async (page) => {
      await example(page, 'drawer', 'basic').getByRole('button', { name: 'Open filters' }).click()
      return page.getByRole('dialog', { name: 'Filters' })
    },
  },
  {
    name: 'dropdown-menu-open',
    slug: 'dropdown-menu',
    run: async (page) => {
      await example(page, 'dropdown-menu', 'basic').getByRole('button', { name: 'Actions' }).click()
      return page.getByRole('menu')
    },
  },
  {
    name: 'context-menu-open',
    slug: 'context-menu',
    run: async (page) => {
      await example(page, 'context-menu', 'basic')
        .locator('.x-context-menu-trigger')
        .click({ button: 'right' })
      return page.getByRole('menu')
    },
  },
  {
    name: 'popover-open',
    slug: 'popover',
    run: async (page) => {
      await example(page, 'popover', 'basic').getByRole('button', { name: 'Account details' }).click()
      return page.getByRole('dialog', { name: 'Account details' })
    },
  },
  {
    name: 'tooltip-open',
    slug: 'tooltip',
    run: async (page) => {
      await example(page, 'tooltip', 'basic').getByRole('button', { name: 'Hover for help' }).hover()
      const tooltip = page.getByRole('tooltip')
      await tooltip.waitFor()
      return tooltip
    },
  },
]

async function openRoute(page, scene) {
  await page.goto(base + `/components/${scene.slug}/`)
  await settle(page)
  return scene.run(page)
}

async function captureOpenStates() {
  for (const theme of themes) {
    for (const scene of openScenes) {
      const { context, page } = await open(theme, 'default')
      const target = await openRoute(page, scene)
      await shot(
        page,
        meta(
          `${scene.name}__zh__${theme}__default__1440x900__open`,
          scene.name,
          `/components/${scene.slug}/`,
          theme,
          'default',
          '1440x900',
          'open',
          'zh',
          [`${scene.name} open`],
        ),
        false,
        target,
      )
      await context.close()
    }
  }
}

async function captureNarrowOverlays() {
  const narrowScenes = [
    {
      name: 'dropdown-menu-narrow',
      slug: 'dropdown-menu',
      run: async (page) => {
        await example(page, 'dropdown-menu', 'basic').getByRole('button', { name: 'Actions' }).click()
        return page.getByRole('menu')
      },
    },
    {
      name: 'context-menu-narrow',
      slug: 'context-menu',
      run: async (page) => {
        await example(page, 'context-menu', 'basic')
          .locator('.x-context-menu-trigger')
          .click({ button: 'right' })
        return page.getByRole('menu')
      },
    },
    {
      name: 'tooltip-narrow',
      slug: 'tooltip',
      run: async (page) => {
        await example(page, 'tooltip', 'basic').getByRole('button', { name: 'Hover for help' }).hover()
        const tooltip = page.getByRole('tooltip')
        await tooltip.waitFor()
        return tooltip
      },
    },
    {
      name: 'dialog-narrow',
      slug: 'dialog',
      run: async (page) => {
        await example(page, 'dialog', 'basic').getByRole('button', { name: 'Edit trade' }).click()
        return page.getByRole('dialog', { name: 'Edit trade' })
      },
    },
    {
      name: 'alert-dialog-narrow',
      slug: 'alert-dialog',
      run: async (page) => {
        await example(page, 'alert-dialog', 'basic').getByRole('button', { name: 'Delete trade' }).click()
        return page.getByRole('alertdialog', { name: 'Delete trade?' })
      },
    },
    {
      name: 'drawer-narrow',
      slug: 'drawer',
      run: async (page) => {
        await example(page, 'drawer', 'basic').getByRole('button', { name: 'Open filters' }).click()
        return page.getByRole('dialog', { name: 'Filters' })
      },
    },
  ]
  for (const viewport of [
    { width: 390, height: 844, label: '390x844' },
    { width: 320, height: 844, label: '320x844' },
  ]) {
    for (const theme of themes) {
      for (const scene of narrowScenes) {
        const { context, page } = await open(theme, 'default', viewport.width, viewport.height)
        const target = await openRoute(page, scene)
        await shot(
          page,
          meta(
            `${scene.name}__zh__${theme}__default__${viewport.label}__open`,
            scene.name,
            `/components/${scene.slug}/`,
            theme,
            'default',
            viewport.label,
            'open',
            'zh',
            [`${scene.name} inside ${viewport.label}`],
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
            'design-system',
            route,
            theme,
            density,
            '1280x800',
            'full',
            lang,
          ),
          true,
        )
        await context.close()
      }
    }
  }
}

async function captureDensityExampleCrops() {
  for (const theme of themes) {
    for (const density of densities) {
      for (const [slug, id] of COMPONENT_EXAMPLES) {
        const route = `/components/${slug}/`
        const { context, page } = await open(theme, density)
        await page.goto(base + route)
        await settle(page)
        const target = example(page, slug, id)
        await target.waitFor()
        await shot(
          page,
          meta(
            `p2-density-${slug}-example__zh__${theme}__${density}__1440x900__state`,
            `${slug}-density-example`,
            route,
            theme,
            density,
            '1440x900',
            'state',
            'zh',
            [`example ${id} at ${density}`],
          ),
          false,
          target,
        )
        await context.close()
      }
    }
  }
}

async function captureNarrowExampleCrops() {
  for (const viewport of [
    { width: 390, height: 844, label: '390x844' },
    { width: 320, height: 844, label: '320x844' },
  ]) {
    for (const theme of themes) {
      for (const [slug, id] of COMPONENT_EXAMPLES) {
        const route = `/components/${slug}/`
        const { context, page } = await open(theme, 'default', viewport.width, viewport.height)
        await page.goto(base + route)
        await settle(page)
        const target = example(page, slug, id)
        await target.waitFor()
        await shot(
          page,
          meta(
            `p2-narrow-${slug}-example__zh__${theme}__default__${viewport.label}__state`,
            `${slug}-narrow-example`,
            route,
            theme,
            'default',
            viewport.label,
            'state',
            'zh',
            [`example ${id} at ${viewport.label}`],
          ),
          false,
          target,
        )
        await context.close()
      }
    }
  }
}

async function captureZoomScenes() {
  for (const theme of themes) {
    const { context, page } = await open(theme, 'default', 720, 450, 'zh', {
      deviceScaleFactor: 2,
    })
    await page.goto(base + '/design-system/#overlays')
    await settle(page)
    await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
    await page.getByTestId('p2-dialog-trigger').click()
    await page.getByTestId('p2-dialog').waitFor()
    await shot(
      page,
      meta(
        `p2-zoom-dialog__zh__${theme}__default__720x450-dpr2__open`,
        'p2-zoom-dialog',
        '/design-system/',
        theme,
        'default',
        '720x450@2x',
        'open',
        'zh',
        ['200% zoom equivalent: 720x450 CSS viewport, DPR 2', 'dialog open and reachable'],
      ),
    )
    await page.keyboard.press('Escape')
    await page.getByTestId('p2-menu-anatomy-trigger').click()
    await page.getByTestId('p2-menu-anatomy').waitFor()
    await shot(
      page,
      meta(
        `p2-zoom-menu__zh__${theme}__default__720x450-dpr2__open`,
        'p2-zoom-menu',
        '/design-system/',
        theme,
        'default',
        '720x450@2x',
        'open',
        'zh',
        ['200% zoom equivalent', 'menu open inside the viewport'],
      ),
    )
    await page.keyboard.press('Escape')
    await page.getByTestId('p2-toast-three').click()
    await page.waitForTimeout(180)
    await shot(
      page,
      meta(
        `p2-zoom-toast__zh__${theme}__default__720x450-dpr2__open`,
        'p2-zoom-toast',
        '/design-system/',
        theme,
        'default',
        '720x450@2x',
        'open',
        'zh',
        ['200% zoom equivalent', 'toast queue open'],
      ),
      false,
      page.locator('.x-toast-viewport'),
    )
    await context.close()
  }
}

async function captureTouchScenes() {
  for (const theme of themes) {
    const { context, page } = await open(theme, 'default', 390, 844, 'zh', { hasTouch: true })
    await page.goto(base + '/design-system/#overlays')
    await settle(page)
    await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
    await page.getByTestId('p2-quick-filter-trigger').tap()
    await page.getByTestId('p2-quick-filter').waitFor()
    await shot(
      page,
      meta(
        `p2-touch-popover__zh__${theme}__default__390x844__open`,
        'p2-touch-popover',
        '/design-system/',
        theme,
        'default',
        '390x844',
        'open',
        'zh',
        ['touch tap opens the quick filter'],
      ),
    )
    await page.keyboard.press('Escape')
    await page.getByTestId('p2-dialog-trigger').tap()
    await page.getByTestId('p2-dialog').waitFor()
    await shot(
      page,
      meta(
        `p2-touch-dialog__zh__${theme}__default__390x844__open`,
        'p2-touch-dialog',
        '/design-system/',
        theme,
        'default',
        '390x844',
        'open',
        'zh',
        ['touch tap opens the dialog'],
      ),
    )
    await page.keyboard.press('Escape')
    await page.getByTestId('p2-toast-info').tap()
    await page.waitForTimeout(150)
    await shot(
      page,
      meta(
        `p2-touch-toast__zh__${theme}__default__390x844__open`,
        'p2-touch-toast',
        '/design-system/',
        theme,
        'default',
        '390x844',
        'open',
        'zh',
        ['touch tap adds a toast'],
      ),
      false,
      page.locator('.x-toast-viewport'),
    )
    await context.close()
  }
}

async function captureNarrowSubmenuAndToast() {
  for (const viewport of [
    { width: 390, height: 844, label: '390x844' },
    { width: 320, height: 844, label: '320x844' },
  ]) {
    for (const theme of themes) {
      {
        const { context, page } = await open(theme, 'default', viewport.width, viewport.height)
        await page.goto(base + '/components/context-menu/')
        await settle(page)
        const frame = await example(page, 'context-menu', 'long-label')
        await frame.locator('.x-context-menu-trigger').nth(1).click({ button: 'right' })
        const menu = page.locator('.x-menu-content')
        await menu.waitFor()
        await menu.locator('.x-menu-sub-trigger').click()
        const submenu = page.locator('.x-menu-sub-content')
        await submenu.waitFor()
        await shot(
          page,
          meta(
            `p2-context-submenu__zh__${theme}__default__${viewport.label}__open`,
            'p2-context-submenu',
            '/components/context-menu/',
            theme,
            'default',
            viewport.label,
            'open',
            'zh',
            ['long context submenu inside the narrow viewport'],
          ),
          false,
          submenu,
        )
        await context.close()
      }
      {
        const { context, page } = await open(theme, 'default', viewport.width, viewport.height)
        await page.goto(base + '/components/toast/')
        await settle(page)
        const frame = await example(page, 'toast', 'queue')
        await frame.getByTestId('toast-queue-unbroken').click()
        const toast = page.locator('.x-toast').last()
        await toast.waitFor()
        await shot(
          page,
          meta(
            `p2-toast-unbroken__zh__${theme}__default__${viewport.label}__open`,
            'p2-toast-unbroken',
            '/components/toast/',
            theme,
            'default',
            viewport.label,
            'open',
            'zh',
            ['unbroken Toast text stays inside the content column'],
          ),
          false,
          toast,
        )
        await context.close()
      }
    }
  }
}

async function captureWorkbenchSections() {
  for (const theme of themes) {
    const { context, page } = await open(theme, 'default', 1280, 800)
    await page.goto(base + '/design-system/')
    await settle(page)
    await shot(
      page,
      meta(
        `p2-workbench__zh__${theme}__default__1280x800__section`,
        'p2-workbench',
        '/design-system/',
        theme,
        'default',
        '1280x800',
        'section',
        'zh',
        ['full workbench composition'],
      ),
      false,
      page.locator('#workbench'),
    )
    await shot(
      page,
      meta(
        `p2-integrated-workspace__zh__${theme}__default__1280x800__section`,
        'p2-integrated-workspace',
        '/design-system/',
        theme,
        'default',
        '1280x800',
        'section',
        'zh',
        ['integrated workspace composition'],
      ),
      false,
      page.getByTestId('p2-workspace'),
    )
    await context.close()
  }
}

async function captureP2Showcase() {
  const routes = [
    { lang: 'zh', route: '/design-system/' },
    { lang: 'en', route: '/en/design-system/' },
  ]

  // Full section, both languages, both themes, all three densities.
  for (const { lang, route } of routes) {
    for (const theme of themes) {
      for (const density of densities) {
        const { context, page } = await open(theme, density, 1440, 900, lang)
        await page.goto(base + route + '#overlays')
        await settle(page)
        const section = page.getByTestId('p2-overlays-showcase')
        await section.waitFor()
        await page.addStyleTag({ content: '.docs-header { position: static !important; }' })
        await shot(
          page,
          meta(
            `p2-showcase__${lang}__${theme}__${density}__1440x900__section`,
            'p2-showcase',
            route,
            theme,
            density,
            '1440x900',
            'section',
            lang,
          ),
          false,
          section,
        )
        await context.close()
      }
    }
  }

  // Fixed open-state scenes: menus, modal families, toast queue, workspace sync,
  // and the workspace empty state.
  for (const { lang, route } of routes) {
    for (const theme of themes) {
      const { context, page } = await open(theme, 'default', 1440, 900, lang)
      await page.goto(base + route + '#overlays')
      await settle(page)
      await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
      const dismiss = lang === 'zh' ? '取消' : 'Cancel'
      const confirmDelete = lang === 'zh' ? '确认删除' : 'Confirm deletion'

      await page.getByTestId('p2-menu-anatomy-trigger').click()
      await page.getByTestId('p2-menu-anatomy').waitFor()
      await shot(
        page,
        meta(
          `p2-menu-open__${lang}__${theme}__default__1440x900__open`,
          'p2-menu-open',
          route,
          theme,
          'default',
          '1440x900',
          'open',
          lang,
          ['menu anatomy open', 'checked and danger items visible'],
        ),
        false,
        page.getByTestId('p2-menu-anatomy'),
      )
      await page.keyboard.press('Escape')

      await page.getByTestId('p2-dialog-trigger').click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      await shot(
        page,
        meta(
          `p2-dialog-open__${lang}__${theme}__default__1440x900__open`,
          'p2-dialog-open',
          route,
          theme,
          'default',
          '1440x900',
          'open',
          lang,
          ['dialog open', 'header close aligned', 'nested form'],
        ),
      )
      await page.keyboard.press('Escape')

      await page.getByRole('button', { name: confirmDelete }).click()
      const alertDialog = page.getByRole('alertdialog')
      await alertDialog.waitFor()
      await shot(
        page,
        meta(
          `p2-alert-dialog-open__${lang}__${theme}__default__1440x900__open`,
          'p2-alert-dialog-open',
          route,
          theme,
          'default',
          '1440x900',
          'open',
          lang,
          ['alert dialog open', 'cancel and danger action'],
        ),
      )
      await page.keyboard.press('Escape')

      await page.getByTestId('p2-drawer-trigger').click()
      const drawer = page.getByTestId('p2-drawer')
      await drawer.waitFor()
      await page.waitForTimeout(220)
      await shot(
        page,
        meta(
          `p2-drawer-open__${lang}__${theme}__default__1440x900__open`,
          'p2-drawer-open',
          route,
          theme,
          'default',
          '1440x900',
          'open',
          lang,
          ['drawer open', 'header/footer visible', 'body scrolls'],
        ),
      )
      await page.keyboard.press('Escape')

      await page.getByTestId('p2-quick-filter-trigger').click()
      const popover = page.getByTestId('p2-quick-filter')
      await popover.waitFor()
      await shot(
        page,
        meta(
          `p2-popover-open__${lang}__${theme}__default__1440x900__open`,
          'p2-popover-open',
          route,
          theme,
          'default',
          '1440x900',
          'open',
          lang,
          ['quick filter popover open'],
        ),
      )
      await page.keyboard.press('Escape')

      await page.getByTestId('p2-toast-three').click()
      await page.waitForTimeout(180)
      await shot(
        page,
        meta(
          `p2-toast-queue__${lang}__${theme}__default__1440x900__open`,
          'p2-toast-queue',
          route,
          theme,
          'default',
          '1440x900',
          'open',
          lang,
          ['two toasts after FIFO eviction'],
        ),
        false,
        page.locator('.x-toast-viewport'),
      )
      await page.getByTestId('p2-toast-dismiss').click()

      await page.getByTestId('p2-workspace-sync').click()
      await page.getByTestId('p2-workspace-success').waitFor({ timeout: 5000 })
      await shot(
        page,
        meta(
          `p2-workspace-sync__${lang}__${theme}__default__1440x900__success`,
          'p2-workspace-sync',
          route,
          theme,
          'default',
          '1440x900',
          'success',
          lang,
          ['sync success alert'],
        ),
        false,
        page.getByTestId('p2-workspace'),
      )

      let remaining = await page.locator('[data-testid^="p2-workspace-row-"]').count()
      while (remaining > 0) {
        await page.locator('[data-testid^="p2-workspace-row-"]').first().click()
        await page.getByTestId('p2-workspace-delete').click()
        await page.getByTestId('p2-delete-confirm').click()
        await page.getByTestId('p2-delete-dialog').waitFor({ state: 'hidden' })
        remaining -= 1
      }
      await page.getByTestId('p2-workspace-empty').waitFor()
      await shot(
        page,
        meta(
          `p2-workspace-empty__${lang}__${theme}__default__1440x900__empty`,
          'p2-workspace-empty',
          route,
          theme,
          'default',
          '1440x900',
          'empty',
          lang,
          ['last deletion shows empty state'],
        ),
        false,
        page.getByTestId('p2-workspace'),
      )

      await page.addStyleTag({ content: '.docs-header { position: static !important; }' })
      await shot(
        page,
        meta(
          `p2-showcase-after-flow__${lang}__${theme}__default__1440x900__section`,
          'p2-showcase-after-flow',
          route,
          theme,
          'default',
          '1440x900',
          'section',
          lang,
        ),
        false,
        page.getByTestId('p2-overlays-showcase'),
      )
      await context.close()
    }
  }

  // Narrow showcase.
  for (const viewport of [
    { width: 390, height: 844, label: '390x844' },
    { width: 320, height: 844, label: '320x844' },
  ]) {
    for (const theme of themes) {
      const { context, page } = await open(theme, 'default', viewport.width, viewport.height)
      await page.goto(base + '/design-system/#overlays')
      await settle(page)
      const section = page.getByTestId('p2-overlays-showcase')
      await section.waitFor()
      await page.addStyleTag({ content: '.docs-header { position: static !important; }' })
      await shot(
        page,
        meta(
          `p2-showcase__zh__${theme}__default__${viewport.label}__section`,
          'p2-showcase',
          '/design-system/',
          theme,
          'default',
          viewport.label,
          'section',
          'zh',
        ),
        false,
        section,
      )
      await context.close()
    }
  }
}

async function focusInfo(page) {
  return page.evaluate(() => {
    const element = document.activeElement
    if (!(element instanceof HTMLElement)) return [null, null, null]
    return [
      element.tagName,
      element.getAttribute('data-testid'),
      element.className,
    ]
  })
}

async function submenuTextVisibility(page, panelSelector) {
  return page.evaluate((panelSelector) => {
    const panel = document.querySelector(panelSelector)
    const bounds = panel.getBoundingClientRect()
    const style = getComputedStyle(panel)
    const left = bounds.left + Number.parseFloat(style.borderLeftWidth)
    const right = bounds.right - Number.parseFloat(style.borderRightWidth)
    const top = bounds.top + Number.parseFloat(style.borderTopWidth)
    const bottom = bounds.bottom - Number.parseFloat(style.borderBottomWidth)
    const inspect = (element) => {
      let total = 0
      let visible = 0
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode()
      while (node !== null) {
        const text = node.data
        for (let index = 0; index < text.length; index += 1) {
          if (text[index].trim() === '') continue
          total += 1
          const range = document.createRange()
          range.setStart(node, index)
          range.setEnd(node, index + 1)
          const rect = [...range.getClientRects()].find(
            (candidate) => candidate.width > 0 && candidate.height > 0,
          )
          if (rect === undefined) continue
          const inside =
            rect.left >= left - 0.5 &&
            rect.right <= right + 0.5 &&
            rect.top >= top - 0.5 &&
            rect.bottom <= bottom + 0.5
          if (!inside) continue
          const hit = document.elementFromPoint(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
          )
          if (hit !== null && element.contains(hit)) visible += 1
        }
        node = walker.nextNode()
      }
      return { text: element.textContent.trim().slice(0, 20), total, visible }
    }
    const items = [...panel.querySelectorAll('[role^="menuitem"]:not([data-disabled])')]
    return { first: inspect(items[0]), last: inspect(items.at(-1)) }
  }, panelSelector)
}

async function captureReviewFollowUps() {
  // #122: the overlay section's own delete launcher keeps its close focus;
  // the workspace entry keeps the row focus covered by #117.
  for (const lang of ['zh', 'en']) {
    for (const theme of themes) {
      const route = lang === 'zh' ? '/design-system/#overlays' : '/en/design-system/#overlays'
      const { context, page } = await open(theme, 'default', 390, 844, lang)
      await page.goto(base + route)
      await settle(page)
      await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
      const launcher = page.getByTestId('p2-overlay-confirm-delete')
      await launcher.focus()
      await page.keyboard.press('Enter')
      await page.getByTestId('p2-delete-dialog').waitFor()
      await page.keyboard.press('Escape')
      await page.getByTestId('p2-delete-dialog').waitFor({ state: 'hidden' })
      await page.waitForTimeout(120)
      const entry = await shot(
        page,
        meta(
          `review-overlay-delete-escape__${lang}__${theme}__default__390x844__focus`,
          'p2-review-overlay-delete-escape',
          route,
          theme,
          'default',
          '390x844',
          'escape-focus',
          lang,
          ['overlay launcher receives focus after Escape'],
        ),
      )
      entry.focus = await focusInfo(page)
      entry.expectation = 'p2-overlay-confirm-delete'
      await context.close()
    }
  }

  // #114: clipboard results drive the toast.
  {
    const { context, page } = await open('trading-dark', 'default', 1280, 800, 'en')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(base + '/en/design-system/#overlays')
    await settle(page)
    const row = page.getByTestId('p2-workspace-row-4812')
    await row.scrollIntoViewIfNeeded()
    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Copy ID' }).click()
    await page.locator('.x-toast-title').filter({ hasText: 'ID copied' }).waitFor()
    const entry = await shot(
      page,
      meta(
        'review-copy-success__en__trading-dark__default__1280x800__toast',
        'p2-review-copy-success',
        '/en/design-system/',
        'trading-dark',
        'default',
        '1280x800',
        'success-toast',
        'en',
        ['clipboard write succeeded'],
      ),
    )
    entry.clipboard = await page.evaluate(() => navigator.clipboard.readText())
    await context.close()
  }
  {
    const { context, page } = await open('trading-light', 'default', 1280, 800, 'en', {
      initScript: () => {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: () => Promise.reject(new DOMException('Write denied', 'NotAllowedError')),
            readText: () => Promise.resolve('clipboard sentinel'),
          },
        })
      },
    })
    await page.goto(base + '/en/design-system/#overlays')
    await settle(page)
    const row = page.getByTestId('p2-workspace-row-4812')
    await row.scrollIntoViewIfNeeded()
    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Copy ID' }).click()
    await page.locator('.x-toast-title').filter({ hasText: 'Copy failed' }).waitFor()
    const entry = await shot(
      page,
      meta(
        'review-copy-denied__en__trading-light__default__1280x800__toast',
        'p2-review-copy-denied',
        '/en/design-system/',
        'trading-light',
        'default',
        '1280x800',
        'failure-toast',
        'en',
        ['clipboard write denied'],
      ),
    )
    entry.clipboard = await page.evaluate(() => navigator.clipboard.readText())
    await context.close()
  }

  // #119: a long localized close label keeps the title and description.
  for (const lang of ['zh', 'en']) {
    for (const [slug, id, triggerName, closeTestId] of [
      ['dialog', 'header-close', lang === 'zh' ? '打开对话框' : 'Open dialog', 'dialog-header-close'],
      ['drawer', 'header-close', lang === 'zh' ? '打开抽屉' : 'Open drawer', 'drawer-header-close'],
    ]) {
      const { context, page } = await open('trading-light', 'comfortable', 320, 844, lang)
      const route = lang === 'zh' ? `/components/${slug}/` : `/en/components/${slug}/`
      await page.goto(base + route)
      await settle(page)
      const frame = example(page, slug, id)
      await frame.getByRole('button', { name: triggerName }).click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      await page.waitForTimeout(220)
      const close = page.getByTestId(closeTestId)
      const title = dialog.locator(slug === 'dialog' ? '.x-dialog-title' : '.x-drawer-title')
      const description = dialog.locator(
        slug === 'dialog' ? '.x-dialog-description' : '.x-drawer-description',
      )
      await title.evaluate((element) => {
        element.textContent = 'Visible title'
      })
      if ((await description.count()) > 0) {
        await description.evaluate((element) => {
          element.textContent = 'Supporting text'
        })
      }
      await close.evaluate((element, label) => {
        element.textContent = label
      }, lang === 'zh' ? '取消关闭并返回尚未完成的所有对账记录和过滤条件' : 'Cancel and return to every unfinished reconciliation and filter')
      await page.waitForTimeout(80)
      const measured = await dialog.evaluate((element) => {
        const read = (target) => {
          const range = document.createRange()
          range.selectNodeContents(target)
          const rect = range.getBoundingClientRect()
          return {
            clientWidth: target.clientWidth,
            scrollWidth: target.scrollWidth,
            right: rect.right,
          }
        }
        const closeElement = element.querySelector('.x-dialog-close, .x-drawer-close')
        const closeRect = closeElement.getBoundingClientRect()
        return {
          close: { clientWidth: closeElement.clientWidth, scrollWidth: closeElement.scrollWidth },
          closeLeft: closeRect.left,
          title: read(element.querySelector('.x-dialog-title, .x-drawer-title')),
          description: (() => {
            const target = element.querySelector('.x-dialog-description, .x-drawer-description')
            return target === null ? null : read(target)
          })(),
        }
      })
      const entry = await shot(
        page,
        meta(
          `review-long-close-${slug}__${lang}__trading-light__comfortable__320x844__open`,
          `p2-review-long-close-${slug}`,
          route,
          'trading-light',
          'comfortable',
          '320x844',
          'open',
          lang,
          [
            `title clientWidth ${measured.title.clientWidth}px`,
            `title right ${measured.title.right.toFixed(1)}px <= close left ${measured.closeLeft.toFixed(1)}px`,
          ],
        ),
        false,
        dialog,
      )
      entry.titleClientWidth = measured.title.clientWidth
      entry.titleRight = measured.title.right
      entry.closeLeft = measured.closeLeft
      entry.description = measured.description
      await page.keyboard.press('Escape')
      await context.close()
    }
  }

  // #113: localized Tooltip edge.
  for (const lang of ['zh', 'en']) {
    const { context, page } = await open('trading-dark', 'default', 390, 844, lang)
    await page.goto(base + (lang === 'zh' ? '/components/tooltip/' : '/en/components/tooltip/'))
    await settle(page)
    const frame = example(page, 'tooltip', 'edge')
    await frame.getByRole('button', { name: lang === 'zh' ? '左边缘' : 'Leading edge' }).hover()
    const tooltip = page.getByRole('tooltip')
    await tooltip.waitFor()
    await page.waitForTimeout(150)
    const entry = await shot(
      page,
      meta(
        `review-tooltip-edge__${lang}__trading-dark__default__390x844__open`,
        'p2-review-tooltip-edge',
        lang === 'zh' ? '/components/tooltip/' : '/en/components/tooltip/',
        'trading-dark',
        'default',
        '390x844',
        'open',
        lang,
        ['edge tooltip open with localized trigger and body'],
      ),
    )
    entry.tooltipText = await tooltip.innerText()
    await context.close()
  }

  // #116: indeterminate Progress has no stale percentage label.
  {
    const { context, page } = await open('trading-dark', 'default', 1440, 900, 'zh')
    await page.goto(base + '/design-system/#overlays')
    await settle(page)
    await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: '不确定', exact: true }).first().click()
    const progress = page.getByTestId('p2-progress-live')
    await progress.waitFor()
    const entry = await shot(
      page,
      meta(
        'review-progress-indeterminate__zh__trading-dark__default__1440x900__state',
        'p2-review-progress-indeterminate',
        '/design-system/',
        'trading-dark',
        'default',
        '1440x900',
        'indeterminate',
        'zh',
        ['indeterminate progress uses a percentage-free label'],
      ),
      false,
      page.locator('#p2-feedback'),
    )
    entry.progressAriaLabel = await progress.getAttribute('aria-label')
    entry.progressState = await progress.getAttribute('data-state')
    await context.close()
  }

  // #116: Dialog-nested Tooltip.
  {
    const { context, page } = await open('trading-dark', 'default', 1440, 900, 'zh')
    await page.goto(base + '/components/dialog/')
    await settle(page)
    const frame = example(page, 'dialog', 'form')
    await frame.getByRole('button', { name: '编辑策略' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    const help = dialog.getByRole('button', { name: '帮助' })
    await help.focus()
    await help.hover()
    const tooltip = page.getByRole('tooltip')
    await tooltip.waitFor()
    const entry = await shot(
      page,
      meta(
        'review-dialog-tooltip__zh__trading-dark__default__1440x900__open',
        'p2-review-dialog-tooltip',
        '/components/dialog/',
        'trading-dark',
        'default',
        '1440x900',
        'open',
        'zh',
        ['Dialog-nested Help tooltip open'],
      ),
      false,
      dialog,
    )
    entry.tooltipText = await tooltip.innerText()
    await context.close()
  }

  // #112: narrow right-edge submenu keeps readable labels.
  for (const lang of ['zh', 'en']) {
    for (const theme of themes) {
      const route = lang === 'zh' ? '/design-system/#overlays' : '/en/design-system/#overlays'
      const { context, page } = await open(theme, 'default', 320, 844, lang)
      await page.goto(base + route)
      await settle(page)
      await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
      await page.getByTestId('p2-menu-long-top-trigger').click()
      const root = page.getByTestId('p2-menu-long-top')
      await root.waitFor()
      await page.getByTestId('p2-menu-long-top-sub-trigger').focus()
      await page.keyboard.press('ArrowRight')
      const submenu = page.locator('.x-menu-sub-content')
      await submenu.waitFor()
      await page.waitForTimeout(180)
      const geometry = await submenu.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return {
          x: rect.x,
          right: rect.right,
          width: rect.width,
          top: rect.top,
          bottom: rect.bottom,
          clientHeight: element.clientHeight,
          scrollHeight: element.scrollHeight,
        }
      })
      const openEntry = await shot(
        page,
        meta(
          `review-menu-narrow-submenu-open__${lang}__${theme}__default__320x844__open`,
          'p2-review-menu-narrow-submenu',
          route,
          theme,
          'default',
          '320x844',
          'open',
          lang,
          ['submenu keeps a readable width', 'first and last glyphs are fully visible'],
        ),
      )
      openEntry.submenu = geometry
      openEntry.textVisible = await submenuTextVisibility(page, '.x-menu-sub-content')
      await page.keyboard.press('End')
      await page.waitForTimeout(120)
      const endEntry = await shot(
        page,
        meta(
          `review-menu-narrow-submenu-end__${lang}__${theme}__default__320x844__end`,
          'p2-review-menu-narrow-submenu',
          route,
          theme,
          'default',
          '320x844',
          'end',
          lang,
          ['End reaches the last item', 'first and last glyphs are fully visible'],
        ),
      )
      endEntry.submenu = await submenu.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return {
          x: rect.x,
          right: rect.right,
          width: rect.width,
          top: rect.top,
          bottom: rect.bottom,
          clientHeight: element.clientHeight,
          scrollHeight: element.scrollHeight,
        }
      })
      endEntry.textVisible = await submenuTextVisibility(page, '.x-menu-sub-content')
      await page.keyboard.press('Escape')
      await submenu.waitFor({ state: 'hidden' })
      await page.keyboard.press('Escape')
      await root.waitFor({ state: 'hidden' })
      await context.close()
    }
  }
}

const run = mode === 'pairs' ? 'pairs' : mode
if (run === 'review') {
  await captureReviewFollowUps()
} else if (run === 'before' || run === 'all') {
  await captureExampleCrops()
  await captureOpenStates()
  await captureNarrowOverlays()
  await captureDesignSystemPages()
}
if (run === 'after' || run === 'all') {
  await captureExampleCrops()
  await captureOpenStates()
  await captureNarrowOverlays()
  await captureDesignSystemPages()
  await captureDensityExampleCrops()
  await captureNarrowExampleCrops()
  await captureZoomScenes()
  await captureTouchScenes()
  await captureNarrowSubmenuAndToast()
  await captureWorkbenchSections()
  await captureP2Showcase()
  await captureReviewFollowUps()
}

const manifest = {
  issue: 79,
  sha,
  mode,
  base,
  browser: browserVersion,
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
  images,
}
writeFileSync(`${out}/manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`)
writeFileSync(
  `${out}/SHA256SUMS`,
  `${images.map((image) => `${image.sha256}  ${image.file}`).join('\n')}\n`,
)
await browser.close()
console.log(`captured ${images.length} images into ${out}`)
