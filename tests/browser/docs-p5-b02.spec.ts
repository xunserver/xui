import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'

const root = process.cwd()
const manifest = JSON.parse(
  readFileSync(path.join(root, 'apps/docs/src/generated/manifest.json'), 'utf8'),
) as {
  themes: string[]
  tokens: unknown[]
  core: { package: string; version: string }
  dataGrid: { version: string; stability: string }
  components: Array<{
    name: string
    nameZh: string
    slug: string
    category: string
    package: string
    importPath: string
    stability: 'stable' | 'beta' | 'experimental'
    examples: Array<{ id: string }>
    summary: string
    summaryZh: string
  }>
}
const packageJson = JSON.parse(
  readFileSync(path.join(root, 'packages/xui/package.json'), 'utf8'),
) as { version: string; exports: Record<string, unknown> }

const CATEGORY_ORDER = [
  'actions',
  'forms',
  'overlay',
  'navigation',
  'feedback',
  'display',
  'desktop',
  'data',
  'utility',
  'data-grid',
] as const

const expectedCore = manifest.components.filter(
  (component) => component.category !== 'data-grid' && component.package === manifest.core.package,
).length
const expectedThemes = manifest.themes.filter(
  (theme) =>
    theme !== 'company' &&
    theme.startsWith('trading-') &&
    Object.prototype.hasOwnProperty.call(packageJson.exports, `./theme/${theme}.css`),
)

const COPY = {
  zh: {
    title: '组件',
    searchLabel: '搜索组件',
    clearSearch: '清除搜索',
    results: (count: number) => `找到 ${count} 个组件`,
    emptyTitle: '未找到组件',
    examples: (count: number) => `${count} 个示例`,
  },
  en: {
    title: 'Components',
    searchLabel: 'Search components',
    clearSearch: 'Clear search',
    results: (count: number) => `${count} components found`,
    emptyTitle: 'No components found',
    examples: (count: number) => `${count} ${count === 1 ? 'example' : 'examples'}`,
  },
} as const

const SEARCH_EXPECTATIONS = [
  { query: 'Button', slugs: ['button', 'button-group', 'icon-button', 'toggle', 'dropdown-menu'] },
  { query: '按钮', slugs: ['button', 'button-group', 'icon-button', 'toggle', 'toggle-group', 'dropdown-menu'] },
  { query: '  BuTtOn  ', slugs: ['button', 'button-group', 'icon-button', 'toggle', 'dropdown-menu'] },
  { query: 'DataGrid', slugs: ['data-grid'] },
  { query: '表格', slugs: ['table'] },
  { query: 'tooltip', slugs: ['tooltip'] },
  { query: '@xunserver/xui/data-grid', slugs: ['data-grid'] },
] as const

async function prepare(page: Page, theme = 'trading-dark') {
  await page.addInitScript((nextTheme) => {
    window.localStorage.setItem('x-docs-theme', nextTheme)
    window.localStorage.setItem('x-docs-density', 'default')
  }, theme)
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const metrics = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(metrics.scroll, `${label}: horizontal overflow`).toBeLessThanOrEqual(metrics.client + 1)
}

async function resultSlugs(page: Page): Promise<string[]> {
  return page.locator('a[data-x-catalog-link]').evaluateAll((anchors) =>
    anchors.map((anchor) => (anchor as HTMLElement).dataset.xComponentSlug ?? ''),
  )
}

async function visibleCategoryIds(page: Page): Promise<string[]> {
  return page.locator('section[data-testid^="category-"]').evaluateAll((sections) =>
    sections
      .filter((section) => (section as HTMLElement).offsetParent !== null)
      .map((section) => (section.getAttribute('data-testid') ?? '').replace(/^category-/, '')),
  )
}

async function gridColumns(locator: Locator): Promise<number> {
  return locator.evaluate((element) => {
    const value = getComputedStyle(element).gridTemplateColumns.trim()
    return value.length === 0 ? 0 : value.split(/\s+/).length
  })
}

