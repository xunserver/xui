import { expect, test } from '@playwright/test'

test.describe('Phase 9 DataGrid', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'vite-react',
      'DataGrid probe is mounted in the vite-react fixture',
    )
    await page.goto('/')
  })

  test('virtualizes rows and exposes the full logical row count', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-rowcount', '1001')
    await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-colcount', '12')
    expect(
      await grid
        .locator('.xui-data-grid-header')
        .evaluate((element) => getComputedStyle(element).position),
    ).toBe('sticky')

    const mounted = await grid.locator('.xui-data-grid-body [role="row"]').count()
    expect(mounted).toBeGreaterThan(10)
    expect(mounted).toBeLessThan(200)

    await grid.locator('.xui-data-grid-viewport').evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await page.waitForTimeout(100)
    await expect(grid.locator('[role="row"][data-row-id="trade-0999"]')).toBeVisible()
  })

  test('sorts ascending, descending, and back to input order', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    const header = grid.locator('[role="columnheader"][data-column-id="price"]')
    const firstPrice = grid.locator(
      '[role="row"][aria-rowindex="2"] [data-column-id="price"]',
    )

    await expect(header).toHaveAttribute('aria-sort', 'none')
    await expect(firstPrice).toHaveText('1000')

    await header.locator('button').click()
    await expect(header).toHaveAttribute('aria-sort', 'ascending')
    await expect(firstPrice).toHaveText('1')

    await header.locator('button').click()
    await expect(header).toHaveAttribute('aria-sort', 'descending')
    await expect(firstPrice).toHaveText('1000')

    await header.locator('button').click()
    await expect(header).toHaveAttribute('aria-sort', 'none')
    await expect(firstPrice).toHaveText('1000')
  })

  test('selects rows by click and Space and reports state', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    const row = grid.locator('[role="row"][data-row-id="trade-0001"]')

    await grid.locator('[data-row-id="trade-0001"][data-column-id="symbol"]').click()
    await expect(row).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByTestId('grid-state')).toContainText('trade-0001')

    await grid.locator('[data-row-id="trade-0001"][data-column-id="symbol"]').focus()
    await page.keyboard.press(' ')
    await expect(row).toHaveAttribute('aria-selected', 'false')

    await page.getByTestId('grid-reset').click()
    await expect(row).toHaveAttribute('aria-selected', 'false')
  })

  test('navigates cells with the keyboard and activates rows', async ({ page }) => {
    const grid = page.getByTestId('data-grid')

    await grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(
      grid.locator('[data-row-id="trade-0000"][data-column-id="price"]'),
    ).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect(
      grid.locator('[data-row-id="trade-0001"][data-column-id="price"]'),
    ).toBeFocused()

    await page.keyboard.press('End')
    await expect(
      grid.locator('[data-row-id="trade-0001"][data-column-id="id"]'),
    ).toBeFocused()

    await page.keyboard.press('Control+Home')
    await expect(
      grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]'),
    ).toBeFocused()

    const pageSize = await grid
      .locator('.xui-data-grid-viewport')
      .evaluate((element) => Math.max(1, Math.floor(element.clientHeight / 32) - 1))
    const pageRow = `trade-${String(pageSize).padStart(4, '0')}`
    await page.keyboard.press('PageDown')
    await expect(
      grid.locator(`[data-row-id="${pageRow}"][data-column-id="symbol"]`),
    ).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(page.getByTestId('grid-activated')).toHaveText(pageRow)
  })

  test('keeps native activation for header sort buttons', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    const header = grid.locator('[role="columnheader"][data-column-id="price"]')
    const button = header.locator('button')

    await button.focus()
    await page.keyboard.press('Enter')
    await expect(header).toHaveAttribute('aria-sort', 'ascending')
    await expect(button).toBeFocused()

    await page.keyboard.press(' ')
    await expect(header).toHaveAttribute('aria-sort', 'descending')
    await expect(button).toBeFocused()
  })

  test('keeps native activation for controls inside cells without selecting the row', async ({
    page,
  }) => {
    const grid = page.getByTestId('data-grid')
    const action = grid.getByTestId('row-action-trade-0000')
    const row = grid.locator('[role="row"][data-row-id="trade-0000"]')

    await action.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('grid-action-count')).toHaveText('1')
    await expect(page.getByTestId('grid-activated')).toHaveText('action:trade-0000')
    await expect(row).toHaveAttribute('aria-selected', 'false')

    await page.keyboard.press(' ')
    await expect(page.getByTestId('grid-action-count')).toHaveText('2')
    await expect(row).toHaveAttribute('aria-selected', 'false')
  })

  test('does not paint a focus ring before a cell receives focus', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    await expect(grid.locator('[data-focused]')).toHaveCount(0)

    const first = grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]')
    await first.focus()
    await expect(first).toHaveAttribute('data-focused', '')
  })

  test('applies a hover background from semantic tokens', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    const row = grid.locator('[role="row"][data-row-id="trade-0001"]')
    const cell = row.locator('[data-column-id="symbol"]')

    const before = await cell.evaluate((element) => getComputedStyle(element).backgroundColor)
    await row.hover()
    await expect
      .poll(async () =>
        cell.evaluate((element) => getComputedStyle(element).backgroundColor),
      )
      .not.toBe(before)
  })

  test('keeps a cell tab stop after scrolling far down', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    await grid.locator('.xui-data-grid-viewport').evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await page.waitForTimeout(100)
    await expect(grid.locator('[role="row"][data-row-id="trade-0999"]')).toBeVisible()

    await page.getByTestId('grid-reset').focus()
    let enteredCell = false
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await page.keyboard.press('Tab')
      enteredCell = await page.evaluate(
        () => document.activeElement?.getAttribute('role') === 'gridcell',
      )
      if (enteredCell) break
    }

    expect(enteredCell).toBe(true)
    const active = await page.evaluate(() => ({
      role: document.activeElement?.getAttribute('role'),
      rowId: document.activeElement?.getAttribute('data-row-id'),
      tabIndex: (document.activeElement as HTMLElement | null)?.tabIndex ?? -1,
    }))
    expect(active.role).toBe('gridcell')
    expect(active.tabIndex).toBe(0)
    expect(active.rowId).not.toBe('trade-0000')
  })

  test('resizes a column from the header handle', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    const header = grid.locator('[role="columnheader"][data-column-id="price"]')
    await header.scrollIntoViewIfNeeded()
    const initial = await header.boundingBox()
    const handle = header.locator('.xui-data-grid-resize-handle')
    const grip = await handle.boundingBox()
    expect(initial).not.toBeNull()
    expect(grip).not.toBeNull()

    await page.mouse.move(grip!.x + grip!.width / 2, grip!.y + grip!.height / 2)
    await page.mouse.down()
    await page.mouse.move(grip!.x + grip!.width / 2 + 80, grip!.y + grip!.height / 2, {
      steps: 5,
    })
    await page.mouse.up()

    await expect
      .poll(async () => (await header.boundingBox())?.width ?? 0)
      .toBeGreaterThan((initial?.width ?? 0) + 50)

    const headerWidth = (await header.boundingBox())?.width ?? 0
    const bodyWidth =
      (await grid
        .locator('[data-row-id="trade-0000"][data-column-id="price"]')
        .boundingBox())?.width ?? 0
    expect(Math.abs(headerWidth - bodyWidth)).toBeLessThan(2)
  })

  test('pins a column and keeps it at the viewport edge while scrolling', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    await page.getByTestId('grid-pin-symbol').click()

    const header = grid.locator('[role="columnheader"][data-column-id="symbol"]')
    await expect(header).toHaveAttribute('data-pinned', 'left')
    expect(await header.evaluate((element) => getComputedStyle(element).position)).toBe(
      'sticky',
    )

    const cell = grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]')
    const before = await cell.boundingBox()
    await grid.locator('.xui-data-grid-viewport').evaluate((element) => {
      element.scrollLeft = 400
    })
    const after = await cell.boundingBox()
    expect(before).not.toBeNull()
    expect(after).not.toBeNull()
    expect(Math.abs((after?.x ?? 0) - (before?.x ?? 0))).toBeLessThan(2)
  })

  test('reorders columns by dragging a header', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    const venueLabel = grid.locator(
      '[role="columnheader"][data-column-id="venue"] .xui-data-grid-header-label',
    )
    const symbol = grid.locator('[role="columnheader"][data-column-id="symbol"]')

    await venueLabel.dragTo(symbol)
    await expect(grid.locator('[role="columnheader"]').first()).toHaveAttribute(
      'data-column-id',
      'venue',
    )
  })

  test('hides and reorders columns through the state contract', async ({ page }) => {
    const grid = page.getByTestId('data-grid')

    await page.getByTestId('grid-hide-venue').click()
    await expect(grid.locator('[data-column-id="venue"]')).toHaveCount(0)
    await expect(page.getByTestId('grid-state')).toContainText('"venue":false')

    await page.getByTestId('grid-reset').click()
    await page.getByTestId('grid-move-venue').click()
    await expect(grid.locator('[role="columnheader"]').first()).toHaveAttribute(
      'data-column-id',
      'venue',
    )
  })

  test('drives cells from an app-owned store with per-cell subscriptions', async ({
    page,
  }) => {
    const realtime = page.getByTestId('realtime-grid')
    const subscriptionCount = page.getByTestId('subscription-count')
    const tick = page.getByTestId('realtime-tick')

    await tick.click()
    await expect.poll(async () => Number(await subscriptionCount.textContent())).toBeGreaterThan(0)

    const mountedRows = await realtime.locator('.xui-data-grid-body [role="row"]').count()
    await expect(subscriptionCount).toHaveText(String(mountedRows * 2))

    const firstPrice = realtime
      .locator('.xui-data-grid-body [role="row"]')
      .first()
      .locator('[data-column-id="price"]')
    const before = await firstPrice.textContent()
    await tick.click()
    await expect(firstPrice).not.toHaveText(before ?? '')

    await page.getByTestId('realtime-active').uncheck()
    await page.waitForTimeout(50)
    const frozen = await firstPrice.textContent()
    await tick.click()
    await page.waitForTimeout(100)
    await expect(firstPrice).toHaveText(frozen ?? '')
    await expect(subscriptionCount).toHaveText(String(mountedRows * 2))

    await page.getByTestId('realtime-active').check()
    await expect(firstPrice).not.toHaveText(frozen ?? '')
  })
})

