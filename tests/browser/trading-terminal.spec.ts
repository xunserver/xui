import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?static=1')
  await expect(page.getByTestId('terminal-root')).toBeVisible()
})

test('boots with the complete shell and no page errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.reload()
  for (const id of [
    'top-toolbar',
    'app-shell',
    'watchlist-panel',
    'chart-panel',
    'orderbook-panel',
    'order-entry-panel',
    'blotter-panel',
    'status-bar',
  ]) {
    await expect(page.getByTestId(id)).toBeVisible()
  }
  await expect(page.getByTestId('positions-grid')).toBeVisible()
  expect(errors).toEqual([])
})

test('switches skins by attribute without reloading', async ({ page }) => {
  const root = page.getByTestId('terminal-root')
  const before = await root.evaluate((element) =>
    getComputedStyle(element).getPropertyValue('--x-background'),
  )
  const navigation = page.evaluate(() => performance.getEntriesByType('navigation').length)
  let scriptRequests = 0
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scriptRequests += 1
  })
  await page.getByTestId('skin-select').selectOption('company')
  await expect(root).toHaveAttribute('data-x-theme', 'company')
  const after = await root.evaluate((element) =>
    getComputedStyle(element).getPropertyValue('--x-background'),
  )
  expect(after).not.toBe(before)
  expect(await navigation).toBe(1)
  expect(scriptRequests).toBe(0)
  await page.getByTestId('skin-select').selectOption('trading-dark')
  await expect(root).toHaveAttribute('data-x-theme', 'trading-dark')
  await page.getByTestId('skin-select').selectOption('trading-light')
  await expect(root).toHaveAttribute('data-x-theme', 'trading-light')
  const light = await root.evaluate((element) =>
    getComputedStyle(element).getPropertyValue('--x-background'),
  )
  expect(light).not.toBe(before)
  await page.getByTestId('skin-select').selectOption('trading-dark')
  await expect(root).toHaveAttribute('data-x-theme', 'trading-dark')
})

test('switches density and changes control height', async ({ page }) => {
  const root = page.getByTestId('terminal-root')
  const buy = page.getByTestId('order-buy')
  await page.getByTestId('density-select').selectOption('compact')
  await expect(root).toHaveAttribute('data-x-density', 'compact')
  const compact = await buy.evaluate((element) => element.getBoundingClientRect().height)
  await page.getByTestId('density-select').selectOption('comfortable')
  await expect(root).toHaveAttribute('data-x-density', 'comfortable')
  const comfortable = await buy.evaluate((element) => element.getBoundingClientRect().height)
  expect(comfortable).toBeGreaterThan(compact)
})

test('resizes, persists across reload, resets, and supports the keyboard', async ({ page }) => {
  const watchlist = page.getByTestId('watchlist-panel')
  const handle = page.getByRole('separator', { name: 'Resize watchlist' })
  const before = await watchlist.evaluate((element) => element.getBoundingClientRect().width)
  const box = await handle.boundingBox()
  if (box === null) throw new Error('missing resize handle')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 90, box.y + box.height / 2, { steps: 8 })
  await page.mouse.up()
  const after = await watchlist.evaluate((element) => element.getBoundingClientRect().width)
  expect(Math.abs(after - before)).toBeGreaterThan(20)

  await page.reload()
  await expect(page.getByTestId('terminal-root')).toBeVisible()
  const restored = await page
    .getByTestId('watchlist-panel')
    .evaluate((element) => element.getBoundingClientRect().width)
  expect(Math.abs(restored - after)).toBeLessThan(4)

  await page.getByTestId('reset-layout').click()
  const reset = await page
    .getByTestId('watchlist-panel')
    .evaluate((element) => element.getBoundingClientRect().width)
  expect(Math.abs(reset - before)).toBeLessThan(20)

  const keyboardHandle = page.getByRole('separator', { name: 'Resize watchlist' })
  await keyboardHandle.focus()
  const beforeKeyboard = await watchlist.evaluate((element) => element.getBoundingClientRect().width)
  await page.keyboard.press('ArrowRight')
  await expect
    .poll(async () =>
      watchlist.evaluate((element) => element.getBoundingClientRect().width),
    )
    .not.toBe(beforeKeyboard)
})

