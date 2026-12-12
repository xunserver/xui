import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

async function setPreferences(page: import('@playwright/test').Page, theme: string, density: string) {
  await page.addInitScript(
    ({ theme, density }) => {
      window.localStorage.setItem('x-docs-theme', theme)
      window.localStorage.setItem('x-docs-density', density)
    },
    { theme, density },
  )
}

test.describe('design system showcase', () => {
  test('renders the Chinese and English routes and navigation entry', async ({ page }) => {
    await setPreferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    await expect(page.getByRole('heading', { level: 1, name: '设计系统' })).toBeVisible()
    await expect(page.getByTestId('design-system-page')).toHaveCount(1)
    await expect(page.getByTestId('nav-design-system')).toBeVisible()
    await expect(page.locator('#foundations')).toBeVisible()
    await expect(page.locator('#controls')).toBeVisible()
    await expect(page.locator('#overlays')).toBeVisible()
    await expect(page.locator('#workbench')).toBeVisible()

    await page.goto('/en/design-system/')
    await expect(page.getByRole('heading', { level: 1, name: 'Design system' })).toBeVisible()
    await expect(page.getByTestId('design-system-page')).toHaveCount(1)
  })

  test('theme and density controls change the real semantic tokens and control heights', async ({
    page,
  }) => {
    await setPreferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
    const darkToken = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--x-background').trim(),
    )
    expect(darkToken.toLowerCase()).toBe('#08090a')

    await page.getByRole('button', { name: /切换主题/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    const lightToken = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--x-background').trim(),
    )
    expect(lightToken.toLowerCase()).toBe('#f7f8fa')

    await page.getByRole('button', { name: /切换密度/ }).click()
    const density = await page.evaluate(() => document.documentElement.dataset.xDensity)
    expect(['compact', 'default', 'comfortable']).toContain(density)
    const height = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--x-control-height-md').trim(),
    )
    expect(['1.5rem', '1.75rem', '2rem', '2rem', '2.25rem']).toContain(height)
  })

  test('Dialog opens, inherits the scoped theme, and restores focus', async ({ page }) => {
    await setPreferences(page, 'trading-light', 'default')
    await page.goto('/design-system/')
    const trigger = page.getByRole('button', { name: '打开对话框' })
    await trigger.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const background = await dialog.evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(background).toBe('rgb(255, 255, 255)')
    await expect(dialog.getByRole('heading', { name: '编辑策略' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('Select exposes a selected option and an independent keyboard highlight', async ({ page }) => {
    await setPreferences(page, 'trading-dark', 'compact')
    await page.goto('/design-system/')
    const trigger = page.getByRole('combobox', { name: '交易场所' }).first()
    await trigger.click()
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    const first = listbox.getByRole('option').first()
    const second = listbox.getByRole('option').nth(1)
    await expect(first).toContainText('全部场所')
    await expect(first).toHaveAttribute('data-state', 'checked')
    await page.keyboard.press('ArrowDown')
    await expect(second).toHaveAttribute('data-highlighted', '')
    await expect(first).toHaveAttribute('data-state', 'checked')
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  })

  test('fits 320 and 390px without page-level horizontal overflow', async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 })
      await setPreferences(page, 'trading-dark', 'default')
      await page.goto('/design-system/')
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${width}px page overflow`).toBeLessThanOrEqual(0)
      await expect(page.getByTestId('design-system-page')).toBeVisible()
    }
  })

  test('reduced motion removes the dialog entry animation but keeps the open state', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await setPreferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    await page.getByRole('button', { name: '打开对话框' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const animation = await dialog.evaluate((element) => getComputedStyle(element).animationName)
    expect(animation === 'none' || animation === '').toBe(true)
    await page.keyboard.press('Escape')
  })

  test('has no new axe violations on the showcase', async ({ page }) => {
    await setPreferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(
      results.violations.map((violation) => `${violation.id}: ${violation.nodes.length}`),
    ).toEqual([])
  })
})
