import { expect, test, type Page } from '@playwright/test'

async function prepare(
  page: Page,
  preferences: { theme?: string; density?: string } = {},
) {
  const { theme = 'trading-dark', density = 'default' } = preferences
  await page.addInitScript(
    ({ nextTheme, nextDensity }) => {
      window.localStorage.setItem('x-docs-theme', nextTheme)
      window.localStorage.setItem('x-docs-density', nextDensity)
    },
    { nextTheme: theme, nextDensity: density },
  )
}

async function openGrid(page: Page, lang: 'zh' | 'en' = 'zh', hash = '#grid') {
  await prepare(page)
  await page.goto(lang === 'en' ? `/en/design-system/${hash}` : `/design-system/${hash}`)
  await expect(page.getByTestId('p4-grid-showcase')).toBeVisible()
}

async function openStress(page: Page, lang: 'zh' | 'en' = 'zh') {
  await prepare(page)
  await page.goto(lang === 'en' ? '/en/design-system/#grid-stress' : '/design-system/#grid-stress')
  await expect(page.getByTestId('p4-grid-stress-showcase')).toBeVisible()
  await expect(page.getByTestId('p4-stress-grid')).toBeVisible()
}

async function expectTargetBelowHeader(page: Page, id: string) {
  await expect
    .poll(
      async () =>
        page.evaluate((targetId) => {
          const header = document.querySelector('.docs-header')
          const target = document.getElementById(targetId)
          if (!(header instanceof HTMLElement) || !(target instanceof HTMLElement)) return false
          const headerBottom = header.getBoundingClientRect().bottom
          const top = target.getBoundingClientRect().top
          if (top < headerBottom - 1) return false
          const atBottom =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
          return top <= headerBottom + 120 || atBottom
        }, id),
      { timeout: 5000, message: `#${id} should sit below the sticky header` },
    )
    .toBe(true)
}

