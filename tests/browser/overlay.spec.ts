import { expect, test } from '@playwright/test'

test.describe('internal overlay adapter', () => {
  test('traps focus, locks scroll, restores focus, and dismisses on Escape', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'internal overlay probe lives in vite-react')
    await page.goto('/')
    const trigger = page.getByTestId('overlay-trigger')
    const content = page.getByTestId('overlay-content')

    await expect(content).toHaveCount(0)
    await trigger.click()
    await expect(content).toBeVisible()
    await expect(page.getByTestId('overlay-input')).toBeFocused()

    for (let index = 0; index < 6; index += 1) {
      await page.keyboard.press('Tab')
      const inside = await page.evaluate(
        () => document.activeElement?.closest('[data-testid="overlay-content"]') !== null,
      )
      expect(inside).toBe(true)
    }

    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).overflow))
      .toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).overflow))
      .not.toBe('hidden')
  })

  test('dismisses only the topmost nested modal', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'internal overlay probe lives in vite-react')
    await page.goto('/')
    await page.getByTestId('overlay-trigger').click()
    await expect(page.getByTestId('overlay-content')).toBeVisible()

    await page.getByTestId('nested-trigger').click()
    await expect(page.getByTestId('nested-content')).toBeVisible()
    await expect(page.getByTestId('nested-button')).toBeFocused()
    await expect(page.getByTestId('overlay-content')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('nested-content')).toHaveCount(0)
    await expect(page.getByTestId('overlay-content')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('overlay-content')).toHaveCount(0)
  })

  test('positions floating content and dismisses it without locking scroll', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'internal overlay probe lives in vite-react')
    await page.goto('/')
    await page.getByTestId('floating-trigger').click()
    const content = page.getByTestId('floating-content')
    await expect(content).toBeVisible()

    const side = await content.getAttribute('data-side')
    expect(['top', 'right', 'bottom', 'left']).toContain(side)
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
  })
})
