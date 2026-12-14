import AxeBuilder from '@axe-core/playwright'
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

async function openData(page: Page, theme = 'trading-dark', density = 'default') {
  await setPreferences(page, theme, density)
  await page.goto('/design-system/')
  await expect(page.getByTestId('p3-data-showcase')).toBeVisible()
  await expect(page.getByTestId('p3-data-view')).toBeVisible()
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

async function headerTop(page: Page): Promise<number> {
  return page.getByTestId('p3-data-showcase').locator('.x-table-header').evaluate((element) => {
    const rect = element.getBoundingClientRect()
    return rect.top + window.scrollY
  })
}

async function documentTop(locator: Locator): Promise<number> {
  return locator.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    return rect.top + window.scrollY
  })
}

test.describe('P3 data: Table', () => {
  test('TA-01 table renders 8 columns and 10 compact rows on one surface', async ({ page }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    const rows = showcase.locator('.x-table-body .x-table-row')
    await expect(rows).toHaveCount(10)

    const headers = showcase.locator('.x-table-header .x-table-head')
    await expect(headers).toHaveCount(8)
    for (let index = 0; index < (await headers.count()); index += 1) {
      expect(await headers.nth(index).getAttribute('scope')).toBe('col')
    }

    const headerStyle = await styleOf(headers.first(), [
      'font-size',
      'font-weight',
      'background-color',
      'height',
      'padding-left',
      'padding-right',
    ])
    expect(headerStyle['font-size']).toBe('12px')
    expect(headerStyle['font-weight']).toBe('500')
    expect(headerStyle['background-color']).toBe('rgba(0, 0, 0, 0)')
    expect(headerStyle.height).toBe('32px')
    expect(headerStyle['padding-left']).toBe('10px')
    expect(headerStyle['padding-right']).toBe('10px')

    const firstCell = rows.first().locator('.x-table-cell').nth(1)
    const cellStyle = await styleOf(firstCell, [
      'font-size',
      'border-bottom-width',
      'border-bottom-color',
    ])
    expect(cellStyle['font-size']).toBe('13px')
    expect(cellStyle['border-bottom-width']).toBe('1px')
    expect(cellStyle['border-bottom-color']).toBe('rgb(41, 42, 46)')
    expect((await boxOf(rows.first())).height).toBe(32)

    const tableStyle = await styleOf(showcase.locator('table.x-table'), [
      'border-top-width',
      'border-radius',
    ])
    expect(tableStyle['border-top-width']).toBe('0px')
    expect(tableStyle['border-radius']).toBe('0px')
  })

  test('TA-02 numeric columns align right with tabular numerals and badges do not inflate rows', async ({
    page,
  }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    const numericHeaders = showcase.locator('.x-table-header .x-table-head.p3-num')
    await expect(numericHeaders).toHaveCount(3)
    for (let index = 0; index < (await numericHeaders.count()); index += 1) {
      const style = await styleOf(numericHeaders.nth(index), [
        'text-align',
        'font-variant-numeric',
      ])
      expect(style['text-align']).toBe('right')
      expect(style['font-variant-numeric']).toBe('tabular-nums')
    }

    const firstRow = showcase.locator('.x-table-body .x-table-row').first()
    const numericCells = firstRow.locator('.x-table-cell.p3-num')
    await expect(numericCells).toHaveCount(3)
    for (let index = 0; index < (await numericCells.count()); index += 1) {
      const style = await styleOf(numericCells.nth(index), [
        'text-align',
        'font-variant-numeric',
      ])
      expect(style['text-align']).toBe('right')
      expect(style['font-variant-numeric']).toBe('tabular-nums')
    }

    const badge = firstRow.locator('.x-badge')
    await expect(badge).toHaveCount(1)
    expect((await boxOf(badge)).height).toBe(20)
    const badgeBox = await boxOf(badge)
    const rowBox = await boxOf(firstRow)
    expect(badgeBox.y).toBeGreaterThanOrEqual(rowBox.y)
    expect(badgeBox.y + badgeBox.height).toBeLessThanOrEqual(rowBox.y + rowBox.height)

    const action = firstRow.locator('.x-icon-button')
    expect(await action.getAttribute('data-size')).toBe('sm')
    expect((await boxOf(action)).width).toBe(28)

    const before = await boxOf(firstRow)
    await firstRow.hover()
    const after = await boxOf(firstRow)
    expect(after.height).toBe(before.height)
  })

  test('TA-03 hover, keyboard focus, signs, and missing values stay independent', async ({
    page,
  }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    const firstRow = showcase.locator('.x-table-body .x-table-row').first()
    const resting = await styleOf(firstRow, ['background-color'])
    await firstRow.hover()
    await expect
      .poll(async () => (await styleOf(firstRow, ['background-color']))['background-color'])
      .not.toBe(resting['background-color'])

    const link = showcase.locator('.p3-data-name').first()
    await link.focus()
    const linkStyle = await styleOf(link, ['outline-width', 'outline-style'])
    expect(linkStyle['outline-width']).toBe('2px')
    expect(linkStyle['outline-style']).toBe('solid')
    expect(await link.evaluate((element) => element.matches(':focus-visible'))).toBe(true)

    const tableText = await showcase.locator('.x-table-body').innerText()
    expect(tableText).toContain('+12.34')
    expect(tableText).toContain('−8.20')
    expect(tableText).toContain('0.00')
    expect(tableText).toContain('—')

    const selected = await showcase.locator('.x-table-row[aria-selected]').count()
    expect(selected).toBe(0)
  })

  test('TA-04 native table semantics and footer summary stay intact', async ({ page }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    const table = showcase.locator('table.x-table')
    await expect(table).toHaveCount(1)
    await expect(showcase.locator('table > thead')).toHaveCount(1)
    await expect(showcase.locator('table > tbody')).toHaveCount(1)
    await expect(showcase.locator('table > tfoot')).toHaveCount(1)
    await expect(showcase.locator('caption')).toHaveText('记录列表')
    await expect(showcase.locator('.x-table-body .x-table-head[scope="row"]')).toHaveCount(10)

    const footerCell = showcase.locator('.x-table-footer .x-table-cell').first()
    const footerStyle = await styleOf(footerCell, [
      'font-weight',
      'border-top-width',
      'border-top-color',
    ])
    expect(footerStyle['font-weight']).toBe('500')
    expect(footerStyle['border-top-width']).toBe('1px')
    expect(footerStyle['border-top-color']).not.toBe('rgba(0, 0, 0, 0)')
    await expect(footerCell).toContainText('总计')

    const lastRow = showcase.locator('.x-table-body .x-table-row').last()
    for (const cell of await lastRow.locator('th, td').all()) {
      expect(await cell.evaluate((element) => getComputedStyle(element).borderBottomWidth)).toBe('0px')
    }
    expect(footerStyle['border-top-color']).toBe(
      await showcase.evaluate((element) => {
        const probe = document.createElement('span')
        probe.style.color = 'var(--x-divider)'
        element.append(probe)
        const color = getComputedStyle(probe).color
        probe.remove()
        return color
      }),
    )
  })

  test('TA-05 long names, long IDs, and missing values stay readable', async ({ page }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    const rows = showcase.locator('.x-table-body .x-table-row')
    await expect(rows).toHaveCount(10)

    const longName = rows.nth(4).locator('.p3-data-name')
    await expect(longName).toContainText('高级执行参数与风险控制长名称策略')
    const nameStyle = await styleOf(longName, ['white-space', 'overflow-wrap'])
    expect(nameStyle['white-space']).not.toBe('nowrap')

    const longId = rows.nth(7).locator('.p3-mono')
    const idText = await longId.textContent()
    expect(idText?.length).toBeGreaterThan(60)
    expect(idText).toContain('STR-007-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E')

    const firstRowText = await rows.first().innerText()
    expect(firstRowText).toContain('+1,480.80')
    expect(await rows.nth(1).innerText()).toContain('—')
    expect(await pageOverflows(page)).toBe(false)
  })

  test('TA-06 narrow viewport scrolls the table locally and keeps actions reachable', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 })
    await openData(page)
    expect(await pageOverflows(page)).toBe(false)

    const scroll = page.getByTestId('p3-data-scroll')
    const local = await scroll.evaluate((element) => ({
      overflowX: getComputedStyle(element).overflowX,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }))
    expect(local.overflowX).toBe('auto')
    expect(local.scrollWidth).toBeGreaterThan(local.clientWidth)

    const action = page.getByTestId('p3-data-showcase').locator('.x-icon-button').first()
    await action.focus()
    await expect(action).toBeFocused()
    const scrollLeft = await scroll.evaluate((element) => element.scrollLeft)
    expect(scrollLeft).toBeGreaterThan(0)

    await expect(page.getByTestId('p3-data-showcase').locator('table.x-table')).toHaveCount(1)
    expect(
      await page.getByTestId('p3-data-showcase').locator('[role="grid"]').count(),
    ).toBe(0)
  })

  test('TA-07 pagination, filtering, and the four data states are interactive', async ({
    page,
  }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    await expect(page.getByTestId('p3-data-count')).toHaveText('53')

    const headerBefore = await headerTop(page)
    const pagination = page.getByTestId('p3-data-pagination')
    await pagination.getByRole('button', { name: '2', exact: true }).click()
    await expect(showcase.locator('.x-table-body .x-table-row').first()).toContainText('STR-011')

    await pagination.getByRole('button', { name: '6', exact: true }).click()
    await expect(showcase.locator('.x-table-body .x-table-row').first()).toContainText('STR-051')
    await pagination.getByRole('button', { name: '5', exact: true }).click()
    await expect(showcase.locator('.x-table-body .x-table-row').first()).toContainText('STR-041')
    expect(await headerTop(page)).toBeCloseTo(headerBefore, 1)

    const search = page.getByTestId('p3-data-search')
    await search.fill('STR-01')
    await expect(page.getByTestId('p3-data-count')).not.toHaveText('53')
    await expect(showcase.locator('.x-table-body .x-table-row')).not.toHaveCount(0)

    await search.fill('no-such-record')
    await expect(page.getByTestId('p3-data-empty')).toBeVisible()
    await expect(page.getByTestId('p3-data-empty')).toContainText('没有匹配的记录')
    await page.getByTestId('p3-data-empty').getByRole('button', { name: '清除筛选' }).click()
    await expect(page.getByTestId('p3-data-count')).toHaveText('53')

    const toolbarTop = await documentTop(page.getByTestId('p3-data-toolbar'))
    await page.getByTestId('p3-state-loading').click()
    await expect(page.getByTestId('p3-data-loading')).toBeVisible()
    await expect(showcase.locator('.x-table-body .x-table-row')).toHaveCount(8)
    await expect(page.getByTestId('p3-data-loading-label')).toBeVisible()
    await expect(page.getByTestId('p3-data-count')).toHaveText('—')
    await expect(page.getByTestId('p3-data-summary')).toContainText('正在加载')
    await expect(page.getByTestId('p3-data-pagination-disabled')).toBeVisible()
    await expect(page.getByTestId('p3-data-pagination-disabled')).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    expect(await documentTop(page.getByTestId('p3-data-toolbar'))).toBeCloseTo(toolbarTop, 1)

    await page.getByTestId('p3-state-error').click()
    await expect(page.getByTestId('p3-data-error')).toBeVisible()
    await expect(page.getByTestId('p3-data-error')).toContainText('数据加载失败')
    await expect(page.getByTestId('p3-data-count')).toHaveText('—')
    await expect(page.getByTestId('p3-data-summary')).toContainText('加载失败')
    await expect(page.getByTestId('p3-data-pagination-disabled')).toBeVisible()
    await page.getByTestId('p3-data-error').getByRole('button', { name: '重试' }).click()
    await expect(showcase.locator('.x-table-body .x-table-row')).toHaveCount(10)

    await page.getByTestId('p3-state-empty').click()
    await expect(page.getByTestId('p3-data-empty')).toBeVisible()
    await expect(page.getByTestId('p3-data-count')).toHaveText('0')
    await expect(page.getByTestId('p3-data-summary')).toContainText('显示 0 / 53')
    await expect(page.getByTestId('p3-data-pagination-disabled')).toBeVisible()
    await expect(page.getByTestId('p3-data-pagination')).toHaveCount(0)
    await page.getByTestId('p3-state-ready').click()
    await expect(showcase.locator('.x-table-body .x-table-row')).toHaveCount(10)
    expect(await headerTop(page)).toBeCloseTo(headerBefore, 1)
  })

  test('TA-07 sorting and filtering compose without a Table API', async ({ page }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    const rows = showcase.locator('.x-table-body .x-table-row')
    const nameHeader = showcase.locator('th[aria-sort]').first()

    const initialFirst = await rows.first().innerText()
    await showcase.getByTestId('p3-sort-name').click()
    await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
    const ascendingFirst = await rows.first().innerText()
    expect(ascendingFirst).not.toBe(initialFirst)

    await showcase.getByTestId('p3-sort-name').click()
    await expect(nameHeader).toHaveAttribute('aria-sort', 'descending')
    expect(await rows.first().innerText()).not.toBe(ascendingFirst)

    await page.getByTestId('p3-data-filter-trigger').click()
    const filterMenu = page.getByTestId('p3-data-filter-menu')
    await expect(filterMenu).toBeVisible()
    await page.getByTestId('p3-data-filter-running').click()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('p3-data-count')).not.toHaveText('53')
    await expect(rows.first()).not.toContainText('运行中')

    const search = page.getByTestId('p3-data-search')
    await search.fill('STR-0')
    await expect(nameHeader).toHaveAttribute('aria-sort', 'descending')
  })

  test('TA-07 clear filters resets all five statuses and search', async ({ page }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    await page.getByTestId('p3-data-filter-trigger').click()
    for (const status of ['running', 'draft', 'done', 'pending', 'failed']) {
      await page.getByTestId(`p3-data-filter-${status}`).click()
    }
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('p3-data-count')).toHaveText('0')
    await page.getByTestId('p3-data-empty').getByRole('button', { name: '清除筛选' }).click()
    await expect(page.getByTestId('p3-data-count')).toHaveText('53')
    await expect(showcase.locator('.x-table-body .x-table-row')).toHaveCount(10)

    await page.getByTestId('p3-data-filter-trigger').click()
    for (const status of ['running', 'draft', 'done', 'pending', 'failed']) {
      await expect(page.getByTestId(`p3-data-filter-${status}`)).toHaveAttribute(
        'aria-checked',
        'true',
      )
    }
    await page.keyboard.press('Escape')
  })

  test('TA-08 the sample stays a native table and not a DataGrid', async ({ page }) => {
    await openData(page)
    const showcase = page.getByTestId('p3-data-showcase')
    await expect(showcase.locator('table.x-table')).toHaveCount(1)
    expect(await showcase.locator('[role="grid"]').count()).toBe(0)
    expect(await showcase.locator('[aria-selected]').count()).toBe(0)
    expect(await showcase.locator('thead input').count()).toBe(0)
    expect(await showcase.locator('thead button').count()).toBe(4)
    expect(await showcase.locator('[role="grid"]').count()).toBe(0)
    expect(await showcase.locator('.x-data-grid').count()).toBe(0)
    expect(await showcase.locator('table > tbody > tr > td, table > tbody > tr > th').count()).toBe(
      80,
    )
  })
})

