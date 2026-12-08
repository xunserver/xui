import { expect, test } from '@playwright/test'

test('next-rsc renders LocaleProvider around a server child without hydration errors', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'next-rsc', 'next-rsc project only')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByTestId('locale-server-button')).toHaveText('Locale server button')
  await expect(page.getByTestId('locale-server-child')).toHaveText('Server locale child')
  expect(errors).toEqual([])
})


test('next-rsc renders Calendar through its public subpath without hydration errors', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'next-rsc', 'next-rsc project only')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/calendar')
  await expect(page.getByRole('grid')).toBeVisible()
  await expect(page.locator('[data-date="2026-03-05"]')).toHaveAttribute('aria-selected', 'true')
  expect(errors).toEqual([])
})


test('next-rsc renders DatePicker through its public subpath', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'next-rsc', 'next-rsc project only')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/date-picker')
  await expect(page.locator('.xui-date-picker-segment').first()).toBeVisible()
  expect(errors).toEqual([])
})
