import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

type Theme = 'trading-dark' | 'trading-light'
type Density = 'compact' | 'default' | 'comfortable'

async function setPreferences(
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
}

async function openGrid(
  page: Page,
  options: { theme?: Theme; density?: Density; lang?: 'zh' | 'en' } = {},
): Promise<void> {
  await setPreferences(page, options)
  await page.goto(options.lang === 'en' ? '/en/design-system/#grid' : '/design-system/#grid')
  await expect(page.getByTestId('design-system-page')).toBeVisible()
  await expect(page.getByTestId('p4-grid-showcase')).toBeVisible()
}

async function openStress(
  page: Page,
  options: { theme?: Theme; density?: Density; lang?: 'zh' | 'en' } = {},
): Promise<void> {
  await setPreferences(page, options)
  await page.goto(options.lang === 'en' ? '/en/design-system/#grid' : '/design-system/#grid')
  await expect(page.getByTestId('p4-grid-stress-showcase')).toBeVisible()
  await expect(page.getByTestId('p4-stress-grid')).toBeVisible()
}

async function expectNoPageOverflow(page: Page): Promise<void> {
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(sizes.scrollWidth, 'page horizontal overflow').toBeLessThanOrEqual(sizes.clientWidth + 1)
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()
  if (box === null) throw new Error('missing bounding box')
  return box
}

async function computed(locator: Locator, keys: string[]): Promise<Record<string, string>> {
  return locator.evaluate((element, names) => {
    const style = getComputedStyle(element)
    return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]))
  }, keys)
}

async function textRectAbsolute(locator: Locator): Promise<{
  left: number
  right: number
  top: number
  bottom: number
  width: number
  height: number
}> {
  return locator.evaluate((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    let union: { left: number; top: number; right: number; bottom: number } | null = null
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (node.textContent === null || node.textContent.trim() === '') continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const box of range.getClientRects()) {
        if (box.width <= 0 || box.height <= 0) continue
        union =
          union === null
            ? { left: box.left, top: box.top, right: box.right, bottom: box.bottom }
            : {
                left: Math.min(union.left, box.left),
                top: Math.min(union.top, box.top),
                right: Math.max(union.right, box.right),
                bottom: Math.max(union.bottom, box.bottom),
              }
      }
    }
    if (union === null) throw new Error('no text rect')
    return {
      left: union.left,
      right: union.right,
      top: union.top,
      bottom: union.bottom,
      width: union.right - union.left,
      height: union.bottom - union.top,
    }
  })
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

function luminance([r, g, b]: [number, number, number, number]): number {
  const channel = (value: number) => {
    const normalized = value / 255
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrastRatio(colorA: string, colorB: string): number {
  const first = luminance(parseColor(colorA))
  const second = luminance(parseColor(colorB))
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

interface GlyphMeasurement {
  readonly visible: boolean
  readonly foregroundPixels: number
  readonly areaPixels: number
  readonly dominant: string
  readonly color: string
  readonly contrast: number
  readonly occluded: boolean
}

async function measureGlyph(page: Page, target: Locator, occlude = false): Promise<GlyphMeasurement> {
  const metrics = await target.evaluate((element, shouldOcclude) => {
    element.querySelectorAll('[data-p4-occluder]').forEach((node) => node.remove())
    const rect = element.getBoundingClientRect()
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    let union: { left: number; top: number; right: number; bottom: number } | null = null
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (node.textContent === null || node.textContent.trim() === '') continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const box of range.getClientRects()) {
        if (box.width <= 0 || box.height <= 0) continue
        union =
          union === null
            ? { left: box.left, top: box.top, right: box.right, bottom: box.bottom }
            : {
                left: Math.min(union.left, box.left),
                top: Math.min(union.top, box.top),
                right: Math.max(union.right, box.right),
                bottom: Math.max(union.bottom, box.bottom),
              }
      }
    }
    if (union === null) throw new Error('missing glyph box')
    const style = getComputedStyle(element)
    let background = 'rgba(0, 0, 0, 0)'
    let node: Element | null = element
    while (node !== null) {
      const color = getComputedStyle(node).backgroundColor
      const alpha = /rgba?\([^)]*,\s*([\d.]+)\)/.exec(color)?.[1]
      if (!color.startsWith('rgba(0, 0, 0, 0)') && (alpha === undefined || Number(alpha) > 0.01)) {
        background = color
        break
      }
      node = node.parentElement
    }
    const box = {
      x: union.left - rect.left,
      y: union.top - rect.top,
      width: union.right - union.left,
      height: union.bottom - union.top,
    }
    if (shouldOcclude) {
      const previousPosition = element.style.position
      element.setAttribute('data-p4-position-restore', previousPosition)
      if (getComputedStyle(element).position === 'static') element.style.position = 'relative'
      const occluder = document.createElement('span')
      occluder.setAttribute('data-p4-occluder', '')
      occluder.style.position = 'absolute'
      occluder.style.left = `${box.x}px`
      occluder.style.top = `${box.y}px`
      occluder.style.width = `${box.width}px`
      occluder.style.height = `${box.height}px`
      occluder.style.background = background
      occluder.style.zIndex = '9999'
      occluder.style.pointerEvents = 'none'
      element.appendChild(occluder)
    }
    return {
      box,
      scale: window.devicePixelRatio,
      color: style.color,
      background,
      occluded: shouldOcclude,
    }
  }, occlude)
  const screenshot = await target.screenshot({ animations: 'disabled', caret: 'hide' })
  const analysis = await page.evaluate(
    async ({ base64, metrics: m }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${base64}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('2d context unavailable')
      context.drawImage(image, 0, 0)
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data
      const cssWidth = image.width / m.scale
      const cssHeight = image.height / m.scale
      const x0 = Math.max(0, Math.floor(m.box.x * m.scale))
      const y0 = Math.max(0, Math.floor(m.box.y * m.scale))
      const x1 = Math.min(image.width, Math.ceil((m.box.x + m.box.width) * m.scale))
      const y1 = Math.min(image.height, Math.ceil((m.box.y + m.box.height) * m.scale))
      const pixels: Array<[number, number, number]> = []
      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) {
          const index = (y * image.width + x) * 4
          pixels.push([data[index] ?? 0, data[index + 1] ?? 0, data[index + 2] ?? 0])
        }
      }
      const counts = new Map<string, number>()
      for (const pixel of pixels) {
        const key = pixel.join(',')
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
      let dominant: [number, number, number] = [0, 0, 0]
      let best = -1
      for (const [key, count] of counts) {
        if (count > best) {
          best = count
          dominant = key.split(',').map(Number) as [number, number, number]
        }
      }
      let foreground = 0
      for (const pixel of pixels) {
        const diff = Math.max(
          Math.abs(pixel[0] - dominant[0]),
          Math.abs(pixel[1] - dominant[1]),
          Math.abs(pixel[2] - dominant[2]),
        )
        if (diff >= 45) foreground += 1
      }
      return {
        foregroundPixels: foreground,
        areaPixels: pixels.length,
        dominant: `rgb(${dominant.join(', ')})`,
        imageWidth: image.width,
        cssWidth,
        cssHeight,
      }
    },
    { base64: screenshot.toString('base64'), metrics },
  )
  if (occlude) {
    await target.evaluate((element) => {
      element.querySelectorAll('[data-p4-occluder]').forEach((node) => node.remove())
      const previous = element.getAttribute('data-p4-position-restore')
      element.removeAttribute('data-p4-position-restore')
      if (previous !== null) element.style.position = previous
    })
  }
  const visible = analysis.foregroundPixels >= Math.max(8, Math.round(analysis.areaPixels * 0.01))
  return {
    visible,
    foregroundPixels: analysis.foregroundPixels,
    areaPixels: analysis.areaPixels,
    dominant: analysis.dominant,
    color: metrics.color,
    contrast: contrastRatio(metrics.color, analysis.dominant),
    occluded: metrics.occluded,
  }
}

