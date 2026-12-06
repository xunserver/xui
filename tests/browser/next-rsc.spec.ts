import { expect, test } from '@playwright/test'

test('server page renders XUI markup without a page-level use client directive', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'next-rsc', 'Next SSR proof')

  const response = await page.request.get('/')
  const html = await response.text()
  expect(html).toContain('server-button')
  expect(html).toContain('xui-button')
  expect(html).toContain('field-input')
  expect(html).toContain('xui-field-label')
  expect(html).toContain('server-field-input')
  expect(html).toContain('Server-rendered description')
  expect(html).toContain('Server-rendered error')
  expect(html).toMatch(/aria-describedby="[^"]+"/)
  expect(html).toContain('xui-dialog-trigger')

  await page.goto('/')
  await expect(page.getByTestId('server-button')).toBeVisible()
  await expect(page.getByTestId('server-field-input')).toBeVisible()
  await expect(page.getByTestId('button-default')).toBeVisible()
  await expect(page.getByTestId('field-input')).toBeVisible()
})
