import { expect, test, type Page } from '@playwright/test'

async function assertNotAriaHidden(locator: import('@playwright/test').Locator) {
  await expect(locator).toBeVisible()
  expect(
    await locator.evaluate((element) => element.closest('[aria-hidden="true"]') !== null),
  ).toBe(false)
}

async function exerciseFloating(page: Page, prefix: string) {
  const input = page.getByTestId(`${prefix}-combobox-input`)
  await input.click()
  const option = page.getByRole('option', { name: 'Apple' })
  await assertNotAriaHidden(option)
  await option.click()
  await expect(page.getByTestId(`${prefix}-combobox-value`)).toHaveText('apple')

  await page.getByTestId(`${prefix}-select-trigger`).click()
  const alpha = page.getByRole('option', { name: 'Alpha' })
  await assertNotAriaHidden(alpha)
  await page.getByRole('option', { name: 'Beta' }).click()
  await expect(page.getByTestId(`${prefix}-select-value`)).toHaveText('b')

  const popoverTrigger = page.getByTestId(`${prefix}-popover-trigger`)
  await popoverTrigger.click()
  await assertNotAriaHidden(page.getByTestId(`${prefix}-popover-content`))
  await page.keyboard.press('Escape')
  await expect(page.getByTestId(`${prefix}-popover-content`)).toHaveCount(0)
  await expect(popoverTrigger).toBeFocused()

  const menuTrigger = page.getByTestId(`${prefix}-menu-trigger`)
  await menuTrigger.click()
  const menuItem = page.getByTestId(`${prefix}-menu-item`)
  await assertNotAriaHidden(menuItem)
  await menuItem.click()
  await expect(menuItem).toHaveCount(0)

  const tooltipTrigger = page.getByTestId(`${prefix}-tooltip-trigger`)
  await tooltipTrigger.hover()
  await assertNotAriaHidden(page.getByTestId(`${prefix}-tooltip-content`))
  await page.keyboard.press('Escape')
}

for (const modal of ['dialog', 'drawer'] as const) {
  test(`${modal}: floating overlays inside the modal are interactive and scoped`, async ({
    page,
  }, testInfo) => {
    test.skip(
      !['vite-react', 'company-theme'].includes(testInfo.project.name),
      'runs on dark and company fixtures',
    )
    await page.goto('/?probe=1')
    const trigger = page.getByTestId(`mim-${modal}-trigger`)
    await trigger.click()
    const content = page.getByTestId(`mim-${modal}-content`)
    await expect(content).toBeVisible()
    const expectedTheme = testInfo.project.name === 'company-theme' ? 'company' : 'trading-dark'
    expect(
      await content.evaluate(
        (element) => element.closest('[data-xui-theme]')?.getAttribute('data-xui-theme') ?? null,
      ),
    ).toBe(expectedTheme)

    await exerciseFloating(page, `mim-${modal}`)
    await expect(content).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
}

test('next-rsc hydrates floating overlays inside a dialog', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'next-rsc', 'next-rsc hydration proof')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/?probe=1')
  await page.getByTestId('mim-dialog-trigger').click()
  await page.getByTestId('mim-dialog-combobox-input').click()
  const option = page.getByRole('option', { name: 'Apple' })
  await expect(option).toBeVisible()
  await option.click()
  await expect(page.getByTestId('mim-dialog-combobox-value')).toHaveText('apple')
  expect(errors).toEqual([])
})

test('non-modal floating overlays still portal outside the dialog', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'runs on vite')
  await page.goto('/')
  await page.getByTestId('popover-trigger').click()
  const content = page.getByTestId('popover-content')
  await expect(content).toBeVisible()
  expect(
    await content.evaluate((element) => element.closest('.xui-dialog-content, .xui-drawer-content, .xui-alert-dialog-content') === null),
  ).toBe(true)
})
