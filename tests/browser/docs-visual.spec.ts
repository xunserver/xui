import { expect, test, type Page, type TestInfo } from '@playwright/test'

const CATEGORY_PAGES: Array<{ category: string; slug: string }> = [
  { category: 'actions', slug: 'button' },
  { category: 'forms', slug: 'input' },
  { category: 'overlay', slug: 'dialog' },
  { category: 'navigation', slug: 'tabs' },
  { category: 'feedback', slug: 'alert' },
  { category: 'display', slug: 'badge' },
  { category: 'desktop', slug: 'panel' },
  { category: 'data', slug: 'table' },
  { category: 'utility', slug: 'visually-hidden' },
  { category: 'data-grid', slug: 'data-grid' },
]

async function prepare(page: Page, theme: 'trading-dark' | 'trading-light' = 'trading-dark') {
  await page.addInitScript((value) => {
    window.localStorage.setItem('xui-docs-theme', value)
  }, theme)
  await page.emulateMedia({ reducedMotion: 'reduce' })
}

async function capture(page: Page, testInfo: TestInfo, name: string, fullPage = true) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: testInfo.outputPath('visual-evidence', `${name}.png`),
    fullPage,
    animations: 'disabled',
  })
}

test.describe('docs visual evidence', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('home in dark and light themes', async ({ page }, testInfo) => {
    await prepare(page, 'trading-dark')
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await capture(page, testInfo, 'docs--dark--home--1440x900')

    await prepare(page, 'trading-light')
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-xui-theme', 'trading-light')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await capture(page, testInfo, 'docs--light--home--1440x900')
  })

  test('components index in dark theme', async ({ page }, testInfo) => {
    await prepare(page)
    await page.goto('/components/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('全部组件')
    const entries = page.locator('.docs-component-grid li')
    await expect(entries).toHaveCount(48)
    await capture(page, testInfo, 'docs--dark--components-index--1440x900')
  })

  for (const { category, slug } of CATEGORY_PAGES) {
    test(`${category} category page renders an example`, async ({ page }, testInfo) => {
      await prepare(page)
      await page.goto(`/components/${slug}/`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('[data-testid^="docs-example-"]').first()).toBeVisible()
      await expect(page.locator('[data-testid^="docs-example-"]')).not.toHaveCount(0)
      await capture(page, testInfo, `docs--dark--category-${category}--1440x900`)
    })
  }

  test('button component page in dark theme', async ({ page }, testInfo) => {
    await prepare(page)
    await page.goto('/components/button/')
    await expect(page.getByTestId('docs-props')).toContainText('variant')
    await capture(page, testInfo, 'docs--dark--component-button--1440x900')

    await page.goto('/en/components/button/')
    await expect(page.getByTestId('docs-props')).toContainText('variant')
    await capture(page, testInfo, 'docs--dark--component-button-en--1440x900')
  })

  test('dialog example open', async ({ page }, testInfo) => {
    await prepare(page)
    await page.goto('/components/dialog/')
    await page
      .getByTestId('docs-example-dialog-basic')
      .getByRole('button', { name: 'Edit trade' })
      .click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await capture(page, testInfo, 'docs--dark--dialog-example-open--1440x900', false)
  })

  test('mobile home', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await prepare(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await capture(page, testInfo, 'docs--dark--home--390x844')
  })
})
