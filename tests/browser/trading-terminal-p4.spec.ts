import { expect, test, type Page, type TestInfo } from '@playwright/test'

type Skin = 'trading-dark' | 'company' | 'trading-light'
type Density = 'compact' | 'default' | 'comfortable'

interface BootOptions {
  width?: number
  height?: number
  skin?: Skin
  density?: Density
  layout?: unknown
}

const SKINS: readonly Skin[] = ['trading-dark', 'company', 'trading-light']
const DENSITIES: readonly Density[] = ['compact', 'default', 'comfortable']
const WIDGETS = [
  'buy-button',
  'sell-button',
  'price-input',
  'pnl-cell',
  'symbol-picker',
  'order-book',
  'order-entry',
  'position-panel',
  'strategy-editor',
] as const

async function boot(page: Page, path: string, options: BootOptions = {}): Promise<void> {
  const { width = 1440, height = 900, skin, density, layout } = options
  await page.setViewportSize({ width, height })
  await page.goto('/')
  await page.evaluate(
    ({ skin: storedSkin, density: storedDensity, layout: storedLayout }) => {
      localStorage.clear()
      sessionStorage.clear()
      if (storedSkin !== undefined) {
        localStorage.setItem('xui.trading-terminal.skin', storedSkin)
      }
      if (storedDensity !== undefined) {
        localStorage.setItem('xui.trading-terminal.density', storedDensity)
      }
      if (storedLayout !== undefined) {
        localStorage.setItem(
          'xui.trading-terminal.layout.v1',
          typeof storedLayout === 'string' ? storedLayout : JSON.stringify(storedLayout),
        )
      }
    },
    { skin, density, layout },
  )
  await page.goto(path)
  await page.getByTestId('terminal-root').waitFor()
}

async function shot(page: Page, testInfo: TestInfo, name: string): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.screenshot({
    path: testInfo.outputPath('p4-terminal-evidence', `${name}.png`),
    fullPage: false,
    animations: 'disabled',
    caret: 'hide',
  })
}

async function dragHandle(
  page: Page,
  name: string,
  deltaX: number,
  deltaY: number,
): Promise<void> {
  const handle = page.getByRole('separator', { name })
  const box = await handle.boundingBox()
  if (box === null) throw new Error(`missing resize handle: ${name}`)
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + deltaX, y + deltaY, { steps: 12 })
  await page.mouse.up()
}

async function width(page: Page, testId: string): Promise<number> {
  return page.getByTestId(testId).evaluate((element) => element.getBoundingClientRect().width)
}

async function height(page: Page, testId: string): Promise<number> {
  return page.getByTestId(testId).evaluate((element) => element.getBoundingClientRect().height)
}

async function activeTestId(page: Page): Promise<string | null> {
  return page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? null)
}

async function logRowCount(page: Page): Promise<number> {
  return page.getByTestId('log-row').count()
}

async function contrastRatio(page: Page, testId: string): Promise<number> {
  return page.getByTestId(testId).evaluate((element) => {
    const parse = (value: string) => {
      const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/.exec(
        value.trim(),
      )
      if (srgb !== null) {
        return [
          Number(srgb[1]) * 255,
          Number(srgb[2]) * 255,
          Number(srgb[3]) * 255,
          srgb[4] === undefined ? 1 : Number(srgb[4]),
        ] as const
      }
      const match = /rgba?\(([^)]+)\)/.exec(value)
      if (match === null) return [0, 0, 0, 0] as const
      const parts = (match[1] ?? '').split(',').map((part) => Number(part.trim()))
      return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1] as const
    }
    const luminance = (color: readonly number[]) => {
      const channel = (value: number) => {
        const normalized = value / 255
        return normalized <= 0.03928
          ? normalized / 12.92
          : ((normalized + 0.055) / 1.055) ** 2.4
      }
      return (
        0.2126 * channel(color[0] ?? 0) +
        0.7152 * channel(color[1] ?? 0) +
        0.0722 * channel(color[2] ?? 0)
      )
    }
    const style = getComputedStyle(element)
    let node: Element | null = element
    let background = 'rgb(0, 0, 0)'
    while (node !== null) {
      const candidate = getComputedStyle(node).backgroundColor
      if ((parse(candidate)[3] ?? 0) > 0.01) {
        background = candidate
        break
      }
      node = node.parentElement
    }
    const first = luminance(parse(style.color))
    const second = luminance(parse(background))
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
  })
}

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
  await page.setViewportSize({ width: 1440, height: 900 })
})

test.describe('T01 toolbar, symbol picker, and view menu', () => {
  test('T01 exposes brand, actions, keyboard traversal, search, refresh, and pause', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1', { width: 1280, height: 800 })
    await expect(page.getByTestId('terminal-brand')).toContainText('XUI Trading Terminal')
    await expect(page.getByTestId('terminal-brand')).toContainText('Simulation')
    for (const id of [
      'refresh-quotes',
      'tick-quotes',
      'reset-layout',
      'stream-toggle',
      'view-menu-trigger',
      'symbol-picker-input',
      'strategy-trigger',
      'skin-select',
      'density-select',
    ]) {
      await expect(page.getByTestId(id)).toBeVisible()
    }

    const toolbarButtons = page
      .getByRole('toolbar', { name: 'Terminal actions' })
      .getByRole('button')
    await toolbarButtons.first().focus()
    expect(await activeTestId(page)).toBe('refresh-quotes')
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => activeTestId(page)).toBe('tick-quotes')

    const allSymbols = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'TSLA', 'META', 'AMD'] as const
    for (const symbol of allSymbols) {
      await page.getByTestId('symbol-picker-input').click()
      await page.getByTestId('symbol-picker-input').fill(symbol.toLowerCase())
      await expect(page.getByTestId(`symbol-option-${symbol}`)).toBeVisible()
      await page.getByTestId(`symbol-option-${symbol}`).click()
      await expect(page.getByTestId('status-symbol')).toHaveText(symbol)
      await expect(page.getByTestId('chart-panel')).toContainText(symbol)
      await expect(page.getByTestId('order-entry-panel')).toContainText(symbol)
      await expect(page.getByTestId(`watchlist-row-${symbol}`)).toHaveAttribute(
        'data-selected',
        'true',
      )
    }
    await page.getByTestId('symbol-picker-input').click()
    await page.getByTestId('symbol-picker-input').fill('Microsoft')
    await expect(page.getByTestId('symbol-option-MSFT')).toBeVisible()
    await expect(page.getByTestId('symbol-option-MSFT')).toContainText('Microsoft Corporation')
    await page.getByTestId('symbol-option-MSFT').click()
    await expect(page.getByTestId('status-symbol')).toHaveText('MSFT')
    await page.getByTestId('symbol-picker-input').fill('zzz')
    await expect(page.getByTestId('symbol-picker-empty')).toBeVisible()
    await page.keyboard.press('Escape')

    const lastBefore = await page.getByTestId('status-last').textContent()
    await page.getByTestId('refresh-quotes').click()
    await expect.poll(() => page.getByTestId('status-last').textContent()).not.toBe(lastBefore)
    const afterRefresh = await page.getByTestId('status-last').textContent()
    await page.getByTestId('tick-quotes').click()
    await expect.poll(() => page.getByTestId('status-last').textContent()).not.toBe(afterRefresh)

    const afterTick = await page.getByTestId('status-last').textContent()
    await page.getByTestId('view-menu-trigger').click()
    await page.getByRole('menuitem', { name: 'Refresh quotes' }).click()
    await expect.poll(() => page.getByTestId('status-last').textContent()).not.toBe(afterTick)

    const watchlistWidth = await width(page, 'watchlist-panel')
    await page.getByTestId('skin-select').selectOption('company')
    await expect(page.getByTestId('terminal-root')).toHaveAttribute('data-x-theme', 'company')
    expect(Math.abs((await width(page, 'watchlist-panel')) - watchlistWidth)).toBeLessThan(2)
    await page.getByTestId('skin-select').selectOption('trading-light')
    await page.getByTestId('skin-select').selectOption('trading-dark')

    await shot(page, testInfo, 'T01-toolbar-1280')
  })

  test('T01 pause stops the automatic stream and resume restarts it', async ({ page }) => {
    await boot(page, '/')
    const last = page.getByTestId('status-last')
    await expect.poll(() => last.textContent()).toBeTruthy()
    await page.getByTestId('stream-toggle').click()
    await expect(page.getByTestId('stream-toggle')).toHaveText('Resume')
    await expect(page.getByTestId('stream-state')).toHaveText('Paused')
    const paused = await last.textContent()
    await page.waitForTimeout(700)
    expect(await last.textContent()).toBe(paused)

    await page.getByTestId('tick-quotes').click()
    await expect.poll(() => last.textContent()).not.toBe(paused)
    const singleStep = await last.textContent()
    await page.waitForTimeout(500)
    expect(await last.textContent()).toBe(singleStep)

    await page.getByTestId('stream-toggle').click()
    await expect(page.getByTestId('stream-state')).toContainText('Live · 250 ms')
    await expect.poll(() => last.textContent()).not.toBe(singleStep)
  })
})

