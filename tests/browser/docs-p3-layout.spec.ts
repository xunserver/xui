import { expect, test, type Locator, type Page } from '@playwright/test'

async function setPreferences(page: Page, theme: string, density: string) {
  await page.addInitScript(
    ({ theme, density }) => {
      window.localStorage.setItem('x-docs-theme', theme)
      window.localStorage.setItem('x-docs-density', density)
      window.localStorage.setItem('x-docs-lang', 'zh')
    },
    { theme, density },
  )
}

async function openDesktop(page: Page, theme = 'trading-dark', density = 'default') {
  await setPreferences(page, theme, density)
  await page.goto('/design-system/')
  await expect(page.getByTestId('p3-desktop-showcase')).toBeVisible()
}

async function styleOf(
  locator: Locator,
  keys: string[],
): Promise<Record<string, string>> {
  return locator.evaluate((element, names) => {
    const computed = getComputedStyle(element)
    return Object.fromEntries(
      names.map((name) => [name, computed.getPropertyValue(name)]),
    )
  }, keys)
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()
  if (box === null) throw new Error('missing bounding box')
  return box
}

async function pageOverflows(page: Page): Promise<boolean> {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1,
  )
}

test.describe('P3 layout: Toolbar', () => {
  test('TL-01 TL-02 toolbar uses the chrome row, md actions, and group separators', async ({
    page,
  }) => {
    await openDesktop(page)
    const toolbar = page.getByTestId('p3-toolbar')
    await expect(toolbar).toBeVisible()
    await expect(toolbar).toHaveAttribute('aria-label', '记录工具栏')
    await expect(toolbar).toHaveAttribute('role', 'toolbar')

    const toolbarBox = await boxOf(toolbar)
    expect(toolbarBox.height).toBe(40)

    const items = toolbar.locator('.x-toolbar-item')
    await expect(items).toHaveCount(6)
    for (let index = 0; index < (await items.count()); index += 1) {
      expect(await items.nth(index).getAttribute('data-size')).toBe('md')
      expect((await boxOf(items.nth(index))).height).toBe(32)
    }

    const separator = toolbar.locator('.x-toolbar-separator')
    await expect(separator).toHaveCount(1)
    const separatorBox = await boxOf(separator)
    expect(separatorBox.width).toBe(1)
    expect(separatorBox.height).toBe(18)

    const disabled = page.getByTestId('p3-toolbar').locator('[data-disabled]')
    expect(await disabled.count()).toBeGreaterThan(0)
    const disabledStyle = await styleOf(disabled.first(), ['opacity', 'cursor'])
    expect(disabledStyle.opacity).toBe('0.75')
    expect(disabledStyle.cursor).toBe('not-allowed')

    const normal = page.getByTestId('p3-toolbar-normal')
    const resting = await styleOf(normal, ['background-color'])
    await normal.hover()
    await expect
      .poll(async () => (await styleOf(normal, ['background-color']))['background-color'])
      .not.toBe(resting['background-color'])

    const box = await boxOf(normal)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await expect
      .poll(async () => (await styleOf(normal, ['box-shadow']))['box-shadow'])
      .not.toBe('none')
    await page.mouse.up()
    await expect
      .poll(async () => (await styleOf(normal, ['box-shadow']))['box-shadow'])
      .toBe('none')

    const persistent = page.getByTestId('p3-toolbar-pressed')
    await expect(persistent).toHaveAttribute('aria-pressed', 'false')
    await persistent.click()
    await expect(persistent).toHaveAttribute('aria-pressed', 'true')
    expect((await styleOf(persistent, ['box-shadow']))['box-shadow']).not.toBe('none')
    await persistent.click()
    await expect(persistent).toHaveAttribute('aria-pressed', 'false')
    expect((await styleOf(persistent, ['box-shadow']))['box-shadow']).toBe('none')
  })

  test('TL-01b Toolbar.Item keeps the sm default while P3 samples choose md', async ({ page }) => {
    await setPreferences(page, 'trading-dark', 'compact')
    await page.goto('/components/toolbar/')
    const example = page.getByTestId('example-toolbar-basic')
    await example.waitFor()
    const item = example.locator('.x-toolbar-item').first()
    expect(await item.getAttribute('data-size')).toBe('sm')
    expect((await boxOf(item)).height).toBe(24)

    await openDesktop(page, 'trading-dark', 'compact')
    const showcaseItem = page.getByTestId('p3-toolbar').locator('.x-toolbar-item').first()
    expect(await showcaseItem.getAttribute('data-size')).toBe('md')
    expect((await boxOf(showcaseItem)).height).toBe(28)
  })

  test('TL-03 toolbar keeps one roving tab stop and arrow-key movement', async ({ page }) => {
    await openDesktop(page)
    const toolbar = page.getByTestId('p3-toolbar')
    const buttons = toolbar.getByRole('button')
    await expect(buttons).not.toHaveCount(0)

    await expect(toolbar).toHaveAttribute('tabindex', '0')
    await expect(toolbar.locator('[tabindex="0"]')).toHaveCount(0)

    await buttons.first().focus()
    await expect(toolbar.locator('[tabindex="0"]')).toHaveCount(1)
    await page.keyboard.press('ArrowRight')
    await expect(buttons.nth(1)).toBeFocused()
    await expect(toolbar.locator('[tabindex="0"]')).toHaveCount(1)
    await page.keyboard.press('Home')
    await expect(buttons.first()).toBeFocused()
    await page.keyboard.press('End')
    await expect(buttons.last()).toBeFocused()

    await buttons.first().focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    const focusedLabel = await page.evaluate(() =>
      document.activeElement?.getAttribute('aria-label'),
    )
    expect(focusedLabel).not.toBe('导出')

    await buttons.first().focus()
    let leftToolbar = false
    for (let index = 0; index < 3; index += 1) {
      await page.keyboard.press('Tab')
      leftToolbar = await page.evaluate(
        () => !document.activeElement?.closest('[data-testid="p3-toolbar"]'),
      )
      if (leftToolbar) break
    }
    expect(leftToolbar).toBe(true)
  })

  test('TL-04 vertical toolbar follows the up/down axis', async ({ page }) => {
    await openDesktop(page)
    const toolbar = page.getByTestId('p3-toolbar-vertical')
    await expect(toolbar).toHaveAttribute('aria-orientation', 'vertical')
    const buttons = toolbar.getByRole('button')
    await expect(buttons).toHaveCount(5)

    const separator = toolbar.locator('.x-toolbar-separator')
    await expect(separator).toHaveAttribute('data-orientation', 'horizontal')
    const separatorBox = await boxOf(separator)
    expect(separatorBox.height).toBe(1)

    await buttons.first().focus()
    await page.keyboard.press('ArrowDown')
    await expect(buttons.nth(1)).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(buttons.first()).toBeFocused()
  })

  test('TL-05 the search field stays outside the toolbar action group', async ({ page }) => {
    await openDesktop(page)
    const dataToolbar = page.getByTestId('p3-data-toolbar')
    await expect(dataToolbar.locator('input')).toHaveCount(0)
    await expect(dataToolbar).toHaveAttribute('tabindex', '0')
    await expect(dataToolbar.locator('[tabindex="0"]')).toHaveCount(0)
    await expect(page.getByTestId('p3-data-search')).toHaveJSProperty('tagName', 'INPUT')
  })

  test('TL-06 narrow viewport wraps toolbar actions without page overflow', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 })
    await openDesktop(page)
    expect(await pageOverflows(page)).toBe(false)

    const toolbar = page.getByTestId('p3-toolbar')
    await expect(toolbar).toBeVisible()
    const items = toolbar.locator('.x-toolbar-item')
    await expect(items).toHaveCount(6)
    for (let index = 0; index < (await items.count()); index += 1) {
      await expect(items.nth(index)).toBeVisible()
    }
    const toolbarBox = await boxOf(toolbar)
    expect(toolbarBox.width).toBeLessThanOrEqual(320)
  })

  test('TL-07 toolbar follows the chrome row and sits above the table', async ({ page }) => {
    await openDesktop(page)
    const toolbar = page.getByTestId('p3-data-toolbar')
    const toolbarBox = await boxOf(toolbar)
    const chromeRow = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--x-chrome-row-height')
        .trim(),
    )
    expect(toolbarBox.height).toBe(40)
    expect(chromeRow).toBe('2.5rem')

    const firstCell = page.getByTestId('p3-data-view').locator('.x-table-body .x-table-cell').first()
    const cellBox = await boxOf(firstCell)
    expect(cellBox.height).toBe(32)

    const border = await styleOf(toolbar, [
      'border-top-color',
      'border-bottom-color',
      'background-color',
    ])
    expect(border['border-top-color']).toBe('rgba(0, 0, 0, 0)')
    expect(border['border-bottom-color']).toBe('rgba(0, 0, 0, 0)')
    expect(border['background-color']).toBe('rgba(0, 0, 0, 0)')
  })
})

