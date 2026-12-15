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
        .locator('.x-data-grid-header')
        .evaluate((element) => getComputedStyle(element).position),
    ).toBe('sticky')

    const mounted = await grid.locator('.x-data-grid-body [role="row"]').count()
    expect(mounted).toBeGreaterThan(10)
    expect(mounted).toBeLessThan(200)

    await grid.locator('.x-data-grid-viewport').evaluate((element) => {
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
      .locator('.x-data-grid-viewport')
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
    await grid.locator('.x-data-grid-viewport').evaluate((element) => {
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
    const handle = header.locator('.x-data-grid-resize-handle')
    const grip = await handle.boundingBox()
    expect(initial).not.toBeNull()
    expect(grip).not.toBeNull()

    await page.mouse.move(grip!.x + grip!.width / 2, grip!.y + grip!.height / 2)
    await page.mouse.down()
    expect(
      await page.evaluate(() => ({
        cursor: document.body.style.cursor,
        userSelect: document.body.style.userSelect,
      })),
    ).toEqual({ cursor: 'col-resize', userSelect: '' })
    await page.mouse.move(grip!.x + grip!.width / 2 + 80, grip!.y + grip!.height / 2, {
      steps: 5,
    })
    await page.mouse.up()
    expect(await page.evaluate(() => window.getSelection()?.toString() ?? '')).toBe('')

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
    await grid.scrollIntoViewIfNeeded()
    await page.getByTestId('grid-pin-symbol').click()

    const header = grid.locator('[role="columnheader"][data-column-id="symbol"]')
    await expect(header).toHaveAttribute('data-pinned', 'left')
    expect(await header.evaluate((element) => getComputedStyle(element).position)).toBe(
      'sticky',
    )

    const cell = grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]')
    const before = await cell.boundingBox()
    await grid.locator('.x-data-grid-viewport').evaluate((element) => {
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
      '[role="columnheader"][data-column-id="venue"] .x-data-grid-header-label',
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

    const mountedRows = await realtime.locator('.x-data-grid-body [role="row"]').count()
    await expect(subscriptionCount).toHaveText(String(mountedRows * 2))

    const firstPrice = realtime
      .locator('.x-data-grid-body [role="row"]')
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
  const viewport = grid.locator('.x-data-grid-viewport')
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
  const viewport = grid.locator('.x-data-grid-viewport')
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
  const headerResize = firstHeader.locator('.x-data-grid-resize-handle')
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
  const headerResize = headerCell.locator('.x-data-grid-resize-handle')
  await page.keyboard.press('ArrowRight')
  await expect(headerResize).toBeFocused()
  const handleBefore = Number(await headerResize.getAttribute('aria-valuenow'))
  await page.keyboard.press('ArrowRight')
  await expect
    .poll(async () => Number(await headerResize.getAttribute('aria-valuenow')))
    .toBeGreaterThan(handleBefore)
  await page.keyboard.press('ArrowUp')
  await expect(headerCell.locator('.x-data-grid-sort')).toBeFocused()
})

test.describe('Phase 9 DataGrid P4 visual contracts', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'vite-react',
      'DataGrid probe is mounted in the vite-react fixture',
    )
    await page.goto('/')
  })

  test('uses compact header typography, 8px cell padding, subtle dividers, and row heights independent of density', async ({
    page,
  }) => {
    const grid = page.getByTestId('data-grid')
    await grid.scrollIntoViewIfNeeded()
    const header = grid.locator('.x-data-grid-header')
    const headerCell = grid.locator('[role="columnheader"][data-column-id="price"]')
    const cell = grid.locator('[data-row-id="trade-0000"][data-column-id="price"]')
    const styles = await headerCell.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        textTransform: style.textTransform,
        letterSpacing: style.letterSpacing,
        borderRight: style.borderRightWidth,
        paddingLeft: style.paddingLeft,
        paddingRight: style.paddingRight,
      }
    })
    expect(styles).toMatchObject({
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'none',
      letterSpacing: 'normal',
      borderRight: '0px',
      paddingLeft: '8px',
      paddingRight: '8px',
    })
    const cellStyles = await cell.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        fontSize: style.fontSize,
        paddingLeft: style.paddingLeft,
        paddingRight: style.paddingRight,
        borderRight: style.borderRightWidth,
        fontVariantNumeric: style.fontVariantNumeric,
      }
    })
    expect(cellStyles).toMatchObject({
      fontSize: '13px',
      paddingLeft: '8px',
      paddingRight: '8px',
      borderRight: '0px',
      fontVariantNumeric: 'tabular-nums',
    })
    expect(
      await grid.locator('.x-data-grid-viewport').evaluate((element) => getComputedStyle(element).scrollbarWidth),
    ).toBe('thin')
    expect(
      await header.locator('..').evaluate((element) => getComputedStyle(element).borderRightWidth),
    ).toBe('0px')

    for (const [density, headerHeight] of [
      ['compact', 28],
      ['default', 32],
      ['comfortable', 36],
    ] as const) {
      await page.goto(`/?density=${density}`)
      const densityGrid = page.getByTestId('data-grid')
      const headerBox = await densityGrid.locator('.x-data-grid-header').boundingBox()
      const rowBox = await densityGrid.locator('.x-data-grid-row').first().boundingBox()
      expect(headerBox?.height, `${density} header`).toBeCloseTo(headerHeight, 0)
      expect(rowBox?.height, `${density} rowHeight`).toBe(32)
      expect(
        await densityGrid
          .locator('.x-data-grid-row')
          .nth(2)
          .evaluate((element) => (element as HTMLElement).style.transform),
      ).toContain('translateY(64px)')
    }
  })

  test('aligns header sort text with body cells and keeps sort, drag, and resize targets separate', async ({
    page,
  }) => {
    const grid = page.getByTestId('data-grid')
    const priceHeader = grid.locator('[role="columnheader"][data-column-id="price"]')
    await priceHeader.scrollIntoViewIfNeeded()
    const priceCell = grid.locator('[data-row-id="trade-0000"][data-column-id="price"]')
    const textEdge = async (locator: import('@playwright/test').Locator, edge: 'left' | 'right' | 'center') =>
      locator.evaluate((element, which) => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        let union: { left: number; right: number } | null = null
        while (walker.nextNode()) {
          const node = walker.currentNode
          if (node.textContent === null || node.textContent.trim() === '') continue
          const range = document.createRange()
          range.selectNodeContents(node)
          for (const box of range.getClientRects()) {
            if (box.width <= 0) continue
            union = union === null ? { left: box.left, right: box.right } : { left: Math.min(union.left, box.left), right: Math.max(union.right, box.right) }
          }
        }
        if (union === null) throw new Error('missing text')
        if (which === 'left') return union.left
        if (which === 'right') return union.right
        return (union.left + union.right) / 2
      }, edge)
    expect(
      Math.abs(
        (await textEdge(priceHeader.locator('.x-data-grid-sort-label'), 'right')) -
          (await textEdge(priceCell, 'right')),
      ),
    ).toBeLessThanOrEqual(1)
    const symbolHeader = grid.locator('[role="columnheader"][data-column-id="symbol"]')
    const symbolCell = grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]')
    expect(
      Math.abs(
        (await textEdge(symbolHeader.locator('.x-data-grid-sort-label'), 'left')) -
          (await textEdge(symbolCell, 'left')),
      ),
    ).toBeLessThanOrEqual(1)

    const indicator = priceHeader.locator('.x-data-grid-sort-indicator')
    expect(
      await indicator.evaluate((element) => getComputedStyle(element, '::before').content),
    ).toContain('↕')
    const indicatorWidth = (await indicator.boundingBox())?.width ?? 0
    expect(indicatorWidth).toBe(14)
    const headerWidthBefore = (await priceHeader.boundingBox())?.width ?? 0
    const orderBefore = await grid
      .locator('[role="columnheader"]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-column-id')))

    const handle = priceHeader.locator('.x-data-grid-resize-handle')
    const handleBox = await handle.boundingBox()
    expect(handleBox?.width).toBe(8)
    const normalStyle = await handle.evaluate((element) => {
      const style = getComputedStyle(element, '::after')
      return { width: style.width, background: style.backgroundColor }
    })
    expect(normalStyle.width).toBe('1px')
    await page.mouse.move(handleBox!.x + handleBox!.width / 2, handleBox!.y + handleBox!.height / 2)
    const hoverBackground = await expect
      .poll(() =>
        handle.evaluate((element) => getComputedStyle(element, '::after').backgroundColor),
      )
      .not.toBe(normalStyle.background)
      .then(() =>
        handle.evaluate((element) => getComputedStyle(element, '::after').backgroundColor),
      )
    expect(hoverBackground).not.toBe(normalStyle.background)
    await page.mouse.down()
    await expect
      .poll(() =>
        handle.evaluate((element) => getComputedStyle(element, '::after').width),
      )
      .toBe('2px')
    await page.mouse.move(handleBox!.x + handleBox!.width / 2 + 40, handleBox!.y + handleBox!.height / 2, {
      steps: 4,
    })
    await page.mouse.up()
    expect((await priceHeader.boundingBox())?.width ?? 0).toBeCloseTo(headerWidthBefore + 40, 0)
    await expect(priceHeader).toHaveAttribute('aria-sort', 'none')
    expect(
      await grid
        .locator('[role="columnheader"]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-column-id'))),
    ).toEqual(orderBefore)

    await priceHeader.locator('button').click()
    await expect(priceHeader).toHaveAttribute('aria-sort', 'ascending')
    expect((await priceHeader.boundingBox())?.width ?? 0).toBeCloseTo(headerWidthBefore + 40, 0)
    expect(
      await grid
        .locator('[role="columnheader"]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-column-id'))),
    ).toEqual(orderBefore)

    const venueLabel = grid.locator(
      '[role="columnheader"][data-column-id="venue"] .x-data-grid-header-label',
    )
    const symbolBox = await symbolHeader.boundingBox()
    await venueLabel.dragTo(symbolHeader)
    await expect(grid.locator('[role="columnheader"]').first()).toHaveAttribute(
      'data-column-id',
      'venue',
    )
    await expect(priceHeader).toHaveAttribute('aria-sort', 'ascending')
    expect((await priceHeader.boundingBox())?.width ?? 0).toBeCloseTo(headerWidthBefore + 40, 0)
    expect(symbolBox).not.toBeNull()
  })

  test('scrolls keyboard focus into view horizontally and below the sticky header', async ({ page }) => {
    const grid = page.getByTestId('data-grid')
    await grid.scrollIntoViewIfNeeded()
    const viewport = grid.locator('.x-data-grid-viewport')
    const first = grid.locator('[data-row-id="trade-0000"][data-column-id="symbol"]')
    await first.focus()
    await page.keyboard.press('End')
    const focused = grid.locator('[data-focused]')
    await expect(focused).toHaveAttribute('data-column-id', 'id')
    await expect
      .poll(async () => viewport.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0)
    const focusedBox = await focused.boundingBox()
    const viewportBox = await viewport.boundingBox()
    expect(focusedBox!.x).toBeGreaterThanOrEqual(viewportBox!.x - 1)
    expect(focusedBox!.x + focusedBox!.width).toBeLessThanOrEqual(
      viewportBox!.x + viewportBox!.width + 1,
    )
    expect(await focused.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
    const focusStyle = await focused.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineOffset: style.outlineOffset,
      }
    })
    expect(focusStyle).toEqual({
      outlineStyle: 'solid',
      outlineWidth: '2px',
      outlineOffset: '-2px',
    })

    await page.keyboard.press('Control+Home')
    await page.keyboard.press('PageDown')
    await page.keyboard.press('PageDown')
    await page.keyboard.press('PageDown')
    await expect(focused).toBeVisible()
    await expect
      .poll(async () => {
        const headerBox = await grid.locator('.x-data-grid-header').boundingBox()
        const cellBox = await focused.boundingBox()
        return cellBox !== null && headerBox !== null
          ? cellBox.y >= headerBox.y + headerBox.height - 1
          : false
      })
      .toBe(true)
    const visibleRows = await grid.locator('.x-data-grid-body [role="row"]').count()
    expect(visibleRows).toBeLessThan(60)
  })

  test('keeps pinned and selected surfaces continuous and places the marker below the sticky header', async ({
    page,
  }) => {
    const grid = page.getByTestId('data-grid')
    await grid.scrollIntoViewIfNeeded()
    await page.getByTestId('grid-pin-symbol').click()
    const row = grid.locator('[role="row"][data-row-id="trade-0002"]')
    await grid.locator('[data-row-id="trade-0002"][data-column-id="price"]').click()
    await expect(row).toHaveAttribute('aria-selected', 'true')
    const pinnedHeader = grid.locator('[role="columnheader"][data-column-id="symbol"]')
    const pinnedCell = grid.locator('[data-row-id="trade-0002"][data-column-id="symbol"]')
    const priceCell = grid.locator('[data-row-id="trade-0002"][data-column-id="price"]')
    const marker = grid.locator(
      '.x-data-grid-selected-marker-track[data-selected-row-id="trade-0002"] .x-data-grid-selected-marker',
    )
    await expect(marker).toBeVisible()
    expect(await pinnedHeader.getAttribute('data-pinned-edge')).toBe('left')
    expect(await pinnedCell.getAttribute('data-pinned-edge')).toBe('left')
    expect(await grid.locator('[role="columnheader"][data-column-id="price"]').getAttribute('data-pinned-edge')).toBeNull()
    expect(await pinnedCell.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe('none')
    expect(await priceCell.evaluate((element) => getComputedStyle(element).boxShadow)).toBe('none')
    const pinnedBg = await pinnedCell.evaluate((element) => getComputedStyle(element).backgroundColor)
    const centerBg = await priceCell.evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(pinnedBg).toBe(centerBg)
    expect(pinnedBg).toMatch(/^color\(srgb/)

    await row.hover()
    expect(await priceCell.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
      pinnedBg,
    )
    const headerZ = Number(
      await grid.locator('.x-data-grid-header').evaluate((element) => getComputedStyle(element).zIndex),
    )
    const markerZ = Number(
      await grid
        .locator('.x-data-grid-selected-marker-track')
        .first()
        .evaluate((element) => getComputedStyle(element).zIndex),
    )
    expect(headerZ).toBeGreaterThan(markerZ)

    const viewport = grid.locator('.x-data-grid-viewport')
    await viewport.evaluate((element) => {
      element.scrollTop = 96
    })
    await page.waitForTimeout(60)
    const markerBox = await marker.boundingBox()
    const headerBox = await grid.locator('.x-data-grid-header').boundingBox()
    if (
      markerBox !== null &&
      headerBox !== null &&
      markerBox.y < headerBox.y + headerBox.height
    ) {
      const coveredByHeader = await grid.evaluate((element) => {
        const headerElement = element.querySelector('.x-data-grid-header')
        const markerElement = element.querySelector(
          '.x-data-grid-selected-marker-track[data-selected-row-id="trade-0002"] .x-data-grid-selected-marker',
        )
        if (headerElement === null || markerElement === null) return false
        const rect = markerElement.getBoundingClientRect()
        const hit = document.elementFromPoint(
          rect.x + rect.width / 2,
          Math.max(rect.y + 2, headerElement.getBoundingClientRect().top + 2),
        )
        return hit !== null && headerElement.contains(hit)
      })
      expect(coveredByHeader).toBe(true)
    }
  })
})