test('opens the confirm dialog and the strategy drawer with keyboard dismissal', async ({ page }) => {
  await page.getByTestId('order-buy').click()
  const dialog = page.getByTestId('order-confirm-dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAttribute('aria-modal', 'true')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)

  await page.getByTestId('strategy-trigger').click()
  const drawer = page.getByTestId('strategy-drawer')
  await expect(drawer).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)

  await page.getByTestId('view-menu-trigger').click()
  await expect(page.getByRole('menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
})

test('validates the order form and submits into the blotter', async ({ page }) => {
  const quantity = page.getByTestId('order-quantity')
  await quantity.fill('0')
  await page.getByTestId('order-buy').click()
  await expect(page.getByText('Quantity must be greater than zero')).toBeVisible()
  await expect(quantity).toHaveAttribute('aria-invalid', 'true')

  await quantity.fill('25')
  await page.getByTestId('order-price').fill('190.5')
  await page.getByTestId('order-buy').click()
  const countBefore = Number(await page.getByTestId('order-count').textContent())
  await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
  await page.getByTestId('order-confirm').click()
  await expect(page.locator('.x-toast')).toContainText('Buy order submitted')
  await page.getByRole('tab', { name: 'Orders' }).click()
  await expect(page.getByTestId('order-count')).toHaveText(String(countBefore + 1))
  await expect(page.getByTestId('blotter-grid').getByRole('row').nth(1)).toContainText('AAPL')
})

test('sorts and selects grid rows and updates live values from the app store', async ({ page }) => {
  await page.getByRole('tab', { name: 'Orders' }).click()
  const priceHeader = page.getByRole('columnheader', { name: 'Price' })
  await priceHeader.click()
  await expect(priceHeader).toHaveAttribute('aria-sort', /ascending|descending/)

  const firstRow = page.getByTestId('blotter-grid').getByRole('row').nth(1)
  await firstRow.click()
  await expect(firstRow).toHaveAttribute('aria-selected', 'true')

  const lastBefore = await page
    .getByTestId('watchlist-row-AAPL')
    .locator('td')
    .nth(1)
    .textContent()
  await page.getByTestId('top-toolbar').getByRole('button', { name: 'Tick' }).click()
  await expect
    .poll(async () => page.getByTestId('watchlist-row-AAPL').locator('td').nth(1).textContent())
    .not.toBe(lastBefore)
  await expect(page.getByTestId('orderbook-last')).toBeVisible()
})

test('keeps one scroll owner per region and no shell scrollbar', async ({ page }) => {
  const result = await page.evaluate(() => {
    const owners = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-owner]')).map(
      (element) => element.dataset.scrollOwner,
    )
    const bodyOverflow = getComputedStyle(document.body).overflow
    return { owners, bodyOverflow }
  })
  expect(result.owners).toEqual(
    expect.arrayContaining(['watchlist', 'orderbook', 'blotter', 'log']),
  )
  expect(result.bodyOverflow).not.toBe('auto')
})


test('supports keyboard navigation in toolbar, tabs, and the grid', async ({ page }) => {
  const toolbar = page.getByRole('toolbar', { name: 'Terminal actions' })
  const toolbarButtons = toolbar.getByRole('button')
  await toolbarButtons.first().focus()
  await expect(toolbarButtons.first()).toBeFocused()
  const first = await page.evaluate(() => document.activeElement?.textContent ?? '')
  await page.keyboard.press('ArrowRight')
  await expect
    .poll(async () => page.evaluate(() => document.activeElement?.textContent ?? ''))
    .not.toBe(first)
  expect(
    await page.evaluate(() => document.activeElement?.matches(':focus-visible') ?? false),
  ).toBe(true)

  const positionsTab = page.getByRole('tab', { name: 'Positions' })
  await positionsTab.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('tab', { name: 'Orders' })).toHaveAttribute('aria-selected', 'true')

  await page.getByRole('tab', { name: 'Positions' }).click()
  const cell = page.getByTestId('positions-grid').getByRole('gridcell').first()
  await cell.click()
  const activeBefore = await page.evaluate(
    () => document.activeElement?.closest('[role="gridcell"]')?.textContent ?? '',
  )
  await page.keyboard.press('ArrowDown')
  await expect
    .poll(async () =>
      page.evaluate(
        () => document.activeElement?.closest('[role="gridcell"]')?.textContent ?? '',
      ),
    )
    .not.toBe(activeBefore)
})

test('opens order details, traps focus, and closes on outside press', async ({ page }) => {
  await page.getByRole('tab', { name: 'Orders' }).click()
  const row = page.getByTestId('blotter-grid').getByRole('row').nth(1)
  await row.getByRole('gridcell').first().click()
  await page.keyboard.press('Enter')
  const drawer = page.getByTestId('order-detail-drawer')
  await expect(drawer).toBeVisible()
  for (let index = 0; index < 6; index += 1) {
    await page.keyboard.press('Tab')
    expect(
      await page.evaluate(
        () => document.activeElement?.closest('[data-testid="order-detail-drawer"]') !== null,
      ),
    ).toBe(true)
  }
  await page.mouse.click(5, 5)
  await expect(drawer).toHaveCount(0)
})

