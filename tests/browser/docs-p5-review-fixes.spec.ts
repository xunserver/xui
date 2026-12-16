import { expect, test, type Page } from '@playwright/test'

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

})