test.describe('T02 layout, panel frames, and persistence', () => {
  test('T02 keeps one scroll owner and default proportions at three viewports', async ({
    page,
  }, testInfo) => {
    for (const [widthPx, heightPx] of [
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ] as const) {
      await boot(page, '/?static=1', { width: widthPx, height: heightPx })
      const owners = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-owner]'))
          .filter((element) => element.offsetParent !== null)
          .map((element) => element.dataset.scrollOwner),
      )
      expect(new Set(owners).size).toBe(owners.length)
      expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true)
      const mainWidth = widthPx
      expect(Math.abs((await width(page, 'watchlist-panel')) / mainWidth - 0.22)).toBeLessThan(0.04)
      await shot(page, testInfo, `T02-layout-${widthPx}x${heightPx}`)
    }

    await page.setViewportSize({ width: 1280, height: 800 })
    await expect(page.getByTestId('status-bar')).toBeVisible()
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true)
    await page.setViewportSize({ width: 1920, height: 1080 })
    await expect(page.getByTestId('status-bar')).toBeVisible()
    expect(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true)
  })

  test('T02 clamps every split to its documented minimum', async ({ page }) => {
    await boot(page, '/?static=1', { width: 1280, height: 800 })

    await dragHandle(page, 'Resize watchlist', -400, 0)
    expect(await width(page, 'watchlist-panel')).toBeGreaterThanOrEqual(199)
    expect(await width(page, 'watchlist-panel')).toBeLessThan(230)

    await dragHandle(page, 'Resize right column', 200, 0)
    expect(await width(page, 'orderbook-panel')).toBeGreaterThanOrEqual(279)
    expect(await width(page, 'orderbook-panel')).toBeLessThan(320)

    await dragHandle(page, 'Resize chart and blotter', 0, -400)
    expect(await height(page, 'chart-panel')).toBeGreaterThanOrEqual(179)
    expect(await height(page, 'chart-panel')).toBeLessThan(220)

    await dragHandle(page, 'Resize chart and blotter', 0, 400)
    expect(await height(page, 'blotter-panel')).toBeGreaterThanOrEqual(179)

    await dragHandle(page, 'Resize order book and order entry', 0, -400)
    expect(await height(page, 'orderbook-panel')).toBeGreaterThanOrEqual(179)
    await dragHandle(page, 'Resize order book and order entry', 0, 400)
    expect(await height(page, 'order-entry-panel')).toBeGreaterThanOrEqual(219)
  })

  test('T02 persists a valid layout and falls back for corrupted or old versions', async ({
    page,
  }) => {
    const layout = {
      version: 1,
      groups: {
        main: { watchlist: '30%', center: '45%', right: '25%' },
        center: { chart: '60%', blotter: '40%' },
        right: { orderbook: '45%', orderentry: '55%' },
      },
    }
    await boot(page, '/?static=1', { layout })
    const wide = await width(page, 'watchlist-panel')
    await page.reload()
    await page.getByTestId('terminal-root').waitFor()
    expect(Math.abs((await width(page, 'watchlist-panel')) - wide)).toBeLessThan(2)

    await page.getByTestId('reset-layout').click()
    const reset = await width(page, 'watchlist-panel')
    expect(Math.abs(reset - 1440 * 0.22)).toBeLessThan(30)

    await boot(page, '/?static=1', { layout: '{not-json' })
    expect(Math.abs((await width(page, 'watchlist-panel')) - 1440 * 0.22)).toBeLessThan(30)

    await boot(page, '/?static=1', {
      layout: { version: 2, groups: layout.groups },
    })
    expect(Math.abs((await width(page, 'watchlist-panel')) - 1440 * 0.22)).toBeLessThan(30)

    await boot(page, '/?static=1', { layout })
    const before = await width(page, 'watchlist-panel')
    await page.getByTestId('skin-select').selectOption('company')
    await page.getByTestId('density-select').selectOption('comfortable')
    await page.getByTestId('symbol-picker-input').fill('MSFT')
    await page.getByTestId('symbol-option-MSFT').click()
    expect(Math.abs((await width(page, 'watchlist-panel')) - before)).toBeLessThan(2)
  })
})

