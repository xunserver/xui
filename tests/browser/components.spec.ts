import { expect, test } from '@playwright/test'

test.describe('Phase 3 components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('Button exposes variants, loading semantics, and blocks loading activation', async ({
    page,
  }) => {
    const defaultButton = page.getByTestId('button-default')
    await expect(defaultButton).toHaveAttribute('data-variant', 'secondary')
    await expect(defaultButton).toHaveAttribute('data-size', 'md')
    await expect(defaultButton).toHaveAttribute('type', 'button')

    const loading = page.getByTestId('button-loading')
    await expect(loading).toHaveAttribute('aria-busy', 'true')
    await expect(loading).toHaveAttribute('data-loading', '')
    await expect(loading).not.toBeDisabled()
    await loading.click()
    await expect(page.getByTestId('click-count')).toHaveText('0')
    await expect(loading).toBeFocused()

    await loading.press('Enter')
    await loading.press(' ')
    await expect(page.getByTestId('click-count')).toHaveText('0')

    await defaultButton.click()
    await expect(page.getByTestId('click-count')).toHaveText('1')
  })

  test('Button render composition produces a link with the button contract', async ({ page }) => {
    const link = page.getByTestId('button-link')
    await expect(link).toHaveRole('link')
    await expect(link).toHaveAttribute('href', '#orders')
    await expect(link).toHaveClass(/\bxui-button\b/)
    await expect(link).toHaveAttribute('data-variant', 'secondary')
  })

  test('Field owns label, description, error, and ARIA propagation', async ({ page }) => {
    const input = page.getByTestId('field-input')
    const inputId = await input.getAttribute('id')
    const label = page.getByTestId('field-root').locator('.xui-field-label')
    await expect(label).toHaveAttribute('for', inputId ?? '')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAttribute('data-invalid', '')

    const describedBy = (await input.getAttribute('aria-describedby')) ?? ''
    const descriptionId = (await page.getByText('We never share it.').getAttribute('id')) ?? ''
    const errorId = (await page.getByText('Enter a valid email.').getAttribute('id')) ?? ''
    expect(describedBy.split(' ')).toEqual(expect.arrayContaining([descriptionId, errorId]))
  })

  test('Input keeps native change events', async ({ page }) => {
    const input = page.getByTestId('field-input')
    await input.fill('desk@example.com')
    await expect(input).toHaveValue('desk@example.com')
  })

  test('Popover portals, positions, dismisses with Escape, and restores focus', async ({ page }) => {
    const trigger = page.getByTestId('popover-trigger')
    const content = page.getByTestId('popover-content')
    await expect(content).toHaveCount(0)

    await trigger.click()
    await expect(content).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const portaled = await content.evaluate(
      (element) => element.closest('[aria-label="component probe"]') === null,
    )
    expect(portaled).toBe(true)
    expect(['top', 'right', 'bottom', 'left']).toContain(await content.getAttribute('data-side'))

    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('Popover dismisses on outside pointer press without locking scroll', async ({ page }) => {
    await page.getByTestId('popover-trigger').click()
    await expect(page.getByTestId('popover-content')).toBeVisible()
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
    await page.getByRole('heading', { level: 1 }).click()
    await expect(page.getByTestId('popover-content')).toHaveCount(0)
  })

  test('Dialog traps focus, locks scroll, exposes the title, and restores focus', async ({
    page,
  }) => {
    const trigger = page.getByTestId('dialog-trigger')
    const content = page.getByTestId('dialog-content')
    await trigger.click()
    await expect(content).toBeVisible()

    const title = page.getByRole('heading', { level: 2, name: 'Settings' })
    const titleId = await title.getAttribute('id')
    await expect(content).toHaveAttribute('aria-labelledby', titleId ?? '')
    await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible()

    for (let index = 0; index < 6; index += 1) {
      await page.keyboard.press('Tab')
      expect(
        await page.evaluate(
          () => document.activeElement?.closest('[data-testid="dialog-content"]') !== null,
        ),
      ).toBe(true)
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

  test('nested Dialog dismisses only the topmost layer', async ({ page }) => {
    await page.getByTestId('dialog-trigger').click()
    await page.getByTestId('nested-dialog-trigger').click()
    await expect(page.getByTestId('nested-dialog-content')).toBeVisible()
    await expect(page.getByTestId('nested-dialog-close')).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('nested-dialog-content')).toHaveCount(0)
    await expect(page.getByTestId('dialog-content')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('dialog-content')).toHaveCount(0)
  })

  test('Dialog exposes aria-modal and dismisses on outside pointer press', async ({ page }) => {
    await page.getByTestId('dialog-trigger').click()
    const content = page.getByTestId('dialog-content')
    await expect(content).toBeVisible()
    await expect(content).toHaveAttribute('aria-modal', 'true')

    await page.mouse.click(8, 8)
    await expect(content).toHaveCount(0)
  })

  test('component-local variables resolve from semantic tokens', async ({ page }) => {
    const values = await page.getByTestId('button-primary').evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        background: style.getPropertyValue('--button-bg').trim(),
        foreground: style.getPropertyValue('--button-fg').trim(),
      }
    })
    expect(values.background).not.toBe('')
    expect(values.foreground).not.toBe('')
  })
})

test.describe('theme and CSS override', () => {
  test('Tailwind utilities override Button component defaults', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'Tailwind override is exercised by vite-react')
    await page.goto('/')
    const background = await page
      .getByTestId('button-tailwind')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(background).toBe('rgb(17, 24, 32)')
  })

  test('Button defaults still paint without Tailwind', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'no-tailwind', 'no-tailwind fixture')
    await page.goto('/')
    const styles = await page.getByTestId('button-default').evaluate((element) => {
      const style = getComputedStyle(element)
      return { background: style.backgroundColor, color: style.color }
    })
    expect(styles.background).toBe('rgb(24, 33, 43)')
    expect(styles.color).toBe('rgb(238, 242, 246)')
  })

  test('company theme replaces component colors', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'company-theme', 'company theme fixture')
    await page.goto('/')
    const background = await page
      .getByTestId('button-primary')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(background).toBe('rgb(15, 118, 110)')
  })

  test('nested trading-light scope changes component colors', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'nested scopes are exercised by vite-react')
    await page.goto('/')
    const background = await page
      .getByTestId('button-light')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(background).toBe('rgb(29, 78, 216)')
  })
})
