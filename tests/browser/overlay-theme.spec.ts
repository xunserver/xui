import { expect, test, type Locator, type Page } from '@playwright/test'

async function computed(locator: Locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.backgroundColor,
      borderColor: style.borderTopColor,
      borderRadius: style.borderTopLeftRadius,
      boxShadow: style.boxShadow,
    }
  })
}

async function expectScope(locator: Locator, theme: string) {
  const closestTheme = await locator.evaluate((element) => {
    const scope = element.closest('[data-xui-theme]')
    return scope?.getAttribute('data-xui-theme') ?? null
  })
  expect(closestTheme).toBe(theme)
}

async function openPopover(page: Page, triggerId: string, contentId: string) {
  await page.getByTestId(triggerId).click()
  const content = page.getByTestId(contentId)
  await expect(content).toBeVisible()
  return content
}

async function openDialog(page: Page, triggerId: string, contentId: string) {
  await page.getByTestId(triggerId).click()
  const content = page.getByTestId(contentId)
  await expect(content).toBeVisible()
  return content
}

test.describe('portaled theme scope', () => {
  test('company-theme overlays resolve company semantic tokens', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'company-theme', 'company theme overlay proof')
    await page.goto('/')

    const popover = await openPopover(page, 'popover-trigger', 'popover-content')
    await expectScope(popover, 'company')
    expect(await computed(popover)).toEqual({
      background: 'rgb(255, 255, 255)',
      borderColor: 'rgb(15, 118, 110)',
      borderRadius: '12px',
      boxShadow: 'rgba(4, 47, 46, 0.12) 0px 8px 24px 0px',
    })

    const dialog = await openDialog(page, 'dialog-trigger', 'dialog-content')
    await expectScope(dialog, 'company')
    expect(await computed(dialog)).toEqual({
      background: 'rgb(255, 255, 255)',
      borderColor: 'rgb(15, 118, 110)',
      borderRadius: '12px',
      boxShadow: 'rgba(4, 47, 46, 0.2) 0px 24px 64px 0px',
    })
    await expect(dialog).toHaveAttribute('aria-modal', 'true')

    const overlayColor = await page
      .locator('.xui-dialog-overlay')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(overlayColor).not.toBe('rgba(0, 0, 0, 0.5)')
  })

  test('nested trading-light overlays use the nearest scope', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'nested scope proof')
    await page.goto('/')

    const popover = await openPopover(page, 'light-popover-trigger', 'light-popover-content')
    await expectScope(popover, 'trading-light')
    expect(await computed(popover)).toEqual({
      background: 'rgb(255, 255, 255)',
      borderColor: 'rgb(123, 138, 153)',
      borderRadius: '12px',
      boxShadow: 'rgba(15, 23, 32, 0.12) 0px 8px 24px 0px',
    })

    const dialog = await openDialog(page, 'light-dialog-trigger', 'light-dialog-content')
    await expectScope(dialog, 'trading-light')
    expect(await computed(dialog)).toEqual({
      background: 'rgb(255, 255, 255)',
      borderColor: 'rgb(123, 138, 153)',
      borderRadius: '12px',
      boxShadow: 'rgba(15, 23, 32, 0.2) 0px 24px 64px 0px',
    })
  })
})
