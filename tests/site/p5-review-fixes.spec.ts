import { expect, test } from '@playwright/test'

test.describe('P5 review site regressions', () => {
  test('double-base unknown path keeps the original path segment when switching language', async ({
    page,
  }) => {
    const response = await page.goto('/xui/xui/unknown/', { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(404)
    await expect(page.locator('main h1')).toHaveText('页面不存在')
    const toggle = page.getByTestId('docs-language-toggle')
    await expect(toggle).toHaveAttribute('href', '/xui/en/xui/unknown/')
    await toggle.click()
    await expect(page).toHaveURL(/\/xui\/en\/xui\/unknown\/$/)
    await expect(page.locator('main h1')).toHaveText('Page not found')
    await expect(page.getByTestId('docs-language-toggle')).toHaveAttribute(
      'href',
      '/xui/xui/unknown/',
    )

    await page.goto('/xui/unknown/', { waitUntil: 'domcontentloaded' })
    await expect(page.getByTestId('docs-language-toggle')).toHaveAttribute(
      'href',
      '/xui/en/unknown/',
    )
  })
})
