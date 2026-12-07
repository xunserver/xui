import { expect, test } from '@playwright/test'

test('Popover and Select keep an 8px viewport edge inset', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'edge collision runs on vite-react')
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await page.addStyleTag({
    content: `
      [data-testid="popover-trigger"] { position: fixed; right: 0; top: 120px; }
      [data-testid="select-trigger"] { position: fixed; right: 0; top: 240px; }
    `,
  })
  const viewport = page.viewportSize()
  if (viewport === null) throw new Error('missing viewport')

  await page.getByTestId('popover-trigger').click()
  const popover = page.locator('.xui-popover-content')
  await expect(popover).toBeVisible()
  const popoverBox = await popover.boundingBox()
  expect(popoverBox).not.toBeNull()
  expect(Math.round(viewport.width - (popoverBox!.x + popoverBox!.width))).toBe(8)
  await page.keyboard.press('Escape')

  await page.getByTestId('select-trigger').click()
  const select = page.locator('.xui-select-content')
  await expect(select).toBeVisible()
  const selectBox = await select.boundingBox()
  expect(selectBox).not.toBeNull()
  expect(Math.round(viewport.width - (selectBox!.x + selectBox!.width))).toBe(8)
})
