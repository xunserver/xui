import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

type Theme = 'trading-dark' | 'trading-light'
type Density = 'compact' | 'default' | 'comfortable'

async function openStress(
  page: Page,
  { theme = 'trading-dark', density = 'default', lang = 'zh' }: { theme?: Theme; density?: Density; lang?: 'zh' | 'en' } = {},
): Promise<void> {
  await page.addInitScript(
    ({ theme: nextTheme, density: nextDensity, lang: nextLang }) => {
      localStorage.setItem('x-docs-theme', nextTheme)
      localStorage.setItem('x-docs-density', nextDensity)
      localStorage.setItem('x-docs-lang', nextLang)
    },
    { theme, density, lang },
  )
  await page.goto(lang === 'en' ? '/en/design-system/#grid-stress' : '/design-system/#grid-stress')
  await expect(page.getByTestId('p4-grid-stress-showcase')).toBeVisible()
  await expect(page.getByTestId('p4-stress-grid')).toBeVisible()
  await expect(page.getByTestId('p4-grid-basic')).toHaveCount(0)
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()
  if (box === null) throw new Error('missing bounding box')
  return box
}

async function expectNoPageOverflow(page: Page): Promise<void> {
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth + 1)
}

async function outputNumber(page: Page, testId: string): Promise<number> {
  const text = (await page.getByTestId(testId).textContent()) ?? ''
  const match = /-?\d+/.exec(text.replace(/,/g, ''))
  return match === null ? Number.NaN : Number(match[0])
}

async function outputRange(page: Page): Promise<{ start: number; end: number }> {
  const text = (await page.getByTestId('p4-stress-range').textContent()) ?? ''
  const match = /(\d+)\s*[–-]\s*(\d+)/.exec(text)
  if (match === null) throw new Error(`unexpected range text: ${text}`)
  return { start: Number(match[1]), end: Number(match[2]) }
}

async function waitMounted(page: Page): Promise<void> {
  await expect
    .poll(async () => outputNumber(page, 'p4-stress-mounted'), { timeout: 5000 })
    .toBeGreaterThan(0)
}

function parseColor(value: string): [number, number, number, number] {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim())
  if (hex !== null) {
    const raw = hex[1] ?? ''
    const expanded =
      raw.length === 3
        ? raw.split('').map((char) => char + char).join('')
        : raw
    return [
      Number.parseInt(expanded.slice(0, 2), 16),
      Number.parseInt(expanded.slice(2, 4), 16),
      Number.parseInt(expanded.slice(4, 6), 16),
      1,
    ]
  }
  const srgb = /color\(srgb\s+([^)]+)\)/.exec(value)
  if (srgb !== null) {
    const [channels, alphaPart] = (srgb[1] ?? '').split('/')
    const parts = (channels ?? '').trim().split(/\s+/).map(Number)
    return [
      (parts[0] ?? 0) * 255,
      (parts[1] ?? 0) * 255,
      (parts[2] ?? 0) * 255,
      alphaPart === undefined ? 1 : Number(alphaPart.trim()),
    ]
  }
  const match = /rgba?\(([^)]+)\)/.exec(value)
  if (match === null) return [0, 0, 0, 1]
  const inner = match[1] ?? ''
  const slash = inner.split('/')
  const parts = (slash[0] ?? '').includes(',')
    ? (slash[0] ?? '').split(',').map((part) => Number(part.trim()))
    : (slash[0] ?? '').trim().split(/\s+/).map(Number)
  const alpha = slash[1] !== undefined ? Number(slash[1].trim()) : parts[3] ?? 1
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, alpha]
}