test.describe('T03 watchlist', () => {
  test('T03 selects with pointer and keyboard and keeps the change tone independent', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    const symbols = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'TSLA', 'META', 'AMD'] as const
    const row = (symbol: string) => page.getByTestId(`watchlist-row-${symbol}`)
    const focusedSymbol = () =>
      page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '')
    const aapl = row('AAPL')
    await aapl.focus()
    expect(await focusedSymbol()).toBe('watchlist-row-AAPL')
    await page.keyboard.press('ArrowDown')
    await expect(row('MSFT')).toHaveAttribute('data-selected', 'true')
    expect(await focusedSymbol()).toBe('watchlist-row-MSFT')
    await page.keyboard.press('ArrowDown')
    await expect(row('NVDA')).toHaveAttribute('data-selected', 'true')
    await expect(row('MSFT')).toHaveAttribute('data-selected', 'false')
    expect(await focusedSymbol()).toBe('watchlist-row-NVDA')
    await page.keyboard.press('ArrowUp')
    await expect(row('MSFT')).toHaveAttribute('data-selected', 'true')
    expect(await focusedSymbol()).toBe('watchlist-row-MSFT')
    await page.keyboard.press('Home')
    await expect(aapl).toHaveAttribute('data-selected', 'true')
    expect(await focusedSymbol()).toBe('watchlist-row-AAPL')
    for (let index = 0; index < symbols.length; index += 1) {
      const symbol = symbols[index]!
      await expect(row(symbol)).toHaveAttribute('data-selected', 'true')
      expect(await focusedSymbol()).toBe(`watchlist-row-${symbol}`)
      await expect(page.getByTestId('status-symbol')).toHaveText(symbol)
      if (index < symbols.length - 1) await page.keyboard.press('ArrowDown')
    }
    await page.keyboard.press('End')
    await expect(row('AMD')).toHaveAttribute('data-selected', 'true')
    expect(await focusedSymbol()).toBe('watchlist-row-AMD')
    await page.keyboard.press('Home')
    await expect(aapl).toHaveAttribute('data-selected', 'true')
    expect(await focusedSymbol()).toBe('watchlist-row-AAPL')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('status-symbol')).toHaveText('AAPL')
    await page.getByTestId('watchlist-row-NVDA').click()
    await expect(page.getByTestId('status-symbol')).toHaveText('NVDA')
    await expect(page.getByTestId('watchlist-row-NVDA')).toHaveAttribute('data-selected', 'true')
    await expect(page.getByTestId('watchlist-row-MSFT')).toHaveAttribute('data-selected', 'false')

    const tone = await page
      .getByTestId('watchlist-change-NVDA')
      .getAttribute('class')
    expect(tone).toMatch(/terminal-(positive|negative|zero)/)
    const selectedBackground = await page
      .getByTestId('watchlist-row-NVDA')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(selectedBackground).not.toBe('rgba(0, 0, 0, 0)')

    await page.getByTestId('watchlist-popover-trigger').click()
    const popover = page.getByTestId('watchlist-popover')
    await expect(popover).toBeVisible()
    await expect(page.getByTestId('watchlist-detail-symbol')).toHaveText('NVDA')
    await expect(page.getByTestId('watchlist-detail-name')).not.toBeEmpty()
    await expect(popover).toContainText('Last')
    await expect(popover).toContainText('Bid')
    await expect(popover).toContainText('Ask')
    const box = await popover.boundingBox()
    const viewport = page.viewportSize()
    if (box === null || viewport === null) throw new Error('missing popover or viewport')
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1)
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1)
    await page.keyboard.press('Escape')
    await expect(popover).toHaveCount(0)
    await expect(page.getByTestId('watchlist-popover-trigger')).toBeFocused()

    await expect(page.getByTestId('watchlist-last-NVDA')).toHaveCSS('text-align', 'right')
    expect(await contrastRatio(page, 'watchlist-change-NVDA')).toBeGreaterThanOrEqual(4.5)
    await shot(page, testInfo, 'T03-watchlist-selected')
  })

  test('T03 stays stable under 250 ms updates and at 200 px width', async ({ page }, testInfo) => {
    await boot(page, '/')
    const row = page.getByTestId('watchlist-row-AAPL')
    const rowHeight = await row.evaluate((element) => element.getBoundingClientRect().height)
    const cellWidth = await page
      .getByTestId('watchlist-change-AAPL')
      .evaluate((element) => element.getBoundingClientRect().width)
    await page.waitForTimeout(800)
    expect(
      Math.abs((await row.evaluate((element) => element.getBoundingClientRect().height)) - rowHeight),
    ).toBeLessThan(1)
    expect(
      Math.abs(
        (await page
          .getByTestId('watchlist-change-AAPL')
          .evaluate((element) => element.getBoundingClientRect().width)) - cellWidth,
      ),
    ).toBeLessThan(1)

    await page.getByTestId('stream-toggle').click()
    await dragHandle(page, 'Resize watchlist', -400, 0)
    const region = page.locator('[data-scroll-owner="watchlist"]')
    const metrics = await region.evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
      bodyOverflow: document.body.scrollWidth <= window.innerWidth,
    }))
    expect(metrics.clientWidth).toBeLessThanOrEqual(210)
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth)
    expect(metrics.bodyOverflow).toBe(true)
    const changeText = await page.getByTestId('watchlist-change-AAPL').textContent()
    expect(changeText).toMatch(/[-+]?\d+\.\d{2} \([-+]?\d+\.\d{2}%\)/)
    await shot(page, testInfo, 'T03-watchlist-200')
  })
})

test.describe('T04 chart', () => {
  test('T04 syncs text and accessible name and survives the minimum height', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    await dragHandle(page, 'Resize chart and blotter', 0, -400)
    expect(await height(page, 'chart-panel')).toBeGreaterThanOrEqual(179)
    const sparkline = page.getByTestId('chart-sparkline')
    await expect(sparkline).toBeVisible()
    await expect(sparkline).toHaveAttribute('role', 'img')
    const label = await sparkline.getAttribute('aria-label')
    expect(label).toContain('AAPL')
    expect(label).toMatch(/Last \d+\.\d{2}/)

    const before = await page.getByTestId('chart-last').textContent()
    await page.getByTestId('tick-quotes').click()
    await expect.poll(() => page.getByTestId('chart-last').textContent()).not.toBe(before)
    await expect(page.getByTestId('chart-change')).not.toBeEmpty()

    await page.emulateMedia({ reducedMotion: 'reduce' })
    const animation = await sparkline.evaluate((element) => getComputedStyle(element).animationName)
    expect(animation).toBe('none')

    const backgrounds = new Set<string>()
    for (const skin of SKINS) {
      await boot(page, `/?static=1&skin=${skin}`)
      backgrounds.add(
        await page.getByTestId('terminal-root').evaluate((element) =>
          getComputedStyle(element).backgroundColor,
        ),
      )
      await expect(page.getByTestId('chart-sparkline')).toBeVisible()
    }
    expect(backgrounds.size).toBe(3)
    await shot(page, testInfo, 'T04-chart-min-height')
  })
})

test.describe('T05 order book', () => {
  test('T05 keeps side labels, precision, spread, and the last level reachable', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    await expect(page.locator('.terminal-orderbook-side[data-side="ask"]')).toHaveText('Ask')
    await expect(page.locator('.terminal-orderbook-side[data-side="bid"]')).toHaveText('Bid')
    const ask = await page.getByTestId('orderbook-ask-best').textContent()
    const bid = await page.getByTestId('orderbook-bid-best').textContent()
    expect(ask).toMatch(/\d+\.\d{2}/)
    expect(bid).toMatch(/\d+\.\d{2}/)
    const spread = await page.getByTestId('orderbook-spread').textContent()
    expect(spread).toMatch(/Spread\s*\d+\.\d{2}/)

    const before = await page.getByTestId('orderbook-last').textContent()
    await page.getByTestId('tick-quotes').click()
    await expect.poll(() => page.getByTestId('orderbook-last').textContent()).not.toBe(before)

    await dragHandle(page, 'Resize right column', 1200, 0)
    expect(await width(page, 'orderbook-panel')).toBeGreaterThanOrEqual(279)
    await dragHandle(page, 'Resize order book and order entry', 0, -1200)
    expect(await height(page, 'orderbook-panel')).toBeGreaterThanOrEqual(179)
    const region = page.locator('[data-scroll-owner="orderbook"]')
    await region.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await expect(page.getByTestId('orderbook-bid-best')).toBeVisible()

    await page.getByTestId('skin-select').selectOption('company')
    const bidColor = await page
      .getByTestId('orderbook-bid-best')
      .evaluate((element) => getComputedStyle(element).color)
    const expected = await page.evaluate(() => {
      const root = document.querySelector('[data-x-theme]')
      if (root === null) return ''
      const probe = document.createElement('span')
      probe.style.color = 'var(--x-bid)'
      root.append(probe)
      const value = getComputedStyle(probe).color
      probe.remove()
      return value
    })
    expect(bidColor).toBe(expected)
    expect(await contrastRatio(page, 'orderbook-bid-best')).toBeGreaterThanOrEqual(4.5)
    await shot(page, testInfo, 'T05-orderbook-company')
  })
})