test.describe('P3 data: Card', () => {
  test('CA-01 a statistics card has clear hierarchy and a single quiet surface', async ({
    page,
  }) => {
    await openData(page)
    const card = page.getByTestId('p3-card-stats')
    await expect(card.locator('.x-card-title')).toHaveText('执行统计')
    await expect(card.locator('.x-card-description')).toHaveText('最近 24 小时')
    await expect(card).toContainText('128')
    await expect(card).toContainText('成功 124 / 失败 4')
    await expect(card.locator('.x-card-footer')).toContainText('查看详情')

    const cardStyle = await styleOf(card, [
      'padding-top',
      'padding-right',
      'padding-bottom',
      'padding-left',
      'border-radius',
      'border-top-width',
      'border-top-color',
      'box-shadow',
    ])
    expect(cardStyle['padding-top']).toBe('16px')
    expect(cardStyle['padding-right']).toBe('16px')
    expect(cardStyle['padding-bottom']).toBe('16px')
    expect(cardStyle['padding-left']).toBe('16px')
    expect(cardStyle['border-radius']).toBe('8px')
    expect(cardStyle['border-top-width']).toBe('1px')
    expect(cardStyle['border-top-color']).toBe(
      await card.evaluate((element) => {
        const probe = document.createElement('span')
        probe.style.color = 'var(--x-divider)'
        element.append(probe)
        const color = getComputedStyle(probe).color
        probe.remove()
        return color
      }),
    )
    expect(cardStyle['box-shadow']).toBe('none')

    const titleBox = await boxOf(card.locator('.x-card-title'))
    const contentBox = await boxOf(card.locator('.x-card-content'))
    expect(contentBox.x).toBe(titleBox.x)
  })

  test('CA-02 optional parts leave no ghost padding or section borders', async ({ page }) => {
    await openData(page)
    const stats = page.getByTestId('p3-card-stats')
    const noFooter = page.getByTestId('p3-card-no-footer')
    const contentOnly = page.getByTestId('p3-card-content-only')

    for (const card of [stats, noFooter, contentOnly]) {
      for (const selector of ['.x-card-header', '.x-card-content', '.x-card-footer']) {
        const part = card.locator(selector)
        if ((await part.count()) === 0) continue
        const style = await styleOf(part, [
          'padding-top',
          'padding-right',
          'padding-bottom',
          'padding-left',
          'border-top-width',
          'border-bottom-width',
        ])
        expect(style['padding-top']).toBe('0px')
        expect(style['padding-right']).toBe('0px')
        expect(style['padding-bottom']).toBe('0px')
        expect(style['padding-left']).toBe('0px')
        expect(style['border-top-width']).toBe('0px')
        expect(style['border-bottom-width']).toBe('0px')
      }
    }
    await expect(noFooter.locator('.x-card-footer')).toHaveCount(0)
    await expect(contentOnly.locator('.x-card-header')).toHaveCount(0)
    await expect(contentOnly.locator('.x-card-content')).toHaveCount(1)
  })

  test('CA-03 sibling cards align titles and keep natural heights', async ({ page }) => {
    await openData(page)
    const cards = page.getByTestId('p3-card-block').locator('.x-card')
    await expect(cards).toHaveCount(3)
    const firstTitle = await boxOf(cards.nth(0).locator('.x-card-title'))
    const secondTitle = await boxOf(cards.nth(1).locator('.x-card-title'))
    expect(firstTitle.y).toBe(secondTitle.y)
    const firstBox = await boxOf(cards.nth(0))
    const secondBox = await boxOf(cards.nth(1))
    expect(firstBox.height).toBeGreaterThan(0)
    expect(secondBox.height).toBeGreaterThan(0)
  })

  test('CA-04 cards are static surfaces and are not nested', async ({ page }) => {
    await openData(page)
    const cards = page.getByTestId('p3-card-block').locator('.x-card')
    for (let index = 0; index < (await cards.count()); index += 1) {
      const card = cards.nth(index)
      expect(await card.getAttribute('tabindex')).toBeNull()
      const style = await styleOf(card, ['cursor'])
      expect(style.cursor).toBe('auto')
      expect(await card.locator('.x-card').count()).toBe(0)
    }
    const resting = await styleOf(cards.first(), ['background-color'])
    await cards.first().hover()
    const hovered = await styleOf(cards.first(), ['background-color'])
    expect(hovered['background-color']).toBe(resting['background-color'])
  })

  test('CA-05 narrow layout keeps card content and focus reachable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openData(page)
    expect(await pageOverflows(page)).toBe(false)
    const cards = page.getByTestId('p3-card-block').locator('.x-card')
    const firstBox = await boxOf(cards.nth(0))
    const secondBox = await boxOf(cards.nth(1))
    expect(secondBox.y).toBeGreaterThan(firstBox.y + firstBox.height - 1)
    const link = cards.first().locator('.x-card-footer a')
    await link.focus()
    await expect(link).toBeFocused()
  })
})