test.describe('P4 DataGrid stress scene B', () => {
  test('DG-E01/DG-E02 logical total, bounded DOM, overscan 0/8/24, scroll path, and header sync', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width: 1024, height: 768 })
    await openStress(page)
    const grid = page.getByTestId('p4-stress-grid')
    await grid.scrollIntoViewIfNeeded()
    await waitMounted(page)
    await expect(page.getByTestId('p4-stress-total')).toContainText('100,000')
    await expect(page.getByTestId('p4-stress-total')).toContainText('12')
    const roleGrid = grid.locator('[role="grid"]')
    await expect(roleGrid).toHaveAttribute('aria-rowcount', '100001')
    await expect(roleGrid).toHaveAttribute('aria-colcount', '12')
    const firstRow = grid.locator('.x-data-grid-body [role="row"]').first()
    expect((await boxOf(firstRow)).height).toBe(28)
    const viewport = grid.locator('.x-data-grid-viewport')
    const initialMetrics = await viewport.evaluate((element) => ({
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }))
    expect(initialMetrics.scrollHeight).toBeGreaterThan(2_790_000)
    expect(initialMetrics.scrollHeight).toBeLessThan(2_810_000)
    expect(initialMetrics.scrollWidth).toBeGreaterThan(initialMetrics.clientWidth)
    expect(await viewport.evaluate((element) => getComputedStyle(element).overflowY)).toBe('auto')

    const mounted8 = await outputNumber(page, 'p4-stress-mounted')
    expect(mounted8).toBeGreaterThan(10)
    expect(mounted8).toBeLessThan(80)
    expect(await grid.locator('.x-data-grid-body [role="row"]').count()).toBe(mounted8)
    const range0 = await outputRange(page)
    expect(range0.start).toBe(0)
    expect(range0.end).toBeGreaterThan(10)
    expect(await page.getByTestId('p4-stress-first-row').textContent()).toBe('row-00000')

    await page.getByTestId('p4-stress-overscan-0').click()
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-mounted'), { timeout: 4000 })
      .toBeLessThan(mounted8)
    const mounted0 = await outputNumber(page, 'p4-stress-mounted')
    expect(mounted0).toBeGreaterThan(5)
    await page.getByTestId('p4-stress-overscan-24').click()
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-mounted'), { timeout: 4000 })
      .toBeGreaterThan(mounted8)
    await page.getByTestId('p4-stress-overscan-8').click()
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-mounted'), { timeout: 4000 })
      .toBe(mounted8)

    const maxScroll = initialMetrics.scrollHeight - initialMetrics.clientHeight
    for (const [label, top] of [
      ['top', 0],
      ['middle', Math.round(maxScroll / 2)],
      ['bottom', maxScroll],
      ['top-again', 0],
    ] as const) {
      await viewport.evaluate((element, value) => {
        element.scrollTop = value
      }, top)
      await expect
        .poll(async () => (await page.getByTestId('p4-stress-first-row').textContent()) ?? '', {
          timeout: 4000,
        })
        .not.toBe(label === 'bottom' ? 'row-00000' : '')
      await page.waitForTimeout(50)
      const rowIds = await grid
        .locator('.x-data-grid-body [role="row"]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-row-id')))
      expect(new Set(rowIds).size).toBe(rowIds.length)
      expect(rowIds.length).toBe(await outputNumber(page, 'p4-stress-mounted'))
      expect(rowIds.length).toBeLessThan(100)
      if (label === 'bottom') expect(rowIds).toContain('row-99999')
      if (label === 'top' || label === 'top-again') expect(rowIds[0]).toBe('row-00000')
      const range = await outputRange(page)
      expect(range.start).toBeLessThanOrEqual(range.end)
      const headerCell = grid.locator('.x-data-grid-header [data-column-id="updated"]')
      const bodyCell = grid
        .locator('.x-data-grid-body [role="row"]')
        .first()
        .locator('[data-column-id="updated"]')
      expect((await boxOf(headerCell)).x).toBeCloseTo((await boxOf(bodyCell)).x, 0)
      expect((await boxOf(headerCell)).width).toBeCloseTo((await boxOf(bodyCell)).width, 0)
      for (const left of [0, Math.round(initialMetrics.scrollWidth / 2), initialMetrics.scrollWidth]) {
        await viewport.evaluate((element, value) => {
          element.scrollLeft = value
        }, left)
        await page.waitForTimeout(30)
        expect((await boxOf(headerCell)).width).toBeCloseTo((await boxOf(bodyCell)).width, 0)
      }
    }
    await viewport.evaluate((element) => {
      element.scrollLeft = 0
    })
    const header = grid.locator('.x-data-grid-header')
    expect(await header.evaluate((element) => getComputedStyle(element).position)).toBe('sticky')
    await expectNoPageOverflow(page)
  })

  test('DG-E03 handle scrollToIndex/scrollToRow, align modes, getVisibleRange, and focusCell', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width: 1024, height: 768 })
    await openStress(page)
    const grid = page.getByTestId('p4-stress-grid')
    await grid.scrollIntoViewIfNeeded()
    await waitMounted(page)
    await page.getByTestId('p4-stress-toggle').click()
    await expect(page.getByTestId('p4-stress-mode')).toContainText('已暂停')
    const viewport = grid.locator('.x-data-grid-viewport')
    const header = grid.locator('.x-data-grid-header')
    const align = page.getByTestId('p4-stress-align')

    for (const mode of ['start', 'center', 'end', 'auto'] as const) {
      await align.selectOption(mode)
      await page.getByTestId('p4-stress-goto-50000').click()
      const row = grid.locator('[role="row"][data-row-id="row-50000"]')
      await expect(row).toBeVisible()
      await expect
        .poll(async () => {
          const range = await outputRange(page)
          return range.start <= 50_000 && range.end >= 50_000
        }, { timeout: 4000 })
        .toBe(true)
      const viewportBox = await boxOf(viewport)
      const headerBox = await boxOf(header)
      const rowBox = await boxOf(row)
      expect(rowBox.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 2)
      expect(rowBox.y + rowBox.height).toBeLessThanOrEqual(viewportBox.y + viewportBox.height + 2)
      if (mode === 'start') {
        expect(Math.abs(rowBox.y - (headerBox.y + headerBox.height))).toBeLessThanOrEqual(30)
      } else if (mode === 'center') {
        const center = rowBox.y + rowBox.height / 2
        const viewportCenter = viewportBox.y + viewportBox.height / 2
        expect(Math.abs(center - viewportCenter)).toBeLessThanOrEqual(80)
      } else if (mode === 'end') {
        expect(
          Math.abs(rowBox.y + rowBox.height - (viewportBox.y + viewportBox.height)),
        ).toBeLessThanOrEqual(8)
      } else {
        expect(rowBox.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 2)
      }
      expect((await boxOf(row)).height).toBe(28)
    }

    await page.getByTestId('p4-stress-goto-0').click()
    await expect(grid.locator('[role="row"][data-row-id="row-00000"]')).toBeVisible()
    await expect
      .poll(async () => (await outputRange(page)).start, { timeout: 4000 })
      .toBe(0)
    await align.selectOption('end')
    await page.getByTestId('p4-stress-goto-99999').click()
    await expect(grid.locator('[role="row"][data-row-id="row-99999"]')).toBeVisible()
    const lastBox = await boxOf(grid.locator('[role="row"][data-row-id="row-99999"]'))
    const viewportBox = await boxOf(viewport)
    expect(Math.abs(lastBox.y + lastBox.height - (viewportBox.y + viewportBox.height))).toBeLessThanOrEqual(8)

    await align.selectOption('center')
    await page.getByTestId('p4-stress-goto-row').click()
    await expect(grid.locator('[role="row"][data-row-id="row-50000"]')).toBeVisible()
    await page.getByTestId('p4-stress-focus-cell').click()
    const focused = grid.locator('[data-focused]')
    await expect(focused).toHaveCount(1)
    await expect(focused).toHaveAttribute('data-row-id', 'row-50000')
    await expect(focused).toHaveAttribute('data-column-id', 'price')
    expect(
      await focused.evaluate((element) => element === document.activeElement),
    ).toBe(true)
    const focusedBox = await boxOf(focused)
    const focusedViewportBox = await boxOf(viewport)
    expect(focusedBox.x).toBeGreaterThanOrEqual(focusedViewportBox.x)
    expect(focusedBox.x + focusedBox.width).toBeLessThanOrEqual(
      focusedViewportBox.x + focusedViewportBox.width + 1,
    )
    expect(focusedBox.y).toBeGreaterThanOrEqual(focusedViewportBox.y)
    expect(focusedBox.y + focusedBox.height).toBeLessThanOrEqual(
      focusedViewportBox.y + focusedViewportBox.height + 1,
    )
    const range = await outputRange(page)
    expect(range.start).toBeLessThanOrEqual(50_000)
    expect(range.end).toBeGreaterThanOrEqual(50_000)
    expect(await grid.locator('.x-data-grid-viewport').count()).toBe(1)
    expect(await grid.evaluate((element) => element.scrollHeight <= element.clientHeight + 1)).toBe(
      true,
    )
  })

  test('DG-D01/D02/D05/D06/D08 resize, pinned geometry, sort, selection, and state preservation', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width: 1024, height: 768 })
    await openStress(page)
    const grid = page.getByTestId('p4-stress-grid')
    await grid.scrollIntoViewIfNeeded()
    await waitMounted(page)
    await page.getByTestId('p4-stress-toggle').click()
    const viewport = grid.locator('.x-data-grid-viewport')
    const headerId = grid.locator('[role="columnheader"][data-column-id="id"]')
    const headerName = grid.locator('[role="columnheader"][data-column-id="name"]')
    const headerAction = grid.locator('[role="columnheader"][data-column-id="action"]')
    const headerPrice = grid.locator('[role="columnheader"][data-column-id="price"]')
    expect(await headerId.getAttribute('data-pinned')).toBe('left')
    expect(await headerName.getAttribute('data-pinned')).toBe('left')
    expect(await headerAction.getAttribute('data-pinned')).toBe('right')
    expect(await headerName.getAttribute('data-pinned-edge')).toBe('left')
    expect(await headerAction.getAttribute('data-pinned-edge')).toBe('right')
    expect(await headerId.getAttribute('data-pinned-edge')).toBeNull()
    expect(
      await headerId.evaluate((element) => getComputedStyle(element).boxShadow),
    ).toBe('none')
    expect(
      await headerName.evaluate((element) => getComputedStyle(element).boxShadow),
    ).not.toBe('none')

    const row2 = grid.locator('[role="row"][data-row-id="row-00002"]')
    await grid.locator('[data-row-id="row-00002"][data-column-id="name"]').click()
    await expect(row2).toHaveAttribute('aria-selected', 'true')
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-selected'), { timeout: 4000 })
      .toBe(1)
    const nameBefore = await row2.locator('[data-column-id="name"]').textContent()
    const priceBefore = await row2.locator('[data-column-id="price"]').textContent()

    const maxScroll = await viewport.evaluate((element) => element.scrollWidth - element.clientWidth)
    for (const left of [0, Math.round(maxScroll / 2), maxScroll]) {
      await viewport.evaluate((element, value) => {
        element.scrollLeft = value
      }, left)
      await page.waitForTimeout(40)
      const cellId = row2.locator('[data-column-id="id"]')
      const cellName = row2.locator('[data-column-id="name"]')
      const cellAction = row2.locator('[data-column-id="action"]')
      const cellPrice = row2.locator('[data-column-id="price"]')
      const viewportBox = await boxOf(viewport)
      expect(await boxOf(headerId)).toMatchObject({ x: (await boxOf(cellId)).x })
      expect(Math.abs((await boxOf(headerName)).x - (await boxOf(cellName)).x)).toBeLessThanOrEqual(1)
      expect(Math.abs((await boxOf(headerAction)).x - (await boxOf(cellAction)).x)).toBeLessThanOrEqual(1)
      const selectedCellBg = await cellPrice.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      )
      for (const cell of [cellId, cellName, cellPrice, cellAction]) {
        expect(await cell.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
          selectedCellBg,
        )
      }
      expect(parseColor(selectedCellBg)[3]).toBe(1)
      const actionBox = await boxOf(cellAction)
      expect(actionBox.x + actionBox.width).toBeLessThanOrEqual(viewportBox.x + viewportBox.width + 1)
      const hit = await grid.evaluate(
        (element, point) => {
          const target = document.elementFromPoint(point.x, point.y)
          if (target === null) return null
          return target.closest('[role="gridcell"], [role="columnheader"]')?.getAttribute('data-column-id') ?? null
        },
        { x: actionBox.x + actionBox.width / 2, y: actionBox.y + actionBox.height / 2 },
      )
      expect(hit).toBe('action')
    }
    await viewport.evaluate((element) => {
      element.scrollLeft = 0
    })

    const priceWidthBefore = (await boxOf(headerPrice)).width
    expect(await headerPrice.evaluate((element) => getComputedStyle(element).transitionProperty)).not.toContain(
      'width',
    )
    const handle = headerPrice.locator('.x-data-grid-resize-handle')
    const handleBox = await boxOf(handle)
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(handleBox.x + handleBox.width / 2 + 60, handleBox.y + handleBox.height / 2, {
      steps: 4,
    })
    await page.mouse.up()
    expect((await boxOf(headerPrice)).width).toBeCloseTo(priceWidthBefore + 60, 0)
    expect(
      Math.abs((await boxOf(headerPrice)).width - (await boxOf(row2.locator('[data-column-id="price"]'))).width),
    ).toBeLessThanOrEqual(1)
    expect(await headerPrice.getAttribute('aria-sort')).toBe('none')
    await expect(row2).toHaveAttribute('aria-selected', 'true')
    const handle2 = await boxOf(handle)
    await page.mouse.move(handle2.x + handle2.width / 2, handle2.y + handle2.height / 2)
    await page.mouse.down()
    await page.mouse.move(handle2.x + handle2.width / 2 - 200, handle2.y + handle2.height / 2, {
      steps: 6,
    })
    await page.mouse.up()
    expect((await boxOf(headerPrice)).width).toBe(60)
    expect(
      await grid
        .locator('[role="columnheader"][data-column-id="action"] .x-data-grid-resize-handle')
        .count(),
    ).toBe(0)

    await headerId.locator('button').click()
    await expect(headerId).toHaveAttribute('aria-sort', 'ascending')
    await expect(row2).toHaveAttribute('aria-selected', 'true')
    expect(await row2.locator('[data-column-id="name"]').textContent()).toBe(nameBefore)
    expect(await row2.locator('[data-column-id="price"]').textContent()).toBe(priceBefore)
    expect(
      await grid.locator('.x-data-grid-body [role="row"]').first().getAttribute('data-row-id'),
    ).toBe('row-00000')
    await headerId.locator('button').click()
    await expect(headerId).toHaveAttribute('aria-sort', 'descending')
    await expect(grid.locator('[role="row"][data-row-id="row-99999"]')).toBeVisible()
    await expect
      .poll(async () => grid.locator('.x-data-grid-body [role="row"]').first().getAttribute('data-row-id'))
      .toBe('row-99999')
    expect(
      (await grid.locator('[role="row"][data-row-id="row-99999"] [data-column-id="name"]').textContent()) ?? '',
    ).not.toBe('')
    await headerId.locator('button').click()
    await expect(headerId).toHaveAttribute('aria-sort', 'none')
    await expect(grid.locator('[role="row"][data-row-id="row-00002"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  test('DG-F01/F03/F04/F05 simulation pause/resume/step at 250ms and 20Hz, subscriptions, hide/unmount lifecycle', async ({
    page,
  }) => {
    test.setTimeout(120_000)
    await openStress(page)
    const grid = page.getByTestId('p4-stress-grid')
    await grid.scrollIntoViewIfNeeded()
    await waitMounted(page)
    const priceCell = grid.locator('[data-row-id="row-00000"][data-column-id="price"]')
    const markCell = grid.locator('[data-row-id="row-00000"][data-column-id="mark"]')
    const nameCell = grid.locator('[data-row-id="row-00000"][data-column-id="name"]')
    const nameBefore = await nameCell.textContent()
    await expect(page.getByTestId('p4-stress-mode')).toContainText('250ms')
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-subs'), { timeout: 5000 })
      .toBeGreaterThan(10)

    await page.getByTestId('p4-stress-toggle').click()
    await expect(page.getByTestId('p4-stress-mode')).toContainText('已暂停')
    const pausedPrice = await priceCell.textContent()
    await page.waitForTimeout(150)
    const pausedTicks = await outputNumber(page, 'p4-stress-ticks')
    await page.waitForTimeout(500)
    expect(await priceCell.textContent()).toBe(pausedPrice)
    expect(await outputNumber(page, 'p4-stress-ticks')).toBe(pausedTicks)

    await page.getByTestId('p4-stress-step').click()
    await expect.poll(async () => priceCell.textContent(), { timeout: 3000 }).not.toBe(pausedPrice)
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-ticks'), { timeout: 3000 })
      .toBeGreaterThan(pausedTicks)
    expect(await nameCell.textContent()).toBe(nameBefore)
    expect(await markCell.textContent()).not.toBe('')

    await page.getByTestId('p4-stress-toggle').click()
    await expect(page.getByTestId('p4-stress-mode')).toContainText('250ms')
    await page.getByTestId('p4-stress-rate-20').click()
    await expect(page.getByTestId('p4-stress-mode')).toContainText('20 Hz')
    const ticksBefore = await outputNumber(page, 'p4-stress-ticks')
    const observedPrices = new Set<string>([pausedPrice])
    await expect
      .poll(
        async () => {
          const [ticks, priceText] = await Promise.all([
            outputNumber(page, 'p4-stress-ticks'),
            priceCell.textContent(),
          ])
          if (priceText !== null) observedPrices.add(priceText)
          return ticks >= ticksBefore + 5 && observedPrices.size > 1
        },
        { timeout: 4000 },
      )
      .toBe(true)
    expect(await nameCell.textContent()).toBe(nameBefore)

    const pageErrors: string[] = []
    page.on('pageerror', (error) => pageErrors.push(error.message))
    const interactionTicksStart = await outputNumber(page, 'p4-stress-ticks')
    const viewport20 = grid.locator('.x-data-grid-viewport')
    await viewport20.evaluate((element) => {
      element.scrollTop = 50_000 * 28
    })
    await expect
      .poll(async () => (await page.getByTestId('p4-stress-first-row').textContent()) ?? '', {
        timeout: 4000,
      })
      .toContain('row-49')
    const rowMid = grid.locator('[role="row"][data-row-id="row-50000"]')
    await expect(rowMid).toBeVisible()
    await rowMid.locator('[data-column-id="price"]').focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowLeft')
    const priceHandle = grid.locator(
      '[role="columnheader"][data-column-id="price"] .x-data-grid-resize-handle',
    )
    const priceHandleBox = await boxOf(priceHandle)
    await page.mouse.move(priceHandleBox.x + priceHandleBox.width / 2, priceHandleBox.y + priceHandleBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(priceHandleBox.x + priceHandleBox.width / 2 + 30, priceHandleBox.y + priceHandleBox.height / 2, {
      steps: 3,
    })
    await page.mouse.up()
    await rowMid.locator('[data-column-id="id"]').click()
    await expect(rowMid).toHaveAttribute('aria-selected', 'true')
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-ticks'), { timeout: 4000 })
      .toBeGreaterThan(interactionTicksStart + 2)
    expect(await grid.locator('[role="row"][data-row-id="row-50000"] [data-column-id="name"]').textContent()).not.toBe('')
    expect(pageErrors).toEqual([])
    await viewport20.evaluate((element) => {
      element.scrollTop = 0
    })
    await expect
      .poll(async () => (await page.getByTestId('p4-stress-first-row').textContent()) ?? '', {
        timeout: 4000,
      })
      .toBe('row-00000')

    const subsBeforeHide = await outputNumber(page, 'p4-stress-subs')
    await page.getByTestId('p4-stress-toggle-mark').click()
    await expect(grid.locator('[role="columnheader"][data-column-id="mark"]')).toHaveCount(0)
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-subs'), { timeout: 5000 })
      .toBeLessThan(subsBeforeHide)
    const priceDuringHide = await priceCell.textContent()
    await expect.poll(async () => priceCell.textContent(), { timeout: 3000 }).not.toBe(priceDuringHide)
    expect(await grid.locator('[data-row-id="row-00000"][data-column-id="mark"]').count()).toBe(0)
    await page.getByTestId('p4-stress-toggle-mark').click()
    await expect(grid.locator('[role="columnheader"][data-column-id="mark"]')).toHaveCount(1)
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-subs'), { timeout: 5000 })
      .toBe(subsBeforeHide)

    await page.getByTestId('p4-stress-toggle').click()
    await expect(page.getByTestId('p4-stress-mode')).toContainText('已暂停')
    await page.getByTestId('p4-stress-rate-250').click()
    await page.getByTestId('p4-stress-goto-50000').click()
    await expect(grid.locator('[role="row"][data-row-id="row-50000"]')).toBeVisible()
    await grid.locator('[data-row-id="row-50000"][data-column-id="price"]').focus()
    await expect(grid.locator('[data-focused]')).toHaveCount(1)
    await page.getByTestId('p4-stress-toggle-grid').click()
    await expect(grid).toHaveCount(0)
    expect(await page.evaluate(() => document.querySelector('[data-focused]'))).toBeNull()
    expect(
      await page.evaluate(() => document.activeElement?.closest('[data-testid="p4-stress-grid"]') === null),
    ).toBe(true)
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-subs'), { timeout: 5000 })
      .toBe(0)
    await expect(page.getByTestId('p4-stress-mode')).toContainText('已卸载')
    await page.getByTestId('p4-stress-toggle-grid').click()
    await expect(page.getByTestId('p4-stress-grid')).toBeVisible()
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-subs'), { timeout: 5000 })
      .toBeGreaterThan(10)
    expect(await page.evaluate(() => document.querySelectorAll('[data-focused]').length)).toBe(0)
  })

  test('DG-D07/DG-C05 core wide column keeps pinned groups and leading focus edge clear at 390', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await page.setViewportSize({ width: 390, height: 844 })
    await openStress(page)
    const grid = page.getByTestId('p4-stress-grid')
    await grid.scrollIntoViewIfNeeded()
    await waitMounted(page)
    await expectNoPageOverflow(page)
    await page.getByTestId('p4-stress-focus-cell').click()
    const focused = grid.locator('[data-focused]')
    await expect(focused).toHaveAttribute('data-row-id', 'row-50000')
    await expect(focused).toHaveAttribute('data-column-id', 'price')
    await focused.scrollIntoViewIfNeeded()
    const geometry = await grid.evaluate((element) => {
      const rect = (selector: string) => {
        const node = element.querySelector(selector)
        return node === null ? null : node.getBoundingClientRect()
      }
      const leftPinned = rect('[role="columnheader"][data-column-id="name"]')
      const rightPinned = rect('[role="columnheader"][data-column-id="action"]')
      const viewport = rect('.x-data-grid-viewport')
      const focusedNode = element.querySelector('[data-focused]')
      const focusedRect = focusedNode === null ? null : focusedNode.getBoundingClientRect()
      if (leftPinned === null || rightPinned === null || viewport === null || focusedRect === null) {
        return null
      }
      const leftPinnedRight = leftPinned.x + leftPinned.width
      const rightPinnedLeft = rightPinned.x
      const usableWidth = rightPinnedLeft - leftPinnedRight
      const y = focusedRect.y + focusedRect.height / 2
      const hitInUsable = document.elementFromPoint(
        leftPinnedRight + Math.max(1, Math.min(8, usableWidth / 2)),
        y,
      )
      return {
        leftPinnedRight,
        rightPinnedLeft,
        viewportLeft: viewport.x,
        viewportRight: viewport.x + viewport.width,
        cellLeft: focusedRect.x,
        cellRight: focusedRect.x + focusedRect.width,
        cellWidth: focusedRect.width,
        usableWidth,
        rightClippedPx: Math.max(0, focusedRect.x + focusedRect.width - rightPinnedLeft),
        hitColumn: hitInUsable?.closest('[role="gridcell"]')?.getAttribute('data-column-id') ?? null,
        hitFocused: hitInUsable !== null && hitInUsable.closest('[data-focused]') !== null,
      }
    })
    expect(geometry).not.toBeNull()
    const result = geometry!
    expect(result.cellLeft).toBeGreaterThanOrEqual(result.leftPinnedRight - 1)
    expect(result.cellLeft).toBeGreaterThanOrEqual(result.viewportLeft - 1)
    expect(result.cellWidth).toBeGreaterThan(result.usableWidth)
    expect(result.rightClippedPx).toBeGreaterThan(0)
    expect(result.hitColumn).toBe('price')
    expect(result.hitFocused).toBe(true)
  })

  test('DG-E04/E05 resize viewports, scrollbar discoverability, and 200% emulation', async ({
    page,
    browser,
  }) => {
    test.setTimeout(120_000)
    await openStress(page)
    const grid = page.getByTestId('p4-stress-grid')
    await grid.scrollIntoViewIfNeeded()
    await waitMounted(page)
    const viewport = grid.locator('.x-data-grid-viewport')
    for (const [width, height] of [
      [1920, 1080],
      [1024, 768],
      [1920, 1080],
    ] as const) {
      await page.setViewportSize({ width, height })
      await grid.scrollIntoViewIfNeeded()
      await expectNoPageOverflow(page)
      await expect(grid.locator('.x-data-grid-header')).toBeVisible()
      const styles = await viewport.evaluate((element) => ({
        scrollbarWidth: getComputedStyle(element).scrollbarWidth,
        overflowX: getComputedStyle(element).overflowX,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        offsetHeight: element.offsetHeight,
        clientHeight: element.clientHeight,
      }))
      expect(styles.scrollbarWidth).toBe('thin')
      expect(styles.overflowX).toBe('auto')
      if (width <= 1024) {
        expect(styles.scrollWidth).toBeGreaterThan(styles.clientWidth)
      } else {
        expect(styles.scrollWidth).toBeLessThanOrEqual(styles.clientWidth + 1)
      }
      expect(styles.offsetHeight).toBeGreaterThanOrEqual(styles.clientHeight)
      await page.getByTestId('p4-stress-goto-99999').click()
      await expect(grid.locator('[role="row"][data-row-id="row-99999"]')).toBeVisible()
    }

    const origin = new URL(page.url()).origin
    const context = await browser.newContext({
      viewport: { width: 720, height: 450 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
      locale: 'zh-CN',
      timezoneId: 'UTC',
    })
    const zoomPage = await context.newPage()
    await zoomPage.addInitScript(() => {
      localStorage.setItem('x-docs-theme', 'trading-light')
      localStorage.setItem('x-docs-density', 'default')
      localStorage.setItem('x-docs-lang', 'zh')
    })
    await zoomPage.goto(`${origin}/design-system/#grid-stress`)
    await expect(zoomPage.getByTestId('p4-grid-stress-showcase')).toBeVisible()
    await expect(zoomPage.getByTestId('p4-grid-basic')).toHaveCount(0)
    const zoomGrid = zoomPage.getByTestId('p4-stress-grid')
    await zoomGrid.scrollIntoViewIfNeeded()
    await expect(zoomGrid.locator('[role="grid"]')).toBeVisible()
    const sizes = await zoomPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth + 1)
    await zoomPage.getByTestId('p4-stress-focus-cell').click()
    const focused = zoomGrid.locator('[data-focused]')
    await expect(focused).toHaveCount(1)
    const focusStyle = await focused.evaluate((element) => {
      const style = getComputedStyle(element)
      return { outlineWidth: style.outlineWidth, outlineStyle: style.outlineStyle }
    })
    expect(focusStyle).toEqual({ outlineWidth: '2px', outlineStyle: 'solid' })
    await expect
      .poll(async () => {
        const box = await focused.boundingBox()
        return box !== null && box.y >= -1 && box.y + box.height <= 451
      }, { timeout: 4000 })
      .toBe(true)
    await zoomPage.getByTestId('p4-stress-goto-99999').click()
    const lastRow = zoomGrid.locator('[role="row"][data-row-id="row-99999"]')
    await expect(lastRow).toBeVisible()
    await expect
      .poll(async () => {
        const box = await lastRow.boundingBox()
        return box !== null && box.y >= -1 && box.y + box.height <= 451
      }, { timeout: 4000 })
      .toBe(true)
    await context.close()
  })

  test('DG-E04/F09 direct stress entry and A→B jump keep scene A unmounted and stopped', async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width: 1024, height: 768 })
    await openStress(page)
    await expect(page.getByTestId('p4-grid-basic')).toHaveCount(0)
    await expect(page.getByTestId('p4-grid-realtime')).toHaveCount(0)
    await expect(page.getByTestId('p4-grid-rt-status')).toHaveCount(0)
    const directTicks = await outputNumber(page, 'p4-stress-ticks')
    await page.waitForTimeout(700)
    expect(await outputNumber(page, 'p4-stress-ticks')).toBeGreaterThanOrEqual(directTicks)

    await page.goto('/design-system/#grid')
    await expect(page.getByTestId('p4-grid-basic')).toBeVisible()
    await expect(page.getByTestId('p4-grid-rt-status')).toBeVisible()
    const versionBefore = Number(await page.getByTestId('p4-grid-rt-status').getAttribute('data-x-version'))
    await expect
      .poll(async () => Number(await page.getByTestId('p4-grid-rt-status').getAttribute('data-x-version')), {
        timeout: 3000,
      })
      .toBeGreaterThan(versionBefore)
    await page.locator('a.p4-grid-jump[href="#grid-stress"]').click()
    await expect(page.getByTestId('p4-stress-grid')).toBeVisible()
    await expect(page.getByTestId('p4-grid-basic')).toHaveCount(0)
    await expect(page.getByTestId('p4-grid-rt-status')).toHaveCount(0)
    const stressTicks = await outputNumber(page, 'p4-stress-ticks')
    await page.waitForTimeout(700)
    expect(await outputNumber(page, 'p4-stress-ticks')).toBeGreaterThanOrEqual(stressTicks)

    const origin = new URL(page.url()).origin
    const timerContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
      locale: 'zh-CN',
      timezoneId: 'UTC',
    })
    await timerContext.addInitScript(() => {
      localStorage.setItem('x-docs-theme', 'trading-dark')
      localStorage.setItem('x-docs-density', 'default')
      localStorage.setItem('x-docs-lang', 'zh')
      const originalSetInterval = window.setInterval.bind(window)
      const originalClearInterval = window.clearInterval.bind(window)
      const active = new Map<number, { timeout: number; ticks: number }>()
      ;(window as unknown as { __p4TimerProbe: Map<number, { timeout: number; ticks: number }> }).__p4TimerProbe =
        active
      window.setInterval = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
        let id = 0
        id = Number(
          originalSetInterval(() => {
            const entry = active.get(id)
            if (entry !== undefined) entry.ticks += 1
            if (typeof handler === 'function') handler(...args)
            else new Function(String(handler))()
          }, timeout),
        )
        active.set(id, { timeout: Number(timeout ?? 0), ticks: 0 })
        return id
      }) as typeof window.setInterval
      window.clearInterval = ((id?: number) => {
        if (typeof id === 'number') active.delete(id)
        return originalClearInterval(id)
      }) as typeof window.clearInterval
    })
    const timerPage = await timerContext.newPage()
    await timerPage.goto(`${origin}/design-system/#grid`)
    await expect(timerPage.getByTestId('p4-grid-rt-status')).toBeVisible()
    await expect
      .poll(async () =>
        timerPage.evaluate(() => {
          const active = (window as unknown as {
            __p4TimerProbe: Map<number, { timeout: number; ticks: number }>
          }).__p4TimerProbe
          return [...active.values()].some((entry) => entry.timeout === 250 && entry.ticks > 0)
        }),
      )
      .toBe(true)
    const intervalsBeforeJump = await timerPage.evaluate(() => {
      const active = (window as unknown as {
        __p4TimerProbe: Map<number, { timeout: number; ticks: number }>
      }).__p4TimerProbe
      return [...active.entries()].map(([id, entry]) => ({ id, ...entry }))
    })
    expect(intervalsBeforeJump.some((entry) => entry.timeout === 250 && entry.ticks > 0)).toBe(true)
    await timerPage.locator('a.p4-grid-jump[href="#grid-stress"]').click()
    await expect(timerPage.getByTestId('p4-stress-grid')).toBeVisible()
    await expect(timerPage.getByTestId('p4-grid-realtime')).toHaveCount(0)
    await timerPage.waitForTimeout(700)
    const survivingSceneATimers = await timerPage.evaluate((before) => {
      const active = (window as unknown as {
        __p4TimerProbe: Map<number, { timeout: number; ticks: number }>
      }).__p4TimerProbe
      return before.flatMap((entry) => {
        const current = active.get(entry.id)
        return current === undefined
          ? []
          : [{ id: entry.id, timeout: entry.timeout, ticksBefore: entry.ticks, ticksAfter: current.ticks }]
      })
    }, intervalsBeforeJump)
    expect(survivingSceneATimers).toEqual([])
    await timerContext.close()
    const context = await browser.newContext({
      viewport: { width: 720, height: 450 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
      locale: 'zh-CN',
      timezoneId: 'UTC',
    })
    const zoomPage = await context.newPage()
    await zoomPage.goto(`${origin}/design-system/#grid-stress`)
    await expect(zoomPage.getByTestId('p4-stress-grid')).toBeVisible()
    await expect(zoomPage.getByTestId('p4-grid-basic')).toHaveCount(0)
    await expect(zoomPage.getByTestId('p4-grid-realtime')).toHaveCount(0)
    await zoomPage.waitForTimeout(500)
    await expect(zoomPage.getByTestId('p4-grid-basic')).toHaveCount(0)
    await expect(zoomPage.getByTestId('p4-grid-rt-status')).toHaveCount(0)
    await context.close()
  })

  test('DG-G01/DG-E02 axe scan has no violations in the stress scene while paused', async ({ page }) => {
    await openStress(page)
    const grid = page.getByTestId('p4-stress-grid')
    await grid.scrollIntoViewIfNeeded()
    await waitMounted(page)
    await page.getByTestId('p4-stress-toggle').click()
    const results = await new AxeBuilder({ page })
      .include('[data-testid="p4-grid-stress-showcase"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        targets: violation.nodes.map((node) => node.target),
      })),
    ).toEqual([])
  })
})