test.describe('T06 order entry', () => {
  test('T06 validates bounds and steps without opening a confirmation', async ({ page }) => {
    await boot(page, '/?static=1')
    const quantity = page.getByTestId('order-quantity')
    const price = page.getByTestId('order-price')
    await expect(quantity).toHaveAttribute('step', '1')
    await expect(quantity).toHaveAttribute('min', '1')
    await expect(price).toHaveAttribute('step', '0.01')
    await expect(price).toHaveAttribute('min', '0.01')

    for (const value of ['', '0', '-5', '1e999']) {
      await quantity.fill(value)
      await page.getByTestId('order-buy').click()
      await expect(page.getByText('Quantity must be greater than zero')).toBeVisible()
      await expect(page.getByTestId('order-confirm-dialog')).toHaveCount(0)
    }
    await quantity.fill('0.5')
    await page.getByTestId('order-buy').click()
    await expect(page.getByText('Quantity must be a whole number')).toBeVisible()
    await expect(page.getByTestId('order-confirm-dialog')).toHaveCount(0)
    await quantity.fill('10')
    await quantity.press('ArrowUp')
    await expect(quantity).toHaveValue('11')
    await quantity.press('ArrowDown')
    await expect(quantity).toHaveValue('10')
    for (const value of ['', '0', '-2', '-1e-9']) {
      await price.fill(value)
      await page.getByTestId('order-buy').click()
      await expect(page.getByText('Price must be greater than zero')).toBeVisible()
      await expect(page.getByTestId('order-confirm-dialog')).toHaveCount(0)
    }
    for (const value of ['190.505', '0.005', '0.009', '9e-3', '0.0100000001']) {
      await price.fill(value)
      await page.getByTestId('order-buy').click()
      await expect(page.getByText('Price must be in 0.01 increments')).toBeVisible()
      await expect(page.getByTestId('order-confirm-dialog')).toHaveCount(0)
    }
    for (const value of ['0.000000009', '1e-9', '9e-9', '0.004']) {
      await price.fill(value)
      await page.getByTestId('order-buy').click()
      await expect(page.getByText('Price must be at least 0.01')).toBeVisible()
      await expect(page.getByTestId('order-confirm-dialog')).toHaveCount(0)
    }
    await price.fill('190.50')
    await price.press('ArrowUp')
    await expect(price).toHaveValue('190.51')
    await price.fill('1e2')
    await page.getByTestId('order-buy').click()
    await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
    await expect(page.getByTestId('order-summary')).toContainText('Buy 10 AAPL at 100.00 · DAY')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('order-confirm-dialog')).toHaveCount(0)
    await price.fill('1e-2')
    await page.getByTestId('order-buy').click()
    await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
    await expect(page.getByTestId('order-summary')).toContainText('Buy 10 AAPL at 0.01 · DAY')
    const countBefore = Number(await page.getByTestId('order-count').textContent())
    await page.getByTestId('order-confirm').click()
    await expect(page.locator('.x-toast')).toContainText('Buy order submitted')
    await expect(page.getByTestId('order-count')).toHaveText(String(countBefore + 1))
    await page.getByRole('tab', { name: 'Orders' }).click()
    const zeroCentRow = page.getByTestId('blotter-grid').getByRole('row').nth(1)
    await expect(zeroCentRow).toContainText('ord-0201')
    await expect(zeroCentRow.getByRole('gridcell').nth(4)).toHaveText('0.01')
    await zeroCentRow.getByRole('gridcell').first().click()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('order-detail-price')).toHaveText('0.01')
    await page.keyboard.press('Escape')
    await page.getByRole('tab', { name: 'Log' }).click()
    await expect(page.getByTestId('log-row').first()).toContainText('Bought 10 AAPL @ 0.01')
  })

  test('T06 cancels, confirms once, and keeps toast, orders, and log in sync', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    const count = page.getByTestId('order-count')
    const start = Number(await count.textContent())
    await page.getByTestId('order-quantity').fill('25')
    await page.getByTestId('order-price').fill('190.5')

    await page.getByTestId('order-buy').click()
    const dialog = page.getByTestId('order-confirm-dialog')
    await expect(dialog).toBeVisible()
    await expect(page.getByTestId('order-summary')).toContainText('Buy 25 AAPL at 190.50 · DAY')
    await page.mouse.click(5, 5)
    await expect(dialog).toBeVisible()
    expect(Number(await count.textContent())).toBe(start)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    expect(Number(await count.textContent())).toBe(start)
    await expect.poll(() => activeTestId(page)).toBe('order-buy')

    await page.getByTestId('order-buy').click()
    await expect(dialog).toBeVisible()
    await page.getByTestId('order-confirm').click()
    await expect(page.getByTestId('order-confirm')).toHaveAttribute('data-loading', '')
    await page.getByTestId('order-confirm').evaluate((element) => {
      ;(element as HTMLButtonElement).click()
      ;(element as HTMLButtonElement).click()
    })
    await expect(page.locator('.x-toast')).toContainText('Buy order submitted')
    await expect(count).toHaveText(String(start + 1))
    await expect.poll(() => activeTestId(page)).toBe('order-buy')

    await page.getByRole('tab', { name: 'Orders' }).click()
    const firstRow = page.getByTestId('blotter-grid').getByRole('row').nth(1)
    await expect(firstRow).toContainText('ord-0201')
    await expect(firstRow).toContainText('25')
    await expect(firstRow).toContainText('190.50')
    await firstRow.getByRole('gridcell').first().click()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('order-detail-drawer')).toBeVisible()
    await expect(page.getByTestId('order-detail-id')).toHaveText('ord-0201')
    await expect(page.getByTestId('order-detail-quantity')).toHaveText('25')
    await expect(page.getByTestId('order-detail-price')).toHaveText('190.50')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('order-detail-drawer')).toHaveCount(0)
    await page.getByRole('tab', { name: 'Log' }).click()
    await expect(page.getByTestId('log-row').first()).toContainText('Bought 25 AAPL')
    await expect(page.getByTestId('log-row').first()).toContainText('@ 190.5')
    await shot(page, testInfo, 'T06-order-confirmed')
  })

  test('T06 CSS zoom stress keeps the minimum panel reachable', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1', { width: 1280, height: 800 })
    await dragHandle(page, 'Resize right column', 200, 0)
    await dragHandle(page, 'Resize order book and order entry', 0, 400)
    expect(await height(page, 'order-entry-panel')).toBeGreaterThanOrEqual(219)
    await page.getByTestId('order-sell').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('order-sell')).toBeVisible()
    await page.getByTestId('order-sell').click()
    await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
    await expect(page.getByTestId('order-confirm')).toBeVisible()
    await expect(page.getByTestId('order-confirm-dialog').getByText('Cancel')).toBeVisible()
    await page.keyboard.press('Escape')
    await shot(page, testInfo, 'T06-order-entry-min-280x220')

    await page.evaluate(() => {
      document.documentElement.style.zoom = '2'
    })
    await page.getByTestId('order-quantity').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('order-quantity')).toBeVisible()
    await page.getByTestId('order-buy').scrollIntoViewIfNeeded()
    await page.getByTestId('order-buy').click()
    await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
    await expect(page.getByTestId('order-confirm')).toBeVisible()
    await page.keyboard.press('Escape')
    await page.evaluate(() => {
      document.documentElement.style.zoom = '1'
    })
  })

  test('T06 stays operable at real browser 200% page zoom (640×400 CSS px, DPR 2)', async ({
    page,
    browser,
  }, testInfo) => {
    await page.goto('/')
    const origin = new URL(page.url()).origin
    const context = await browser.newContext({
      viewport: { width: 640, height: 400 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
      locale: 'en-US',
      timezoneId: 'UTC',
      baseURL: origin,
    })
    const zoom = await context.newPage()
    await zoom.goto('/?static=1')
    await zoom.getByTestId('terminal-root').waitFor()
    expect(
      await zoom.evaluate(() => ({
        dpr: window.devicePixelRatio,
        width: window.innerWidth,
        height: window.innerHeight,
        cssZoom: document.documentElement.style.zoom,
      })),
    ).toEqual({ dpr: 2, width: 640, height: 400, cssZoom: '' })

    const quantity = zoom.getByTestId('order-quantity')
    await quantity.scrollIntoViewIfNeeded()
    await expect(quantity).toBeVisible()
    await quantity.fill('3')
    const price = zoom.getByTestId('order-price')
    await price.scrollIntoViewIfNeeded()
    await expect(price).toBeVisible()
    await price.fill('190.50')

    const buy = zoom.getByTestId('order-buy')
    await buy.scrollIntoViewIfNeeded()
    await expect(buy).toBeVisible()
    await buy.click()
    const dialog = zoom.getByTestId('order-confirm-dialog')
    await expect(dialog).toBeVisible()
    const confirm = zoom.getByTestId('order-confirm')
    await confirm.scrollIntoViewIfNeeded()
    await expect(confirm).toBeVisible()
    await expect(dialog.getByText('Cancel')).toBeVisible()
    await zoom.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect.poll(() => activeTestId(zoom)).toBe('order-buy')

    const start = Number(await zoom.getByTestId('order-count').textContent())
    await buy.click()
    await expect(dialog).toBeVisible()
    await confirm.click()
    await expect.poll(async () => Number(await zoom.getByTestId('order-count').textContent())).toBe(
      start + 1,
    )
    await shot(zoom, testInfo, 'T06-real-browser-200-percent-zoom')
    await context.close()
  })
})

