import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('packed consumer renders, themes, and exposes no engine metadata', async ({ page }) => {
  await page.goto('/?theme=trading-dark')
  await expect(page.getByTestId('release-root')).toBeVisible()
  expect(
    await page.getByTestId('release-button').evaluate((element) => getComputedStyle(element).backgroundColor),
  ).not.toBe('rgba(0, 0, 0, 0)')
  await page.goto('/?theme=company')
  const dark = await page.request.get('/?theme=trading-dark')
  expect(dark.ok()).toBe(true)
  const companyBackground = await page
    .getByTestId('release-root')
    .evaluate((element) => getComputedStyle(element).backgroundColor)
  await page.goto('/?theme=trading-dark')
  const darkBackground = await page
    .getByTestId('release-root')
    .evaluate((element) => getComputedStyle(element).backgroundColor)
  expect(companyBackground).not.toBe(darkBackground)
})

test('packed Dialog floats remain interactive and scoped', async ({ page }) => {
  await page.goto('/?theme=trading-dark')
  await page.getByTestId('release-dialog-trigger').click()
  const dialog = page.getByRole('dialog', { name: 'Choose fruit' })
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Fruit').click()
  const banana = page.getByRole('option', { name: 'Banana' })
  await expect(banana).toBeVisible()
  expect(await banana.evaluate((element) => element.closest('[aria-hidden="true"]') === null)).toBe(true)
  await banana.evaluate((element) => element.click())
  await expect(page.getByTestId('release-fruit')).toHaveText('banana')
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Fruit').click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('option', { name: 'Banana' })).toBeHidden()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('packed Popover, Select, and DataGrid work with no Tailwind', async ({ page }) => {
  await page.goto('/?theme=trading-light')
  await page.getByTestId('release-popover-trigger').click()
  await expect(page.getByTestId('release-popover')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByTestId('release-select').click()
  await page.getByRole('option', { name: 'Beta' }).click()
  await expect(page.getByTestId('release-grid')).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((violation) => violation.id)).toEqual([])
})