test.describe('B02 component catalog structure and links', () => {
  for (const entry of [
    { lang: 'zh' as const, path: '/components/' },
    { lang: 'en' as const, path: '/en/components/' },
  ]) {
    test(`${entry.path} lists every manifest component once with an accurate same-language detail link`, async ({
      page,
    }) => {
      await prepare(page)
      await page.goto(entry.path)
      const copy = COPY[entry.lang]
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.title)
      await expect(page.getByTestId('catalog-meta')).toBeVisible()

      const expectedCoreText = String(expectedCore)
      const expectedEntriesText = String(manifest.components.length)
      const expectedThemesText = String(expectedThemes.length)
      const expectedTokensText = String(manifest.tokens.length)
      await expect(page.getByTestId('catalog-fact-core')).toHaveText(expectedCoreText)
      await expect(page.getByTestId('catalog-fact-entries')).toHaveText(expectedEntriesText)
      await expect(page.getByTestId('catalog-fact-themes')).toHaveText(expectedThemesText)
      await expect(page.getByTestId('catalog-fact-tokens')).toHaveText(expectedTokensText)

      const links = await page.locator('a[data-x-catalog-link]').evaluateAll((anchors) =>
        anchors.map((anchor) => ({
          tag: anchor.tagName,
          slug: (anchor as HTMLElement).dataset.xComponentSlug ?? '',
          href: anchor.getAttribute('href') ?? '',
          text: anchor.textContent ?? '',
          stability: (anchor as HTMLElement).dataset.xStability ?? '',
          beta: anchor.querySelector('[data-testid="catalog-status"]')?.textContent ?? null,
          nestedInteractive: anchor.querySelectorAll(
            'button, input, select, textarea, a, [role="button"], [tabindex]',
          ).length,
        })),
      )
      expect(links).toHaveLength(manifest.components.length)
      expect(new Set(links.map((link) => link.slug)).size).toBe(manifest.components.length)
      expect(new Set(links.map((link) => link.href)).size).toBe(manifest.components.length)

      const hrefs = new Set(links.map((link) => link.href))
      const expectedBySlug = new Map(
        manifest.components.map((component) => [
          component.slug,
          entry.lang === 'zh'
            ? `/components/${component.slug}/`
            : `/en/components/${component.slug}/`,
        ]),
      )
      for (const component of manifest.components) {
        const link = links.find((candidate) => candidate.slug === component.slug)
        expect(link, `${entry.path} ${component.slug}`).toBeDefined()
        expect(link!.tag, `${entry.path} ${component.slug} tag`).toBe('A')
        expect(link!.href, `${entry.path} ${component.slug} href`).toBe(
          expectedBySlug.get(component.slug),
        )
        expect(link!.text, `${entry.path} ${component.slug} examples`).toContain(
          copy.examples(component.examples.length),
        )
        expect(link!.text, `${entry.path} ${component.slug} import path`).toContain(
          component.importPath,
        )
        expect(link!.nestedInteractive, `${entry.path} ${component.slug} nested control`).toBe(0)
        if (component.stability === 'stable') {
          expect(link!.beta, `${entry.path} ${component.slug} stable tag`).toBeNull()
        } else {
          expect(link!.beta, `${entry.path} ${component.slug} status`).not.toBeNull()
          expect(link!.beta!.trim().toLowerCase()).toBe('beta')
        }
        expect(hrefs.has(expectedBySlug.get(component.slug)!)).toBe(true)
      }

      // Category order, counts, and stable jump links.
      const categories = await page
        .locator('section[data-testid^="category-"]')
        .evaluateAll((sections) =>
          sections.map((section) => ({
            id: (section.getAttribute('data-testid') ?? '').replace(/^category-/, ''),
            anchorId: section.id,
            count: Number(
              section.querySelector('[data-testid="catalog-group-count"]')?.textContent ?? 'NaN',
            ),
            hasDescription:
              (section.querySelector('.x-catalog-group-desc')?.textContent ?? '').trim().length > 0,
            headingSize: getComputedStyle(section.querySelector('h2') ?? section).fontSize,
          })),
        )
      expect(categories.map((category) => category.id)).toEqual([...CATEGORY_ORDER])
      for (const category of categories) {
        const expectedCount = manifest.components.filter(
          (component) => component.category === category.id,
        ).length
        expect(category.count, `${entry.path} ${category.id} count`).toBe(expectedCount)
        expect(category.anchorId, `${entry.path} ${category.id} anchor`).toBe(
          `category-${category.id}`,
        )
        expect(category.hasDescription, `${entry.path} ${category.id} description`).toBe(true)
        const size = Number.parseFloat(category.headingSize)
        expect(size, `${entry.path} ${category.id} heading size`).toBeGreaterThanOrEqual(18)
        expect(size, `${entry.path} ${category.id} heading size`).toBeLessThanOrEqual(20)
      }
      const jumpLinks = await page
        .getByTestId('catalog-jumps')
        .locator('a')
        .evaluateAll((anchors) =>
          anchors.map((anchor) => ({
            text: anchor.textContent ?? '',
            href: anchor.getAttribute('href') ?? '',
            testId: anchor.getAttribute('data-testid') ?? '',
          })),
        )
      expect(jumpLinks.map((link) => link.testId)).toEqual(
        CATEGORY_ORDER.map((category) => `catalog-jump-${category}`),
      )
      for (const link of jumpLinks) {
        expect(link.href).toMatch(/^#category-/)
      }

      // Every visible category follows DOM/visual order: no hidden groups with an empty query.
      expect(await visibleCategoryIds(page)).toEqual([...CATEGORY_ORDER])

      await page.getByTestId('catalog-jump-actions').click()
      await expect(page).toHaveURL(/#category-actions$/)
      await expect
        .poll(
          async () =>
            page.evaluate(() => {
              const header = document.querySelector('.docs-header')
              const target = document.getElementById('category-actions')
              if (!(header instanceof HTMLElement) || !(target instanceof HTMLElement)) return false
              const headerBottom = header.getBoundingClientRect().bottom
              const targetTop = target.getBoundingClientRect().top
              return targetTop >= headerBottom - 1 && targetTop <= headerBottom + 96
            }),
          { timeout: 5000 },
        )
        .toBe(true)
    })
  }

  test('catalog summaries stay derived from the manifest and render fast without timers or portals', async ({
    page,
  }) => {
    await prepare(page)
    await page.addInitScript(() => {
      const log = { intervals: [] as string[], timeouts: [] as string[] }
      ;(window as unknown as { __catalogTimerLog: typeof log }).__catalogTimerLog = log
      const nativeInterval = window.setInterval
      window.setInterval = ((...args: Parameters<typeof setInterval>) => {
        log.intervals.push(String(args[0]).slice(0, 80))
        return nativeInterval.apply(window, args)
      }) as typeof setInterval
      const nativeTimeout = window.setTimeout
      window.setTimeout = ((...args: Parameters<typeof setTimeout>) => {
        log.timeouts.push(`${args[1]}:${String(args[0]).slice(0, 60)}`)
        return nativeTimeout.apply(window, args)
      }) as typeof setTimeout
    })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/components/')
    await expect(page.getByTestId('catalog-meta')).toBeVisible()
    await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(manifest.components.length)
    await page.waitForTimeout(500)
    const result = await page.evaluate(() => {
      const log = (window as unknown as { __catalogTimerLog: { intervals: string[]; timeouts: string[] } })
        .__catalogTimerLog
      return {
        intervals: log.intervals,
        timeouts: log.timeouts,
        extraBody: document.querySelectorAll('body > *:not(#root):not(script)').length,
        portals: document.querySelectorAll('[data-radix-portal], [data-portal]').length,
      }
    })
    expect(result.intervals).toEqual([])
    expect(result.timeouts).toEqual([])
    expect(result.extraBody).toBe(0)
    expect(result.portals).toBe(0)
  })
})

test.describe('B02 catalog search and keyboard', () => {
  test('searches names, Chinese names, keywords, and import ids with clear counts, empty state, and reset', async ({
    page,
  }) => {
    await prepare(page)
    const copy = COPY.zh
    await page.goto('/components/')
    const input = page.getByTestId('catalog-search')
    const status = page.getByTestId('catalog-search-status')
    const clear = page.getByTestId('catalog-search-clear')
    await expect(input).toBeVisible()
    await expect(input).toHaveAccessibleName(copy.searchLabel)
    await expect(input).toHaveValue('')
    await expect(status).toHaveText('')

    for (const expectation of SEARCH_EXPECTATIONS) {
      await input.fill(expectation.query)
      await expect(status).toHaveText(copy.results(expectation.slugs.length))
      expect(await resultSlugs(page), `zh search ${JSON.stringify(expectation.query)}`).toEqual(
        expectation.slugs,
      )
      await expect(clear).toBeVisible()
    }

    await input.fill('Button')
    expect(await visibleCategoryIds(page)).toEqual(['actions', 'overlay'])
    await expect(
      page.locator('section[data-testid="category-actions"] [data-testid="catalog-group-count"]'),
    ).toHaveText('4')
    await expect(
      page.locator('section[data-testid="category-overlay"] [data-testid="catalog-group-count"]'),
    ).toHaveText('1')

    await input.fill('按钮')
    await expect(status).toHaveText('找到 6 个组件')
    expect(await visibleCategoryIds(page)).toEqual(['actions', 'overlay'])
    await expect(
      page.locator('section[data-testid="category-actions"] [data-testid="catalog-group-count"]'),
    ).toHaveText('5')

    // Whitespace-only keeps the full catalog; the clear button still resets the field.
    await input.fill('   ')
    await expect(status).toHaveText('')
    expect(await visibleCategoryIds(page)).toEqual([...CATEGORY_ORDER])
    await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(manifest.components.length)
    await expect(clear).toBeVisible()
    await clear.click()
    await expect(input).toHaveValue('')
    await expect(input).toBeFocused()
    await expect(clear).toBeHidden()
    expect(await visibleCategoryIds(page)).toEqual([...CATEGORY_ORDER])

    // No results: explicit message, count 0, working clear at the empty state.
    await input.fill('zzzz-no-such-component')
    await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(0)
    await expect(status).toHaveText('找到 0 个组件')
    const empty = page.getByTestId('catalog-empty')
    await expect(empty).toBeVisible()
    await expect(empty).toContainText(copy.emptyTitle)
    await expect(page.getByTestId('catalog-jumps')).toBeHidden()
    const emptyClear = page.getByTestId('catalog-empty-clear')
    await expect(emptyClear).toHaveText(copy.clearSearch)
    await emptyClear.click()
    await expect(input).toHaveValue('')
    await expect(input).toBeFocused()
    await expect(empty).toBeHidden()
    expect(await visibleCategoryIds(page)).toEqual([...CATEGORY_ORDER])
    await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(manifest.components.length)
  })

  test('English catalog search keeps localized labels and results', async ({ page }) => {
    await prepare(page)
    const copy = COPY.en
    await page.goto('/en/components/')
    const input = page.getByTestId('catalog-search')
    const status = page.getByTestId('catalog-search-status')
    await expect(input).toHaveAccessibleName(copy.searchLabel)
    await input.fill('Button')
    await expect(status).toHaveText('5 components found')
    expect(await resultSlugs(page)).toEqual([
      'button',
      'button-group',
      'icon-button',
      'toggle',
      'dropdown-menu',
    ])
    await input.fill('按钮')
    await expect(status).toHaveText('6 components found')
    expect(await resultSlugs(page)).toEqual([
      'button',
      'button-group',
      'icon-button',
      'toggle',
      'toggle-group',
      'dropdown-menu',
    ])
    await input.fill('zzzz')
    await expect(page.getByTestId('catalog-empty')).toContainText(copy.emptyTitle)
    await expect(page.getByTestId('catalog-empty')).toContainText('No components match')
    await expect(page.getByTestId('catalog-empty-clear')).toHaveText(copy.clearSearch)
    await expect(page.getByTestId('catalog-search-status')).toHaveText('0 components found')
  })

  test('keyboard enters results with arrows, opens with Enter, and Escape closes back to the search input', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/components/')
    const input = page.getByTestId('catalog-search')
    await input.focus()
    await expect(input).toBeFocused()
    await page.keyboard.type('Button')
    await expect(page.getByTestId('catalog-search-status')).toHaveText('找到 5 个组件')

    await page.keyboard.press('ArrowDown')
    let active = page.locator('a[data-x-catalog-link]:focus')
    await expect(active).toHaveAttribute('data-x-component-slug', 'button')
    await expect(active).toHaveCSS('outline-style', 'solid')

    await page.keyboard.press('ArrowDown')
    await expect(page.locator('a[data-x-catalog-link]:focus')).toHaveAttribute(
      'data-x-component-slug',
      'button-group',
    )
    await page.keyboard.press('ArrowUp')
    await expect(page.locator('a[data-x-catalog-link]:focus')).toHaveAttribute(
      'data-x-component-slug',
      'button',
    )

    await page.keyboard.press('Escape')
    await expect(input).toBeFocused()
    await expect(input).toHaveValue('')
    await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(manifest.components.length)
    expect(await visibleCategoryIds(page)).toEqual([...CATEGORY_ORDER])

    await input.fill('Button')
    await input.press('ArrowUp')
    await expect(page.locator('a[data-x-catalog-link]:focus')).toHaveAttribute(
      'data-x-component-slug',
      'dropdown-menu',
    )
    await page.keyboard.press('Escape')
    await expect(input).toBeFocused()

    await input.fill('Button')
    await input.press('Enter')
    await expect(page).toHaveURL(/\/components\/button\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('按钮')

    await page.goto('/components/')
    const nextInput = page.getByTestId('catalog-search')
    await nextInput.focus()
    await nextInput.fill('tooltip')
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('a[data-x-catalog-link]:focus')).toHaveAttribute(
      'data-x-component-slug',
      'tooltip',
    )
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/components\/tooltip\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('文字提示')
  })
})

