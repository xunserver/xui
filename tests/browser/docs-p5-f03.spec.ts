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

async function headerHeightMatches(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const header = document.querySelector('.docs-header')
    if (!(header instanceof HTMLElement)) return false
    const configured = Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--docs-header'),
    )
    const actual = header.getBoundingClientRect().height
    return Number.isFinite(configured) && configured > 0 && Math.abs(configured - actual) <= 2
  })
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const result = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(result.scrollWidth, `${label}: page width`).toBeLessThanOrEqual(result.clientWidth + 1)
}

async function expectAnchorBelowHeader(page: Page, id: string) {
  await expect
    .poll(
      async () =>
        page.evaluate((targetId) => {
          const header = document.querySelector('.docs-header')
          const target = document.getElementById(targetId)
          if (!(header instanceof HTMLElement) || !(target instanceof HTMLElement)) return false
          const headerBottom = header.getBoundingClientRect().bottom
          const targetTop = target.getBoundingClientRect().top
          const atBottom =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
          return targetTop >= headerBottom - 1 && (targetTop <= headerBottom + 96 || atBottom)
        }, id),
      { timeout: 5000, message: `#${id} should sit below the sticky header` },
    )
    .toBe(true)
}

async function visibleHeaderLinkBoxes(page: Page): Promise<Array<{ label: string; left: number; right: number; top: number; bottom: number }>> {
  return page.locator('.docs-header').evaluate((header) => {
    const boxes: Array<{ label: string; left: number; right: number; top: number; bottom: number }> = []
    for (const element of header.querySelectorAll<HTMLElement>('a, button')) {
      const style = getComputedStyle(element)
      if (style.display === 'none' || style.visibility === 'hidden') continue
      const rect = element.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      boxes.push({
        label: (element.getAttribute('data-testid') ?? element.getAttribute('aria-label') ?? element.textContent ?? '').trim(),
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      })
    }
    return boxes
  })
}