test('resize handles expose ARIA values and resize with the keyboard', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'DataGrid probe is mounted in vite-react')
  await page.goto('/')
  const grid = page.getByTestId('data-grid')
  const handle = grid.locator('[role="separator"][aria-label="Resize price"]')
  await expect(handle).toHaveAttribute('aria-orientation', 'vertical')
  const before = Number(await handle.getAttribute('aria-valuenow'))
  expect(before).toBeGreaterThan(0)
  expect(Number(await handle.getAttribute('aria-valuemin'))).toBeGreaterThan(0)
  expect(Number(await handle.getAttribute('aria-valuemax'))).toBeGreaterThan(before)
  await handle.focus()
  await page.keyboard.press('ArrowRight')
  await expect
    .poll(async () => Number(await handle.getAttribute('aria-valuenow')))
    .toBeGreaterThan(before)
  const min = Number(await handle.getAttribute('aria-valuemin'))
  expect(min).toBe(60)
  for (let step = 0; step < 12; step += 1) await page.keyboard.press('ArrowLeft')
  await expect.poll(async () => Number(await handle.getAttribute('aria-valuenow'))).toBe(min)
})

test('does not leave a focused ghost after a row is virtualized away', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'DataGrid probe is mounted in vite-react')
  await page.goto('/')
  const grid = page.getByTestId('data-grid')
  const cell = grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]')
  await cell.click()
  await expect(cell).toHaveAttribute('data-focused', '')
  const viewport = grid.locator('.xui-data-grid-viewport')
  await viewport.evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
  await page.waitForTimeout(100)
  await viewport.evaluate((element) => {
    element.scrollTop = 0
  })
  await page.waitForTimeout(100)
  await expect(grid.locator('[data-focused]')).toHaveCount(0)
})