test.describe('T07 blotter and order detail', () => {
  test('T07 defaults to Positions and swaps tabs with a 32 px seven-column grid', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    await expect(page.getByRole('tab', { name: 'Positions' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await page.getByRole('tab', { name: 'Orders' }).click()
    await expect(page.getByRole('tab', { name: 'Orders' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByTestId('order-count')).toHaveText('200')
    for (const name of ['Order', 'Symbol', 'Side', 'Qty', 'Price', 'Mark', 'Status']) {
      await expect(
        page.getByTestId('blotter-grid').getByRole('columnheader', { name }),
      ).toBeVisible()
    }
    const rowHeight = await page
      .getByTestId('blotter-grid')
      .getByRole('row')
      .nth(1)
      .evaluate((element) => element.getBoundingClientRect().height)
    expect(Math.round(rowHeight)).toBe(32)

    const priceHeader = page.getByRole('columnheader', { name: 'Price' })
    await priceHeader.click()
    await expect(priceHeader).toHaveAttribute('aria-sort', /ascending|descending/)
    const rows = page.getByTestId('blotter-grid').getByRole('row')
    await rows.nth(1).click()
    await rows.nth(2).click()
    await expect(rows.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(rows.nth(2)).toHaveAttribute('aria-selected', 'true')

    const markBefore = await rows.nth(1).getByRole('gridcell').nth(5).textContent()
    await page.getByTestId('tick-quotes').click()
    await expect
      .poll(() => rows.nth(1).getByRole('gridcell').nth(5).textContent())
      .not.toBe(markBefore)

    const gridViewport = page.locator('[data-testid="blotter-grid"] [role="grid"]')
    await gridViewport.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await expect(page.getByTestId('blotter-grid').getByRole('row').last()).toBeVisible()
    await gridViewport.evaluate((element) => {
      element.scrollTop = 0
    })
    await expect(rows.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(rows.nth(2)).toHaveAttribute('aria-selected', 'true')
    const readSubscriptions = () =>
      page.evaluate(() => {
        const host = window as unknown as {
          __terminalDebug?: {
            getSubscriptionCounts: () => {
              cells: number
              symbols: number
              orders: number
              positions: number
              activity: number
            }
          }
        }
        return host.__terminalDebug?.getSubscriptionCounts() ?? null
      })
    const baselineSubscriptions = await readSubscriptions()
    expect(baselineSubscriptions).not.toBeNull()
    expect(baselineSubscriptions!.cells).toBeGreaterThan(0)
    expect(baselineSubscriptions!.orders).toBeGreaterThan(0)
    const pageErrors: string[] = []
    page.on('pageerror', (error) => pageErrors.push(error.message))
    for (let cycle = 0; cycle < 10; cycle += 1) {
      await page.getByRole('tab', { name: 'Log' }).click()
      await expect(page.getByTestId('log-panel')).toBeVisible()
      await page.getByRole('tab', { name: 'Positions' }).click()
      await expect(page.getByTestId('positions-grid')).toBeVisible()
      await page.getByRole('tab', { name: 'Orders' }).click()
      await expect(page.getByTestId('blotter-grid')).toBeVisible()
      await expect(page.getByTestId('order-count')).toHaveText('200')
      const activeRows = page.getByTestId('blotter-grid').getByRole('row')
      await expect(activeRows.nth(1)).toHaveAttribute('aria-selected', 'true')
      await expect(activeRows.nth(2)).toHaveAttribute('aria-selected', 'true')
      const subscriptions = await readSubscriptions()
      expect(subscriptions).not.toBeNull()
      expect(subscriptions!.cells).toBe(baselineSubscriptions!.cells)
      expect(subscriptions!.orders).toBe(baselineSubscriptions!.orders)
      expect(subscriptions!.positions).toBe(baselineSubscriptions!.positions)
      expect(subscriptions!.activity).toBe(baselineSubscriptions!.activity)
    }
    const markAfterTabs = await rows.nth(1).getByRole('gridcell').nth(5).textContent()
    await page.getByTestId('tick-quotes').click()
    await expect
      .poll(() => rows.nth(1).getByRole('gridcell').nth(5).textContent())
      .not.toBe(markAfterTabs)
    expect(pageErrors).toEqual([])
    await shot(page, testInfo, 'T07-orders-multiple-selected')
  })

  test('T07 opens the detail drawer with row data and restores focus', async ({ page }) => {
    await boot(page, '/?static=1')
    await page.getByRole('tab', { name: 'Orders' }).click()
    const row = page.getByTestId('blotter-grid').getByRole('row').nth(1)
    const cells = row.getByRole('gridcell')
    const id = await cells.nth(0).textContent()
    const symbol = await cells.nth(1).textContent()
    const side = await cells.nth(2).textContent()
    const price = await cells.nth(4).textContent()
    await cells.first().click()
    await page.keyboard.press('Enter')
    const drawer = page.getByTestId('order-detail-drawer')
    await expect(drawer).toBeVisible()
    await expect(page.getByTestId('order-detail-id')).toHaveText(id ?? '')
    await expect(page.getByTestId('order-detail-symbol')).toHaveText(symbol ?? '')
    await expect(page.getByTestId('order-detail-side')).toHaveText(side ?? '')
    await expect(page.getByTestId('order-detail-type')).not.toBeEmpty()
    await expect(page.getByTestId('order-detail-tif')).not.toBeEmpty()
    await expect(page.getByTestId('order-detail-price')).toHaveText(price ?? '')
    await expect(page.getByTestId('order-detail-status')).not.toBeEmpty()
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
    await expect
      .poll(() =>
        page.evaluate(
          () => document.activeElement?.closest('[role="grid"]') !== null,
        ),
      )
      .toBe(true)
  })

  test('T07 renders a real empty Orders grid with the empty-orders fixture', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1&fixture=empty-orders')
    await page.getByRole('tab', { name: 'Orders' }).click()
    await expect(page.getByTestId('order-count')).toHaveText('0')
    await expect(page.getByTestId('orders-empty')).toHaveText('No orders yet')
    await expect(page.getByTestId('blotter-grid')).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Mark' })).toBeVisible()
    const rowHeight = await page
      .getByTestId('blotter-grid')
      .evaluate((element) => element.getBoundingClientRect().height)
    expect(rowHeight).toBeGreaterThan(0)

    await shot(page, testInfo, 'T07-empty-orders-fixture')
    await page.getByTestId('order-quantity').fill('1')
    await page.getByTestId('order-buy').click()
    await page.getByTestId('order-confirm').click()
    await expect(page.getByTestId('order-count')).toHaveText('1')
    await expect(page.getByTestId('blotter-grid').getByRole('row').nth(1)).toContainText('ord-0001')
    await shot(page, testInfo, 'T07-empty-orders-after-submit')

    await boot(page, '/?static=1&fixture=empty-orders&empty=1')
    await expect(page.getByTestId('positions-empty')).toBeVisible()
    await expect(page.getByTestId('positions-empty')).toContainText('No open positions')
    await shot(page, testInfo, 'T07-empty-orders-and-positions')
  })
})

test.describe('T08 positions and PnL', () => {
  test('T08 keeps money formatting, tones, live marks, and the empty state', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    const cell = page.locator('.terminal-pnl').first()
    await expect(cell).toBeVisible()
    expect(await cell.textContent()).toMatch(/^[-+]?\$[\d,]+\.\d{2}$/)
    const tones = new Set<string>()
    for (const value of await page.locator('.terminal-pnl').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('data-tone') ?? ''),
    )) {
      tones.add(value)
    }
    expect([...tones].every((tone) => ['positive', 'negative', 'zero'].includes(tone))).toBe(true)
    expect(tones.size).toBeGreaterThanOrEqual(1)
    expect(await page.getByTestId('positions-grid').getByRole('columnheader', { name: 'Unrealized PnL' })).toBeVisible()
    const before = await page.getByTestId('positions-grid').getByRole('row').nth(1).textContent()
    await page.getByTestId('tick-quotes').click()
    await expect
      .poll(() => page.getByTestId('positions-grid').getByRole('row').nth(1).textContent())
      .not.toBe(before)

    await page.getByTestId('skin-select').selectOption('company')
    expect(await contrastRatio(page, 'positions-grid')).toBeGreaterThanOrEqual(4.5)

    const qtyBefore = await page
      .getByTestId('positions-grid')
      .getByRole('row')
      .nth(1)
      .getByRole('gridcell')
      .nth(1)
      .textContent()
    await page.getByTestId('order-quantity').fill('5')
    await page.getByTestId('order-buy').click()
    await page.getByTestId('order-confirm').click()
    await expect(page.locator('.x-toast')).toContainText('Buy order submitted')
    await expect
      .poll(() =>
        page.getByTestId('positions-grid').getByRole('row').nth(1).getByRole('gridcell').nth(1).textContent(),
      )
      .not.toBe(qtyBefore)

    await boot(page, '/?static=1&empty=1')
    await expect(page.getByTestId('positions-empty')).toBeVisible()
    await expect(page.getByTestId('positions-empty')).toContainText('No open positions')
    await expect(page.getByTestId('positions-grid')).not.toContainText('loading')
    await shot(page, testInfo, 'T08-empty-positions')

    await boot(page, '/?static=1', { width: 1280, height: 800 })
    await dragHandle(page, 'Resize watchlist', 320, 0)
    const viewport = page.locator('[data-testid="positions-grid"] [role="grid"]')
    const metrics = await viewport.evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }))
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth)
    await viewport.evaluate((element) => {
      element.scrollLeft = element.scrollWidth
    })
    await expect(page.getByRole('columnheader', { name: 'Unrealized PnL' })).toBeVisible()
    await shot(page, testInfo, 'T08-positions-narrow-last-column')
  })
})