test('restores native AX names, roles, and row indices for large-overscan offscreen rows after scroll and keyboard focus', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'DataGrid probe is mounted in vite-react')
  test.setTimeout(60_000)
  await page.goto('/?overscan=100')
  const grid = page.getByTestId('data-grid')
  await expect(grid).toBeVisible()
  const viewport = grid.locator('.x-data-grid-viewport')
  const targetRow = grid.locator('[role="row"][data-row-id="trade-0100"]')
  await expect(targetRow).toHaveCount(1)
  await expect(targetRow).toHaveAttribute('aria-rowindex', '102')
  expect(
    await targetRow.evaluate((element) => getComputedStyle(element).contentVisibility),
  ).toBe('auto')
  const visibleRow = grid.locator('[role="row"][data-row-id="trade-0000"]')
  expect(
    await visibleRow.evaluate((element) => getComputedStyle(element).contentVisibility),
  ).not.toBe('auto')

  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  const axNodes = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes
  const rowNodes = (nodes: Awaited<ReturnType<typeof axNodes>>) =>
    nodes.filter(
      (node) =>
        node.role?.value === 'row' &&
        typeof node.name?.value === 'string' &&
        node.name.value.endsWith('trade-0100'),
    )

  await expect
    .poll(async () => rowNodes(await axNodes()).length, { timeout: 2000 })
    .toBe(0)
  expect(
    await targetRow.evaluate((element) => {
      const rect = element.getBoundingClientRect()
      return rect.top > window.innerHeight || rect.bottom < 0
    }),
  ).toBe(true)

  await viewport.evaluate((element) => {
    element.scrollTop = 98 * 32
  })
  await expect
    .poll(
      async () => {
        const nodes = await axNodes()
        return rowNodes(nodes).some((node) => node.role?.value === 'row' && node.name?.value?.includes('SYM000'))
      },
      { timeout: 4000 },
    )
    .toBe(true)
  const restoredNodes = await axNodes()
  const restoredRow = rowNodes(restoredNodes)[0]
  expect(restoredRow?.role?.value).toBe('row')
  expect(restoredRow?.name?.value).toContain('SYM000')
  const described = await cdp.send('DOM.describeNode', {
    backendNodeId: restoredRow!.backendDOMNodeId!,
  })
  const attrs = described.node.attributes ?? []
  const attr = (name: string) => {
    const index = attrs.indexOf(name)
    return index >= 0 ? attrs[index + 1] : undefined
  }
  expect(attr('data-row-id')).toBe('trade-0100')
  expect(attr('aria-rowindex')).toBe('102')
  expect(
    await targetRow.evaluate((element) => getComputedStyle(element).contentVisibility),
  ).not.toBe('auto')
  const nodeById = new Map(restoredNodes.map((node) => [node.nodeId, node]))
  const cellRoles = (restoredRow?.childIds ?? []).map((id) => nodeById.get(id)?.role?.value)
  expect(cellRoles.length).toBe(12)
  expect(cellRoles.every((role) => role === 'gridcell')).toBe(true)
  expect(nodeById.get(restoredRow!.childIds![0]!)?.name?.value).toBe('SYM000')

  await grid.locator('[data-row-id="trade-0099"][data-column-id="symbol"]').focus()
  await page.keyboard.press('ArrowDown')
  await expect(
    page.locator('[role="gridcell"][data-row-id="trade-0100"][data-column-id="symbol"]'),
  ).toBeFocused()
  await expect
    .poll(async () => {
      const nodes = await axNodes()
      const focused = nodes.find(
        (node) =>
          node.role?.value === 'gridcell' &&
          node.name?.value === 'SYM000' &&
          node.properties?.some((property) => property.name === 'focused' && property.value?.value === true),
      )
      return focused !== undefined && rowNodes(nodes).length > 0
    }, { timeout: 4000 })
    .toBe(true)
  const focusedNodes = await axNodes()
  const focusedCell = focusedNodes.find(
    (node) =>
      node.role?.value === 'gridcell' &&
      node.properties?.some((property) => property.name === 'focused' && property.value?.value === true),
  )
  expect(focusedCell?.role?.value).toBe('gridcell')
  expect(focusedCell?.name?.value).toBe('SYM000')
  const focusedRow = rowNodes(focusedNodes)[0]
  expect(focusedRow?.role?.value).toBe('row')
  const focusedRowDescribed = await cdp.send('DOM.describeNode', {
    backendNodeId: focusedRow!.backendDOMNodeId!,
  })
  const focusedAttrs = focusedRowDescribed.node.attributes ?? []
  const focusedIndex = focusedAttrs.indexOf('aria-rowindex')
  expect(focusedIndex).toBeGreaterThanOrEqual(0)
  expect(focusedAttrs[focusedIndex + 1]).toBe('102')
})