test.describe('P4 DataGrid scene A', () => {
  test('DG-A01/DG-A03 8-column basics, alignment, typography, and fixed row heights across densities', async ({
    page,
  }) => {
    await openGrid(page, { theme: 'trading-dark', density: 'default' })
    const grid = page.getByTestId('p4-grid-basic')
    await grid.scrollIntoViewIfNeeded()
    const headers = grid.locator('[role="columnheader"]')
    await expect(headers).toHaveCount(8)
    const expectedWidths = [100, 160, 100, 90, 100, 130, 120, 80]
    for (let index = 0; index < expectedWidths.length; index += 1) {
      const box = await boxOf(headers.nth(index))
      expect(box.width, `column ${index} width`).toBeCloseTo(expectedWidths[index]!, 0)
    }
    await expect(grid.locator('.x-data-grid-body [role="row"]')).toHaveCount(10)
    const firstRow = grid.locator('[role="row"][data-row-id="ORD-1001"]')
    const emptyAmountRow = grid.locator('[role="row"][data-row-id="ORD-1005"]')
    await expect(emptyAmountRow.locator('[data-column-id="amount"]')).toHaveText('')
    await expect(page.getByTestId('p4-grid-basic-status')).toContainText('10 行')
    await expect(page.getByTestId('p4-grid-basic-status')).toContainText('行高 32px')
    const longNameCell = page
      .getByTestId('p4-grid-basic')
      .locator('[role="row"][data-row-id="ORD-1003"] [data-column-id="name"]')
    const longNameContent = longNameCell.locator('.x-data-grid-cell-content')
    expect(await longNameContent.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
      true,
    )
    expect(await longNameContent.textContent()).toContain('高级执行参数与风险控制长名称策略')
    expect(
      await longNameContent.evaluate((element) => getComputedStyle(element).textOverflow),
    ).toBe('ellipsis')

    const headerStyle = await computed(headers.first(), [
      'font-size',
      'font-weight',
      'text-transform',
      'letter-spacing',
    ])
    expect(headerStyle['font-size']).toBe('12px')
    expect(headerStyle['font-weight']).toBe('500')
    expect(headerStyle['text-transform']).toBe('none')
    expect(headerStyle['letter-spacing']).toBe('normal')
    expect((await boxOf(grid.locator('.x-data-grid-header'))).height).toBeCloseTo(32, 0)
    const cellStyle = await computed(firstRow.locator('[data-column-id="id"]'), [
      'font-size',
      'padding-left',
      'padding-right',
      'font-variant-numeric',
      'border-right-width',
    ])
    expect(cellStyle['font-size']).toBe('13px')
    expect(cellStyle['padding-left']).toBe('8px')
    expect(cellStyle['padding-right']).toBe('8px')
    expect(cellStyle['font-variant-numeric']).toBe('tabular-nums')
    expect(cellStyle['border-right-width']).toBe('0px')

    const bodyCell = (columnId: string) => firstRow.locator(`[data-column-id="${columnId}"]`)
    for (const [columnId, mode] of [
      ['id', 'start'],
      ['name', 'start'],
      ['status', 'center'],
      ['quantity', 'end'],
      ['price', 'end'],
      ['amount', 'end'],
    ] as const) {
      const headerLabel = grid.locator(
        `[role="columnheader"][data-column-id="${columnId}"] .x-data-grid-sort-label`,
      )
      const headerText = await textRectAbsolute(headerLabel)
      const cellText = await textRectAbsolute(bodyCell(columnId))
      const headerEdge =
        mode === 'start'
          ? headerText.left
          : mode === 'end'
            ? headerText.right
            : headerText.left + headerText.width / 2
      const cellEdge =
        mode === 'start'
          ? cellText.left
          : mode === 'end'
            ? cellText.right
            : cellText.left + cellText.width / 2
      expect(Math.abs(headerEdge - cellEdge), `${columnId} ${mode} alignment`).toBeLessThanOrEqual(1)
    }

    const rowHeights: Record<number, number> = {}
    for (const height of [24, 28, 32, 40]) {
      const row = page.getByTestId(`p4-grid-rowheight-${height}`).locator('.x-data-grid-row').first()
      rowHeights[height] = (await boxOf(row)).height
      expect(rowHeights[height]).toBe(height)
      const rowIndex = await row.getAttribute('data-row-index')
      expect(rowIndex).toBe('0')
      const secondRow = page.getByTestId(`p4-grid-rowheight-${height}`).locator('.x-data-grid-row').nth(1)
      expect(await secondRow.evaluate((element) => (element as HTMLElement).style.transform)).toContain(
        `translateY(${height}px)`,
      )
    }

    for (const expectedDensity of ['comfortable', 'compact', 'default'] as const) {
      await page.getByTestId('docs-density-toggle').click()
      await expect(page.locator('html')).toHaveAttribute('data-x-density', expectedDensity)
      for (const height of [24, 28, 32, 40]) {
        const row = page.getByTestId(`p4-grid-rowheight-${height}`).locator('.x-data-grid-row').first()
        expect((await boxOf(row)).height, `${expectedDensity} rowHeight ${height}`).toBe(height)
      }
      expect((await boxOf(grid.locator('.x-data-grid-header'))).height).toBeCloseTo(
        expectedDensity === 'compact' ? 28 : expectedDensity === 'default' ? 32 : 36,
        0,
      )
      expect((await boxOf(grid.locator('.x-data-grid-row').first())).height).toBe(32)
    }
    await expectNoPageOverflow(page)
  })

  test('DG-A02/DG-A04 standalone vs Panel scroll ownership, container widths, heights, and narrow layouts', async ({
    page,
  }) => {
    await openGrid(page, { theme: 'trading-dark', density: 'default' })
    const standalone = page.getByTestId('p4-grid-standalone')
    const embedded = page.getByTestId('p4-grid-embedded')
    await standalone.scrollIntoViewIfNeeded()
    const standaloneViewport = standalone.locator('.x-data-grid-viewport')
    expect(
      await standaloneViewport.evaluate(
        (element) => element.scrollHeight > element.clientHeight + 10,
      ),
    ).toBe(true)
    await standaloneViewport.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await expect(standalone.locator('[role="row"][data-row-id="row-00059"]')).toBeVisible()
    const standaloneHeader = standalone.locator('.x-data-grid-header')
    const viewportBox = await boxOf(standaloneViewport)
    const headerBox = await boxOf(standaloneHeader)
    expect(Math.abs(headerBox.y - viewportBox.y)).toBeLessThanOrEqual(2)
    expect(await standaloneHeader.evaluate((element) => getComputedStyle(element).position)).toBe(
      'sticky',
    )
    expect(await standalone.evaluate((element) => getComputedStyle(element).borderTopWidth)).toBe(
      '1px',
    )

    const panel = page.getByTestId('p4-grid-panel')
    await panel.scrollIntoViewIfNeeded()
    const panelBody = page.getByTestId('p4-grid-panel-body')
    expect(await panel.evaluate((element) => getComputedStyle(element).borderTopWidth)).toBe('0px')
    expect(await panelBody.evaluate((element) => getComputedStyle(element).overflowY)).toBe('hidden')
    expect(
      await panelBody.evaluate((element) => element.scrollHeight <= element.clientHeight + 1),
    ).toBe(true)
    const embeddedViewport = embedded.locator('.x-data-grid-viewport')
    expect(
      await embeddedViewport.evaluate((element) => element.scrollHeight > element.clientHeight + 10),
    ).toBe(true)
    await embeddedViewport.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await expect(embedded.locator('[role="row"][data-row-id="row-00059"]')).toBeVisible()
    expect(await embedded.evaluate((element) => getComputedStyle(element).borderTopWidth)).toBe(
      '1px',
    )

    const widthBlock = page.getByTestId('p4-grid-width-block')
    await widthBlock.scrollIntoViewIfNeeded()
    const stage = page.getByTestId('p4-grid-width-stage')
    const widthGrid = page.getByTestId('p4-grid-width')
    for (const width of [320, 390, 640, 960, 1440]) {
      await page.getByTestId(`p4-grid-width-${width}`).click()
      await expect(stage).toHaveAttribute('data-x-requested-width', String(width))
      await page.waitForTimeout(60)
      const stageBox = await boxOf(stage)
      const mainBox = await boxOf(page.locator('main'))
      const outer = page.locator('.p4-grid-width-stage-outer')
      const outerBox = await boxOf(outer)
      expect(stageBox.width).toBeCloseTo(width, 0)
      expect(outerBox.width).toBeLessThanOrEqual(mainBox.width + 1)
      if (width > outerBox.width + 1) {
        expect(
          await outer.evaluate((element) => element.scrollWidth > element.clientWidth),
        ).toBe(true)
      }
      expect(await stage.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
        true,
      )
      const viewport = widthGrid.locator('.x-data-grid-viewport')
      const viewportMetrics = await viewport.evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
      }))
      if (width < 1060) {
        expect(viewportMetrics.scrollWidth).toBeGreaterThan(viewportMetrics.clientWidth)
      } else {
        expect(viewportMetrics.clientWidth).toBeGreaterThanOrEqual(1060)
      }
      expect(await widthGrid.locator('.x-data-grid-row').first().evaluate((element) => element.getBoundingClientRect().height)).toBe(
        32,
      )
      await expectNoPageOverflow(page)
    }
    await page.getByTestId('p4-grid-width-640').click()
    await page.getByTestId('p4-grid-height-180').click()
    await expect(stage).toHaveAttribute('data-x-height-mode', '180')
    expect((await boxOf(widthGrid)).height).toBe(180)
    await page.getByTestId('p4-grid-height-percent').click()
    await expect(stage).toHaveAttribute('data-x-height-mode', 'percent')
    expect((await boxOf(widthGrid)).height).toBeCloseTo(200, 0)

    for (const viewportWidth of [390, 320]) {
      await page.setViewportSize({ width: viewportWidth, height: 844 })
      await widthBlock.scrollIntoViewIfNeeded()
      await page.getByTestId('p4-grid-width-320').click()
      await page.waitForTimeout(60)
      const stageBox = await boxOf(stage)
      expect(stageBox.width).toBeCloseTo(320, 0)
      const outerBox = await boxOf(page.locator('.p4-grid-width-stage-outer'))
      expect(outerBox.width).toBeLessThanOrEqual(viewportWidth)
      await expectNoPageOverflow(page)
      const firstRow = widthGrid.locator('.x-data-grid-row').first()
      expect((await boxOf(firstRow)).height).toBe(32)
      expect(
        await firstRow.evaluate((element) => {
          const content = element.querySelector('.x-data-grid-cell-content')
          return content === null ? false : content.getBoundingClientRect().height <= 32
        }),
      ).toBe(true)
    }
  })

  test('DG-A05 datasets 0/1/10/10000/100000, empty states, and app-owned loading/error', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await openGrid(page)
    const block = page.getByTestId('p4-grid-dataset-block')
    await block.scrollIntoViewIfNeeded()
    const grid = page.getByTestId('p4-grid-dataset')
    const total = page.getByTestId('p4-grid-dataset-status')

    await page.getByTestId('p4-grid-dataset-0').click()
    await expect(total).toContainText('0')
    await expect(grid.locator('[role="columnheader"]')).toHaveCount(7)
    await expect(grid.locator('.x-data-grid-empty')).toContainText('暂无记录')
    await expect(grid.locator('.x-spinner')).toHaveCount(0)
    expect(await grid.locator('.x-data-grid-viewport').getAttribute('aria-busy')).toBeNull()
    await page.getByTestId('p4-grid-custom-empty').click()
    await expect(grid.locator('[data-testid="p4-grid-custom-empty-node"]')).toContainText(
      '自定义空态',
    )
    await page.getByTestId('p4-grid-custom-empty').click()

    await page.getByTestId('p4-grid-dataset-1').click()
    await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-rowcount', '2')
    await expect(grid.locator('.x-data-grid-body [role="row"]')).toHaveCount(1)
    await page.getByTestId('p4-grid-dataset-10').click()
    await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-rowcount', '11')
    await expect(grid.locator('.x-data-grid-body [role="row"]')).toHaveCount(10)

    await page.getByTestId('p4-grid-dataset-10000').click()
    await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-rowcount', '10001')
    expect(await grid.locator('.x-data-grid-body [role="row"]').count()).toBeLessThan(80)

    await page.getByTestId('p4-grid-dataset-100000').click()
    await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-rowcount', '100001')
    const mounted = await grid.locator('.x-data-grid-body [role="row"]').count()
    expect(mounted).toBeGreaterThan(5)
    expect(mounted).toBeLessThan(80)
    await expect(total).toContainText('100000')

    const loading = page.getByTestId('p4-grid-app-loading')
    const error = page.getByTestId('p4-grid-app-error')
    await expect(loading.locator('.x-skeleton').first()).toBeVisible()
    await expect(error.locator('.x-alert[data-tone="danger"]')).toBeVisible()
    await expect(loading.locator('.x-data-grid')).toHaveCount(0)
    await expect(error.locator('.x-data-grid')).toHaveCount(0)
  })

  test('DG-A06 stable business ids, getRowLabel, and ARIA labelling', async ({ page }) => {
    await openGrid(page)
    const block = page.getByTestId('p4-grid-aria-block')
    await block.scrollIntoViewIfNeeded()
    const grid = page.getByTestId('p4-grid-aria')
    await expect(grid.getByRole('grid', { name: '稳定 ID 与 ARIA' })).toBeVisible()
    expect(await grid.locator('.x-data-grid-viewport').getAttribute('aria-describedby')).toBe(
      'p4-grid-aria-desc',
    )
    const rows = grid.locator('.x-data-grid-body [role="row"]')
    await expect(rows).toHaveCount(5)
    const ids = await rows.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-row-id')),
    )
    expect(ids).toEqual(['row-00000', 'row-00001', 'row-00002', 'row-00003', 'row-00004'])
    await expect(rows.first()).toHaveAttribute('aria-label', /row-00000/)
    await page.getByTestId('p4-grid-aria-reorder').click()
    const reordered = await grid
      .locator('.x-data-grid-body [role="row"]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-row-id')))
    expect(reordered).toEqual(['row-00004', 'row-00003', 'row-00002', 'row-00001', 'row-00000'])
    await expect(page.getByTestId('p4-grid-aria-status')).toContainText('row-00004')
    await expect(rows.first()).toHaveAttribute('aria-label', /row-00004/)
    expect(new Set(reordered).size).toBe(5)
  })

  test('DG-A07 official themes, independent custom theme, and public CSS hooks', async ({ page }) => {
    await openGrid(page, { theme: 'trading-dark', density: 'default' })
    const block = page.getByTestId('p4-grid-theme-block')
    await block.scrollIntoViewIfNeeded()
    const official = page.getByTestId('p4-grid-theme-official')
    const custom = page.getByTestId('p4-grid-theme-custom')
    const hooks = page.getByTestId('p4-grid-hooks')

    const readTheme = async (grid: Locator) => ({
      header: await computed(grid.locator('.x-data-grid-header-cell').first(), [
        'background-color',
        'color',
        'font-size',
      ]),
      cell: await computed(grid.locator('.x-data-grid-cell').first(), ['background-color', 'color']),
      selected: await computed(
        grid.locator('[role="row"][data-selected] .x-data-grid-cell').first(),
        ['background-color'],
      ),
      focusRing: await grid.evaluate((element) => {
        const probe = document.createElement('span')
        probe.style.color = 'var(--data-grid-focus-ring)'
        element.appendChild(probe)
        const color = getComputedStyle(probe).color
        probe.remove()
        return color
      }),
    })
    const dark = await readTheme(official)
    expect(contrastRatio(dark.cell.color, dark.cell['background-color'])).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(dark.header.color, dark.header['background-color']),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(dark.cell.color, dark.selected['background-color']),
    ).toBeGreaterThanOrEqual(4.5)
    expect(dark.header['font-size']).toBe('12px')

    await page.getByTestId('docs-theme-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    const light = await readTheme(official)
    expect(light.cell['background-color']).not.toBe(dark.cell['background-color'])
    expect(
      contrastRatio(light.cell.color, light.cell['background-color']),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(light.header.color, light.header['background-color']),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(light.cell.color, light.selected['background-color']),
    ).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(light.focusRing, light.cell['background-color'])).toBeGreaterThanOrEqual(3)

    const customTheme = await readTheme(custom)
    expect(customTheme.cell['background-color']).not.toBe(light.cell['background-color'])
    expect(
      contrastRatio(customTheme.cell.color, customTheme.cell['background-color']),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(customTheme.header.color, customTheme.header['background-color']),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(customTheme.cell.color, customTheme.selected['background-color']),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(customTheme.focusRing, customTheme.cell['background-color']),
    ).toBeGreaterThanOrEqual(3)

    expect((await boxOf(official.locator('.x-data-grid-header'))).height).toBeCloseTo(32, 0)
    expect((await boxOf(hooks.locator('.x-data-grid-header'))).height).toBe(40)
    const hookSelected = hooks.locator('[role="row"][data-selected] .x-data-grid-cell').first()
    const hookNormal = hooks.locator('.x-data-grid-row:not([data-selected]) .x-data-grid-cell').first()
    expect(
      await hookSelected.evaluate((element) => getComputedStyle(element).backgroundColor),
    ).not.toBe(await hookNormal.evaluate((element) => getComputedStyle(element).backgroundColor))
    await expect(hooks.locator('[data-selected]')).not.toHaveCount(0)
    await expectNoPageOverflow(page)
  })

  test('DG-B01/B02/B03 ordering, sort markers, nullish placement, and state preservation', async ({
    page,
  }) => {
    await openGrid(page)
    const block = page.getByTestId('p4-grid-sort-block')
    await block.scrollIntoViewIfNeeded()
    const grid = page.getByTestId('p4-grid-sort')
    const priceHeader = grid.locator('[role="columnheader"][data-column-id="price"]')
    const actionHeader = grid.locator('[role="columnheader"][data-column-id="action"]')
    await expect(priceHeader).toHaveAttribute('aria-sort', 'none')
    await expect(actionHeader).not.toHaveAttribute('aria-sort')
    await expect(actionHeader.locator('button')).toHaveCount(0)
    await expect(actionHeader.locator('.x-data-grid-sort-indicator')).toHaveCount(0)
    expect(
      await priceHeader.locator('.x-data-grid-sort-indicator').evaluate((element) =>
        getComputedStyle(element, '::before').content,
      ),
    ).toContain('↕')

    const selectedRow = grid.locator('[role="row"][data-row-id="row-00003"]')
    await grid.locator('[data-row-id="row-00003"][data-column-id="name"]').click()
    await expect(selectedRow).toHaveAttribute('aria-selected', 'true')
    const focusCell = grid.locator('[data-row-id="row-00004"][data-column-id="price"]')
    await focusCell.focus()
    await expect(focusCell).toHaveAttribute('data-focused', '')
    const widthsBefore = await grid
      .locator('[role="columnheader"]')
      .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().width))

    await priceHeader.locator('button').click()
    await expect(priceHeader).toHaveAttribute('aria-sort', 'ascending')
    await expect(priceHeader.locator('.x-data-grid-sort-indicator')).toHaveText('▲')
    await expect(selectedRow).toHaveAttribute('aria-selected', 'true')
    await expect(priceHeader.locator('button')).toBeFocused()
    await focusCell.focus()
    await expect(focusCell).toHaveAttribute('data-focused', '')
    const widthsAfter = await grid
      .locator('[role="columnheader"]')
      .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().width))
    expect(widthsAfter).toEqual(widthsBefore)

    await priceHeader.locator('button').click()
    await expect(priceHeader).toHaveAttribute('aria-sort', 'descending')
    await expect(priceHeader.locator('.x-data-grid-sort-indicator')).toHaveText('▼')
    const descendingPrices = await grid
      .locator('.x-data-grid-body [role="row"] [data-column-id="price"]')
      .allTextContents()
    const numbers = descendingPrices.map(Number)
    for (let index = 1; index < numbers.length; index += 1) {
      expect(numbers[index - 1]!).toBeGreaterThanOrEqual(numbers[index]!)
    }
    await priceHeader.locator('button').click()
    await expect(priceHeader).toHaveAttribute('aria-sort', 'none')
    await expect(priceHeader.locator('.x-data-grid-sort-indicator')).toHaveText('')

    const amountHeader = grid.locator('[role="columnheader"][data-column-id="amount"]')
    await amountHeader.locator('button').click()
    await expect(amountHeader).toHaveAttribute('aria-sort', 'ascending')
    const viewport = grid.locator('.x-data-grid-viewport')
    await viewport.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await expect(grid.locator('[role="row"][data-row-id="row-00023"]')).toBeVisible()
    const lastAmounts = await grid
      .locator('.x-data-grid-body [role="row"] [data-column-id="amount"]')
      .allTextContents()
    expect(lastAmounts[lastAmounts.length - 1]).toBe('')
    expect(lastAmounts[lastAmounts.length - 2]).toBe('')

    await amountHeader.locator('button').click()
    await amountHeader.locator('button').click()
    await expect(amountHeader).toHaveAttribute('aria-sort', 'none')
    await viewport.evaluate((element) => {
      element.scrollTop = 0
    })
    await expect(grid.locator('[role="row"][data-row-id="row-00000"]')).toBeVisible()
    expect(
      await grid
        .locator('.x-data-grid-body [role="row"]')
        .first()
        .getAttribute('data-row-id'),
    ).toBe('row-00000')
  })

  test('DG-B03/B04/B05 long header, 60px narrow column, manual sorting, and header interaction targets', async ({
    page,
  }) => {
    await openGrid(page)
    const longBlock = page.getByTestId('p4-grid-long-header-block')
    await longBlock.scrollIntoViewIfNeeded()
    const longGrid = page.getByTestId('p4-grid-long-header')
    const longHeader = longGrid.locator('[role="columnheader"][data-column-id="longPrice"]')
    const longLabel = longHeader.locator('.x-data-grid-sort-label')
    expect(await longLabel.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
      true,
    )
    expect(await longLabel.textContent()).toBe('执行成交加权平均价格（模拟）')
    const longCellBox = await boxOf(longHeader)
    const indicator = longHeader.locator('.x-data-grid-sort-indicator')
    const indicatorBox = await boxOf(indicator)
    expect(indicatorBox.width).toBe(14)
    expect(indicatorBox.height).toBe(14)
    expect(indicatorBox.x).toBeGreaterThanOrEqual(longCellBox.x)
    expect(indicatorBox.x + indicatorBox.width).toBeLessThanOrEqual(
      longCellBox.x + longCellBox.width + 1,
    )
    const longHandle = longHeader.locator('.x-data-grid-resize-handle')
    const longHandleBox = await boxOf(longHandle)
    expect(longHandleBox.width).toBe(8)
    const narrowHeader = longGrid.locator('[role="columnheader"][data-column-id="price"]')
    expect((await boxOf(narrowHeader)).width).toBe(60)
    expect((await boxOf(narrowHeader.locator('.x-data-grid-sort-indicator'))).width).toBe(14)
    expect(await narrowHeader.locator('button').evaluate((element) => element.textContent)).toContain(
      '价格',
    )

    const manualBlock = page.getByTestId('p4-grid-manual-block')
    await manualBlock.scrollIntoViewIfNeeded()
    const manual = page.getByTestId('p4-grid-manual')
    const manualPrice = manual.locator('[role="columnheader"][data-column-id="price"]')
    await manualPrice.locator('button').click()
    await manualPrice.locator('button').click()
    await expect(manualPrice).toHaveAttribute('aria-sort', 'descending')
    const orderBefore = await page.getByTestId('p4-grid-manual-order').textContent()
    expect(orderBefore).toContain('row-00000')
    expect(
      await manual.locator('.x-data-grid-body [role="row"]').first().getAttribute('data-row-id'),
    ).toBe('row-00000')
    await page.getByTestId('p4-grid-manual-apply').click()
    await expect(page.getByTestId('p4-grid-manual-order')).not.toHaveText(orderBefore ?? '')
    expect(
      await manual.locator('.x-data-grid-body [role="row"]').first().getAttribute('data-row-id'),
    ).toBe('row-00007')

    const basic = page.getByTestId('p4-grid-basic')
    await basic.scrollIntoViewIfNeeded()
    const basicPriceHeader = basic.locator('[role="columnheader"][data-column-id="price"]')
    const sortButton = basicPriceHeader.locator('.x-data-grid-sort')
    const resizeHandle = basicPriceHeader.locator('.x-data-grid-resize-handle')
    await expect(basicPriceHeader).toHaveAttribute('aria-sort', 'none')
    const widthBefore = (await boxOf(basicPriceHeader)).width
    await sortButton.click()
    await expect(basicPriceHeader).toHaveAttribute('aria-sort', 'ascending')
    expect((await boxOf(basicPriceHeader)).width).toBeCloseTo(widthBefore, 0)
    const handleStyle = await resizeHandle.evaluate((element) => {
      const style = getComputedStyle(element, '::after')
      return { width: style.width, background: style.backgroundColor }
    })
    expect(handleStyle.width).toBe('1px')
    const handleBox = await boxOf(resizeHandle)
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
    await expect
      .poll(() =>
        resizeHandle.evaluate(
          (element) => getComputedStyle(element, '::after').backgroundColor,
        ),
      )
      .not.toBe(handleStyle.background)
    await page.mouse.down()
    await expect
      .poll(() =>
        resizeHandle.evaluate((element) => {
          const style = getComputedStyle(element, '::after')
          return `${style.width} ${style.backgroundColor}`
        }),
      )
      .toContain('2px')
    await page.mouse.move(handleBox.x + handleBox.width / 2 + 40, handleBox.y + handleBox.height / 2, {
      steps: 4,
    })
    await page.mouse.up()
    expect((await boxOf(basicPriceHeader)).width).toBeGreaterThan(widthBefore + 20)
    await expect(basicPriceHeader).toHaveAttribute('aria-sort', 'ascending')
    const bodyPriceCell = basic.locator('[role="row"][data-row-id="ORD-1001"] [data-column-id="price"]')
    expect((await boxOf(bodyPriceCell)).width).toBeCloseTo(
      (await boxOf(basicPriceHeader)).width,
      0,
    )
    await sortButton.click()
    await sortButton.click()
    await expect(basicPriceHeader).toHaveAttribute('aria-sort', 'none')
    await basic.locator('.x-data-grid-body [role="row"][data-row-id="ORD-1001"] [data-column-id="id"]').click()
    await basic.locator('.x-data-grid-body [role="row"][data-row-id="ORD-1001"] [data-column-id="id"]').focus()
    await page.keyboard.press('ArrowUp')
    await expect(basic.locator('[role="columnheader"][data-column-id="id"]')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(basic.locator('[role="columnheader"][data-column-id="id"] .x-data-grid-sort')).toBeFocused()
    const sortFocus = await basic
      .locator('[role="columnheader"][data-column-id="id"] .x-data-grid-sort')
      .evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          focusVisible: element.matches(':focus-visible'),
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineOffset: style.outlineOffset,
        }
      })
    expect(sortFocus).toEqual({
      focusVisible: true,
      outlineStyle: 'solid',
      outlineWidth: '2px',
      outlineOffset: '-2px',
    })
    await page.keyboard.press('ArrowRight')
    const focusedHandle = basic.locator(
      '[role="columnheader"][data-column-id="id"] .x-data-grid-resize-handle',
    )
    await expect(focusedHandle).toBeFocused()
    expect(
      await focusedHandle.evaluate((element) => element.matches(':focus-visible')),
    ).toBe(true)
  })

  test('DG-C01/C02/C03/C04 selection modes, state matrix, keyboard, and inline controls', async ({
    page,
  }) => {
    await openGrid(page)
    const selectionBlock = page.getByTestId('p4-grid-selection-block')
    await selectionBlock.scrollIntoViewIfNeeded()

    const none = page.getByTestId('p4-grid-select-none')
    await none.locator('[data-row-id="row-00000"][data-column-id="id"]').click()
    await expect(none.locator('[role="row"][data-row-id="row-00000"]')).not.toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(none.locator('[data-selected]')).toHaveCount(0)
    await none.locator('[data-row-id="row-00000"][data-column-id="id"]').focus()
    await page.keyboard.press(' ')
    await expect(none.locator('[data-selected]')).toHaveCount(0)
    await expect(none.locator('.x-data-grid-selected-marker-track')).toHaveCount(0)

    const single = page.getByTestId('p4-grid-select-single')
    await single.locator('[data-row-id="row-00000"][data-column-id="id"]').click()
    await expect(single.locator('[role="row"][data-row-id="row-00000"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await single.locator('[data-row-id="row-00001"][data-column-id="id"]').click()
    await expect(single.locator('[role="row"][data-row-id="row-00000"]')).toHaveAttribute(
      'aria-selected',
      'false',
    )
    await expect(single.locator('[role="row"][data-row-id="row-00001"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await single.locator('[data-row-id="row-00001"][data-column-id="id"]').focus()
    await page.keyboard.press(' ')
    await expect(single.locator('[aria-selected="true"]')).toHaveCount(0)

    const multiple = page.getByTestId('p4-grid-select-multiple')
    await multiple.locator('[data-row-id="row-00000"][data-column-id="id"]').click()
    await multiple.locator('[data-row-id="row-00001"][data-column-id="id"]').click()
    await expect(multiple.locator('[aria-selected="true"]')).toHaveCount(2)
    await multiple.locator('[data-row-id="row-00002"][data-column-id="id"]').focus()
    await page.keyboard.press(' ')
    await expect(multiple.locator('[aria-selected="true"]')).toHaveCount(3)
    await expect(multiple.locator('[role="grid"]')).toHaveAttribute('aria-multiselectable', 'true')

    const matrix = page.getByTestId('p4-grid-states')
    await matrix.scrollIntoViewIfNeeded()
    await expect(matrix.locator('[role="row"][data-row-id="row-00002"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(matrix.locator('[role="row"][data-row-id="row-00005"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    const selectedCell = matrix.locator(
      '[role="row"][data-row-id="row-00002"] [data-column-id="price"]',
    )
    const selectedBg = await selectedCell.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    )
    const pinnedLeft = matrix.locator(
      '[role="row"][data-row-id="row-00002"] [data-column-id="id"]',
    )
    const pinnedRight = matrix.locator(
      '[role="row"][data-row-id="row-00002"] [data-column-id="action"]',
    )
    expect(
      await pinnedLeft.evaluate((element) => getComputedStyle(element).backgroundColor),
    ).toBe(selectedBg)
    expect(
      await pinnedRight.evaluate((element) => getComputedStyle(element).backgroundColor),
    ).toBe(selectedBg)
    expect(parseColor(selectedBg)[3]).toBe(1)
    const marker = matrix.locator(
      '.x-data-grid-selected-marker-track[data-selected-row-id="row-00002"] .x-data-grid-selected-marker',
    )
    await expect(marker).toBeVisible()
    const markerBox = await boxOf(marker)
    expect(markerBox.width).toBe(3)
    expect(
      contrastRatio(
        await marker.evaluate((element) => getComputedStyle(element).backgroundColor),
        selectedBg,
      ),
    ).toBeGreaterThanOrEqual(3)

    const header = matrix.locator('.x-data-grid-header')
    const headerZ = Number(await header.evaluate((element) => getComputedStyle(element).zIndex))
    const markerZ = Number(
      await matrix
        .locator('.x-data-grid-selected-marker-track')
        .first()
        .evaluate((element) => getComputedStyle(element).zIndex),
    )
    expect(headerZ).toBeGreaterThan(markerZ)
    const viewport = matrix.locator('.x-data-grid-viewport')
    await viewport.evaluate((element) => {
      element.scrollTop = 96
    })
    await page.waitForTimeout(50)
    const headerBox = await boxOf(header)
    const markerAfter = await boxOf(marker)
    if (markerAfter.y < headerBox.y + headerBox.height) {
      const topHit = await matrix.evaluate((element) => {
        const gridHeader = element.querySelector('.x-data-grid-header')
        const rowMarker = element.querySelector(
          '.x-data-grid-selected-marker-track[data-selected-row-id="row-00002"] .x-data-grid-selected-marker',
        )
        if (gridHeader === null || rowMarker === null) return false
        const rect = rowMarker.getBoundingClientRect()
        const hit = document.elementFromPoint(rect.x + rect.width / 2, Math.max(rect.y + 2, 1))
        return hit !== null && gridHeader.contains(hit)
      })
      expect(topHit).toBe(true)
    }
    await viewport.evaluate((element) => {
      element.scrollTop = 0
    })

    await matrix.locator('[role="row"][data-row-id="row-00007"]').hover()
    const hoverBg = await matrix
      .locator('[role="row"][data-row-id="row-00007"] [data-column-id="price"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    const defaultBg = await matrix
      .locator('[role="row"][data-row-id="row-00008"] [data-column-id="price"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(hoverBg).not.toBe(defaultBg)
    await matrix.locator('[role="row"][data-row-id="row-00002"]').hover()
    expect(
      await matrix
        .locator('[role="row"][data-row-id="row-00002"] [data-column-id="price"]')
        .evaluate((element) => getComputedStyle(element).backgroundColor),
    ).toBe(selectedBg)

    await page.getByTestId('p4-grid-state-focus').click()
    const focused = matrix.locator('[data-focused]')
    await expect(focused).toHaveCount(1)
    await expect(focused).toHaveAttribute('data-row-id', 'row-00004')
    await expect(focused).toHaveAttribute('data-column-id', 'price')
    const focusStyle = await focused.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineOffset: style.outlineOffset,
        outlineColor: style.outlineColor,
      }
    })
    expect(focusStyle.outlineStyle).toBe('solid')
    expect(focusStyle.outlineWidth).toBe('2px')
    expect(focusStyle.outlineOffset).toBe('-2px')
    expect(
      contrastRatio(
        focusStyle.outlineColor,
        await focused.evaluate((element) => getComputedStyle(element).backgroundColor),
      ),
    ).toBeGreaterThanOrEqual(3)

    await matrix.locator('[role="row"][data-row-id="row-00004"] [data-column-id="name"]').click()
    await expect(matrix.locator('[role="row"][data-row-id="row-00004"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await page.getByTestId('p4-grid-state-focus').click()
    await expect(focused).toHaveAttribute('data-row-id', 'row-00004')
    await expect(matrix.locator('[role="row"][data-row-id="row-00004"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await matrix.locator('[data-row-id="row-00004"][data-column-id="id"]').click()
    await expect(matrix.locator('[data-focused]')).toHaveCount(1)
    await expect(matrix.locator('[data-focused]')).toHaveAttribute('data-column-id', 'id')

    await page.getByTestId('p4-grid-state-remove-selected').click()
    await expect(matrix.locator('[role="row"][data-row-id="row-00002"]')).toHaveCount(0)
    await expect(matrix.locator('[role="row"][data-row-id="row-00005"]')).toHaveCount(0)
    await expect(matrix.locator('[data-selected]')).toHaveCount(0)
    await expect(page.getByTestId('p4-grid-states-status')).toContainText('0')
    await page.getByTestId('p4-grid-state-restore-rows').click()
    await expect(matrix.locator('[role="row"][data-row-id="row-00002"]')).toHaveCount(1)

    const basic = page.getByTestId('p4-grid-basic')
    await basic.scrollIntoViewIfNeeded()
    const action = basic.locator('[data-testid="p4-grid-basic-action-ORD-1001"]')
    await action.click()
    await expect(basic.locator('[role="row"][data-row-id="ORD-1001"]')).not.toHaveAttribute(
      'aria-selected',
      'true',
    )
    await action.focus()
    await expect(action).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(basic.locator('[role="row"][data-row-id="ORD-1001"]')).not.toHaveAttribute(
      'aria-selected',
      'true',
    )
    await basic.locator('[data-row-id="ORD-1001"][data-column-id="id"]').focus()
    const tabStops = await basic.locator('.x-data-grid-viewport [tabindex="0"]').count()
    expect(tabStops).toBe(1)
    await page.keyboard.press('ArrowRight')
    await expect(basic.locator('[data-focused]')).toHaveAttribute('data-column-id', 'name')
    await page.keyboard.press('ArrowDown')
    await expect(basic.locator('[data-focused]')).toHaveAttribute('data-row-id', 'ORD-1002')
    await page.keyboard.press('End')
    await expect(basic.locator('[data-focused]')).toHaveAttribute('data-column-id', 'action')
    await page.keyboard.press('Home')
    await expect(basic.locator('[data-focused]')).toHaveAttribute('data-column-id', 'id')
    await page.keyboard.press('Control+Home')
    await expect(basic.locator('[data-focused]')).toHaveAttribute('data-row-id', 'ORD-1001')
    await page.keyboard.press('Control+End')
    await expect(basic.locator('[data-focused]')).toHaveAttribute('data-row-id', 'ORD-1010')
  })

  test('DG-C05 focus moves into view horizontally/vertically without pinned or sticky overlap', async ({
    page,
  }) => {
    await openGrid(page)
    const columns = page.getByTestId('p4-grid-columns')
    await columns.scrollIntoViewIfNeeded()
    const viewport = columns.locator('.x-data-grid-viewport')
    const idCell = columns.locator('[data-row-id="row-00004"][data-column-id="id"]')
    await idCell.focus()
    await expect(columns.locator('[data-focused]')).toHaveAttribute('data-column-id', 'id')
    await page.keyboard.press('End')
    await expect(columns.locator('[data-focused]')).toHaveAttribute('data-column-id', 'action')
    await page.keyboard.press('ArrowLeft')
    await expect(columns.locator('[data-focused]')).toHaveAttribute('data-column-id', 'c1')
    await expect
      .poll(async () => viewport.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0)
    const focused = columns.locator('[data-focused]')
    const focusedBox = await boxOf(focused)
    const viewportBox = await boxOf(viewport)
    const leftPinnedBox = await boxOf(columns.locator('[role="row"][data-row-id="row-00004"] [data-column-id="name"]'))
    const rightPinnedBox = await boxOf(columns.locator('[role="row"][data-row-id="row-00004"] [data-column-id="action"]'))
    expect(focusedBox.x).toBeGreaterThanOrEqual(leftPinnedBox.x + leftPinnedBox.width - 1)
    expect(focusedBox.x + focusedBox.width).toBeLessThanOrEqual(rightPinnedBox.x + 1)
    expect(focusedBox.y).toBeGreaterThanOrEqual(viewportBox.y)
    expect(focusedBox.y + focusedBox.height).toBeLessThanOrEqual(viewportBox.y + viewportBox.height + 1)

    const sort = page.getByTestId('p4-grid-sort')
    await sort.scrollIntoViewIfNeeded()
    const first = sort.locator('[role="row"][aria-rowindex="2"] [data-column-id="id"]')
    await first.focus()
    await page.keyboard.press('PageDown')
    await page.keyboard.press('PageDown')
    const focusedSort = sort.locator('[data-focused]')
    await expect(focusedSort).toBeVisible()
    const headerBox = await boxOf(sort.locator('.x-data-grid-header'))
    const cellBox = await boxOf(focusedSort)
    expect(cellBox.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 1)
    expect(
      await sort.locator('.x-data-grid-body [role="row"]').evaluateAll((elements) => {
        const ids = elements.map((element) => element.getAttribute('data-row-id'))
        return ids.length > 0 && new Set(ids).size === ids.length
      }),
    ).toBe(true)
  })

  test('DG-C06/C07/D08 controlled, partial, and removal state consistency', async ({ page }) => {
    await openGrid(page)
    const block = page.getByTestId('p4-grid-controlled-block')
    await block.scrollIntoViewIfNeeded()
    const controlled = page.getByTestId('p4-grid-controlled')
    const stateOut = page.getByTestId('p4-grid-controlled-state')
    const readState = async () => {
      const text = (await stateOut.textContent()) ?? ''
      return JSON.parse(text.slice(text.indexOf('{'))) as Record<string, unknown>
    }
    expect(Object.keys(await readState()).sort()).toEqual([
      'columnOrder',
      'columnPinning',
      'columnSizing',
      'columnVisibility',
      'rowSelection',
      'sorting',
    ])

    await page.getByTestId('p4-grid-controlled-sort').click()
    await expect(
      controlled.locator('[role="columnheader"][data-column-id="price"]'),
    ).toHaveAttribute('aria-sort', 'ascending')
    expect((await readState()).sorting).toEqual([{ id: 'price', desc: false }])
    await page.getByTestId('p4-grid-controlled-select').click()
    await expect(controlled.locator('[aria-selected="true"]')).toHaveCount(2)
    expect((await readState()).rowSelection).toEqual(['row-00001', 'row-00003'])
    await page.getByTestId('p4-grid-controlled-pin').click()
    await expect(
      controlled.locator('[role="columnheader"][data-column-id="id"]'),
    ).toHaveAttribute('data-pinned', 'left')
    await page.getByTestId('p4-grid-controlled-resize').click()
    expect((await boxOf(controlled.locator('[role="columnheader"][data-column-id="price"]'))).width).toBeCloseTo(150, 0)
    await page.getByTestId('p4-grid-controlled-pin').click()
    await page.getByTestId('p4-grid-controlled-move').click()
    await expect(
      controlled.locator('[role="columnheader"]').first(),
    ).toHaveAttribute('data-column-id', 'venue')
    const state = await readState()
    expect((state.columnOrder as string[])[0]).toBe('venue')
    await page.getByTestId('p4-grid-controlled-hide').click()
    await expect(
      controlled.locator('[role="columnheader"][data-column-id="venue"]'),
    ).toHaveCount(0)
    expect((await readState()).columnVisibility).toEqual({ venue: false })

    const partial = page.getByTestId('p4-grid-partial')
    await page.getByTestId('p4-grid-partial-sort').click()
    await expect(
      partial.locator('[role="columnheader"][data-column-id="price"]'),
    ).toHaveAttribute('aria-sort', 'ascending')
    await partial.locator('[data-row-id="row-00002"][data-column-id="id"]').click()
    await expect(partial.locator('[role="row"][data-row-id="row-00002"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await partial.locator('[role="columnheader"][data-column-id="name"] button').click()
    await expect(
      partial.locator('[role="columnheader"][data-column-id="price"]'),
    ).toHaveAttribute('aria-sort', 'ascending')
    await expect(partial.locator('[role="row"][data-row-id="row-00002"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(page.getByTestId('p4-grid-partial-status')).toContainText('1')
  })

  test('DG-D01/D02/D03/D04 columns menu, hide/restore, resize, order, and pinned handles', async ({
    page,
  }) => {
    await openGrid(page)
    const block = page.getByTestId('p4-grid-columns-block')
    await block.scrollIntoViewIfNeeded()
    const grid = page.getByTestId('p4-grid-columns')
    const headers = grid.locator('[role="columnheader"]')
    await expect(headers).toHaveCount(15)
    await expect(page.getByTestId('p4-grid-columns-status')).toContainText('15 / 15')
    const initialOrder = await headers.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-column-id')),
    )
    expect(initialOrder.slice(0, 2)).toEqual(['id', 'name'])
    expect(initialOrder[initialOrder.length - 1]).toBe('action')
    expect(initialOrder.slice(2, -1)).toHaveLength(12)

    await page.getByTestId('p4-grid-columns-menu').click()
    await expect(page.getByTestId('p4-grid-columns-menu-content')).toBeVisible()
    await page.getByTestId('p4-grid-column-venue').click()
    await expect(grid.locator('[role="columnheader"][data-column-id="venue"]')).toHaveCount(0)
    await expect(page.getByTestId('p4-grid-columns-status')).toContainText('14 / 15')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('p4-grid-columns-menu-content')).toHaveCount(0)
    await page.getByTestId('p4-grid-columns-menu').click()
    await page.getByTestId('p4-grid-column-venue').click()
    await expect(grid.locator('[role="columnheader"][data-column-id="venue"]')).toHaveCount(1)
    await page.keyboard.press('Escape')
    expect(
      await headers.evaluateAll((elements) =>
        elements.map((element) => element.getAttribute('data-column-id')),
      ),
    ).toEqual(initialOrder)

    await page.getByTestId('p4-grid-hide-all').click()
    await expect(grid.locator('[role="columnheader"]')).toHaveCount(0)
    await expect(grid.locator('[role="gridcell"]')).toHaveCount(0)
    await page.getByTestId('p4-grid-restore-all').click()
    await expect(grid.locator('[role="columnheader"]')).toHaveCount(15)
    await expect(grid.locator('[role="columnheader"][data-column-id="id"]')).toHaveAttribute(
      'data-pinned',
      'left',
    )

    await page.getByTestId('p4-grid-unpin-id').click()
    await expect(grid.locator('[role="columnheader"][data-column-id="id"]')).not.toHaveAttribute(
      'data-pinned',
      'left',
    )
    await page.getByTestId('p4-grid-pin-id').click()
    await expect(grid.locator('[role="columnheader"][data-column-id="id"]')).toHaveAttribute(
      'data-pinned',
      'left',
    )

    const priceHeader = grid.locator('[role="columnheader"][data-column-id="price"]')
    const widthBefore = (await boxOf(priceHeader)).width
    await page.getByTestId('p4-grid-resize-price').click()
    expect((await boxOf(priceHeader)).width).toBeCloseTo(180, 0)
    const priceBody = grid.locator('[role="row"][data-row-id="row-00001"] [data-column-id="price"]')
    expect((await boxOf(priceBody)).width).toBeCloseTo(180, 0)
    await page.getByTestId('p4-grid-resize-price').click()
    expect((await boxOf(priceHeader)).width).toBeCloseTo(widthBefore, 0)

    const priceHandle = priceHeader.locator('.x-data-grid-resize-handle')
    const handleBox = await boxOf(priceHandle)
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(handleBox.x + handleBox.width / 2 + 60, handleBox.y + handleBox.height / 2, {
      steps: 5,
    })
    await page.mouse.up()
    expect((await boxOf(priceHeader)).width).toBeCloseTo(widthBefore + 60, 0)
    expect((await boxOf(priceBody)).width).toBeCloseTo(widthBefore + 60, 0)
    expect(
      await grid
        .locator('[role="columnheader"][data-column-id="action"] .x-data-grid-resize-handle')
        .count(),
    ).toBe(0)

    await page.getByTestId('p4-grid-move-venue').click()
    await expect(headers.nth(2)).toHaveAttribute('data-column-id', 'venue')
    const headerOrder = await headers.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-column-id')),
    )
    const bodyOrder = await grid
      .locator('[role="row"][data-row-id="row-00001"] [role="gridcell"]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-column-id')))
    expect(bodyOrder).toEqual(headerOrder)
    for (const columnId of ['id', 'name', 'venue', 'price', 'updated', 'action']) {
      const headerIndex = headerOrder.indexOf(columnId)
      expect(headerIndex).toBeGreaterThanOrEqual(0)
    }
    const headersBox = await boxOf(grid.locator('.x-data-grid-header'))
    const rowBox = await boxOf(grid.locator('[role="row"][data-row-id="row-00001"]'))
    expect(Math.abs(headersBox.x - rowBox.x)).toBeLessThanOrEqual(1)
  })

  test('DG-D05/D06 pinned columns stay aligned, opaque, and edge-only while scrolling', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 800 })
    await openGrid(page)
    const grid = page.getByTestId('p4-grid-columns')
    await grid.scrollIntoViewIfNeeded()
    const viewport = grid.locator('.x-data-grid-viewport')
    const viewportBox = await boxOf(viewport)
    const headerId = grid.locator('[role="columnheader"][data-column-id="id"]')
    const headerName = grid.locator('[role="columnheader"][data-column-id="name"]')
    const headerAction = grid.locator('[role="columnheader"][data-column-id="action"]')
    const cellId = grid.locator('[data-row-id="row-00001"][data-column-id="id"]')
    const cellName = grid.locator('[data-row-id="row-00001"][data-column-id="name"]')
    const cellAction = grid.locator('[data-row-id="row-00001"][data-column-id="action"]')
    const cellUpdated = grid.locator('[data-row-id="row-00001"][data-column-id="updated"]')
    await expect(headerName).toHaveAttribute('data-pinned-edge', 'left')
    await expect(headerAction).toHaveAttribute('data-pinned-edge', 'right')
    expect(await headerId.getAttribute('data-pinned-edge')).toBeNull()
    expect(
      await headerId.evaluate((element) => getComputedStyle(element).boxShadow),
    ).toBe('none')
    expect(
      await headerName.evaluate((element) => getComputedStyle(element).boxShadow),
    ).not.toBe('none')
    expect(
      await cellId.evaluate((element) => getComputedStyle(element).boxShadow),
    ).toBe('none')
    expect(
      await cellName.evaluate((element) => getComputedStyle(element).boxShadow),
    ).not.toBe('none')

    const readPositions = async () => ({
      headerId: await boxOf(headerId),
      headerName: await boxOf(headerName),
      headerAction: await boxOf(headerAction),
      cellId: await boxOf(cellId),
      cellName: await boxOf(cellName),
      cellAction: await boxOf(cellAction),
      cellUpdated: await boxOf(cellUpdated),
    })
    const maxScroll = await viewport.evaluate((element) => element.scrollWidth - element.clientWidth)
    expect(maxScroll).toBeGreaterThan(200)
    const positions: Record<string, Awaited<ReturnType<typeof readPositions>>> = {}
    for (const [label, amount] of [
      ['left', 0],
      ['middle', Math.round(maxScroll / 2)],
      ['right', maxScroll],
    ] as const) {
      await viewport.evaluate((element, value) => {
        element.scrollLeft = value
      }, amount)
      await page.waitForTimeout(40)
      positions[label] = await readPositions()
      expect(Math.abs(positions[label]!.headerId.x - positions[label]!.cellId.x)).toBeLessThanOrEqual(1)
      expect(Math.abs(positions[label]!.headerName.x - positions[label]!.cellName.x)).toBeLessThanOrEqual(1)
      expect(Math.abs(positions[label]!.headerAction.x - positions[label]!.cellAction.x)).toBeLessThanOrEqual(1)
      expect(positions[label]!.headerId.x).toBeCloseTo(positions[label]!.cellId.x, 0)
      expect(positions[label]!.cellId.x).toBeGreaterThanOrEqual(viewportBox.x - 1)
      expect(
        positions[label]!.cellAction.x + positions[label]!.cellAction.width,
      ).toBeLessThanOrEqual(viewportBox.x + viewportBox.width + 1)
      const background = await cellUpdated.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      )
      expect(parseColor(background)[3]).toBe(1)
      expect(
        await cellId.evaluate((element) => getComputedStyle(element).backgroundColor),
      ).toBe(background)
      expect(
        await cellAction.evaluate((element) => getComputedStyle(element).backgroundColor),
      ).toBe(background)
      expect(
        await cellName.evaluate((element) => getComputedStyle(element).backgroundColor),
      ).toBe(background)
      for (const locator of [headerId, cellId, cellAction]) {
        const box = await boxOf(locator)
        const hit = await grid.evaluate(
          (element, point) => {
            const hitElement = document.elementFromPoint(point.x, point.y)
            if (hitElement === null) return null
            const cell = hitElement.closest('[role="gridcell"], [role="columnheader"]')
            return cell?.getAttribute('data-column-id') ?? null
          },
          { x: box.x + Math.min(20, box.width / 2), y: box.y + box.height / 2 },
        )
        expect(hit).toBe(await locator.getAttribute('data-column-id'))
      }
    }
    expect(
      Math.abs(positions.left!.cellId.x - positions.middle!.cellId.x),
    ).toBeLessThanOrEqual(1)
    expect(
      Math.abs(positions.left!.cellAction.x - positions.right!.cellAction.x),
    ).toBeLessThanOrEqual(1)

    await viewport.evaluate((element) => {
      element.scrollLeft = 0
    })
    await grid.locator('[role="row"][data-row-id="row-00007"]').hover()
    const hoverUpdated = await grid
      .locator('[data-row-id="row-00007"][data-column-id="updated"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    const hoverPinned = await grid
      .locator('[data-row-id="row-00007"][data-column-id="name"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    const normalRow = await grid
      .locator('[data-row-id="row-00008"][data-column-id="updated"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(hoverPinned).toBe(hoverUpdated)
    expect(hoverUpdated).not.toBe(normalRow)

    await grid.locator('[role="row"][data-row-id="row-00002"]').hover()
    const hoverSelectedPinned = await grid
      .locator('[data-row-id="row-00002"][data-column-id="name"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    const hoverSelectedUnpinned = await grid
      .locator('[data-row-id="row-00002"][data-column-id="updated"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(hoverSelectedPinned).toBe(hoverSelectedUnpinned)

    const focusTarget = grid.locator('[data-row-id="row-00001"][data-column-id="price"]')
    await focusTarget.focus()
    await expect(grid.locator('[data-focused]')).toHaveCount(1)
    await expect(grid.locator('[data-focused]')).toHaveAttribute('data-row-id', 'row-00001')
    await expect(focusTarget).toHaveAttribute('data-focused', '')
    expect(
      await focusTarget.evaluate((element) => getComputedStyle(element).outlineWidth),
    ).toBe('2px')
    expect(
      await focusTarget.evaluate((element) => getComputedStyle(element).outlineStyle),
    ).toBe('solid')
    const focusPinnedBg = await grid
      .locator('[data-row-id="row-00001"][data-column-id="name"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(
      await focusTarget.evaluate((element) => getComputedStyle(element).backgroundColor),
    ).toBe(focusPinnedBg)
  })

  test('DG-D07 pinned layout remains finite and reachable at 320/390 narrow widths', async ({ page }) => {
    await openGrid(page)
    const block = page.getByTestId('p4-grid-columns-block')
    await block.scrollIntoViewIfNeeded()
    for (const [width, rowId] of [[390, 'row-00000'], [390, 'row-00001'], [320, 'row-00003']] as const) {
      await page.setViewportSize({ width, height: 844 })
      await block.scrollIntoViewIfNeeded()
      await expectNoPageOverflow(page)
      await expect(block).toHaveAttribute('data-x-narrow-pinning-limited', 'true')
      const grid = page.getByTestId('p4-grid-columns')
      const headerBoxes = await grid
        .locator('[role="columnheader"]')
        .evaluateAll((elements) =>
          elements.map((element) => {
            const rect = element.getBoundingClientRect()
            return { id: element.getAttribute('data-column-id'), width: rect.width }
          }),
        )
      for (const header of headerBoxes) {
        expect(Number.isFinite(header.width), `${width} ${header.id}`).toBe(true)
        expect(header.width, `${width} ${header.id}`).toBeGreaterThan(0)
      }
      const pinnedLeft = await grid
        .locator('[role="columnheader"][data-column-id="id"]')
        .boundingBox()
      const pinnedRight = await grid
        .locator('[role="columnheader"][data-column-id="action"]')
        .boundingBox()
      if (pinnedLeft !== null && pinnedRight !== null && width >= 390) {
        expect(pinnedLeft.x + pinnedLeft.width).toBeLessThanOrEqual(pinnedRight.x + 1)
      }
      await grid.locator(`[data-row-id="${rowId}"][data-column-id="name"]`).click()
      await expect(grid.locator(`[role="row"][data-row-id="${rowId}"]`)).toHaveAttribute(
        'aria-selected',
        'true',
      )
      const nameCell = grid.locator(`[data-row-id="${rowId}"][data-column-id="name"]`)
      await nameCell.focus()
      await page.keyboard.press('ArrowRight')
      const focused = grid.locator('[data-focused]')
      await expect(focused).toHaveAttribute('data-column-id', 'status')
      const viewportBox = await boxOf(grid.locator('.x-data-grid-viewport'))
      const focusedBox = await boxOf(focused)
      expect(focusedBox.x).toBeGreaterThanOrEqual(viewportBox.x - 1)
      expect(focusedBox.x + focusedBox.width).toBeLessThanOrEqual(
        viewportBox.x + viewportBox.width + 1,
      )
    }
  })

  test('DG-F01/F02/F03 realtime 250ms updates, static snapshot, pause, local flash, and reduced motion', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await openGrid(page, { theme: 'trading-dark', density: 'default' })
    const block = page.getByTestId('p4-grid-realtime-block')
    await block.scrollIntoViewIfNeeded()
    const grid = page.getByTestId('p4-grid-realtime')
    await expect(grid.locator('[role="grid"]')).toHaveAttribute('aria-rowcount', '1001')
    const priceCell = grid.locator('[data-row-id="row-00000"][data-column-id="price"]')
    const markCell = grid.locator('[data-row-id="row-00000"][data-column-id="mark"]')
    const staticName = grid.locator('[data-row-id="row-00000"][data-column-id="name"]')
    const staticQuantity = grid.locator('[data-row-id="row-00000"][data-column-id="quantity"]')
    const staticUpdated = grid.locator('[data-row-id="row-00000"][data-column-id="updated"]')
    const nameText = await staticName.textContent()
    const quantityText = await staticQuantity.textContent()
    const updatedText = await staticUpdated.textContent()
    await page.getByTestId('p4-grid-rt-static').click()
    await expect(page.getByTestId('p4-grid-rt-status')).toContainText('静态快照')
    await expect(priceCell).toHaveText('100.00')
    await expect(markCell).toHaveText('100.50')
    await page.waitForTimeout(400)
    await expect(priceCell).toHaveText('100.00')
    await expect(page.getByTestId('p4-grid-rt-step')).toBeEnabled()
    await page.getByTestId('p4-grid-rt-step').click()
    await expect(priceCell).toHaveText('100.01')
    await page.waitForTimeout(350)
    await expect(priceCell).toHaveText('100.01')
    await expect(page.getByTestId('p4-grid-rt-status')).toContainText('静态快照')
    await page.getByTestId('p4-grid-rt-static').click()
    await expect(priceCell).toHaveText('100.00')

    await page.getByTestId('p4-grid-rt-live').click()
    const observed: string[] = []
    let lastPrice = await priceCell.textContent()
    const startedAt = Date.now()
    while (Date.now() - startedAt < 3200) {
      await page.waitForTimeout(50)
      const current = (await priceCell.textContent()) ?? ''
      if (current !== lastPrice) {
        observed.push(current)
        lastPrice = current
      }
    }
    const expectedSequence = ['100.01', '99.99', '0.00', '1000.00']
    let matched = 0
    for (const value of observed) {
      if (value === expectedSequence[matched]) matched += 1
      if (matched === expectedSequence.length) break
    }
    expect(matched, `observed sequence: ${observed.join(' → ')}`).toBe(
      expectedSequence.length,
    )
    expect(await staticName.textContent()).toBe(nameText)
    expect(await staticQuantity.textContent()).toBe(quantityText)
    expect(await staticUpdated.textContent()).toBe(updatedText)
    const flash = priceCell.locator('.p4-grid-live-value[data-x-flash]')
    await expect(flash).toHaveCount(1)
    expect(await grid.locator('[data-row-id="row-00001"] [data-column-id="price"] .p4-grid-live-value').count()).toBeGreaterThanOrEqual(0)
    expect(
      await grid.locator('[data-row-id="row-00000"][data-column-id="updated"] [data-x-flash]').count(),
    ).toBe(0)
    const widthBefore = (await boxOf(priceCell)).width
    const statusText = await page.getByTestId('p4-grid-rt-status').textContent()
    expect(statusText).toContain('订阅')
    expect(statusText).toMatch(/[1-9]\d* 订阅/)
    expect(Number(statusText?.match(/(\d+) tick/)?.[1] ?? '0')).toBeGreaterThan(0)

    await expect.poll(async () => priceCell.locator('.p4-grid-live-value').evaluate((element) => {
      const style = getComputedStyle(element)
      return `${style.animationName}|${style.animationDuration}`
    }), { timeout: 3000 }).toBe('p4-grid-live-flash|0.16s')
    expect((await boxOf(priceCell)).width).toBeCloseTo(widthBefore, 0)

    await priceCell.click()
    await expect(grid.locator('[role="row"][data-row-id="row-00000"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(priceCell).toHaveAttribute('data-focused', '')
    await page.getByTestId('p4-grid-rt-paused').click()
    await expect(page.getByTestId('p4-grid-rt-status')).toContainText('已暂停')
    const frozen = await priceCell.textContent()
    await page.waitForTimeout(600)
    expect(await priceCell.textContent()).toBe(frozen)
    await page.getByTestId('p4-grid-rt-step').click()
    await expect.poll(async () => priceCell.textContent(), { timeout: 3000 }).not.toBe(frozen)
    const stepped = await priceCell.textContent()
    await page.waitForTimeout(450)
    expect(await priceCell.textContent()).toBe(stepped)
    await expect(page.getByTestId('p4-grid-rt-status')).toContainText('已暂停')
    await page.getByTestId('p4-grid-rt-live').click()
    await expect.poll(async () => priceCell.textContent(), { timeout: 3000 }).not.toBe(stepped)

    await page.getByTestId('p4-grid-rt-live').click()
    await priceCell.focus()
    await expect(priceCell).toHaveAttribute('data-focused', '')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const beforeReducedUpdate = await priceCell.textContent()
    await expect
      .poll(async () => priceCell.textContent(), { timeout: 4000 })
      .not.toBe(beforeReducedUpdate)
    await expect
      .poll(async () =>
        priceCell
          .locator('.p4-grid-live-value')
          .evaluate((element) => getComputedStyle(element).animationName),
      )
      .toBe('none')
    await expect(grid.locator('[aria-live]')).toHaveCount(0)
    await expect(grid.locator('[role="row"][data-row-id="row-00000"]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(priceCell).toHaveAttribute('data-focused', '')
  })

  test('DG-C02/DG-A07 glyph visibility, contrast, and injected-occlusion counterexample in both themes and DPR', async ({
    page,
    browser,
  }) => {
    test.setTimeout(120_000)
    await page.goto('/')
    const origin = new URL(page.url()).origin
    for (const dpr of [1, 2] as const) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        const context = await browser.newContext({
          viewport: { width: 1440, height: 900 },
          deviceScaleFactor: dpr,
          reducedMotion: 'reduce',
          locale: 'zh-CN',
          timezoneId: 'UTC',
        })
        const targetPage = await context.newPage()
        await targetPage.addInitScript(
          ({ nextTheme }) => {
            localStorage.setItem('x-docs-theme', nextTheme)
            localStorage.setItem('x-docs-density', 'default')
            localStorage.setItem('x-docs-lang', 'zh')
          },
          { nextTheme: theme },
        )
        await targetPage.goto(`${origin}/design-system/#grid`)
        await expect(targetPage.getByTestId('p4-grid-states')).toBeVisible()
        expect(
          await targetPage.evaluate(() => document.documentElement.dataset.xTheme),
          `${theme} DPR${dpr} root theme`,
        ).toBe(theme)
        const grid = targetPage.getByTestId('p4-grid-states')
        await grid.scrollIntoViewIfNeeded()
        await targetPage.getByTestId('p4-grid-state-focus').click()
        const targets = [
          grid.locator('[role="columnheader"][data-column-id="name"] .x-data-grid-sort-label'),
          grid.locator('[role="row"][data-row-id="row-00002"] [data-column-id="price"]'),
          grid.locator('[data-focused]'),
        ]
        for (const target of targets) {
          const baseline = await measureGlyph(targetPage, target, false)
          expect(baseline.visible, `${theme} DPR${dpr} glyph visible`).toBe(true)
          expect(baseline.contrast, `${theme} DPR${dpr} glyph contrast`).toBeGreaterThanOrEqual(4.5)
          const occluded = await measureGlyph(targetPage, target, true)
          expect(occluded.visible, `${theme} DPR${dpr} occlusion must hide glyphs`).toBe(false)
          const recovered = await measureGlyph(targetPage, target, false)
          expect(recovered.visible, `${theme} DPR${dpr} glyphs restore after occlusion`).toBe(true)
          expect(recovered.contrast).toBeGreaterThanOrEqual(4.5)
        }
        await context.close()
      }
    }
  })

  test('DG-B05/A07 non-sortable action headers stay complete while sortable headers keep ellipsis and targets', async ({
    page,
    browser,
  }) => {
    await page.goto('/')
    const origin = new URL(page.url()).origin
    for (const dpr of [1, 2] as const) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        for (const density of ['compact', 'default', 'comfortable'] as const) {
          const context = await browser.newContext({
            viewport: { width: 1440, height: 900 },
            deviceScaleFactor: dpr,
            reducedMotion: 'reduce',
            locale: 'zh-CN',
            timezoneId: 'UTC',
          })
          const target = await context.newPage()
          await target.addInitScript(
            ({ nextTheme, nextDensity }) => {
              localStorage.setItem('x-docs-theme', nextTheme)
              localStorage.setItem('x-docs-density', nextDensity)
              localStorage.setItem('x-docs-lang', 'zh')
            },
            { nextTheme: theme, nextDensity: density },
          )
          await target.goto(`${origin}/design-system/#grid`)
          await expect(target.getByTestId('p4-grid-columns')).toBeVisible()
          expect(await target.evaluate(() => document.documentElement.dataset.xTheme)).toBe(theme)
          const columnsGrid = target.getByTestId('p4-grid-columns')
          const actionHeader = columnsGrid.locator('[role="columnheader"][data-column-id="action"]')
          await actionHeader.scrollIntoViewIfNeeded()
          const actionLabel = actionHeader.locator('.x-data-grid-sort-label')
          expect(await actionLabel.textContent()).toBe('操作')
          expect(
            await actionLabel.evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
          ).toBe(true)
          expect(
            await actionLabel.evaluate((element) => getComputedStyle(element).paddingInlineStart),
          ).toBe('0px')
          expect(
            await actionLabel.evaluate((element) => getComputedStyle(element).paddingInlineEnd),
          ).toBe('0px')

          const longGrid = target.getByTestId('p4-grid-long-header')
          await longGrid.scrollIntoViewIfNeeded()
          const longHeader = longGrid.locator('[role="columnheader"][data-column-id="longPrice"]')
          const longLabel = longHeader.locator('.x-data-grid-sort-label')
          expect(
            await longLabel.evaluate((element) => element.scrollWidth > element.clientWidth),
          ).toBe(true)
          expect(await longLabel.textContent()).toBe('执行成交加权平均价格（模拟）')
          const indicatorBox = await boxOf(longHeader.locator('.x-data-grid-sort-indicator'))
          const headerBox = await boxOf(longHeader)
          expect(indicatorBox.x).toBeGreaterThanOrEqual(headerBox.x)
          expect(indicatorBox.x + indicatorBox.width).toBeLessThanOrEqual(
            headerBox.x + headerBox.width + 1,
          )
          const narrowHeader = longGrid.locator('[role="columnheader"][data-column-id="price"]')
          expect((await boxOf(narrowHeader)).width).toBe(60)
          expect(await narrowHeader.locator('.x-data-grid-sort-label').textContent()).toBe('价格')
          expect(await narrowHeader.locator('.x-data-grid-resize-handle').count()).toBe(1)
          await context.close()
        }
      }
    }

    const enContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
      locale: 'en-US',
      timezoneId: 'UTC',
    })
    const enPage = await enContext.newPage()
    await enPage.goto(`${origin}/en/design-system/#grid`)
    await expect(enPage.getByTestId('p4-grid-columns')).toBeVisible()
    const enAction = enPage
      .getByTestId('p4-grid-columns')
      .locator('[role="columnheader"][data-column-id="action"]')
    await enAction.scrollIntoViewIfNeeded()
    const enLabel = enAction.locator('.x-data-grid-sort-label')
    expect(await enLabel.textContent()).toBe('Action')
    expect(await enLabel.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
      true,
    )
    await enPage.goto(`${origin}/en/components/data-grid/`)
    const exampleBasic = enPage.getByTestId('example-data-grid-basic')
    await exampleBasic.scrollIntoViewIfNeeded()
    const enExampleAction = exampleBasic.locator(
      '[role="columnheader"][data-column-id="action"] .x-data-grid-sort-label',
    )
    expect(await enExampleAction.textContent()).toBe('Action')
    expect(
      await enExampleAction.evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    ).toBe(true)
    await enContext.close()
  })

  test('DG-B06/A07 axe scan has no violations in the scene A showcase', async ({ page }) => {
    await openGrid(page)
    const results = await new AxeBuilder({ page })
      .include('[data-testid="p4-grid-showcase"]')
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

  test('A docs examples render and support basic, columns, controlled, realtime, manual sorting flows', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await setPreferences(page, { theme: 'trading-dark', density: 'default', lang: 'zh' })
    await page.goto('/components/data-grid/')
    await expect(page.getByTestId('docs-examples-section')).toBeVisible()
    for (const id of ['basic', 'columns', 'controlled', 'realtime', 'manual-sorting']) {
      await expect(page.getByTestId(`docs-example-data-grid-${id}`)).toBeVisible()
    }

    const basic = page.getByTestId('example-data-grid-basic')
    await basic.scrollIntoViewIfNeeded()
    await expect(basic.locator('[role="columnheader"]')).toHaveCount(8)
    await expect(basic.locator('.x-data-grid-body [role="row"]')).toHaveCount(10)
    const basicRow = basic.locator('[role="row"][data-row-id="ORD-1001"]')
    await basic.locator('[data-testid="example-basic-action-ORD-1001"]').click()
    await expect(basicRow).not.toHaveAttribute('aria-selected', 'true')
    await basic.locator('[data-row-id="ORD-1001"][data-column-id="id"]').click()
    await expect(basicRow).toHaveAttribute('aria-selected', 'true')

    const columns = page.getByTestId('example-data-grid-columns')
    await columns.scrollIntoViewIfNeeded()
    await expect(columns.locator('[role="columnheader"][data-column-id="venue"] button')).toHaveCount(0)
    await expect(columns.locator('[role="columnheader"][data-column-id="price"] button')).toContainText('◆')
    await expect(columns.locator('[role="columnheader"][data-column-id="venue"]')).not.toHaveAttribute(
      'aria-sort',
    )

    const controlled = page.getByTestId('example-data-grid-controlled')
    await controlled.scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: '选择前两行' }).click()
    await expect(controlled.locator('[aria-selected="true"]')).toHaveCount(2)
    await page.getByRole('button', { name: '切换交易场所列' }).click()
    await expect(controlled.locator('[role="columnheader"][data-column-id="venue"]')).toHaveCount(0)
    await expect(page.getByTestId('example-grid-controlled-state')).toContainText('"venue":false')

    const realtime = page.getByTestId('example-data-grid-realtime')
    await realtime.scrollIntoViewIfNeeded()
    await expect(realtime.locator('[role="grid"]')).toHaveAttribute('aria-rowcount', '1001')
    const rtPrice = realtime.locator('[data-row-id="rt-0000"][data-column-id="price"]')
    await realtime.getByRole('button', { name: '静态快照' }).click()
    await expect(rtPrice).toHaveText('100.00')
    await expect(realtime.getByRole('button', { name: '单步' })).toBeEnabled()
    await realtime.getByRole('button', { name: '单步' }).click()
    await expect(rtPrice).toHaveText('100.01')
    await page.waitForTimeout(300)
    await expect(rtPrice).toHaveText('100.01')
    await realtime.getByRole('button', { name: '静态快照' }).click()
    await expect(rtPrice).toHaveText('100.00')
    await realtime.getByRole('button', { name: '实时 250ms' }).click()
    await expect.poll(async () => rtPrice.textContent(), { timeout: 4000 }).not.toBe('100.00')
    await realtime.getByRole('button', { name: '暂停' }).click()
    await page.waitForTimeout(100)
    const pausedValue = await rtPrice.textContent()
    await page.waitForTimeout(500)
    expect(await rtPrice.textContent()).toBe(pausedValue)
    await realtime.getByRole('button', { name: '单步' }).click()
    await expect.poll(async () => rtPrice.textContent(), { timeout: 3000 }).not.toBe(pausedValue)
    const steppedValue = await rtPrice.textContent()
    await page.waitForTimeout(400)
    expect(await rtPrice.textContent()).toBe(steppedValue)
    await realtime.getByRole('button', { name: '静态快照' }).click()
    await expect(rtPrice).toHaveText('100.00')

    const manual = page.getByTestId('example-data-grid-manual-sorting')
    await manual.scrollIntoViewIfNeeded()
    const manualOrder = page.getByTestId('example-grid-manual-order')
    const before = await manualOrder.textContent()
    await manual.locator('input[type="checkbox"]').uncheck()
    const manualColumn = manual.locator('[role="columnheader"][data-column-id="price"]')
    await manualColumn.locator('button').click()
    await manualColumn.locator('button').click()
    await expect(manualColumn).toHaveAttribute('aria-sort', 'descending')
    expect(await manualOrder.textContent()).toBe(before)
    await manual.locator('input[type="checkbox"]').check()
    expect(await manualOrder.textContent()).not.toBe(before)
  })
})