test.describe('T09 activity log', () => {
  test('T09 logs one refresh per entry point, none for Tick, and caps at 100', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    await page.getByRole('tab', { name: 'Log' }).click()
    expect(await logRowCount(page)).toBe(40)

    await page.getByTestId('refresh-quotes').click()
    await expect(page.getByTestId('log-row')).toHaveCount(41)
    await expect(page.getByTestId('log-row').first()).toContainText('refresh')
    await expect(page.getByTestId('log-row').first()).toContainText('Quotes refreshed')

    await page.getByTestId('tick-quotes').click()
    await expect(page.getByTestId('log-row')).toHaveCount(41)

    await page.getByTestId('view-menu-trigger').click()
    await page.getByRole('menuitem', { name: 'Refresh quotes' }).click()
    await expect(page.getByTestId('log-row')).toHaveCount(42)

    await page.getByTestId('refresh-quotes').focus()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('log-row')).toHaveCount(43)
    expect(await activeTestId(page)).toBe('refresh-quotes')

    for (let index = 0; index < 60; index += 1) {
      await page.getByTestId('refresh-quotes').click()
    }
    await expect(page.getByTestId('log-row')).toHaveCount(100)
    const scrollable = await page
      .getByTestId('log-panel')
      .evaluate((element) => element.scrollHeight > element.clientHeight)
    expect(scrollable).toBe(true)
    await shot(page, testInfo, 'T09-log-100-events')
  })

  test('T09 wraps long bilingual messages without disturbing another region', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    const name = '策略 Momentum 稳健增长 / Long momentum strategy with a deliberately long bilingual name'
    await page.getByTestId('strategy-trigger').click()
    await page.getByTestId('strategy-name').fill(name)
    await page.getByTestId('strategy-save').click()
    await expect(page.locator('.x-toast')).toContainText('Strategy saved')
    await page.getByRole('tab', { name: 'Log' }).click()
    const first = page.getByTestId('log-row').first()
    await expect(first).toContainText(name)
    const overflow = await first
      .locator('td')
      .nth(2)
      .evaluate((element) => element.scrollWidth - element.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    await expect(page.getByTestId('log-panel')).toBeVisible()
    await shot(page, testInfo, 'T09-log-long-message')
  })
})