test.describe('F03 shell layouts and navigation', () => {
  test('chooses a layout per route, keeps home tree-free, and preserves the shared chrome', async ({
    page,
  }) => {
    await setPreferences(page)
    const cases = [
      { path: '/', layout: 'home' },
      { path: '/en/', layout: 'home' },
      { path: '/components/', layout: 'catalog' },
      { path: '/components/button/', layout: 'reading' },
      { path: '/en/guides/installation/', layout: 'reading' },
      { path: '/design-system/', layout: 'wide' },
      { path: '/live-demo/', layout: 'wide' },
      { path: '/404/', layout: 'missing' },
      { path: '/en/404/', layout: 'missing' },
    ] as const

    for (const entry of cases) {
      await page.goto(entry.path)
      await expect(page.locator(`.docs-shell[data-x-layout="${entry.layout}"]`), entry.path).toHaveCount(1)
      await expect(page.locator('.docs-header'), entry.path).toBeVisible()
      await expect(page.locator('.docs-footer'), entry.path).toBeVisible()
      await expect(page.locator('main#main'), entry.path).toBeVisible()
      expect(await headerHeightMatches(page), entry.path).toBe(true)
    }

    await page.goto('/')
    await expect(page.locator('.docs-sidebar')).toHaveCount(0)
    await expect(page.locator('.docs-nav')).toBeHidden()

    await page.goto('/components/')
    await expect(page.locator('.docs-sidebar')).toHaveCount(0)

    await page.goto('/components/button/')
    await expect(page.locator('.docs-sidebar')).toBeVisible()
    await expect(page.locator('.docs-nav')).toBeVisible()
    await expect(page.getByTestId('docs-toc')).toBeVisible()

    await page.goto('/guides/installation/')
    await expect(page.locator('.docs-sidebar')).toBeVisible()
    await expect(page.locator('.docs-nav')).toBeVisible()

    await page.goto('/design-system/')
    await expect(page.locator('.docs-sidebar')).toHaveCount(0)
    await expect(page.locator('.docs-main')).toBeVisible()

    await page.goto('/404/')
    await expect(page.locator('.docs-sidebar')).toHaveCount(0)
    await expect(page.getByTestId('not-found-page')).toBeVisible()
  })

  test('wide layout sidebar variables frame the playground controls and DataGrid scene navigation', async ({
    page,
  }) => {
    await setPreferences(page)
    for (const width of [1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/design-system/')
      await expect(page.locator('.docs-shell')).toHaveAttribute('data-x-layout', 'wide')
      const metrics = await page.evaluate(() => {
        const shell = document.querySelector<HTMLElement>('.docs-shell')
        const main = document.querySelector<HTMLElement>('main#main')
        const controls = document.querySelector<HTMLElement>('[data-testid="playground-controls"]')
        const categories = document.querySelector<HTMLElement>('[data-testid="p3-section-nav"]')
        const scenes = document.querySelector<HTMLElement>('#grid-scene-nav')
        if (shell === null || main === null || controls === null || categories === null || scenes === null) {
          throw new Error('missing wide layout anchors')
        }
        const rect = (element: Element) => {
          const box = element.getBoundingClientRect()
          return { left: box.left, right: box.right, width: box.width }
        }
        return {
          sidebar: getComputedStyle(shell).getPropertyValue('--docs-sidebar').trim(),
          main: rect(main),
          controls: rect(controls),
          categories: rect(categories),
          scenes: rect(scenes),
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }
      })
      expect(metrics.sidebar, `${width}px --docs-sidebar`).toBe('64px')
      expect(metrics.main.width, `${width}px main max width`).toBeLessThanOrEqual(1500)
      for (const [name, box] of [
        ['controls', metrics.controls],
        ['category nav', metrics.categories],
        ['scene nav', metrics.scenes],
      ] as const) {
        expect(box.width, `${width}px ${name} width`).toBeGreaterThan(0)
        expect(box.left, `${width}px ${name} left`).toBeGreaterThanOrEqual(metrics.main.left - 1)
        expect(box.right, `${width}px ${name} right`).toBeLessThanOrEqual(metrics.main.right + 1)
      }
      expect(metrics.scrollWidth, `${width}px overflow`).toBeLessThanOrEqual(metrics.clientWidth + 1)
    }
  })

  test('updates title, lang, and aria-current on every route family', async ({ page }) => {
    await setPreferences(page)
    const routes = [
      { path: '/', title: 'XUI 中文文档', lang: 'zh-CN' },
      { path: '/components/', title: '全部组件 · XUI', lang: 'zh-CN' },
      { path: '/components/button/', title: '按钮 · XUI', lang: 'zh-CN' },
      { path: '/guides/installation/', title: '安装 · XUI', lang: 'zh-CN' },
      { path: '/design-system/', title: '设计系统 · XUI', lang: 'zh-CN' },
      { path: '/live-demo/', title: '在线演示 · XUI', lang: 'zh-CN' },
      { path: '/en/components/button/', title: 'Button · XUI', lang: 'en' },
      { path: '/en/guides/ai/', title: 'AI guide · XUI', lang: 'en' },
      { path: '/en/design-system/', title: 'Design system · XUI', lang: 'en' },
      { path: '/en/live-demo/', title: 'Live demo · XUI', lang: 'en' },
    ] as const
    for (const route of routes) {
      await page.goto(route.path)
      await expect(page, route.path).toHaveTitle(route.title)
      await expect(page.locator('html'), route.path).toHaveAttribute('lang', route.lang)
      const current = page.locator('a[aria-current="page"]:visible')
      expect(await current.count(), route.path).toBeGreaterThan(0)
    }

    await page.goto('/')
    await expect(page.getByTestId('docs-brand')).toHaveAttribute('aria-current', 'page')
    await page.goto('/components/')
    await expect(page.getByTestId('header-components')).toHaveAttribute('aria-current', 'page')
    await page.goto('/components/button/')
    await expect(page.getByTestId('nav-button')).toHaveAttribute('aria-current', 'page')
    await expect(page.getByTestId('header-components')).toHaveAttribute('aria-current', 'page')
    await page.goto('/guides/installation/')
    await expect(page.getByTestId('header-docs')).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('.docs-nav a[aria-current="page"]')).toContainText('安装')
    await page.goto('/design-system/')
    await expect(page.getByTestId('header-playground')).toHaveAttribute('aria-current', 'page')
    await page.goto('/live-demo/')
    await expect(page.getByTestId('header-demo')).toHaveAttribute('aria-current', 'page')
  })

  test('header primary entries, utilities, and footer link the real destinations', async ({ page }) => {
    await page.goto('/')
    for (const [testId, href] of [
      ['header-components', '/components/'],
      ['header-docs', '/guides/installation/'],
      ['header-playground', '/design-system/'],
      ['header-demo', '/live-demo/'],
      ['header-github', 'https://github.com/xunserver/xui'],
    ] as const) {
      const link = page.getByTestId(testId)
      await expect(link).toBeVisible()
      if (href.startsWith('http')) {
        await expect(link).toHaveAttribute('href', href)
        await expect(link).toHaveAttribute('rel', /noreferrer|noopener/)
      } else {
        await expect(link).toHaveAttribute('href', href)
      }
    }
    await expect(page.locator('.docs-header a[href="/guides/ai/"]')).toBeVisible()
    await expect(page.locator('.docs-header a[href="/components.json"]')).toBeVisible()
    const footer = page.locator('.docs-footer')
    for (const href of [
      '/',
      '/components/',
      '/design-system/',
      '/live-demo/',
      '/guides/ai/',
      '/components.json',
      '/llms.txt',
      '/docs/components/button.md',
    ]) {
      await expect(footer.locator(`a[href="${href}"]`).first(), href).toBeVisible()
    }
    await expect(footer.locator('a[href="https://github.com/xunserver/xui"]')).toBeVisible()
  })

  test('deep links scroll the active sidebar item into view without moving the page', async ({
    page,
  }) => {
    await setPreferences(page)
    for (const slug of ['tooltip', 'visually-hidden', 'data-grid']) {
      await page.setViewportSize({ width: 1280, height: 720 })
      await page.goto(`/components/${slug}/`)
      const sidebar = page.locator('.docs-sidebar')
      await expect(sidebar).toBeVisible()
      const active = page.getByTestId(`nav-${slug}`)
      await expect(active).toBeVisible()
      await expect(active).toHaveAttribute('aria-current', 'page')
      const [sidebarBox, activeBox] = await Promise.all([
        sidebar.boundingBox(),
        active.boundingBox(),
      ])
      expect(sidebarBox).not.toBeNull()
      expect(activeBox).not.toBeNull()
      expect(activeBox!.y, slug).toBeGreaterThanOrEqual(sidebarBox!.y - 1)
      expect(activeBox!.y + activeBox!.height, slug).toBeLessThanOrEqual(
        sidebarBox!.y + sidebarBox!.height + 1,
      )
      expect(await page.evaluate(() => window.scrollY), `${slug} page scroll`).toBeLessThan(80)

      const before = await sidebar.evaluate((element) => element.scrollTop)
      await page.evaluate(() => window.scrollTo(0, 900))
      await page.waitForTimeout(50)
      expect(await sidebar.evaluate((element) => element.scrollTop), `${slug} sidebar scroll`).toBe(
        before,
      )
    }
  })

  test('DataGrid detail sidebar exposes one current component link and one guide link', async ({
    page,
  }) => {
    await setPreferences(page)
    await page.goto('/components/data-grid/')
    const sidebar = page.locator('.docs-sidebar')
    const links = await sidebar.locator('.docs-nav a').evaluateAll((anchors) =>
      anchors.map((anchor) => ({
        href: anchor.getAttribute('href') ?? '',
        text: (anchor.textContent ?? '').replace(/\s+/g, ' ').trim(),
        current: anchor.getAttribute('aria-current'),
        testId: anchor.getAttribute('data-testid') ?? '',
      })),
    )
    const componentLinks = links.filter((link) => link.href === '/components/data-grid/')
    expect(componentLinks).toEqual([
      {
        href: '/components/data-grid/',
        text: '数据网格beta',
        current: 'page',
        testId: 'nav-data-grid',
      },
    ])
    expect(links.filter((link) => link.href === '/guides/data-grid/')).toEqual([
      {
        href: '/guides/data-grid/',
        text: 'DataGrid',
        current: null,
        testId: '',
      },
    ])
    await expect(sidebar.locator('.docs-nav a[aria-current="page"]')).toHaveCount(1)
  })

  test('search keeps groups, trims and folds case, counts results, clears, and resets on route or language changes', async ({
    page,
  }) => {
    await setPreferences(page)
    await page.goto('/components/button/')
    let search = page.getByRole('searchbox', { name: '搜索组件' })
    await expect(search).toBeVisible()
    await expect(page.locator('.docs-nav-search-status')).toBeEmpty()

    const expectations = [
      ['Button', ['nav-button', 'nav-button-group', 'nav-icon-button'], ['nav-dialog']],
      ['按钮', ['nav-button'], ['nav-dialog']],
      ['DataGrid', ['nav-data-grid'], ['nav-button']],
      ['表格', ['nav-table'], ['nav-button']],
      ['tooltip', ['nav-tooltip'], ['nav-button']],
      ['  BuTtOn  ', ['nav-button', 'nav-button-group'], ['nav-dialog']],
    ] as const
    for (const [query, visible, hidden] of expectations) {
      await search.fill(query)
      for (const testId of visible) {
        await expect(page.getByTestId(testId), `${query} -> ${testId}`).toBeVisible()
      }
      for (const testId of hidden) {
        await expect(page.getByTestId(testId), `${query} hides ${testId}`).toBeHidden()
      }
      const count = await page.locator('.docs-nav li a:visible').count()
      expect(Number(await page.locator('.docs-nav-search-status').textContent()), query).toBe(count)
    }

    await search.fill('@xunserver/xui/data-grid')
    await expect(page.getByTestId('nav-data-grid')).toBeVisible()
    await expect(page.getByTestId('nav-button')).toBeHidden()

    await search.fill('不存在的组件')
    await expect(page.getByText('没有匹配的组件。')).toBeVisible()
    await expect(page.locator('.docs-nav-search-status')).toHaveText('0')
    const clear = page.getByTestId('docs-nav-search-clear')
    await expect(clear).toBeVisible()
    await clear.click()
    await expect(search).toHaveValue('')
    await expect(page.getByTestId('nav-category-actions')).toBeVisible()

    await search.fill('dialog')
    await page.getByTestId('docs-language-toggle').click()
    await expect(page).toHaveURL(/\/en\/components\/button\/$/)
    search = page.getByRole('searchbox', { name: 'Search components' })
    await expect(search).toHaveValue('')
    await expect(page.getByTestId('nav-dialog')).toBeVisible()

    await search.fill('field')
    await page.getByTestId('nav-field').click()
    await expect(page).toHaveURL(/\/en\/components\/field\/$/)
    await expect(search).toHaveValue('')
    await expect(page.getByTestId('nav-category-actions')).toBeVisible()
  })

  test('narrow menu, footer, navigation search, and page-local searches stay independent', async ({
    page,
  }) => {
    await setPreferences(page)
    await page.setViewportSize({ width: 390, height: 844 })

    await page.goto('/components/')
    const catalogSearch = page.getByTestId('catalog-search')
    await catalogSearch.fill('Button')
    await expect(page.getByTestId('catalog-search-status')).toHaveText('找到 5 个组件')
    await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(5)
    let navSearch = page.getByTestId('docs-nav-search')
    await expect(navSearch).toBeHidden()
    await page.getByTestId('docs-mobile-nav').click()
    await expect(navSearch).toBeVisible()
    await navSearch.fill('dialog')
    await expect(page.getByTestId('nav-dialog')).toBeVisible()
    await expect(page.getByTestId('nav-button')).toBeHidden()
    await expect(catalogSearch).toHaveValue('Button')
    await expect(page.getByTestId('catalog-search-status')).toHaveText('找到 5 个组件')
    await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(5)
    await expect(page.locator('.docs-footer')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(navSearch).toBeHidden()
    await expect(catalogSearch).toHaveValue('Button')
    await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(5)
    await expectNoHorizontalOverflow(page, 'catalog 390 after menu')

    await page.goto('/design-system/')
    const dataSearch = page.getByTestId('p3-data-search')
    await dataSearch.fill('ORD')
    await page.evaluate(() => window.scrollTo(0, 0))
    navSearch = page.getByTestId('docs-nav-search')
    await page.getByTestId('docs-mobile-nav').click()
    await navSearch.fill('dialog')
    await expect(page.getByTestId('nav-dialog')).toBeVisible()
    await expect(dataSearch).toHaveValue('ORD')
    await page.keyboard.press('Escape')
    await expect(navSearch).toBeHidden()
    await expect(dataSearch).toHaveValue('ORD')
    await expect(page.locator('.docs-footer')).toBeVisible()
    await expectNoHorizontalOverflow(page, 'design-system 390 after menu')
  })

  test('mobile menu opens, closes with Escape and restores focus, clears search, and closes after choosing a link', async ({
    page,
  }) => {
    await setPreferences(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const toggle = page.getByTestId('docs-mobile-nav')
    await expect(toggle).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByTestId('docs-nav-search')).toBeHidden()

    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByTestId('docs-nav-search')).toBeVisible()
    const search = page.getByRole('searchbox', { name: '搜索组件' })
    await search.fill('button')
    await expect(page.getByTestId('nav-button')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()
    await expect(page.getByTestId('docs-nav-search')).toBeHidden()

    await toggle.click()
    await page.getByTestId('docs-nav-search').waitFor({ state: 'visible' })
    await expect(page.getByTestId('docs-nav-search')).toHaveValue('')
    await page.getByTestId('nav-button').click()
    await expect(page).toHaveURL(/\/components\/button\/$/)
    await expect(page.getByTestId('docs-mobile-nav')).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByTestId('docs-nav-search')).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('按钮')
    await expectNoHorizontalOverflow(page, 'mobile after navigation')
  })

  test('skip link reaches the main landmark and keyboard focus styles are visible', async ({
    page,
  }) => {
    await page.goto('/components/button/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: '跳到正文' })
    await expect(skip).toBeFocused()
    await expect(skip).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
    await expect(page.locator('main#main')).toBeVisible()
  })

  test('hash targets stay below the synced sticky header across old anchors', async ({ page }) => {
    await setPreferences(page)
    for (const [route, id] of [
      ['/components/button/#api', 'api'],
      ['/components/button/#theming', 'theming'],
      ['/design-system/#foundations', 'foundations'],
      ['/design-system/#controls', 'controls'],
      ['/design-system/#tools', 'tools'],
      ['/design-system/#workbench', 'workbench'],
      ['/design-system/#p1-components', 'p1-components'],
      ['/design-system/#grid', 'grid'],
    ] as const) {
      await page.goto(route)
      await expectAnchorBelowHeader(page, id)
      expect(await headerHeightMatches(page), route).toBe(true)
    }
  })

  test('left navigation targets and TOC expose current section state', async ({ page }) => {
    await setPreferences(page)
    await page.goto('/components/button/')
    const toc = page.getByTestId('docs-toc')
    await expect(toc).toBeVisible()
    await expect(toc.locator('.docs-toc-heading')).toHaveText('本页目录')
    await toc.getByRole('link', { name: 'API' }).click()
    await expect(page).toHaveURL(/#api$/)
    await expectAnchorBelowHeader(page, 'api')
    await expect(toc.locator('a[aria-current="location"]')).toContainText('API')
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await expect(toc.locator('a[aria-current="location"]')).toContainText('相关组件')
  })

  test('switching theme does not remount the page or lose example input state', async ({ page }) => {
    await setPreferences(page)
    await page.goto('/components/field/')
    const example = page.getByTestId('docs-example-field-basic')
    const input = example.getByRole('textbox', { name: 'Email' })
    await input.fill('trader@example.com')
    await example.locator('details').evaluate((element) => {
      ;(element as HTMLDetailsElement).open = true
    })
    const marker = example.locator('details')
    await marker.evaluate((element) => element.setAttribute('data-f03-probe', 'keep'))
    const sidebarScroll = await page.locator('.docs-sidebar').evaluate((element) => element.scrollTop)

    await page.getByTestId('docs-theme-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(input).toHaveValue('trader@example.com')
    await expect(marker).toHaveAttribute('data-f03-probe', 'keep')
    expect(await page.locator('.docs-sidebar').evaluate((element) => element.scrollTop)).toBe(
      sidebarScroll,
    )
  })

  test('prerendered theme toggle label matches the inline-restored theme without hydration', async ({
    page,
  }) => {
    await setPreferences(page, { theme: 'trading-light', lang: 'zh' })
    await page.route('**/assets/*.js', (route) => route.abort())
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
      'rgb(247, 248, 250)',
    )
    const toggle = page.getByTestId('docs-theme-toggle')
    await expect(toggle).toHaveText('深色主题')
    await expect(toggle).toHaveAttribute('aria-label', '深色主题 — 切换主题')
    await expect(toggle).toHaveAttribute('title', '深色主题 — 切换主题')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  })

  test('320/390 layouts avoid page-level horizontal overflow and mobile header items do not overlap', async ({
    page,
  }) => {
    const routes = [
      '/',
      '/components/',
      '/components/button/',
      '/guides/installation/',
      '/design-system/',
      '/live-demo/',
      '/404/',
      '/en/components/button/',
      '/en/guides/installation/',
    ]
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 })
      for (const route of routes) {
        await page.goto(route)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await expectNoHorizontalOverflow(page, `${route} at ${width}`)
        expect(await headerHeightMatches(page), `${route} at ${width}`).toBe(true)
        const boxes = await visibleHeaderLinkBoxes(page)
        for (let leftIndex = 0; leftIndex < boxes.length; leftIndex += 1) {
          for (let rightIndex = leftIndex + 1; rightIndex < boxes.length; rightIndex += 1) {
            const first = boxes[leftIndex]!
            const second = boxes[rightIndex]!
            const horizontalOverlap =
              Math.min(first.right, second.right) - Math.max(first.left, second.left)
            const verticalOverlap =
              Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top)
            expect(
              horizontalOverlap > 1 && verticalOverlap > 1,
              `${route} at ${width}: ${first.label} overlaps ${second.label}`,
            ).toBe(false)
          }
        }
      }
    }
  })

  test('200% desktop zoom keeps the header items separated and the page inside the viewport', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 720, height: 450 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    })
    await context.addInitScript(() => {
      window.localStorage.setItem('x-docs-theme', 'trading-light')
      window.localStorage.setItem('x-docs-density', 'default')
      window.localStorage.setItem('x-docs-lang', 'zh')
    })
    const page = await context.newPage()
    try {
      for (const route of ['/', '/components/button/', '/guides/installation/', '/design-system/']) {
        await page.goto(route)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
        await expectNoHorizontalOverflow(page, `zoom ${route}`)
        expect(await headerHeightMatches(page), `zoom ${route}`).toBe(true)
        const header = await page.locator('.docs-header').boundingBox()
        expect(header).not.toBeNull()
        expect(header!.x).toBeGreaterThanOrEqual(0)
        expect(header!.x + header!.width).toBeLessThanOrEqual(720 + 1)
        const boxes = await visibleHeaderLinkBoxes(page)
        expect(boxes.length, `zoom ${route} header controls`).toBeGreaterThan(2)
        for (let leftIndex = 0; leftIndex < boxes.length; leftIndex += 1) {
          for (let rightIndex = leftIndex + 1; rightIndex < boxes.length; rightIndex += 1) {
            const first = boxes[leftIndex]!
            const second = boxes[rightIndex]!
            const horizontalOverlap =
              Math.min(first.right, second.right) - Math.max(first.left, second.left)
            const verticalOverlap =
              Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top)
            expect(
              horizontalOverlap > 1 && verticalOverlap > 1,
              `zoom ${route}: ${first.label} overlaps ${second.label}`,
            ).toBe(false)
          }
        }
      }
    } finally {
      await context.close()
    }
  })
})
