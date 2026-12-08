import { createHash } from 'node:crypto'
import { expect, test, type Page, type TestInfo } from '@playwright/test'

const VISUAL_CJK_FONT_STACK =
  '"Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei"'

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

async function installVisualFonts(page: Page) {
  await page.addStyleTag({
    content: `:root { --docs-font-cjk: ${VISUAL_CJK_FONT_STACK}; }`,
  })
}

async function expectChineseTypography(page: Page) {
  const typography = await page.evaluate(() => {
    const probe = document.createElement('span')
    probe.textContent = '中文排版'
    probe.style.fontSize = 'var(--xui-font-size-lg)'
    probe.style.lineHeight = 'var(--xui-line-height-normal)'
    document.body.appendChild(probe)
    const probeStyle = getComputedStyle(probe)
    const bodyStyle = getComputedStyle(document.body)
    const result = {
      fontFamily: bodyStyle.fontFamily,
      fontSize: bodyStyle.fontSize,
      lineHeight: bodyStyle.lineHeight,
      tokenFontSize: probeStyle.fontSize,
      tokenLineHeight: probeStyle.lineHeight,
      notoAvailable: document.fonts.check('16px "Noto Sans CJK SC"'),
      sourceHanAvailable: document.fonts.check('16px "Source Han Sans SC"'),
    }
    probe.remove()
    return result
  })
  expect(typography.fontFamily, 'body font stack').toContain('Noto Sans CJK SC')
  expect(typography.fontFamily, 'body font stack').toContain('PingFang SC')
  expect(
    typography.notoAvailable || typography.sourceHanAvailable,
    'a deterministic CJK font (Noto Sans CJK SC / Source Han Sans SC) must be installed',
  ).toBe(true)
  expect(typography.fontSize, 'body font-size comes from --xui-font-size-lg').toBe(
    typography.tokenFontSize,
  )
  expect(typography.lineHeight, 'body line-height comes from --xui-line-height-normal').toBe(
    typography.tokenLineHeight,
  )
}

async function capture(page: Page, testInfo: TestInfo, name: string, fullPage = true) {
  await installVisualFonts(page)
  await expectChineseTypography(page)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: testInfo.outputPath('visual-evidence', `${name}.png`),
    fullPage,
    animations: 'disabled',
  })
}

test.describe('docs visual evidence', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('Chinese typography uses the docs CJK stack and token sizes', async ({ page }) => {
    await prepare(page)
    await page.goto('/')
    await installVisualFonts(page)
    await expectChineseTypography(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS(
      'font-family',
      /(Noto Sans CJK SC|Source Han Sans SC|PingFang SC|Hiragino Sans GB|Microsoft YaHei)/,
    )
  })

  test('Chinese and English pages produce different screenshots', async ({ page }) => {
    await prepare(page)
    await page.goto('/components/button/')
    await installVisualFonts(page)
    await page.evaluate(() => document.fonts.ready)
    const chinese = await page.screenshot({ fullPage: false, animations: 'disabled' })

    await page.goto('/en/components/button/')
    await installVisualFonts(page)
    await page.evaluate(() => document.fonts.ready)
    const english = await page.screenshot({ fullPage: false, animations: 'disabled' })

    const hash = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex')
    expect(hash(chinese)).not.toBe(hash(english))
  })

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