test.describe('T10 strategy settings', () => {
  test('T10 edits fields, opens Advanced, cancels without events, then saves', async ({
    page,
  }, testInfo) => {
    await boot(page, '/?static=1')
    await page.getByRole('tab', { name: 'Log' }).click()
    const before = await logRowCount(page)
    await page.getByTestId('strategy-trigger').click()
    const drawer = page.getByTestId('strategy-drawer')
    await expect(drawer).toBeVisible()
    await expect(page.getByTestId('strategy-title')).toContainText('Strategy settings')
    await page.getByTestId('strategy-name').fill('Momentum v2')
    await page.getByTestId('strategy-threshold').fill('2.5')
    const enabledSwitch = page.getByRole('switch', { name: 'Enabled' })
    await expect(enabledSwitch).toHaveAttribute('aria-checked', 'true')
    await enabledSwitch.click()
    await expect(enabledSwitch).toHaveAttribute('aria-checked', 'false')
    await page.getByTestId('strategy-notes').fill(
      'Long notes for scrolling. '.repeat(20),
    )
    await page.getByTestId('strategy-more').click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(drawer).toBeVisible()

    const scrollable = await drawer
      .locator('.x-drawer-body')
      .evaluate((element) => element.scrollHeight > element.clientHeight)
    expect(scrollable).toBe(true)

    await page.getByTestId('strategy-cancel').click()
    await expect(drawer).toHaveCount(0)
    expect(await logRowCount(page)).toBe(before)
    await expect(page.locator('.x-toast')).toHaveCount(0)

    await page.getByTestId('strategy-trigger').click()
    await page.getByTestId('strategy-name').fill('Momentum v2')
    await page.getByTestId('strategy-threshold').fill('2.5')
    await page.getByTestId('strategy-save').click()
    await expect(page.locator('.x-toast')).toContainText('Strategy saved')
    await expect(page.getByTestId('log-row')).toHaveCount(before + 1)
    await expect(page.getByTestId('log-row').first()).toContainText('Momentum v2')
    await expect(page.getByTestId('log-row').first()).toContainText('threshold 2.5')
    await expect(page.getByTestId('log-row').first()).toContainText('disabled')
    await expect(page.getByTestId('strategy-drawer')).toHaveCount(0)
    await expect.poll(() => activeTestId(page)).toBe('strategy-trigger')
    await shot(page, testInfo, 'T10-strategy-saved-log')
  })
})

test.describe('T11 status bar', () => {
  test('T11 distinguishes live, paused, and static at 1280 and 1440', async ({
    page,
  }, testInfo) => {
    for (const widthPx of [1280, 1440]) {
      await boot(page, '/', { width: widthPx, height: 800 })
      const state = page.getByTestId('stream-state')
      await expect(state).toHaveText('Live · 250 ms')
      await expect(page.getByTestId('status-symbol')).toBeVisible()
      await expect(page.getByTestId('status-last')).toHaveText(/^\d+\.\d{2}$/)
      await expect(page.getByTestId('status-change')).not.toBeEmpty()
      await expect(page.getByTestId('status-bid')).toContainText('Bid')
      await expect(page.getByTestId('status-ask')).toContainText('Ask')
      expect(await page.locator('[data-testid="status-bar"] [aria-live]').count()).toBe(0)

      await page.getByTestId('stream-toggle').click()
      await expect(state).toHaveText('Paused')
      await expect(state).not.toContainText('Live')

      await page.getByTestId('stream-toggle').click()
      await expect(state).toHaveText('Live · 250 ms')
      await shot(page, testInfo, `T11-live-${widthPx}`)

      await boot(page, '/?static=1', { width: widthPx, height: 800 })
      await expect(page.getByTestId('stream-state')).toHaveText('Static snapshot')
      await page.getByTestId('tick-quotes').click()
      await expect(page.getByTestId('stream-state')).toHaveText('Static snapshot')
      await shot(page, testInfo, `T11-static-${widthPx}`)
    }
  })
})

test.describe('T12 skins, densities, and widget probes', () => {
  test('T12 applies query precedence, persists only explicit switches, and keeps company', async ({
    page,
  }) => {
    await boot(page, '/?static=1&skin=trading-dark&density=comfortable', {
      skin: 'company',
      density: 'default',
    })
    const root = page.getByTestId('terminal-root')
    await expect(root).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(root).toHaveAttribute('data-x-density', 'comfortable')
    const stored = await page.evaluate(() => ({
      skin: localStorage.getItem('xui.trading-terminal.skin'),
      density: localStorage.getItem('xui.trading-terminal.density'),
    }))
    expect(stored).toEqual({ skin: 'company', density: 'default' })

    await page.goto('/?static=1')
    await root.waitFor()
    await expect(root).toHaveAttribute('data-x-theme', 'company')
    await expect(root).toHaveAttribute('data-x-density', 'default')

    await page.getByTestId('skin-select').selectOption('trading-light')
    await page.getByTestId('density-select').selectOption('comfortable')
    await expect(root).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(root).toHaveAttribute('data-x-density', 'comfortable')
    await page.goto('/?static=1')
    await root.waitFor()
    await expect(root).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(root).toHaveAttribute('data-x-density', 'comfortable')

    await page.goto('/?static=1&skin=bogus&density=bogus')
    await root.waitFor()
    await expect(root).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(root).toHaveAttribute('data-x-density', 'comfortable')

    for (const skin of SKINS) {
      for (const density of DENSITIES) {
        await page.goto(`/?static=1&skin=${skin}&density=${density}`)
        await root.waitFor()
        await expect(root).toHaveAttribute('data-x-theme', skin)
        await expect(root).toHaveAttribute('data-x-density', density)
      }
    }
  })

  test('T12 renders all nine widget probes with the same skin and density contract', async ({
    page,
  }, testInfo) => {
    test.setTimeout(120_000)
    const readTokens = (locator: ReturnType<Page['locator']>) =>
      locator.evaluate((element) => {
        const style = getComputedStyle(element)
        const names = [
          '--x-background',
          '--x-surface',
          '--x-foreground',
          '--x-border',
          '--x-primary',
          '--x-control-height-sm',
          '--x-control-height-md',
          '--x-font-sans',
        ]
        return {
          backgroundColor: style.backgroundColor,
          color: style.color,
          fontFamily: style.fontFamily,
          tokens: Object.fromEntries(
            names.map((name) => [name, style.getPropertyValue(name).trim()]),
          ),
        }
      })
    const wholeTokens = new Map<string, Awaited<ReturnType<typeof readTokens>>>()
    for (const skin of SKINS) {
      for (const density of DENSITIES) {
        await page.goto(`/?static=1&skin=${skin}&density=${density}`)
        const root = page.getByTestId('terminal-root')
        await root.waitFor()
        wholeTokens.set(`${skin}/${density}`, await readTokens(root))
      }
    }
    for (const widget of WIDGETS) {
      for (const skin of SKINS) {
        for (const density of DENSITIES) {
          await page.goto(`/?static=1&widget=${widget}&skin=${skin}&density=${density}`)
          const probe = page.getByTestId(`widget-${widget}-probe`)
          await expect(probe).toBeVisible()
          await expect(probe).toHaveAttribute('data-x-theme', skin)
          await expect(probe).toHaveAttribute('data-x-density', density)
          const probeTokens = await readTokens(probe)
          expect(probeTokens.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
          expect(probeTokens, `${widget} ${skin}/${density}`).toEqual(
            wholeTokens.get(`${skin}/${density}`),
          )
          await expect(probe).not.toContainText('Unknown widget')
        }
      }
      await page.goto(`/?static=1&widget=${widget}&skin=trading-light&density=default`)
      await shot(page, testInfo, `T12-widget-${widget}`)
    }
  })

  test('T12 keeps buy/sell hover and focus and the company override intact', async ({
    page,
  }, testInfo) => {
    for (const widget of ['buy-button', 'sell-button'] as const) {
      await page.goto(`/?static=1&widget=${widget}&skin=company&density=comfortable`)
      const button = page.getByTestId(`widget-${widget}`).getByRole('button')
      const base = await button.evaluate((element) => getComputedStyle(element).backgroundColor)
      await button.hover()
      await page.waitForTimeout(350)
      const hover = await button.evaluate((element) => getComputedStyle(element).backgroundColor)
      expect(hover).not.toBe(base)
      await page.mouse.click(1, 1)
      await page.keyboard.press('Tab')
      await expect(button).toBeFocused()
      expect(await button.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      await shot(page, testInfo, `T12-${widget}-company-hover-focus`)
    }
    const companyUp = await page
      .getByTestId('terminal-root')
      .evaluate((element) => getComputedStyle(element).getPropertyValue('--x-market-up').trim())
    expect(companyUp).toBe('#0f766e')
  })

  test('T12 combines static, empty, and fixture parameters without losing the skin', async ({
    page,
  }) => {
    await boot(
      page,
      '/?static=1&empty=1&fixture=empty-orders&skin=company&density=comfortable',
    )
    const root = page.getByTestId('terminal-root')
    await expect(root).toHaveAttribute('data-x-theme', 'company')
    await expect(root).toHaveAttribute('data-x-density', 'comfortable')
    await expect(page.getByTestId('stream-state')).toHaveText('Static snapshot')
    await expect(page.getByTestId('order-count')).toHaveText('0')
    await expect(page.getByTestId('positions-empty')).toBeVisible()
    await page.goto('/?static=1&fixture=empty-orders&widget=order-entry&skin=trading-light')
    await expect(page.getByTestId('widget-order-entry-probe')).toHaveAttribute(
      'data-x-theme',
      'trading-light',
    )
    await expect(page.getByTestId('order-entry')).toBeVisible()
  })
})

test.describe('C demo flow', () => {
  test('C captures the complete static state set', async ({ page }, testInfo) => {
    await boot(page, '/?static=1')
    await shot(page, testInfo, 'C-default-positions')
    await page.getByRole('tab', { name: 'Orders' }).click()
    await shot(page, testInfo, 'C-orders')
    const row = page.getByTestId('blotter-grid').getByRole('row').nth(1)
    await row.getByRole('gridcell').first().click()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('order-detail-drawer')).toBeVisible()
    await shot(page, testInfo, 'C-order-detail')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('order-detail-drawer')).toHaveCount(0)

    await page.getByTestId('order-buy').click()
    await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
    await shot(page, testInfo, 'C-confirm-dialog')
    await page.keyboard.press('Escape')

    await page.getByTestId('strategy-trigger').click()
    await expect(page.getByTestId('strategy-drawer')).toBeVisible()
    await shot(page, testInfo, 'C-strategy-drawer')
    await page.keyboard.press('Escape')

    await page.getByTestId('view-menu-trigger').click()
    await expect(page.getByRole('menu')).toBeVisible()
    await shot(page, testInfo, 'C-view-menu')
    await page.keyboard.press('Escape')

    await page.getByTestId('symbol-picker-input').click()
    await page.getByTestId('symbol-picker-input').fill('nv')
    await expect(page.getByTestId('symbol-option-NVDA')).toBeVisible()
    await shot(page, testInfo, 'C-symbol-picker-filter')
    await page.getByTestId('symbol-picker-input').fill('zzz')
    await expect(page.getByTestId('symbol-picker-empty')).toBeVisible()
    await shot(page, testInfo, 'C-symbol-picker-empty')
    await page.keyboard.press('Escape')

    await page.getByTestId('order-quantity').fill('0')
    await page.getByTestId('order-buy').click()
    await expect(page.getByText('Quantity must be greater than zero')).toBeVisible()
    await shot(page, testInfo, 'C-invalid-form')

    await page.getByRole('tab', { name: 'Log' }).click()
    await shot(page, testInfo, 'C-log')

    await boot(page, '/?static=1&empty=1')
    await expect(page.getByTestId('positions-empty')).toBeVisible()
    await shot(page, testInfo, 'C-empty-positions')

    await boot(page, '/?static=1', { layout: { version: 1, groups: { main: { watchlist: '30%', center: '42%', right: '28%' }, center: { chart: '50%', blotter: '50%' }, right: { orderbook: '55%', orderentry: '45%' } } } })
    await shot(page, testInfo, 'C-resized-layout')
  })
})