test('closes a nested menu before the drawer on Escape', async ({ page }) => {
  await page.getByTestId('strategy-trigger').click()
  const drawer = page.getByTestId('strategy-drawer')
  await expect(drawer).toBeVisible()
  await page.getByTestId('strategy-more').click()
  await expect(page.getByRole('menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await expect(drawer).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
})

test('shows positions and PnL rows with live order book updates', async ({ page }) => {
  await expect(page.getByTestId('positions-grid')).toBeVisible()
  await expect(page.getByTestId('positions-grid').locator('.terminal-pnl').first()).toBeVisible()

  const bidRow = page.locator('.terminal-orderbook-row[data-side="bid"]').first()
  const before = await bidRow.textContent()
  await page.getByTestId('top-toolbar').getByRole('button', { name: 'Tick' }).click()
  await expect.poll(async () => bidRow.textContent()).not.toBe(before)
  expect(
    await page.evaluate(() => {
      const book = document.querySelector('.terminal-orderbook')
      return { tabIndex: book?.getAttribute('tabindex'), role: book?.getAttribute('role') }
    }),
  ).toEqual({ tabIndex: '0', role: 'region' })
})

test('pauses and resumes market updates from the toolbar', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('terminal-root')).toBeVisible()
  const last = page.getByTestId('watchlist-row-AAPL').locator('td').nth(1)
  await expect.poll(async () => last.textContent()).toBeTruthy()
  await page.getByTestId('stream-toggle').click()
  await expect(page.getByTestId('stream-toggle')).toHaveText('Resume')
  await expect(page.getByTestId('stream-state')).toHaveText('Paused')
  await expect(page.getByTestId('stream-state')).not.toContainText('Live')
  await expect(page.locator('.terminal-pnl').first()).toHaveAttribute('data-state', 'muted')
  const paused = await last.textContent()
  await page.waitForTimeout(700)
  expect(await last.textContent()).toBe(paused)
  await page.getByTestId('stream-toggle').click()
  await expect(page.getByTestId('stream-toggle')).toHaveText('Pause')
  await expect(page.getByTestId('stream-state')).toContainText('Live · 250 ms')
  await expect(page.locator('.terminal-pnl').first()).toHaveAttribute('data-state', 'live')
  await expect.poll(async () => last.textContent()).not.toBe(paused)
})

test('opens the watchlist Popover', async ({ page }) => {
  await page.getByTestId('watchlist-popover-trigger').click()
  const popover = page.getByTestId('watchlist-popover')
  await expect(popover).toBeVisible()
  await expect(popover).toContainText('AAPL')
  await page.keyboard.press('Escape')
  await expect(popover).toHaveCount(0)
})

test('domain colors meet text contrast in all three skins', async ({ page }) => {
  async function ratio(locator: import('@playwright/test').Locator): Promise<number> {
    return locator.evaluate((element) => {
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
        return 0.2126 * channel(color[0] ?? 0) + 0.7152 * channel(color[1] ?? 0) + 0.0722 * channel(color[2] ?? 0)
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
      const foreground = parse(style.color)
      const back = parse(background)
      const first = luminance(foreground)
      const second = luminance(back)
      return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
    })
  }

  for (const skin of ['trading-dark', 'company', 'trading-light'] as const) {
    await page.goto(`/?static=1&skin=${skin}`)
    await expect(page.getByTestId('terminal-root')).toBeVisible()
    expect(await ratio(page.getByTestId('watchlist-row-AAPL').locator('td').nth(2))).toBeGreaterThanOrEqual(4.5)
    expect(await ratio(page.getByTestId('order-buy'))).toBeGreaterThanOrEqual(4.5)
    expect(await ratio(page.getByTestId('order-sell'))).toBeGreaterThanOrEqual(4.5)
  }
})

test('company Confirm dialog inherits company tokens', async ({ page }) => {
  await page.goto('/?static=1&skin=company')
  await expect(page.getByTestId('terminal-root')).toBeVisible()
  await page.getByTestId('order-buy').click()
  const dialog = page.getByTestId('order-confirm-dialog')
  await expect(dialog).toBeVisible()
  const result = await dialog.evaluate((element) => {
    const probe = document.createElement('div')
    probe.style.position = 'absolute'
    probe.style.visibility = 'hidden'
    element.appendChild(probe)
    probe.style.backgroundColor = 'var(--x-surface)'
    probe.style.color = 'var(--x-foreground)'
    const probeStyle = getComputedStyle(probe)
    const style = getComputedStyle(element)
    return {
      theme: element.closest('[data-x-theme]')?.getAttribute('data-x-theme') ?? null,
      background: style.backgroundColor,
      expectedBackground: probeStyle.backgroundColor,
      color: style.color,
      expectedColor: probeStyle.color,
    }
  })
  expect(result.theme).toBe('company')
  expect(result.background).toBe(result.expectedBackground)
  expect(result.color).toBe(result.expectedColor)
})
