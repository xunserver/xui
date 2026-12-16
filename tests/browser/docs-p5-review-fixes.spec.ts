import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

async function setPreferences(
  page: Page,
  preferences: { theme?: string; density?: string; lang?: string } = {},
) {
  const { theme = 'trading-dark', density = 'default', lang = 'zh' } = preferences
  await page.addInitScript(
    ({ theme: nextTheme, density: nextDensity, lang: nextLang }) => {
      window.localStorage.setItem('x-docs-theme', nextTheme)
      window.localStorage.setItem('x-docs-density', nextDensity)
      window.localStorage.setItem('x-docs-lang', nextLang)
    },
    { theme, density, lang },
  )
}

async function failStorageWrites(page: Page) {
  await page.evaluate(() => {
    Storage.prototype.setItem = function setItem() {
      throw new DOMException('QuotaExceededError')
    }
  })
}

async function linkHref(link: Locator): Promise<string> {
  return (await link.getAttribute('href')) ?? ''
}

test.describe('P5 review fix regressions', () => {
  test('theme and density toggles keep visible state and keep cycling when storage writes fail', async ({
    page,
  }) => {
    await setPreferences(page)
    await page.goto('/components/button/')
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'default')
    await failStorageWrites(page)

    const theme = page.getByTestId('docs-theme-toggle')
    await theme.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(theme.locator('.x-site-toggle-label')).toHaveText('深色主题')
    await expect(theme).toHaveAttribute('aria-pressed', 'true')
    await expect(theme).toHaveAttribute('aria-label', '深色主题 — 切换主题')
    await expect(theme).toHaveAttribute('title', '深色主题 — 切换主题')
    await theme.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(theme.locator('.x-site-toggle-label')).toHaveText('浅色主题')
    await expect(theme).toHaveAttribute('aria-pressed', 'false')

    const density = page.getByTestId('docs-density-toggle')
    await density.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'comfortable')
    await expect(density.locator('.x-site-toggle-label')).toHaveText('密度：宽松')
    await expect(density).toHaveAttribute('aria-label', '密度：宽松 — 切换密度')
    await expect(density).toHaveAttribute('title', '密度：宽松 — 切换密度')
    await density.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'compact')
    await expect(density.locator('.x-site-toggle-label')).toHaveText('密度：紧凑')
    await expect(density).toHaveAttribute('aria-label', '密度：紧凑 — 切换密度')
  })

  test('language toggle preserves same-page hash and query after hashchange and SPA navigation', async ({
    page,
  }) => {
    await setPreferences(page)
    await page.goto('/components/button/')
    const language = page.getByTestId('docs-language-toggle')
    expect(await linkHref(language)).toBe('/en/components/button/')

    await page.getByTestId('docs-toc').getByRole('link', { name: 'API' }).click()
    await expect(page).toHaveURL(/\/components\/button\/#api$/)
    await expect.poll(() => linkHref(language)).toBe('/en/components/button/#api')

    await language.click()
    await expect(page).toHaveURL(/\/en\/components\/button\/#api$/)
    await expect(page.locator('#api')).toBeVisible()

    await page.goto('/components/button/')
    await expect(page.getByTestId('docs-language-toggle')).toHaveAttribute(
      'href',
      '/en/components/button/',
    )
    await page.evaluate(() => {
      const anchor = document.createElement('a')
      anchor.href = '/components/button/?x=1#api'
      anchor.id = 'f03-same-page-query-hash'
      anchor.textContent = 'same route probe'
      document.body.append(anchor)
      anchor.click()
    })
    await expect(page).toHaveURL(/\/components\/button\/\?x=1#api$/)
    await expect(page.getByTestId('docs-language-toggle')).toHaveAttribute(
      'href',
      '/en/components/button/?x=1#api',
    )
  })
})

test.describe('P5 review group 2 regressions', () => {
  test('AI generated guide expands in document flow without nested scroll panels', async ({
    page,
  }) => {
    for (const lang of [
      { prefix: '', label: 'zh' },
      { prefix: '/en', label: 'en' },
    ] as const) {
      await setPreferences(page)
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(`${lang.prefix}/guides/ai/`)
      const details = page.getByTestId('ai-generated-details')
      const content = page.getByTestId('ai-generated-content')
      await expect(details).not.toHaveAttribute('open', '')
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight),
        `${lang.label} default AI guide height`,
      ).toBeLessThan(12000)
      await details.locator('summary').click()
      await expect(details).toHaveAttribute('open', '')
      await expect(content).toBeVisible()
      await expect(page.getByTestId('ai-raw-llms-link')).toBeVisible()
      const metrics = await content.evaluate((element) => {
        const style = getComputedStyle(element)
        const pre = element.querySelector('.x-code-pre')
        return {
          overflowY: style.overflowY,
          scrollHeight: element.scrollHeight,
          clientHeight: element.clientHeight,
          scrollTop: element.scrollTop,
          preMaxHeight: pre === null ? null : getComputedStyle(pre).maxHeight,
        }
      })
      expect(metrics.overflowY, `${lang.label} overflow-y`).not.toBe('auto')
      expect(metrics.overflowY, `${lang.label} overflow-y`).not.toBe('scroll')
      expect(metrics.scrollHeight, `${lang.label} panel scroll height`).toBeLessThanOrEqual(
        metrics.clientHeight + 1,
      )
      expect(metrics.preMaxHeight, `${lang.label} nested code max-height`).toBe('none')

      await content.locator('a').first().focus()
      const before = await page.evaluate(() => window.scrollY)
      await page.keyboard.press('PageDown')
      await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBeGreaterThan(before)
      expect(await content.evaluate((element) => element.scrollTop)).toBe(0)

      await page.setViewportSize({ width: 390, height: 844 })
      await page.reload()
      await expect(details).not.toHaveAttribute('open', '')
      await details.locator('summary').click()
      await expect(content).toBeVisible()
      expect(
        await content.evaluate(
          (element) => element.scrollHeight <= element.clientHeight + 1,
        ),
        `${lang.label} narrow panel scroll`,
      ).toBe(true)
    }
  })

  test('Resizable examples and design-system keep every DOM id unique and aria-controls local', async ({
    page,
  }) => {
    for (const path of ['/components/resizable/', '/en/components/resizable/']) {
      await page.goto(path)
      await expect(page.locator('.x-resizable-handle').first()).toBeAttached()
      const result = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[id]')].map((element) => element.id)
        const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index)
        const controls = [...document.querySelectorAll('.x-resizable-handle')].map(
          (handle) => {
            const targetId = handle.getAttribute('aria-controls')
            const target = targetId === null ? null : document.getElementById(targetId)
            return {
              targetId,
              insideExample:
                target !== null &&
                handle.closest('.docs-example') !== null &&
                handle.closest('.docs-example')?.contains(target) === true,
            }
          },
        )
        return { duplicates, controls }
      })
      expect(result.duplicates, `${path} duplicate ids`).toEqual([])
      expect(result.controls.length).toBeGreaterThan(3)
      for (const control of result.controls) {
        expect(control.targetId, `${path} aria-controls`).toBeTruthy()
        expect(control.insideExample, `${path} aria-controls ${control.targetId}`).toBe(true)
      }
    }

    for (const path of ['/design-system/', '/en/design-system/']) {
      await page.goto(path)
      await expect(page.getByTestId('p3-workbench')).toBeVisible()
      const duplicates = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[id]')].map((element) => element.id)
        return ids.filter((id, index) => ids.indexOf(id) !== index)
      })
      expect(duplicates, `${path} duplicate ids`).toEqual([])
    }
  })

  test('Toast detail keeps one uniquely named viewport per example', async ({ page }) => {
    for (const path of ['/components/toast/', '/en/components/toast/']) {
      await page.goto(path)
      await expect(page.locator('[data-testid="toast-viewport"]')).toHaveCount(4)
      const result = await page.evaluate(() => {
        const frames = [...document.querySelectorAll('.docs-example')].map((frame) => ({
          testid: frame.getAttribute('data-testid'),
          viewports: [...frame.querySelectorAll('.x-toast-viewport')].map((viewport) => ({
            label: viewport.getAttribute('aria-label'),
          })),
        }))
        const labels = [...document.querySelectorAll('[data-testid="toast-viewport"]')].map(
          (viewport) => viewport.getAttribute('aria-label') ?? '',
        )
        return { frames, labels }
      })
      expect(new Set(result.labels).size, `${path} unique toast labels`).toBe(4)
      expect(result.labels.every((label) => label.length > 0)).toBe(true)
      for (const frame of result.frames) {
        expect(frame.viewports.length, `${path} ${frame.testid} viewport count`).toBe(1)
      }
      const axe = await new AxeBuilder({ page }).analyze()
      expect(axe.violations, `${path} axe violations`).toEqual([])
    }

    await page.goto('/en/components/toast/')
    const queue = page.getByTestId('docs-example-toast-queue')
    await queue.getByTestId('toast-queue-add').click()
    await expect(page.locator('.x-toast')).toHaveCount(2)
    await page.keyboard.press('Escape')
  })

  test('Breadcrumb detail uses unique landmarks and passes full axe', async ({ page }) => {
    for (const path of ['/components/breadcrumb/', '/en/components/breadcrumb/']) {
      await page.goto(path)
      const crumb = page.getByTestId('docs-breadcrumb')
      await expect(crumb).toBeVisible()
      const labels = await page
        .locator('nav[aria-label], nav[aria-labelledby]')
        .evaluateAll((elements) =>
          elements
            .filter(
              (element) =>
                element.getClientRects().length > 0 &&
                (element.getAttribute('aria-label') ?? '').length > 0,
            )
            .map((element) => element.getAttribute('aria-label') ?? ''),
        )
      expect(labels.length, `${path} breadcrumb navs`).toBeGreaterThanOrEqual(3)
      expect(new Set(labels).size, `${path} unique breadcrumb labels`).toBe(labels.length)
      const axe = await new AxeBuilder({ page }).analyze()
      expect(axe.violations, `${path} axe violations`).toEqual([])
    }
  })

  test('Skeleton examples expose loading status on allowed roles and pass full axe', async ({
    page,
  }) => {
    for (const [path, label] of [
      ['/components/skeleton/', '正在加载记录'],
      ['/en/components/skeleton/', 'Loading records'],
    ] as const) {
      await page.goto(path)
      for (const testid of ['example-skeleton-card', 'example-skeleton-list']) {
        const frame = page.getByTestId(testid)
        await expect(frame).toHaveAttribute('role', 'status')
        await expect(frame).toHaveAttribute('aria-busy', 'true')
      }
      await expect(page.getByTestId('example-skeleton-card')).toHaveAttribute(
        'aria-label',
        /Loading position/,
      )
      await expect(page.getByTestId('example-skeleton-list')).toHaveAttribute(
        'aria-label',
        label,
      )
      const axe = await new AxeBuilder({ page }).analyze()
      expect(axe.violations, `${path} axe violations`).toEqual([])
    }
  })

  test('Pagination detail examples have distinct landing names and pass full axe', async ({
    page,
  }) => {
    for (const path of ['/components/pagination/', '/en/components/pagination/']) {
      await page.goto(path)
      const labels = await page
        .locator('.x-pagination[aria-label]')
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute('aria-label') ?? ''),
        )
      expect(labels.length, `${path} pagination nav count`).toBeGreaterThanOrEqual(8)
      expect(new Set(labels).size, `${path} unique pagination labels`).toBe(labels.length)
      const axe = await new AxeBuilder({ page }).analyze()
      expect(axe.violations, `${path} axe violations`).toEqual([])
    }
  })

  test('Dialog scroll and Drawer sides examples produce body scrolling on desktop and narrow viewports', async ({
    page,
  }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport)
      await page.goto('/components/dialog/')
      const dialogFrame = page.getByTestId('docs-example-dialog-scroll')
      await dialogFrame.getByRole('button', { name: 'View order history' }).click()
      const dialog = page.getByRole('dialog', { name: 'Order history' })
      await expect(dialog).toBeVisible()
      const dialogBody = dialog.locator('.x-dialog-body')
      const dialogMetrics = await dialogBody.evaluate((element) => {
        const before = element.scrollTop
        element.scrollTop = 120
        return {
          scrollHeight: element.scrollHeight,
          clientHeight: element.clientHeight,
          before,
          after: element.scrollTop,
        }
      })
      expect(dialogMetrics.scrollHeight, `dialog ${viewport.width}`).toBeGreaterThan(
        dialogMetrics.clientHeight,
      )
      expect(dialogMetrics.after, `dialog scroll ${viewport.width}`).toBeGreaterThan(0)
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()

      await page.goto('/components/drawer/')
      const drawerFrame = page.getByTestId('docs-example-drawer-sides')
      for (const side of ['top', 'right', 'bottom', 'left'] as const) {
        const label = { top: '打开顶部抽屉', right: '打开右侧抽屉', bottom: '打开底部抽屉', left: '打开左侧抽屉' }[side]
        await drawerFrame.getByRole('button', { name: label }).click()
        const drawer = page.getByRole('dialog', { name: new RegExp('抽屉$') })
        await expect(drawer).toBeVisible()
        const drawerBody = drawer.locator('.x-drawer-body')
        const metrics = await drawerBody.evaluate((element) => {
          element.scrollTop = 120
          return {
            scrollHeight: element.scrollHeight,
            clientHeight: element.clientHeight,
            scrollTop: element.scrollTop,
          }
        })
        expect(metrics.scrollHeight, `drawer ${side} ${viewport.width}`).toBeGreaterThan(
          metrics.clientHeight,
        )
        expect(metrics.scrollTop, `drawer ${side} scroll ${viewport.width}`).toBeGreaterThan(0)
        await page.keyboard.press('Escape')
        await expect(drawer).toBeHidden()
      }
    }
  })

  test('Design system showcase has unique landmarks across both languages', async ({
    page,
  }) => {
    for (const path of ['/design-system/', '/en/design-system/']) {
      await page.goto(path)
      await expect(page.getByTestId('p3-workbench')).toBeVisible()
      await page.waitForTimeout(300)
      const axe = await new AxeBuilder({ page }).withRules(['landmark-unique']).analyze()
      expect(axe.violations, `${path} landmark-unique`).toEqual([])
    }
  })
})


