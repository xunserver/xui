import { expect, test } from '@playwright/test'

test.describe('P0 review regressions', () => {
  test('company theme without --x-divider keeps its border in nested and portal surfaces', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'company-theme', 'company-theme fixture')
    await page.goto('/?divider=1')
    await page.getByTestId('divider-probe').waitFor()
    await page.getByTestId('divider-dialog-open').click()
    await page.getByTestId('divider-dialog-content').waitFor()

    const color = (testId: string, property: string) =>
      page
        .getByTestId(testId)
        .evaluate((element, property) => getComputedStyle(element)[property], property)

    expect(await color('divider-dialog-footer', 'borderTopColor')).toBe('rgb(15, 118, 110)')
    expect(await color('divider-menu', 'backgroundColor')).toBe('rgb(15, 118, 110)')
    expect(await color('divider-table', 'borderBottomColor')).toBe('rgb(15, 118, 110)')
    expect(await color('divider-grid-header', 'borderBottomColor')).toBe('rgb(15, 118, 110)')
    expect(await color('divider-dialog-portal-footer', 'borderTopColor')).toBe(
      'rgb(15, 118, 110)',
    )
    expect(await color('divider-explicit', 'borderTopColor')).toBe('rgb(255, 0, 255)')

    const variables = await page.getByTestId('divider-company-nested').evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        border: style.getPropertyValue('--x-border').trim(),
        divider: style.getPropertyValue('--x-divider').trim(),
      }
    })
    expect(variables).toEqual({ border: '#0f766e', divider: '#0f766e' })
  })
})
