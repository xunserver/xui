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
  expect(html).toContain('xui-dialog-trigger')

  const serverInput = /<input[^>]*data-testid="server-field-input"[^>]*>/.exec(html)?.[0] ?? ''
  expect(serverInput).not.toBe('')
  const ssrDescribedBy = /aria-describedby="([^"]+)"/.exec(serverInput)?.[1] ?? ''
  const ssrIds = ssrDescribedBy.split(' ').filter(Boolean)
  expect(ssrIds.length).toBeGreaterThanOrEqual(2)
  for (const id of ssrIds) {
    expect(html).toContain(`id="${id}"`)
  }
  expect(html).toMatch(
    new RegExp(`id="${ssrIds[0]}"[^>]*>[^<]*Server-rendered description`),
  )

  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.goto('/')
  await expect(page.getByTestId('server-button')).toBeVisible()
  await expect(page.getByTestId('server-field-input')).toBeVisible()
  await expect(page.getByTestId('button-default')).toBeVisible()
  await expect(page.getByTestId('field-input')).toBeVisible()

  const hydrated = await page.getByTestId('server-field-input').evaluate((input) => {
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean)
    return {
      ids,
      missing: ids.filter((id) => document.getElementById(id) === null),
      descriptionText: ids
        .map((id) => document.getElementById(id)?.textContent ?? '')
        .filter(Boolean),
    }
  })
  expect(hydrated.ids).toEqual(ssrIds)
  expect(hydrated.missing).toEqual([])
  expect(hydrated.descriptionText).toContain('Server-rendered description')
  expect(pageErrors).toEqual([])
})