test.describe('B02 responsive catalog layout', () => {
  test('uses 3, 2, and 1 columns at desktop, tablet, and mobile widths without overflow', async ({
    page,
  }) => {
    await prepare(page)
    for (const viewport of [
      { width: 1920, height: 1080, columns: 3 },
      { width: 1440, height: 900, columns: 3 },
      { width: 1280, height: 800, columns: 3 },
      { width: 1024, height: 768, columns: 2 },
      { width: 768, height: 1024, columns: 2 },
      { width: 390, height: 844, columns: 1 },
      { width: 320, height: 844, columns: 1 },
    ]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      await page.goto('/components/')
      const grid = page.getByTestId('catalog-grid-actions')
      await expect(grid).toBeVisible()
      expect(
        await gridColumns(grid),
        `${viewport.width}px column count`,
      ).toBe(viewport.columns)
      await expectNoHorizontalOverflow(page, `/components/ ${viewport.width}px`)
      const cardOverflow = await page.locator('a[data-x-catalog-link]').evaluateAll((anchors) =>
        anchors.filter((anchor) => {
          const rect = anchor.getBoundingClientRect()
          return rect.right > document.documentElement.clientWidth + 1 || rect.left < -1
        }).length,
      )
      expect(cardOverflow, `${viewport.width}px card outside viewport`).toBe(0)
    }
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/en/components/')
      await expectNoHorizontalOverflow(page, `/en/components/ ${width}px`)
      expect(
        await cardOverflowCount(page),
        `/en/components/ ${width}px card outside viewport`,
      ).toBe(0)
    }
  })

  test('catalog stays readable and linked without JavaScript', async ({ browser }, testInfo) => {
    const baseURL = testInfo.project.use.baseURL
    expect(baseURL).toBeTruthy()
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 900 },
      baseURL,
    })
    const page = await context.newPage()
    try {
      await page.goto('/components/')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('组件')
      await expect(page.locator('a[data-x-catalog-link]')).toHaveCount(manifest.components.length)
      await expect(page.getByTestId('catalog-meta')).toBeVisible()
      expect(await visibleCategoryIds(page)).toEqual([...CATEGORY_ORDER])
      const firstHref = await page.locator('a[data-x-catalog-link]').first().getAttribute('href')
      expect(firstHref).toBe('/components/button/')
    } finally {
      await context.close()
    }
  })
})

async function cardOverflowCount(page: Page): Promise<number> {
  return page.locator('a[data-x-catalog-link]').evaluateAll((anchors) =>
    anchors.filter((anchor) => {
      const rect = anchor.getBoundingClientRect()
      return rect.right > document.documentElement.clientWidth + 1 || rect.left < -1
    }).length,
  )
}