test.describe('P5 review group 3 regressions', () => {
  test('blocked main script still shows stored density in the static toggle label', async ({
    page,
  }) => {
    for (const entry of [
      { prefix: '', density: 'compact', lang: 'zh', label: '密度：紧凑', action: '切换密度' },
      {
        prefix: '/en',
        density: 'comfortable',
        lang: 'en',
        label: 'Density: Comfortable',
        action: 'Toggle density',
      },
    ] as const) {
      await setPreferences(page, { density: entry.density, lang: entry.lang })
      await page.route('**/assets/*.js', (route) => route.abort())
      await page.goto(`${entry.prefix}/`, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('html')).toHaveAttribute('data-x-density', entry.density)
      const toggle = page.getByTestId('docs-density-toggle')
      await expect(toggle.locator('.x-site-toggle-label')).toHaveText(entry.label)
      await expect(toggle).toHaveAttribute('aria-label', `${entry.label} — ${entry.action}`)
      await expect(toggle).toHaveAttribute('title', `${entry.label} — ${entry.action}`)
    }
  })

  test('site custom data attributes use x- prefixed names across shells and guides', async ({
    page,
  }) => {
    const oldNames = [
      'data-active',
      'data-catalog-link',
      'data-component-slug',
      'data-copy-state',
      'data-default',
      'data-example-id',
      'data-example-slug',
      'data-flash',
      'data-height-mode',
      'data-highlight-link',
      'data-language',
      'data-layout',
      'data-local-density',
      'data-local-theme',
      'data-measured',
      'data-mobile-open',
      'data-narrow',
      'data-narrow-pinning-limited',
      'data-native-prop',
      'data-npm-latest',
      'data-optional',
      'data-p4-link',
      'data-pair',
      'data-part',
      'data-prop',
      'data-published',
      'data-repo-published',
      'data-repo-version',
      'data-requested-width',
      'data-scope',
      'data-source-hash',
      'data-stability',
      'data-style-step',
      'data-theme',
      'data-theme-action',
      'data-theme-next-dark',
      'data-theme-next-light',
      'data-token',
      'data-token-group',
      'data-version',
      'data-width',
    ]
    const routes = [
      '/',
      '/components/',
      '/components/button/',
      '/guides/installation/',
      '/guides/theming/',
      '/design-system/',
      '/live-demo/',
    ]
    for (const route of routes) {
      await page.goto(route)
      await page.waitForLoadState('load')
      const found = await page.evaluate(
        (names) => names.filter((name) => document.querySelector(`[${name}]`) !== null),
        oldNames,
      )
      expect(found, `${route} legacy custom data attributes`).toEqual([])
    }
    const presence: Array<[string, string[]]> = [
      [
        '/',
        [
          '[data-x-layout="home"]',
          '[data-x-highlight-link]',
          '[data-x-source-hash]',
          '[data-x-theme-action]',
          '[data-x-theme-next-light]',
          '[data-x-theme-next-dark]',
        ],
      ],
      [
        '/components/',
        [
          '.docs-shell[data-x-layout="catalog"]',
          'a[data-x-catalog-link]',
          '[data-x-component-slug]',
          '[data-x-stability]',
        ],
      ],
      [
        '/components/button/',
        [
          '[data-x-example-slug="button"]',
          '[data-x-example-id]',
          '[data-x-language]',
          '.docs-props-part[data-x-part]',
          'tr[data-x-prop]',
          '[data-x-native-prop]',
          '[data-x-optional]',
        ],
      ],
      [
        '/guides/installation/',
        [
          '[data-x-repo-version]',
          '[data-x-npm-latest]',
          '[data-x-repo-published]',
          '[data-x-published]',
          '[data-x-style-step]',
          'li[data-x-step-required]',
        ],
      ],
      [
        '/guides/theming/',
        [
          '[data-x-token-group]',
          'tr[data-x-token]',
          'td[data-x-token-theme]',
          '[data-x-pair]',
          '[data-x-default]',
          '[data-x-measured]',
        ],
      ],
      [
        '/design-system/',
        [
          '[data-x-local-theme]',
          '[data-x-local-density]',
          '[data-x-category]',
          '[data-x-scope]',
          '[data-x-width]',
          '[data-x-narrow]',
          '[data-x-narrow-pinning-limited]',
          '[data-x-requested-width]',
          '[data-x-height-mode]',
          '[data-x-p4-link]',
        ],
      ],
      ['/components/calendar/', ['[data-x-prop-shape]']],
      ['/live-demo/', ['.x-demo-status[data-x-status]']],
    ]
    for (const [route, selectors] of presence) {
      await page.goto(route)
      await page.waitForLoadState('load')
      if (route === '/design-system/') {
        await page.locator('#grid').scrollIntoViewIfNeeded()
        await page.waitForTimeout(500)
      }
      for (const selector of selectors) {
        await expect(page.locator(selector).first(), `${route} ${selector}`).toBeAttached()
      }
    }
    const leftovers = await page.evaluate(() => ({
      propShape: document.querySelector('.docs-props-part[data-prop-shape]') !== null,
    }))
    expect(leftovers.propShape).toBe(false)

    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/components/')
    await page.getByTestId('docs-mobile-nav').click()
    await expect(page.locator('.docs-shell')).toHaveAttribute('data-x-mobile-open', 'true')
    await expect(page.locator('.x-site-mobile-panel')).toHaveAttribute('data-x-open', 'true')
  })

  test('route style sheets load shared and page CSS and SPA navigation adds route styles', async ({
    page,
  }) => {
    await page.goto('/')
    const hashes = async () =>
      (
        await page
          .locator('link[data-x-route-style]')
          .evaluateAll((links) =>
            links.map((link) => link.getAttribute('data-x-route-style') ?? ''),
          )
      ).sort()
    expect(await hashes()).toEqual(['base', 'home'])
    await page.goto('/guides/ai/')
    expect(await hashes()).toEqual(['base', 'guides'])
    await page.goto('/components/')
    expect(await hashes()).toEqual(['base', 'catalog'])
    await page.goto('/')
    await page.getByTestId('header-components').click()
    await expect(page).toHaveURL(/\/components\/$/)
    await expect(page.locator('link[data-x-route-style="catalog"]')).toHaveCount(1)
    await expect(page.locator('link[data-x-route-style="home"]')).toHaveCount(1)
    await expect
      .poll(async () =>
        page
          .locator('.x-catalog')
          .evaluate((element) => getComputedStyle(element).getPropertyValue('--x-catalog-rule').trim()),
      )
      .not.toBe('')
  })
})