test.describe('P3 layout: Resizable', () => {
  test('RS-01 horizontal split is 30/70 with a 1px resting line and a wider hit area', async ({
    page,
  }) => {
    await openDesktop(page)
    const root = page.getByTestId('p3-resizable-horizontal')
    const handle = page.getByTestId('p3-resizable-handle')
    const rootBox = await boxOf(root)
    const handleBox = await boxOf(handle)
    expect(handleBox.width).toBe(1)

    const panels = root.locator('.x-resizable-panel')
    const leftBox = await boxOf(panels.first())
    expect(leftBox.width / rootBox.width).toBeGreaterThan(0.27)
    expect(leftBox.width / rootBox.width).toBeLessThan(0.33)

    const resting = await styleOf(handle, ['background-color', 'cursor'])
    expect(resting.cursor).toBe('col-resize')
    await handle.hover()
    await expect
      .poll(async () => (await styleOf(handle, ['background-color']))['background-color'])
      .not.toBe(resting['background-color'])

    const hoveredBox = await boxOf(handle)
    const hitChecks = await page.evaluate(
      ({ x, y }) => {
        const at = (offset: number) => {
          const element = document.elementFromPoint(x + offset, y)
          return element?.classList.contains('x-resizable-handle') ?? false
        }
        return { left: at(-3), right: at(3) }
      },
      { x: hoveredBox.x + hoveredBox.width / 2, y: hoveredBox.y + hoveredBox.height / 2 },
    )
    expect(hitChecks).toEqual({ left: true, right: true })
  })

  test('RS-02 vertical and disabled handles expose their states', async ({ page }) => {
    await openDesktop(page)
    const vertical = page
      .getByTestId('p3-resizable-vertical')
      .locator('.x-resizable-handle')
    await expect(vertical).toHaveCount(1)
    const box = await boxOf(vertical)
    expect(box.height).toBe(1)
    const style = await styleOf(vertical, ['cursor', 'background-color'])
    expect(style.cursor).toBe('row-resize')

    await vertical.focus()
    await page.keyboard.press('ArrowDown')
    const outline = await styleOf(vertical, ['outline-width', 'outline-style'])
    expect(outline['outline-width']).toBe('2px')
    expect(outline['outline-style']).toBe('solid')

    const disabled = page.getByTestId('p3-resizable-disabled-handle')
    await expect(disabled).toHaveAttribute('data-disabled', '')
    const disabledStyle = await styleOf(disabled, ['opacity', 'cursor'])
    expect(disabledStyle.opacity).toBe('0.75')
    expect(disabledStyle.cursor).toBe('not-allowed')
  })

  test('RS-03 dragging follows the pointer and stops at min/max', async ({ page }) => {
    await openDesktop(page)
    const root = page.getByTestId('p3-resizable-constraints')
    const handle = page.getByTestId('p3-resizable-constrained-handle')
    const left = root.locator('.x-resizable-panel').first()
    const before = await boxOf(left)

    await handle.focus()
    await page.keyboard.press('End')
    const maxWidth = (await boxOf(left)).width
    await page.keyboard.press('Home')
    const minWidth = (await boxOf(left)).width
    expect(maxWidth).toBeGreaterThan(minWidth)

    const handleBox = await boxOf(handle)
    await page.mouse.move(
      handleBox.x + handleBox.width / 2,
      handleBox.y + handleBox.height / 2,
    )
    await page.mouse.down()
    await page.mouse.move(handleBox.x + 320, handleBox.y + handleBox.height / 2, {
      steps: 24,
    })
    const during = await boxOf(left)
    await page.mouse.up()
    expect(during.width).toBeGreaterThan(before.width)
    expect(Math.abs((await boxOf(left)).width - maxWidth)).toBeLessThanOrEqual(2)

    const handleAfter = await boxOf(handle)
    await page.mouse.move(
      handleAfter.x + handleAfter.width / 2,
      handleAfter.y + handleAfter.height / 2,
    )
    await page.mouse.down()
    await page.mouse.move(1, handleAfter.y + handleAfter.height / 2, {
      steps: 24,
    })
    await page.mouse.up()
    expect(Math.abs((await boxOf(left)).width - minWidth)).toBeLessThanOrEqual(2)
  })

  test('RS-04 keyboard adjusts the handle and exposes aria values', async ({ page }) => {
    await openDesktop(page)
    const handle = page.getByTestId('p3-resizable-constrained-handle')
    await expect(handle).toHaveAttribute('role', 'separator')
    const min = Number(await handle.getAttribute('aria-valuemin'))
    const max = Number(await handle.getAttribute('aria-valuemax'))
    expect(Number.isFinite(min)).toBe(true)
    expect(Number.isFinite(max)).toBe(true)

    await handle.focus()
    const before = Number(await handle.getAttribute('aria-valuenow'))
    await page.keyboard.press('ArrowRight')
    const afterRight = Number(await handle.getAttribute('aria-valuenow'))
    expect(afterRight).toBeGreaterThan(before)
    await page.keyboard.press('End')
    expect(Number(await handle.getAttribute('aria-valuenow'))).toBe(max)
    await page.keyboard.press('Home')
    expect(Number(await handle.getAttribute('aria-valuenow'))).toBe(min)
  })

  test('RS-05 layout units and one commit per drag are observable', async ({ page }) => {
    await openDesktop(page)
    const units = page.getByTestId('p3-resizable-units')
    const unitPanels = units.locator('.x-resizable-panel')
    await expect(unitPanels).toHaveCount(2)
    const pixelBox = await boxOf(unitPanels.first())
    const remBox = await boxOf(unitPanels.nth(1))
    expect(pixelBox.width).toBeGreaterThan(0)
    expect(remBox.width).toBeGreaterThan(0)
    const pixelText = await unitPanels.first().innerText()
    const remText = await unitPanels.nth(1).innerText()
    expect(pixelText).toContain(`设定 240px · 自适应 ${Math.round(pixelBox.width)}px`)
    expect(remText).toContain(`设定 18rem · 自适应 ${Math.round(remBox.width)}px`)

    const readout = page.getByTestId('p3-resizable-readout')
    const commitBefore = Number(
      (await readout.textContent())?.match(/提交 (\d+) 次/)?.[1] ?? '0',
    )
    const handle = page.getByTestId('p3-resizable-handle')
    const box = await boxOf(handle)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 100, box.y + box.height / 2, { steps: 18 })
    await page.mouse.up()
    await expect(readout).toContainText(`提交 ${commitBefore + 1} 次`)

    const pageOverflow = await pageOverflows(page)
    expect(pageOverflow).toBe(false)
  })

  test('RS-06 nested panes resize independently', async ({ page }) => {
    await openDesktop(page)
    const root = page.getByTestId('p3-resizable-horizontal')
    const nav = root.locator('.x-resizable-panel').first()
    const nested = page.getByTestId('p3-resizable-nested')
    const nestedPanels = nested.locator('.x-resizable-panel')
    const nestedTop = nestedPanels.first()
    const outerHandle = page.getByTestId('p3-resizable-handle')
    const nestedHandle = page.getByTestId('p3-resizable-nested-handle')

    const navBefore = await boxOf(nav)
    const nestedTopBefore = await boxOf(nestedTop)
    const nestedHandleBox = await boxOf(nestedHandle)
    await page.mouse.move(
      nestedHandleBox.x + nestedHandleBox.width / 2,
      nestedHandleBox.y + nestedHandleBox.height / 2,
    )
    await page.mouse.down()
    await page.mouse.move(
      nestedHandleBox.x + nestedHandleBox.width / 2,
      nestedHandleBox.y + 40,
      { steps: 12 },
    )
    await page.mouse.up()
    expect((await boxOf(nestedTop)).height).not.toBe(nestedTopBefore.height)
    expect((await boxOf(nav)).width).toBe(navBefore.width)

    const nestedTopBeforeOuter = await boxOf(nestedTop)
    const outerBox = await boxOf(outerHandle)
    await page.mouse.move(outerBox.x + outerBox.width / 2, outerBox.y + outerBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(outerBox.x + 60, outerBox.y + outerBox.height / 2, { steps: 12 })
    await page.mouse.up()
    expect((await boxOf(nestedTop)).height).toBe(nestedTopBeforeOuter.height)
    expect((await boxOf(nav)).width).not.toBe(navBefore.width)
  })

  test('RS-07 narrow viewport keeps resizable scrolling local', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openDesktop(page)
    expect(await pageOverflows(page)).toBe(false)
    const scroll = page.locator('.p3-resizable-scroll').first()
    const localScroll = await scroll.evaluate((element) => ({
      overflowX: getComputedStyle(element).overflowX,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }))
    expect(localScroll.overflowX).toBe('auto')
    expect(localScroll.scrollWidth).toBeGreaterThan(localScroll.clientWidth)

    const handle = page.getByTestId('p3-resizable-handle')
    await handle.focus()
    await expect(handle).toBeVisible()
  })
})

test.describe('P3 layout: reduced motion', () => {
  test('RS-08 reduced motion removes handle transitions but keeps dragging usable', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openDesktop(page)
    const handle = page.getByTestId('p3-resizable-handle')
    expect((await styleOf(handle, ['transition']))['transition']).toBe('none')

    const left = page.getByTestId('p3-resizable-horizontal').locator('.x-resizable-panel').first()
    const before = await boxOf(left)
    const box = await boxOf(handle)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 50, box.y + box.height / 2, { steps: 10 })
    const during = await boxOf(left)
    await page.mouse.up()
    expect(during.width).toBeGreaterThan(before.width)
  })
})
