import { expect, test } from '@playwright/test'

test.describe('development diagnostics', () => {
  test('production builds stay silent', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'visual-theme', 'production preview project')
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto('/?warnings=1')
    await page.getByTestId('warning-probe').waitFor()
    await page.waitForTimeout(300)
    expect(errors.filter((text) => text.includes('[xui]'))).toEqual([])
  })

  test('development builds warn', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'visual-theme-dev', 'development server project')
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto('/?warnings=1')
    await page.getByTestId('warning-probe').waitFor()
    await expect
      .poll(() => errors.filter((text) => text.includes('[xui]')).length)
      .toBeGreaterThanOrEqual(2)
  })
})
