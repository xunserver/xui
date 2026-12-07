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
    await page.keyboard.press('Escape')

    await page.getByTestId('select-trigger').click()
    const selectContent = page.getByTestId('select-content')
    await expect(selectContent).toBeVisible()
    await expectScope(selectContent, 'company')
    expect(await computed(selectContent)).toEqual({
      background: 'rgb(255, 255, 255)',
      borderColor: 'rgb(15, 118, 110)',
      borderRadius: '12px',
      boxShadow: 'rgba(4, 47, 46, 0.12) 0px 8px 24px 0px',
    })
    await page.keyboard.press('Escape')

    await page.getByTestId('combobox-input').fill('app')
    const comboboxContent = page.getByTestId('combobox-content')
    await expect(comboboxContent).toBeVisible()
    await expectScope(comboboxContent, 'company')
    expect(await computed(comboboxContent)).toEqual({
      background: 'rgb(255, 255, 255)',
      borderColor: 'rgb(15, 118, 110)',
      borderRadius: '12px',
      boxShadow: 'rgba(4, 47, 46, 0.12) 0px 8px 24px 0px',
    })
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
    await page.keyboard.press('Escape')

    await page.getByTestId('light-select-trigger').click()
    const selectContent = page.getByTestId('light-select-content')
    await expect(selectContent).toBeVisible()
    await expectScope(selectContent, 'trading-light')
    expect(await computed(selectContent)).toEqual({
      background: 'rgb(255, 255, 255)',
      borderColor: 'rgb(123, 138, 153)',
      borderRadius: '12px',
      boxShadow: 'rgba(15, 23, 32, 0.12) 0px 8px 24px 0px',
    })
    await page.keyboard.press('Escape')

    await page.getByTestId('light-combobox-input').fill('app')
    const comboboxContent = page.getByTestId('light-combobox-content')
    await expect(comboboxContent).toBeVisible()
    await expectScope(comboboxContent, 'trading-light')
    expect(await computed(comboboxContent)).toEqual({
      background: 'rgb(255, 255, 255)',
      borderColor: 'rgb(123, 138, 153)',
      borderRadius: '12px',
      boxShadow: 'rgba(15, 23, 32, 0.12) 0px 8px 24px 0px',
    })
  })
})

test('controlled company overlay without a Trigger inherits the company scope', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'company-theme', 'company theme fixture')
  await page.goto('/?probe=1')
  await page.getByTestId('p5-no-trigger-company-open').click()
  const companyDialog = page.getByTestId('p5-no-trigger-company-content')
  await expect(companyDialog).toBeVisible()
  await expectScope(companyDialog, 'company')
  expect(await computed(companyDialog)).toMatchObject({
    background: 'rgb(255, 255, 255)',
    borderColor: 'rgb(15, 118, 110)',
  })
  await page.keyboard.press('Escape')
  await expect(companyDialog).toHaveCount(0)
})

test('controlled nested trading-light overlay without a Trigger inherits the light scope', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'vite fixture imports trading-light')
  await page.goto('/?probe=1')
  await page.getByTestId('p5-no-trigger-light-open').click()
  const lightDrawer = page.getByTestId('p5-no-trigger-light-content')
  await expect(lightDrawer).toBeVisible()
  await expectScope(lightDrawer, 'trading-light')
  expect(await computed(lightDrawer)).toMatchObject({ background: 'rgb(255, 255, 255)' })
  expect(
    await lightDrawer.evaluate((element) => getComputedStyle(element).borderInlineStartColor),
  ).toBe('rgb(123, 138, 153)')
  await page.keyboard.press('Escape')
  await expect(lightDrawer).toHaveCount(0)
})