async function boxOf(locator: ReturnType<Page['getByTestId']>) {
  const box = await locator.boundingBox()
  expect(box, 'element has a bounding box').not.toBeNull()
  return box!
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

const SCENE_NAV = [
  ['basic', '#grid-basic'],
  ['columns', '#grid-columns'],
  ['controlled', '#grid-controlled'],
  ['realtime', '#grid-realtime'],
  ['manual', '#grid-manual'],
  ['stress', '#grid-stress'],
] as const

const GRID_BLOCKS = [
  'p4-grid-basic-block',
  'p4-grid-panel-block',
  'p4-grid-rowheight-block',
  'p4-grid-width-block',
  'p4-grid-dataset-block',
  'p4-grid-aria-block',
  'p4-grid-columns-block',
  'p4-grid-long-header-block',
  'p4-grid-selection-block',
  'p4-grid-sort-block',
  'p4-grid-manual-block',
  'p4-grid-controlled-block',
  'p4-grid-theme-block',
  'p4-grid-realtime-block',
] as const

const REAL_EXAMPLES = /^\/docs\/examples\/data-grid\/(basic|columns|controlled|realtime|manual-sorting)\.tsx$/

test.describe('B04 DataGrid playground navigation, links, and lazy stress mount', () => {
  test('scene nav, legacy anchors, doc/guide/source links, and terminal entry work in both languages', async ({
    page,
  }) => {
    await openGrid(page)
    const subnav = page.getByTestId('p4-grid-subnav')
    await expect(subnav).toBeVisible()
    for (const [key, href] of SCENE_NAV) {
      const link = page.getByTestId(`p4-nav-${key}`)
      await expect(link).toHaveAttribute('href', href)
      await expect(link).toBeVisible()
    }
    await expect(page.locator('#grid-basic')).toHaveCount(1)
    await expect(page.locator('#grid-columns')).toHaveCount(1)
    await expect(page.locator('#grid-controlled')).toHaveCount(1)
    await expect(page.locator('#grid-realtime')).toHaveCount(1)
    await expect(page.locator('#grid-manual')).toHaveCount(1)
    await expect(page.locator('#grid-stress')).toHaveCount(1)

    await page.getByTestId('p4-nav-columns').click()
    await expect(page).toHaveURL(/#grid-columns$/)
    await expectTargetBelowHeader(page, 'grid-columns')
    await page.getByTestId('p4-nav-manual').click()
    await expect(page).toHaveURL(/#grid-manual$/)
    await expectTargetBelowHeader(page, 'grid-manual')

    for (const blockTestId of GRID_BLOCKS) {
      const block = page.getByTestId(blockTestId)
      await expect(block.locator('a[data-x-p4-link="docs"]').first(), `${blockTestId} docs`).toHaveAttribute(
        'href',
        '/components/data-grid/',
      )
      await expect(block.locator('a[data-x-p4-link="guide"]').first(), `${blockTestId} guide`).toHaveAttribute(
        'href',
        '/guides/data-grid/',
      )
      const sourceHref = await block
        .locator('a[data-x-p4-link="source"]')
        .first()
        .getAttribute('href')
      expect(sourceHref, `${blockTestId} source`).toMatch(REAL_EXAMPLES)
    }
    await expect(page.getByTestId('p4-terminal-link')).toHaveAttribute('href', '/live-demo/')
    await expect(page.getByTestId('p4-full-terminal-link')).toHaveAttribute('href', '/demo/')
    await expect(page.getByTestId('p4-full-terminal-link')).toHaveAttribute('target', '_blank')
    await expect(page.getByTestId('p4-terminal-note')).toContainText('模拟')

    // A -> B via the subnav, B back to A via the existing scene jump.
    await page.getByTestId('p4-nav-stress').click()
    await expect(page).toHaveURL(/#grid-stress$/)
    await expect(page.getByTestId('p4-stress-grid')).toBeVisible()
    await expect(page.getByTestId('p4-grid-basic')).toHaveCount(0)
    await expectTargetBelowHeader(page, 'grid-stress')
    const stressSection = page.getByTestId('p4-grid-stress-showcase')
    await expect(stressSection.locator('a[data-x-p4-link="docs"]')).toHaveAttribute(
      'href',
      '/components/data-grid/',
    )
    await expect(stressSection.locator('a[data-x-p4-link="guide"]')).toHaveAttribute(
      'href',
      '/guides/data-grid/',
    )
    await expect(stressSection.locator('a[data-x-p4-link="source"]')).toHaveAttribute(
      'href',
      REAL_EXAMPLES,
    )
    await page.locator('a.p4-grid-jump[href="#grid"]').click()
    await expect(page).toHaveURL(/#grid$/)
    await expect(page.getByTestId('p4-grid-basic')).toBeVisible()
    await expect(page.getByTestId('p4-stress-grid')).toHaveCount(0)

    // Direct old anchors in both languages stay below the sticky header.
    for (const [lang, anchor] of [
      ['zh', 'grid'],
      ['zh', 'grid-stress'],
      ['en', 'grid'],
      ['en', 'grid-stress'],
    ] as const) {
      await page.goto(lang === 'en' ? `/en/design-system/#${anchor}` : `/design-system/#${anchor}`)
      await expect(page.locator(`#${anchor}`), `${lang} #${anchor}`).toHaveCount(1)
      await expectTargetBelowHeader(page, anchor)
    }

    await openGrid(page, 'en')
    for (const blockTestId of ['p4-grid-basic-block', 'p4-grid-manual-block']) {
      const block = page.getByTestId(blockTestId)
      await expect(block.locator('a[data-x-p4-link="docs"]').first()).toHaveAttribute(
        'href',
        '/en/components/data-grid/',
      )
      await expect(block.locator('a[data-x-p4-link="guide"]').first()).toHaveAttribute(
        'href',
        '/en/guides/data-grid/',
      )
      expect(
        await block.locator('a[data-x-p4-link="source"]').first().getAttribute('href'),
      ).toMatch(REAL_EXAMPLES)
    }
    await expect(page.getByTestId('p4-terminal-link')).toHaveAttribute('href', '/en/live-demo/')
    await expect(page.getByTestId('p4-terminal-note')).toContainText('simulation')
  })

  test('stress data and update timers mount only on #grid-stress, and the stress grid matches total, range, last row, pause/step/resume', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await prepare(page)
    await page.addInitScript(() => {
      const log: number[] = []
      ;(window as unknown as { __b04Intervals: number[] }).__b04Intervals = log
      const native = window.setInterval
      window.setInterval = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
        log.push(Number(timeout ?? 0))
        return native(handler, timeout, ...args)
      }) as typeof window.setInterval
    })

    await page.goto('/design-system/')
    await expect(page.getByTestId('design-system-page')).toBeVisible()
    await expect(page.getByTestId('p4-stress-grid')).toHaveCount(0)
    await expect(page.getByTestId('p4-stress-ticks')).toHaveCount(0)
    await page.evaluate(() => {
      ;(window as unknown as { __b04Intervals: number[] }).__b04Intervals.length = 0
    })

    await page.goto('/design-system/#grid')
    await expect(page.getByTestId('p4-grid-basic')).toBeVisible()
    await expect(page.getByTestId('p4-stress-grid')).toHaveCount(0)
    await expect(page.getByTestId('p4-stress-ticks')).toHaveCount(0)
    await page.waitForTimeout(350)
    const gridIntervals = await page.evaluate(
      () => (window as unknown as { __b04Intervals: number[] }).__b04Intervals,
    )
    expect(gridIntervals).toContain(250)
    expect(gridIntervals).not.toContain(100)
    expect(await page.locator('.x-data-grid').count()).toBeLessThan(40)

    await page.evaluate(() => {
      ;(window as unknown as { __b04Intervals: number[] }).__b04Intervals.length = 0
    })
    await page.goto('/design-system/#grid-stress')
    const grid = page.getByTestId('p4-stress-grid')
    await expect(grid).toBeVisible()
    await expect(page.getByTestId('p4-grid-basic')).toHaveCount(0)
    await expect(page.getByTestId('p4-grid-realtime')).toHaveCount(0)
    await expect.poll(async () => outputNumber(page, 'p4-stress-mounted')).toBeGreaterThan(0)
    await page.waitForTimeout(250)
    const stressIntervals = await page.evaluate(
      () => (window as unknown as { __b04Intervals: number[] }).__b04Intervals,
    )
    expect(stressIntervals).toContain(100)
    expect(stressIntervals.some((timeout) => timeout === 50 || timeout === 250)).toBe(true)

    await expect(page.getByTestId('p4-stress-total')).toContainText('100,000')
    await expect(page.getByTestId('p4-stress-total')).toContainText('12')
    const roleGrid = grid.locator('[role="grid"]')
    await expect(roleGrid).toHaveAttribute('aria-rowcount', '100001')
    await expect(roleGrid).toHaveAttribute('aria-colcount', '12')
    const range = await outputRange(page)
    expect(range.start).toBeGreaterThanOrEqual(0)
    expect(range.end).toBeLessThan(100_000)
    expect(range.start).toBeLessThanOrEqual(range.end)
    const rows = grid.locator('.x-data-grid-body [role="row"]')
    const mounted = await outputNumber(page, 'p4-stress-mounted')
    expect(await rows.count()).toBe(mounted)
    expect(mounted).toBeLessThan(100)
    const rowIds = await rows.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-row-id') ?? ''),
    )
    expect(new Set(rowIds).size).toBe(rowIds.length)
    const firstIndex = Number((rowIds[0] ?? '').replace(/^row-/, ''))
    const lastIndex = Number((rowIds[rowIds.length - 1] ?? '').replace(/^row-/, ''))
    // The handle's visible range includes overscan rows in the DOM around it.
    expect(firstIndex).toBeLessThanOrEqual(range.start)
    expect(lastIndex).toBeGreaterThanOrEqual(range.end)
    expect(rowIds).toContain(`row-${String(range.start).padStart(5, '0')}`)
    expect(rowIds).toContain(`row-${String(range.end).padStart(5, '0')}`)
    expect(lastIndex - firstIndex + 1).toBe(mounted)
    expect(await page.getByTestId('p4-stress-first-row').textContent()).toBe(rowIds[0])
    expect(await page.getByTestId('p4-stress-last-row').textContent()).toBe(
      rowIds[rowIds.length - 1],
    )

    await page.getByTestId('p4-stress-align').selectOption('end')
    await page.getByTestId('p4-stress-goto-99999').click()
    await expect(grid.locator('[role="row"][data-row-id="row-99999"]')).toBeVisible()
    await expect
      .poll(async () => {
        const next = await outputRange(page)
        return next.end >= 99_999
      })
      .toBe(true)
    expect((await boxOf(grid.locator('.x-data-grid-body [role="row"]').first())).height).toBe(28)

    await page.getByTestId('p4-stress-goto-0').click()
    await expect(grid.locator('[role="row"][data-row-id="row-00000"]')).toBeVisible()
    const row0 = grid.locator('[role="row"][data-row-id="row-00000"]')
    const priceCell = row0.locator('[data-column-id="price"]')
    const nameCell = row0.locator('[data-column-id="name"]')
    const quantityCell = row0.locator('[data-column-id="quantity"]')
    const nameBefore = await nameCell.textContent()
    const quantityBefore = await quantityCell.textContent()

    await page.getByTestId('p4-stress-toggle').click()
    await expect(page.getByTestId('p4-stress-mode')).toContainText('已暂停')
    const pausedPrice = await priceCell.textContent()
    const pausedTicks = await outputNumber(page, 'p4-stress-ticks')
    await page.waitForTimeout(500)
    expect(await priceCell.textContent()).toBe(pausedPrice)
    expect(await outputNumber(page, 'p4-stress-ticks')).toBe(pausedTicks)

    await row0.locator('[data-column-id="id"]').click()
    await expect(row0).toHaveAttribute('aria-selected', 'true')
    await page.getByTestId('p4-stress-step').click()
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-ticks'))
      .toBe(pausedTicks + 1)
    await expect(row0).toHaveAttribute('aria-selected', 'true')
    expect(await nameCell.textContent()).toBe(nameBefore)
    expect(await quantityCell.textContent()).toBe(quantityBefore)
    expect((await row0.getAttribute('data-row-id'))).toBe('row-00000')

    await page.getByTestId('p4-stress-toggle').click()
    await expect(page.getByTestId('p4-stress-mode')).toContainText('250ms')
    const resumeTicks = await outputNumber(page, 'p4-stress-ticks')
    await expect
      .poll(async () => outputNumber(page, 'p4-stress-ticks'), { timeout: 4000 })
      .toBeGreaterThan(resumeTicks)
    expect(await nameCell.textContent()).toBe(nameBefore)
    expect(await quantityCell.textContent()).toBe(quantityBefore)
    await expect(row0).toHaveAttribute('aria-selected', 'true')

    // Other pages never mount the stress sample.
    for (const path of ['/', '/components/']) {
      await page.goto(path)
      await expect(page.locator('[data-testid="p4-stress-grid"]')).toHaveCount(0)
      await page.waitForTimeout(250)
      const intervals = await page.evaluate(
        () => (window as unknown as { __b04Intervals: number[] }).__b04Intervals,
      )
      expect(intervals, path).not.toContain(100)
    }
  })
})

test.describe('B04 DataGrid controls, fixed row height, reset, and config code', () => {
  test('local density and theme drive the grid while explicit row heights stay fixed, and Reset restores defaults', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await openGrid(page)
    const grid = page.getByTestId('p4-grid-basic')
    const rowHeightDemos = [24, 28, 32, 40] as const
    const header = page.getByTestId('p4-grid-basic').locator('.x-data-grid-header')

    for (const [density, headerHeight] of [
      ['compact', 28],
      ['default', 32],
      ['comfortable', 36],
    ] as const) {
      await page.getByTestId(`b03-density-${density}`).click()
      await expect(page.getByTestId('playground-stage')).toHaveAttribute('data-x-density', density)
      await expect(page.locator('html')).toHaveAttribute('data-x-density', 'default')
      for (const height of rowHeightDemos) {
        const firstRow = page
          .getByTestId(`p4-grid-rowheight-${height}`)
          .locator('.x-data-grid-row')
          .first()
        expect((await boxOf(firstRow)).height, `${density} rowHeight ${height}`).toBe(height)
      }
      expect((await boxOf(grid.locator('.x-data-grid-row').first())).height).toBe(32)
      expect((await boxOf(header)).height).toBeCloseTo(headerHeight, 0)
    }

    const darkBackground = await grid.evaluate((element) => getComputedStyle(element).backgroundColor)
    await page.getByTestId('b03-theme-light').click()
    await expect(page.getByTestId('playground-stage')).toHaveAttribute(
      'data-x-theme',
      'trading-light',
    )
    expect(
      await grid.evaluate((element) => getComputedStyle(element).backgroundColor),
    ).not.toBe(darkBackground)
    await page.getByTestId('docs-theme-toggle').click()
    await page.getByTestId('docs-theme-toggle').click()
    await expect(page.getByTestId('playground-stage')).toHaveAttribute(
      'data-x-theme',
      'trading-light',
    )

    // Change representative public-prop controls and sample state before Reset.
    await page.getByTestId('p4-basic-mode-single').click()
    await page.getByTestId('p4-basic-rowheight-24').click()
    await page.getByTestId('p4-grid-dataset-10000').click()
    await page.getByTestId('p4-grid-width-960').click()
    await page.getByTestId('p4-grid-controlled-select').click()
    await expect(grid).toHaveAttribute('data-selection-mode', 'single')
    await expect(page.getByTestId('p4-grid-dataset-status')).toContainText('10000')
    await expect(page.getByTestId('p4-grid-width-stage')).toHaveAttribute(
      'data-x-requested-width',
      '960',
    )
    await expect(page.getByTestId('p4-grid-controlled').locator('[aria-selected="true"]')).toHaveCount(2)

    await page.getByTestId('b03-reset').click()
    await expect(page.getByTestId('playground-stage')).not.toHaveAttribute('data-x-theme', /.*/)
    await expect(page.getByTestId('playground-stage')).not.toHaveAttribute('data-x-density', /.*/)
    await expect(page.getByTestId('p4-grid-basic')).toBeVisible()
    await expect(page.getByTestId('p4-grid-basic')).toHaveAttribute(
      'data-selection-mode',
      'multiple',
    )
    expect(
      (await boxOf(page.getByTestId('p4-grid-basic').locator('.x-data-grid-row').first())).height,
    ).toBe(32)
    await expect(page.getByTestId('p4-grid-basic-status')).toContainText('行高 32px')
    await expect(page.getByTestId('p4-grid-dataset-status')).toContainText('逻辑行数 10')
    await expect(page.getByTestId('p4-grid-width-stage')).toHaveAttribute(
      'data-x-requested-width',
      '640',
    )
    await expect(page.getByTestId('p4-grid-controlled-state')).not.toContainText('row-00001')
  })

  test('basic grid props controls and config code match rendered props; representative controls drive real DOM', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await openGrid(page)
    const grid = page.getByTestId('p4-grid-basic')
    const code = page.getByTestId('p4-grid-basic-code')
    await expect(grid).toHaveAttribute('data-selection-mode', 'multiple')
    await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-label', '基础数据网格')
    expect((await boxOf(grid)).height).toBe(360)
    expect(
      (await boxOf(grid.locator('.x-data-grid-body [role="row"]').first())).height,
    ).toBe(32)
    const initialCode = await code.innerText()
    expect(initialCode).toContain("import { DataGrid")
    expect(initialCode).toContain("from '@xunserver/xui/data-grid'")
    expect(initialCode).toContain('aria-label="基础数据网格"')
    expect(initialCode).toContain('height={360}')
    expect(initialCode).toContain('rowHeight={32}')
    expect(initialCode).toContain('selectionMode="multiple"')

    await page.getByTestId('p4-basic-mode-single').click()
    await page.getByTestId('p4-basic-rowheight-24').click()
    await expect(grid).toHaveAttribute('data-selection-mode', 'single')
    expect(
      (await boxOf(grid.locator('.x-data-grid-body [role="row"]').first())).height,
    ).toBe(24)
    const updatedCode = await code.innerText()
    expect(updatedCode).toContain('rowHeight={24}')
    expect(updatedCode).toContain('selectionMode="single"')
    expect(updatedCode).not.toContain('rowHeight={32}')
    expect(updatedCode).not.toContain('selectionMode="multiple"')
    await expect(page.getByTestId('p4-grid-basic-status')).toContainText('行高 24px')

    await grid.locator('[data-row-id="ORD-1001"][data-column-id="id"]').click()
    await expect(grid.locator('[role="row"][data-row-id="ORD-1001"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await grid.locator('[data-row-id="ORD-1002"][data-column-id="id"]').click()
    await expect(grid.locator('[role="row"][data-row-id="ORD-1002"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(grid.locator('[role="row"][aria-selected="true"]')).toHaveCount(1)

    // Controlled state and column visibility controls update real grid state.
    const controlled = page.getByTestId('p4-grid-controlled')
    await controlled.scrollIntoViewIfNeeded()
    await page.getByTestId('p4-grid-controlled-select').click()
    await expect(controlled.locator('[aria-selected="true"]')).toHaveCount(2)
    await page.getByTestId('p4-grid-controlled-hide').click()
    await expect(controlled.locator('[role="columnheader"][data-column-id="venue"]')).toHaveCount(0)
    await page.getByTestId('p4-grid-controlled-resize').click()
    expect(
      (await boxOf(controlled.locator('[role="columnheader"][data-column-id="price"]'))).width,
    ).toBeCloseTo(150, 0)

    // Columns pin/resize controls through the public handle.
    const columns = page.getByTestId('p4-grid-columns')
    await columns.scrollIntoViewIfNeeded()
    await page.getByTestId('p4-grid-pin-id').click()
    await expect(columns.locator('[role="columnheader"][data-column-id="id"]')).toHaveAttribute(
      'data-pinned',
      'left',
    )
    await page.getByTestId('p4-grid-unpin-id').click()
    await expect(
      columns.locator('[role="columnheader"][data-column-id="id"]'),
    ).not.toHaveAttribute('data-pinned', 'left')

    // Manual sorting and realtime controls.
    const manual = page.getByTestId('p4-grid-manual')
    await manual.scrollIntoViewIfNeeded()
    const orderBefore = await page.getByTestId('p4-grid-manual-order').textContent()
    const manualPrice = manual.locator('[role="columnheader"][data-column-id="price"] button')
    await manualPrice.click()
    await manualPrice.click()
    await page.getByTestId('p4-grid-manual-apply').click()
    await expect(page.getByTestId('p4-grid-manual-order')).not.toHaveText(orderBefore ?? '')

    const realtime = page.getByTestId('p4-grid-realtime')
    await realtime.scrollIntoViewIfNeeded()
    const rtPrice = realtime.locator('[data-row-id="row-00000"][data-column-id="price"]')
    await page.getByTestId('p4-grid-rt-static').click()
    await expect(rtPrice).toHaveText('100.00')
    await page.getByTestId('p4-grid-rt-step').click()
    await expect(rtPrice).toHaveText('100.01')
    await page.getByTestId('p4-grid-rt-paused').click()
    await expect(page.getByTestId('p4-grid-rt-status')).toContainText('已暂停')
    const paused = await rtPrice.textContent()
    await page.waitForTimeout(450)
    expect(await rtPrice.textContent()).toBe(paused)
  })

  test('stress grid keeps the explicit 28px row height across all three local densities', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await openStress(page)
    const row0 = page
      .getByTestId('p4-stress-grid')
      .locator('.x-data-grid-body [role="row"]')
      .first()
    await expect(row0).toBeVisible()
    for (const density of ['compact', 'default', 'comfortable'] as const) {
      await page.getByTestId(`b03-density-${density}`).click()
      await expect(page.getByTestId('playground-stage')).toHaveAttribute('data-x-density', density)
      expect((await boxOf(row0)).height, `${density} stress rowHeight`).toBe(28)
    }
  })
})