test('keeps one body tab stop and leaves header handles separate in an empty grid', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'DataGrid probe is mounted in vite-react')
  await page.goto('/?empty=1')
  const grid = page.getByTestId('data-grid')
  await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-rowcount', '2')
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1)
  const viewport = grid.locator('.xui-data-grid-viewport')
  await expect(viewport).toHaveAttribute('tabindex', '0')
  await viewport.focus()
  await page.keyboard.press('ArrowUp')
  const firstHeader = grid.locator('[role="columnheader"]').first()
  await expect(firstHeader).toBeFocused()
  await page.keyboard.press('ArrowDown')
  expect(
    await page.evaluate(
      () => document.activeElement?.closest('[role="columnheader"]') !== null,
    ),
  ).toBe(true)
  const headerResize = firstHeader.locator('.xui-data-grid-resize-handle')
  await page.keyboard.press('ArrowRight')
  await expect(headerResize).toBeFocused()
  const handleBefore = Number(await headerResize.getAttribute('aria-valuenow'))
  await page.keyboard.press('ArrowRight')
  await expect
    .poll(async () => Number(await headerResize.getAttribute('aria-valuenow')))
    .toBeGreaterThan(handleBefore)
})


test('keeps one grid tab stop when rows exist and reaches header controls with the keyboard', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'DataGrid probe is mounted in vite-react')
  await page.goto('/')
  const grid = page.getByTestId('data-grid')
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1)
  const cell = grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]')
  await cell.focus()
  await page.keyboard.press('ArrowUp')
  const headerCell = grid.locator('[role="columnheader"][data-column-id="symbol"]')
  await expect(headerCell).toBeFocused()
  await page.keyboard.press('ArrowRight')
  const priceHeader = grid.locator('[role="columnheader"][data-column-id="price"]')
  await expect(priceHeader).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(headerCell).toBeFocused()
  await page.keyboard.press('ArrowDown')
  expect(
    await page.evaluate(
      () => document.activeElement?.closest('[role="columnheader"]') !== null,
    ),
  ).toBe(true)
  expect(
    await page.evaluate(() => document.activeElement?.getAttribute('tabindex')),
  ).toBe('-1')
  const headerResize = headerCell.locator('.xui-data-grid-resize-handle')
  await page.keyboard.press('ArrowRight')
  await expect(headerResize).toBeFocused()
  const handleBefore = Number(await headerResize.getAttribute('aria-valuenow'))
  await page.keyboard.press('ArrowRight')
  await expect
    .poll(async () => Number(await headerResize.getAttribute('aria-valuenow')))
    .toBeGreaterThan(handleBefore)
  await page.keyboard.press('ArrowUp')
  await expect(headerCell.locator('.xui-data-grid-sort')).toBeFocused()
})
