import AxeBuilder from '@axe-core/playwright'
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const root = process.cwd()
const manifest = JSON.parse(
  readFileSync(path.join(root, 'apps/docs/src/generated/manifest.json'), 'utf8'),
) as {
  components: Array<{
    slug: string
    name: string
    nameZh: string
    category: string
    stability: 'stable' | 'beta' | 'experimental'
  }>
}

const CATEGORIES = [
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

const CATEGORY_ANCHORS: Record<(typeof CATEGORIES)[number], string> = {
  actions: 'controls',
  forms: 'p1-components',
  overlay: 'overlays',
  navigation: 'navigation',
  feedback: 'p2-feedback',
  display: 'display',
  desktop: 'desktop',
  data: 'data',
  utility: 'tools',
  'data-grid': 'grid',
}

const LANGS = [
  { key: 'zh', prefix: '' },
  { key: 'en', prefix: '/en' },
] as const
const THEMES = ['trading-dark', 'trading-light'] as const

async function prepare(page: Page, lang: 'zh' | 'en' = 'zh', theme = 'trading-dark') {
  await page.addInitScript(
    ({ nextTheme, nextLang }) => {
      window.localStorage.setItem('x-docs-theme', nextTheme)
      window.localStorage.setItem('x-docs-density', 'default')
      window.localStorage.setItem('x-docs-lang', nextLang)
    },
    { nextTheme: theme, nextLang: lang },
  )
}

function componentRoute(slug: string, lang: 'zh' | 'en'): string {
  return `${lang === 'en' ? '/en' : ''}/components/${slug}/`
}

test.describe('F05 merged reading, catalog, and guide surfaces', () => {
  test('catalog and detail StatusBadge share text and computed presentation', async ({ page }) => {
    await prepare(page)
    for (const lang of LANGS) {
      const component = manifest.components.find((entry) => entry.stability !== 'stable')
      expect(component, 'non-stable component exists').toBeDefined()
      if (component === undefined) continue
      await page.goto(`${lang.prefix}/components/`)
      const catalogStatus = page.getByTestId(`catalog-item-${component.slug}`).getByTestId(
        'catalog-status',
      )
      await expect(catalogStatus, `${lang.key} catalog status`).toBeVisible()
      const catalog = await catalogStatus.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          text: element.textContent?.trim() ?? '',
          className: element.className,
          display: style.display,
          fontSize: style.fontSize,
          fontWeight: style.fontWeight,
          letterSpacing: style.letterSpacing,
          lineHeight: style.lineHeight,
          paddingInline: `${style.paddingLeft} ${style.paddingRight}`,
          borderStyle: style.borderTopStyle,
          borderWidth: style.borderTopWidth,
          borderColor: style.borderTopColor,
          borderRadius: style.borderTopLeftRadius,
          backgroundColor: style.backgroundColor,
          color: style.color,
          textTransform: style.textTransform,
        }
      })

      await page.goto(componentRoute(component.slug, lang.key))
      const detailStatus = page.locator('.docs-component-intro [data-testid="docs-status"]')
      await expect(detailStatus, `${lang.key} detail status`).toBeVisible()
      const detail = await detailStatus.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          text: element.textContent?.trim() ?? '',
          className: element.className,
          display: style.display,
          fontSize: style.fontSize,
          fontWeight: style.fontWeight,
          letterSpacing: style.letterSpacing,
          lineHeight: style.lineHeight,
          paddingInline: `${style.paddingLeft} ${style.paddingRight}`,
          borderStyle: style.borderTopStyle,
          borderWidth: style.borderTopWidth,
          borderColor: style.borderTopColor,
          borderRadius: style.borderTopLeftRadius,
          backgroundColor: style.backgroundColor,
          color: style.color,
          textTransform: style.textTransform,
        }
      })
      expect(catalog, `${lang.key} status badge matches detail`).toEqual(detail)
    }
  })

  test('catalog labels and detail breadcrumbs share category labels, anchors, and navigation', async ({
    page,
    request,
  }) => {
    await prepare(page)
    for (const lang of LANGS) {
      const catalogResponse = await request.get(`${lang.prefix}/components/`)
      expect(catalogResponse.status()).toBe(200)
      const catalogDom = new JSDOM(await catalogResponse.text())
      const labels: Record<string, string> = {}
      for (const category of CATEGORIES) {
        const section = catalogDom.window.document.querySelector(
          `[data-testid="category-${category}"]`,
        )
        expect(section, `${lang.key} catalog ${category}`).not.toBeNull()
        labels[category] = (section?.querySelector('.docs-category-head h2')?.textContent ?? '').trim()
      }

      const designSystemResponse = await request.get(`${lang.prefix}/design-system/`)
      expect(designSystemResponse.status(), `${lang.key} design-system target`).toBe(200)
      const designSystemHtml = await designSystemResponse.text()

      for (const category of CATEGORIES) {
        const component = manifest.components.find((entry) => entry.category === category)
        expect(component, `${lang.key} ${category} component`).toBeDefined()
        if (component === undefined) continue
        const detailResponse = await request.get(componentRoute(component.slug, lang.key))
        expect(detailResponse.status(), `${lang.key} ${component.slug}`).toBe(200)
        const detailDom = new JSDOM(await detailResponse.text())
        const crumb = detailDom.window.document.querySelector('[data-testid="docs-breadcrumb"]')
        expect(crumb, `${lang.key} ${component.slug} breadcrumb`).not.toBeNull()
        const links = [...(crumb?.querySelectorAll('a') ?? [])]
        expect(links, `${lang.key} ${component.slug} crumbs`).toHaveLength(2)
        expect(links[0]?.getAttribute('href'), `${lang.key} ${category} catalog crumb`).toBe(
          `${lang.prefix}/components/`,
        )
        expect(links[1]?.getAttribute('href'), `${lang.key} ${category} category crumb`).toBe(
          `${lang.prefix}/design-system/#${CATEGORY_ANCHORS[category]}`,
        )
        expect((links[1]?.textContent ?? '').trim(), `${lang.key} ${category} crumb label`).toBe(
          labels[category],
        )
        expect(
          designSystemHtml,
          `${lang.key} ${category} anchor`,
        ).toContain(`id="${CATEGORY_ANCHORS[category]}"`)
      }

      if (lang.key === 'zh') {
        await page.goto('/components/button/')
        await page.getByTestId('docs-breadcrumb').locator('a').first().click()
        await expect(page).toHaveURL(/\/components\/$/)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('组件')
      }
      const targetCategory = lang.key === 'zh' ? 'actions' : 'data-grid'
      const targetAnchor = CATEGORY_ANCHORS[targetCategory]
      const targetSlug =
        manifest.components.find((entry) => entry.category === targetCategory)?.slug ?? 'button'
      await page.goto(componentRoute(targetSlug, lang.key))
      await page.getByTestId('docs-breadcrumb').locator('a').nth(1).click()
      await expect(page).toHaveURL(
        new RegExp(
          `${lang.prefix.replace('/', '\\/')}/design-system/#${targetAnchor}$`,
        ),
      )
      await expect(page.locator(`#${targetAnchor}`)).toBeVisible()
    }
  })

  test('example toast viewports and reading code/table landmarks use unique accessible names', async ({
    page,
  }) => {
    await prepare(page)
    for (const lang of LANGS) {
      await page.goto(`${lang.prefix}/guides/data-grid/`)
      const guideFrames = page.locator('[data-testid^="docs-example-data-grid-"]')
      await expect(guideFrames).toHaveCount(5)
      await expect(page.locator('[data-testid="toast-viewport"]')).toHaveCount(5)
      const guideToasts = await page
        .locator('[data-testid="toast-viewport"]')
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute('aria-label') ?? ''),
        )
      expect(guideToasts).toHaveLength(5)
      expect(new Set(guideToasts).size).toBe(5)

      await page.goto(componentRoute('button', lang.key))
      await expect
        .poll(() => page.locator('[data-testid="toast-viewport"]').count())
        .toBeGreaterThan(1)
      const buttonToasts = await page
        .locator('[data-testid="toast-viewport"]')
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute('aria-label') ?? ''),
        )
      expect(buttonToasts.length).toBeGreaterThan(1)
      expect(new Set(buttonToasts).size).toBe(buttonToasts.length)

      await page.goto(componentRoute('data-grid', lang.key))
      const shapeLabels = await page
        .locator('[data-testid^="docs-type-shape-"] pre[role="region"]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('aria-label') ?? ''))
      expect(shapeLabels.length).toBeGreaterThan(1)
      expect(new Set(shapeLabels).size).toBe(shapeLabels.length)

      await page.goto(`${lang.prefix}/guides/ai/`)
      const generatedLabels = await page
        .getByTestId('ai-generated-content')
        .locator('[role="region"]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('aria-label') ?? ''))
      expect(generatedLabels.length).toBeGreaterThan(10)
      expect(new Set(generatedLabels).size).toBe(generatedLabels.length)
      expect(generatedLabels.every((label) => label.length > 0)).toBe(true)
    }
  })

  const axeRoutes = [
    '/components/data-grid/',
    '/guides/ai/',
    '/guides/data-grid/',
  ] as const
  for (const theme of THEMES) {
    for (const lang of LANGS) {
      for (const route of axeRoutes) {
        test(`merged detail and guide page has no axe violations (${theme}, ${lang.key}, ${route})`, async ({
          browser,
        }) => {
          const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
          await context.addInitScript(
            ({ nextTheme, nextLang }) => {
              window.localStorage.setItem('x-docs-theme', nextTheme)
              window.localStorage.setItem('x-docs-density', 'default')
              window.localStorage.setItem('x-docs-lang', nextLang)
            },
            { nextTheme: theme, nextLang: lang.key },
          )
          const page = await context.newPage()
          try {
            const path = `${lang.prefix}${route}`
            await page.goto(path, { waitUntil: 'domcontentloaded' })
            await expect(page.locator('html')).toHaveAttribute('data-x-theme', theme)
            await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
            await page.waitForTimeout(350)
            const results = await new AxeBuilder({ page }).analyze()
            expect(
              results.violations.map((violation) => ({
                id: violation.id,
                targets: violation.nodes.map((node) => node.target),
              })),
              `${theme} ${path}`,
            ).toEqual([])
          } finally {
            await context.close()
          }
        })
      }
    }
  }
})