test.describe('P3 data: DescriptionList', () => {
  test('DS-01 eight detail pairs expose the term/value hierarchy', async ({ page }) => {
    await openData(page)
    const list = page.getByTestId('p3-description-list')
    await expect(list.locator('.x-description-list-term')).toHaveCount(8)
    await expect(list.locator('.x-description-list-description')).toHaveCount(8)
    const termStyle = await styleOf(list.locator('.x-description-list-term').first(), [
      'font-size',
      'color',
    ])
    const descriptionStyle = await styleOf(
      list.locator('.x-description-list-description').first(),
      ['font-size', 'color'],
    )
    expect(termStyle['font-size']).toBe('12px')
    expect(termStyle.color).toBe('rgb(161, 163, 171)')
    expect(descriptionStyle['font-size']).toBe('13px')
    expect(descriptionStyle.color).toBe('rgb(247, 248, 248)')
    expect(await list.locator('.x-badge').count()).toBeGreaterThan(0)
    expect(await list.locator('.x-kbd').count()).toBeGreaterThan(0)
    expect(await list.locator('a').count()).toBeGreaterThan(0)
  })

  test('DS-02 wide areas use two columns and narrow containers stack', async ({ page }) => {
    await openData(page)
    const list = page.getByTestId('p3-description-list')
    const term = list.locator('.x-description-list-term').first()
    const description = list.locator('.x-description-list-description').first()
    expect(await term.evaluate((element) => element.nextElementSibling?.tagName)).toBe('DD')
    const termBox = await boxOf(term)
    const descriptionBox = await boxOf(description)
    expect(descriptionBox.x).toBeGreaterThan(termBox.x + termBox.width - 1)

    for (const width of [480, 320] as const) {
      await page.setViewportSize({ width, height: 844 })
      const stackedTerm = await boxOf(term)
      const stackedDescription = await boxOf(description)
      const sameRow = stackedDescription.y < stackedTerm.y + stackedTerm.height - 1
      if (width === 480) {
        expect(sameRow, `480px keeps the two-column pairing`).toBe(true)
      } else {
        expect(sameRow, `${width}px stacks the value under the term`).toBe(false)
      }
      expect(await pageOverflows(page), `${width}px page overflow`).toBe(false)
    }

    await page.setViewportSize({ width: 1280, height: 800 })
    const sceneDetails = page.getByTestId('p3-scene-b-details')
    await sceneDetails.scrollIntoViewIfNeeded()
    const narrowList = sceneDetails.locator('.x-description-list')
    const narrowTerm = await boxOf(narrowList.locator('.x-description-list-term').first())
    const narrowDescription = await boxOf(
      narrowList.locator('.x-description-list-description').first(),
    )
    expect(narrowDescription.y).toBeGreaterThanOrEqual(narrowTerm.y + narrowTerm.height - 1)
    expect(await pageOverflows(page)).toBe(false)
  })

  test('DS-03 long IDs, empty values, and long labels do not overlap', async ({ page }) => {
    await openData(page)
    const list = page.getByTestId('p3-description-list')
    const descriptions = list.locator('.x-description-list-description')
    const longValue = descriptions.nth(1)
    expect((await longValue.textContent())?.length).toBeGreaterThanOrEqual(40)
    const style = await styleOf(longValue, ['overflow-wrap', 'min-width'])
    expect(style['overflow-wrap']).toBe('anywhere')
    expect(style['min-width']).toBe('0px')
    await expect(descriptions.nth(7)).toHaveText('等待交易所确认后继续执行下一组参数。')
    await expect(descriptions.nth(5)).toContainText('⌘')

    const terms = list.locator('.x-description-list-term')
    for (let index = 0; index < (await terms.count()); index += 1) {
      const termBox = await boxOf(terms.nth(index))
      const descriptionBox = await boxOf(descriptions.nth(index))
      const stacked = descriptionBox.y >= termBox.y + termBox.height - 1
      const sideBySide = descriptionBox.x >= termBox.x + termBox.width - 1
      expect(stacked || sideBySide).toBe(true)
    }
  })

  test('DS-04 the list survives a 320px viewport without page overflow', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 })
    await openData(page)
    expect(await pageOverflows(page)).toBe(false)
    const list = page.getByTestId('p3-description-list')
    await expect(list).toBeVisible()
    await expect(list.locator('.x-description-list-term')).toHaveCount(8)
    const listBox = await boxOf(list)
    expect(listBox.width).toBeLessThanOrEqual(320)
  })

  test('DS-05 the list is read-only with no meaningless tab stops', async ({ page }) => {
    await openData(page)
    const list = page.getByTestId('p3-description-list')
    await expect(list).toHaveJSProperty('tagName', 'DL')
    const terms = list.locator('dt')
    const descriptions = list.locator('dd')
    await expect(terms).toHaveCount(8)
    await expect(descriptions).toHaveCount(8)
    for (let index = 0; index < (await terms.count()); index += 1) {
      expect(await terms.nth(index).getAttribute('tabindex')).toBeNull()
      expect(await descriptions.nth(index).getAttribute('tabindex')).toBeNull()
    }
    const link = list.locator('a').first()
    await link.focus()
    await expect(link).toBeFocused()
  })
})


test.describe('P3 data accessibility', () => {
  test('TA-07 four data states have no axe violations in both themes', async ({ page }) => {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      for (const state of ['ready', 'loading', 'empty', 'error'] as const) {
        await test.step(`${theme} ${state}`, async () => {
          await openData(page, theme)
          await page.getByTestId(`p3-state-${state}`).click()
          const results = await new AxeBuilder({ page })
            .include('#data')
            .disableRules(['landmark-unique'])
            .analyze()
          expect(results.violations).toEqual([])
        })
      }
    }
  })
})
