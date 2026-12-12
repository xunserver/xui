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

const run = mode === 'pairs' ? 'pairs' : mode
if (run === 'before' || run === 'all') {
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