test.describe('D demo flow', () => {
  test('D switches symbol, pauses, ticks, resumes, cancels, confirms, and resets layout', async ({
    page,
  }, testInfo) => {
    await boot(page, '/', { width: 1440, height: 900 })
    await page.getByTestId('symbol-picker-input').click()
    await page.getByTestId('symbol-picker-input').fill('NVDA')
    await page.getByTestId('symbol-option-NVDA').click()
    await expect(page.getByTestId('status-symbol')).toHaveText('NVDA')
    await expect(page.getByTestId('chart-panel')).toContainText('NVDA')
    await expect(page.getByTestId('orderbook-last')).toContainText('NVDA')
    await shot(page, testInfo, 'D-symbol-switched')

    await page.getByTestId('stream-toggle').click()
    await expect(page.getByTestId('stream-state')).toHaveText('Paused')
    const paused = await page.getByTestId('status-last').textContent()
    await page.waitForTimeout(700)
    expect(await page.getByTestId('status-last').textContent()).toBe(paused)
    await page.getByTestId('tick-quotes').click()
    await expect.poll(() => page.getByTestId('status-last').textContent()).not.toBe(paused)
    const stepped = await page.getByTestId('status-last').textContent()
    await page.waitForTimeout(500)
    expect(await page.getByTestId('status-last').textContent()).toBe(stepped)
    await page.getByTestId('stream-toggle').click()
    await expect(page.getByTestId('stream-state')).toContainText('Live · 250 ms')

    const count = Number(await page.getByTestId('order-count').textContent())
    await page.getByTestId('order-quantity').fill('25')
    await page.getByTestId('order-price').fill('190.5')
    await page.getByTestId('order-buy').click()
    await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByTestId('order-confirm-dialog')).toHaveCount(0)
    expect(Number(await page.getByTestId('order-count').textContent())).toBe(count)

    await page.getByTestId('order-buy').click()
    await page.getByTestId('order-confirm').click()
    await expect(page.locator('.x-toast')).toContainText('Buy order submitted')
    await expect(page.getByTestId('order-count')).toHaveText(String(count + 1))
    await shot(page, testInfo, 'D-order-confirmed')
    await page.getByRole('tab', { name: 'Orders' }).click()
    const firstRow = page.getByTestId('blotter-grid').getByRole('row').nth(1)
    await expect(firstRow).toContainText('NVDA')
    await expect(firstRow).toContainText('190.50')
    await firstRow.getByRole('gridcell').first().click()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('order-detail-drawer')).toBeVisible()
    await expect(page.getByTestId('order-detail-symbol')).toHaveText('NVDA')
    await shot(page, testInfo, 'D-order-detail')
    await page
      .getByTestId('order-detail-drawer')
      .getByRole('button', { name: 'Close' })
      .click()
    await expect(page.getByTestId('order-detail-drawer')).toHaveCount(0)

    await page.getByRole('tab', { name: 'Log' }).click()
    await expect(page.getByTestId('log-row').first()).toContainText('Bought 25 NVDA')
    await shot(page, testInfo, 'D-log')

    const watchlist = page.getByTestId('watchlist-panel')
    const widthBefore = await width(page, 'watchlist-panel')
    await dragHandle(page, 'Resize watchlist', 80, 0)
    const widthAfter = await width(page, 'watchlist-panel')
    expect(widthAfter - widthBefore).toBeGreaterThan(40)
    await shot(page, testInfo, 'D-resized')
    await page.reload()
    await page.getByTestId('terminal-root').waitFor()
    expect(Math.abs((await width(page, 'watchlist-panel')) - widthAfter)).toBeLessThan(6)
    await expect(page.getByTestId('status-symbol')).toHaveText('AAPL')
    await page.getByTestId('reset-layout').click()
    expect(Math.abs((await width(page, 'watchlist-panel')) - widthBefore)).toBeLessThan(30)
    await expect(watchlist).toBeVisible()
    await shot(page, testInfo, 'D-final-reset')
  })
})
