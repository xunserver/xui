import { expect, test, type FrameLocator, type Page } from '@playwright/test'

const DEMO_DOCUMENT = /\/xui\/demo\/(?:\?.*)?$/
const DEMO_JS = /\/xui\/demo\/assets\/.*\.js(?:\?.*)?$/

async function openDemo(
  page: Page,
  path: 'live-demo/' | 'en/live-demo/' = 'live-demo/',
  waitUntil: 'load' | 'domcontentloaded' | 'commit' = 'load',
) {
  const response = await page.goto(path, { waitUntil })
  expect(response?.status()).toBe(200)
  return page.frameLocator('[data-testid="demo-frame"]')
}

async function expectDemoReady(page: Page, frame: FrameLocator) {
  await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'ready', {
    timeout: 12_000,
  })
  await expect(frame.getByTestId('terminal-root')).toBeVisible()
}

interface RootFrameSample {
  children: number
  height: number
}

interface RootFrameProbeResult {
  frames: RootFrameSample[]
  transitions: RootFrameSample[]
}

async function beginRootFrameProbe(page: Page): Promise<void> {
  await page.evaluate(() => {
    const frames: Array<{ children: number; height: number }> = []
    const transitions: Array<{ children: number; height: number }> = []
    let running = true
    const read = () => {
      const current = document.getElementById('root')
      return {
        children: current === null ? -1 : current.childElementCount,
        height: Math.round(document.documentElement.scrollHeight),
      }
    }
    const root = document.getElementById('root')
    const observer = new MutationObserver(() => transitions.push(read()))
    if (root !== null) observer.observe(root, { childList: true })
    const tick = () => {
      frames.push(read())
      if (running) window.requestAnimationFrame(tick)
    }
    window.requestAnimationFrame(tick)
    ;(
      window as unknown as {
        __rootFrameProbe?: {
          stop: () => RootFrameProbeResult
        }
      }
    ).__rootFrameProbe = {
      stop: () => {
        running = false
        observer.disconnect()
        frames.push(read())
        return { frames, transitions }
      },
    }
  })
}

async function endRootFrameProbe(page: Page): Promise<RootFrameProbeResult> {
  return page.evaluate(() => {
    const probe = (
      window as unknown as {
        __rootFrameProbe?: {
          stop: () => RootFrameProbeResult
        }
      }
    ).__rootFrameProbe
    if (probe === undefined) throw new Error('missing root frame probe')
    return probe.stop()
  })
}

function expectStableRootFrames(
  probe: RootFrameProbeResult,
  heights: { before: number; after: number },
): void {
  expect(probe.frames.length).toBeGreaterThan(5)
  const empty = [...probe.frames, ...probe.transitions].filter((sample) => sample.children <= 0)
  expect(empty, JSON.stringify({ heights, probe })).toEqual([])
  const minimumHeight = Math.min(...probe.frames.map((sample) => sample.height))
  expect(
    minimumHeight,
    JSON.stringify({ heights, minimumHeight, frames: probe.frames }),
  ).toBeGreaterThanOrEqual(Math.min(heights.before, heights.after) - 60)
}

function trackRuntimeErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

async function demoFrame(page: Page) {
  await expect
    .poll(() => page.frames().find((frame) => DEMO_DOCUMENT.test(frame.url())) !== undefined, {
      timeout: 5000,
    })
    .toBe(true)
  const frame = page.frames().find((candidate) => DEMO_DOCUMENT.test(candidate.url()))
  if (frame === undefined) throw new Error('missing demo frame')
  return frame
}

test.describe('F04 live demo shell', () => {
  test('localizes the shell in both languages and embeds the real terminal iframe', async ({
    page,
  }) => {
    for (const entry of [
      {
        path: 'live-demo/' as const,
        lang: 'zh',
        heading: '模拟交易终端',
        description: '由真实 XUI 组件组成的模拟交易终端',
        iframeTitle: '交易终端在线演示',
        openLabel: /全窗口打开/,
        headingPrefix: '在线演示',
      },
      {
        path: 'en/live-demo/' as const,
        lang: 'en',
        heading: 'Simulated trading terminal',
        description: 'A simulated trading terminal built from real XUI components',
        iframeTitle: 'Trading terminal live demo',
        openLabel: /Open full-window/,
        headingPrefix: 'Live demo',
      },
    ]) {
      await page.goto(entry.path)
      await expect(page.locator('.docs-shell')).toHaveAttribute('data-x-layout', 'wide')
      await expect(page.locator('.docs-sidebar')).toHaveCount(0)
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        entry.lang === 'zh' ? 'zh-CN' : 'en',
      )
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.heading)
      await expect(page.locator('main')).toContainText(entry.description)
      await expect(page.locator('.docs-eyebrow')).toContainText(entry.headingPrefix)
      if (entry.lang === 'zh') {
        await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Trading terminal')
      }
      const open = page.getByTestId('demo-open')
      await expect(open).toBeVisible()
      await expect(open).toHaveAttribute('href', '/xui/demo/')
      await expect(open).toHaveAttribute('target', '_blank')
      await expect(open).toHaveAccessibleName(entry.openLabel)
      const iframe = page.getByTestId('demo-frame')
      await expect(iframe).toHaveAttribute('src', '/xui/demo/')
      await expect(iframe).toHaveAttribute('title', entry.iframeTitle)
      await expect(iframe).toHaveAttribute('tabindex', '0')
      const frame = page.frameLocator('[data-testid="demo-frame"]')
      await expectDemoReady(page, frame)
      await expect(frame.getByTestId('terminal-root')).toBeVisible()
      await expect(frame.getByTestId('top-toolbar')).toBeVisible()
      await expect(frame.getByTestId('status-bar')).toBeVisible()
      const skinNote = page.getByTestId('demo-skin-note')
      await expect(skinNote).toBeVisible()
      await expect(skinNote).toContainText(entry.lang === 'zh' ? '独立' : 'independent')
    }
  })

  test('keeps terminal panels, toolbar, and status bar reachable at 1440x900 and 1280x800 without nested scrolling', async ({
    page,
  }) => {
    for (const [width, height] of [
      [1440, 900],
      [1280, 800],
    ] as const) {
      await page.setViewportSize({ width, height })
      const frameLocator = await openDemo(page)
      await expectDemoReady(page, frameLocator)
      const iframe = page.getByTestId('demo-frame')
      const iframeBox = await iframe.boundingBox()
      expect(iframeBox, `${width}x${height} iframe box`).not.toBeNull()
      expect(iframeBox!.width, `${width} iframe width`).toBeGreaterThan(900)
      expect(iframeBox!.height, `${width} iframe height`).toBeGreaterThanOrEqual(440)
      expect(iframeBox!.y, `${width} iframe top`).toBeGreaterThanOrEqual(0)
      expect(iframeBox!.y + iframeBox!.height, `${width} iframe bottom`).toBeLessThanOrEqual(
        height + 2,
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width + 1,
      )

      const frame = await demoFrame(page)
      const geometry = await frame.evaluate(() => {
        const ids = [
          'top-toolbar',
          'watchlist-panel',
          'chart-panel',
          'orderbook-panel',
          'order-entry-panel',
          'blotter-panel',
          'status-bar',
        ]
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        const boxes = Object.fromEntries(
          ids.map((id) => {
            const element = document.querySelector(`[data-testid="${id}"]`)
            if (!(element instanceof HTMLElement)) return [id, null]
            const rect = element.getBoundingClientRect()
            return [
              id,
              {
                width: rect.width,
                height: rect.height,
                left: rect.left,
                top: rect.top,
                right: rect.right,
                bottom: rect.bottom,
              },
            ]
          }),
        )
        const root = document.documentElement
        const body = document.body
        return {
          viewportWidth,
          viewportHeight,
          boxes,
          scrollWidth: Math.max(root.scrollWidth, body.scrollWidth),
          scrollHeight: Math.max(root.scrollHeight, body.scrollHeight),
        }
      })
      for (const [id, box] of Object.entries(geometry.boxes)) {
        expect(box, `${width} ${id} exists`).not.toBeNull()
        const value = box!
        expect(value.width, `${width} ${id} width`).toBeGreaterThan(0)
        expect(value.height, `${width} ${id} height`).toBeGreaterThan(0)
        expect(value.left, `${width} ${id} left`).toBeGreaterThanOrEqual(-1)
        expect(value.top, `${width} ${id} top`).toBeGreaterThanOrEqual(-1)
        expect(value.right, `${width} ${id} right`).toBeLessThanOrEqual(
          geometry.viewportWidth + 1,
        )
        expect(value.bottom, `${width} ${id} bottom`).toBeLessThanOrEqual(
          geometry.viewportHeight + 1,
        )
      }
      expect(geometry.scrollWidth, `${width} terminal no horizontal page scroll`).toBeLessThanOrEqual(
        geometry.viewportWidth + 1,
      )
      expect(geometry.scrollHeight, `${width} terminal no vertical page scroll`).toBeLessThanOrEqual(
        geometry.viewportHeight + 1,
      )
      await expect(iframe).toBeVisible()
      await expect(page.getByTestId('demo-open')).toBeVisible()
    }
  })

  test('rejects an empty iframe document, shows recovery, and accepts a late success', async ({
    page,
  }) => {
    await page.route(DEMO_DOCUMENT, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><html><body></body></html>',
      }),
    )
    await openDemo(page)
    await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'failed', {
      timeout: 10_000,
    })
    const status = page.getByTestId('demo-status')
    await expect(status).toContainText(/未能加载|did not load/)
    const recovery = page.getByTestId('demo-failure-open')
    await expect(recovery).toBeVisible()
    await expect(recovery).toHaveAttribute('href', '/xui/demo/')
    await expect(recovery).toHaveAttribute('target', '_blank')
    await expect(page.getByTestId('demo-open')).toBeVisible()
    await expect(page.locator('main')).toContainText(/模拟交易终端|simulated trading terminal/i)

    await page.unroute(DEMO_DOCUMENT)
    await page.evaluate(() => {
      const iframe = document.querySelector<HTMLIFrameElement>('[data-testid="demo-frame"]')
      if (iframe === null) throw new Error('missing demo frame')
      iframe.src = '/xui/demo/'
    })
    const frame = page.frameLocator('[data-testid="demo-frame"]')
    await expectDemoReady(page, frame)
    await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'ready')
    await expect(page.getByTestId('demo-failure-open')).toHaveCount(0)
    await expect(frame.getByTestId('top-toolbar')).toBeVisible()
  })

  test('times out an unresponsive iframe and replaces failure when loading finishes late', async ({
    page,
  }) => {
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    let held = false
    await page.route(DEMO_DOCUMENT, async (route) => {
      if (!held) {
        held = true
        await gate
      }
      await route.continue()
    })
    const frameLocator = await openDemo(page, 'live-demo/', 'domcontentloaded')
    await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'failed', {
      timeout: 10_000,
    })
    await expect(page.getByTestId('demo-failure-open')).toBeVisible()
    release()
    await expectDemoReady(page, frameLocator)
    await expect(page.getByTestId('demo-failure-open')).toHaveCount(0)
  })

  test('reports failure when the terminal scripts are blocked', async ({ page }) => {
    await page.route(DEMO_JS, (route) => route.abort())
    await openDemo(page, 'en/live-demo/')
    await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'failed', {
      timeout: 10_000,
    })
    const status = page.getByTestId('demo-status')
    await expect(status).toContainText(/did not load/)
    await expect(page.getByTestId('demo-failure-open')).toBeVisible()
    await expect(page.getByTestId('demo-failure-open')).toHaveAttribute('href', '/xui/demo/')
    await expect(page.getByTestId('demo-open')).toBeVisible()
    await expect(page.locator('main')).toContainText(/simulated trading terminal/i)
  })

  test('keeps the fallback explanation and terminal entry when the main bundle is blocked', async ({
    page,
  }) => {
    await page.route('**/assets/main-*.js', (route) => route.abort())
    const response = await page.goto('live-demo/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('data-x-js', 'failed', { timeout: 5000 })
    const note = page.getByTestId('demo-noscript')
    await expect(note).toBeVisible()
    await expect(note).toContainText(/脚本|JavaScript/)
    const entry = page.getByTestId('demo-noscript-open')
    await expect(entry).toBeVisible()
    await expect(entry).toHaveAttribute('href', '/xui/demo/')
    await expect(entry).toHaveAttribute('target', '_blank')
    await expect(page.getByTestId('demo-open')).toBeVisible()
    await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'ready', {
      timeout: 10_000,
    })
  })

  test('shows failure details and a direct terminal link when the main bundle and iframe are blocked, and replaces them on late success', async ({
    page,
  }) => {
    await page.route('**/assets/main-*.js', (route) => route.abort())
    await page.route(/\/xui\/demo\//, (route) => route.abort())
    const response = await page.goto('live-demo/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('data-x-js', 'failed', { timeout: 5000 })
    await expect(page.getByTestId('demo-noscript')).toBeVisible()
    await expect(page.getByTestId('demo-noscript-open')).toHaveAttribute('href', '/xui/demo/')
    const status = page.getByTestId('demo-status')
    await expect(status).toHaveAttribute('data-x-status', 'failed', { timeout: 8000 })
    await expect(status).toContainText(/未能加载|did not load/)
    await expect(page.getByTestId('demo-failure')).toBeVisible()
    const recovery = page.getByTestId('demo-failure-open')
    await expect(recovery).toBeVisible()
    await expect(recovery).toHaveAttribute('href', '/xui/demo/')
    await expect(recovery).toHaveAttribute('target', '_blank')
    await expect(page.getByTestId('demo-open')).toBeVisible()

    await page.unroute(/\/xui\/demo\//)
    await page.evaluate(() => {
      const iframe = document.querySelector<HTMLIFrameElement>('[data-testid="demo-frame"]')
      if (iframe === null) throw new Error('missing demo frame')
      iframe.src = '/xui/demo/?retry=1'
    })
    await expect(status).toHaveAttribute('data-x-status', 'ready', { timeout: 12_000 })
    await expect(page.getByTestId('demo-failure')).toHaveCount(0)
    await expect(page.getByTestId('demo-failure-open')).toHaveCount(0)
  })

  test('shows the fallback while the main bundle is delayed and hides it after the app boots', async ({
    page,
  }) => {
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/assets/main-*.js', async (route) => {
      await gate
      await route.continue()
    })
    const response = await page.goto('live-demo/', { waitUntil: 'commit' })
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('data-x-js', 'slow', { timeout: 5000 })
    const note = page.getByTestId('demo-noscript')
    await expect(note).toBeVisible()
    await expect(page.getByTestId('demo-noscript-open')).toBeVisible()
    await expect(page.getByTestId('demo-noscript-open')).toHaveAttribute('href', '/xui/demo/')
    release()
    await expect(page.locator('html')).toHaveAttribute('data-x-booted', '1', { timeout: 15_000 })
    await expect(note).toBeHidden()
    await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'ready', {
      timeout: 15_000,
    })
  })

  test('keeps the fallback hidden before first paint and avoids layout shift on a normal live demo load', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const shifts: number[] = []
      ;(window as unknown as { __layoutShifts: number[] }).__layoutShifts = shifts
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const layoutShift = entry as PerformanceEntry & { hadRecentInput: boolean; value: number }
          if (!layoutShift.hadRecentInput) shifts.push(layoutShift.value)
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    const frame = await openDemo(page)
    await expectDemoReady(page, frame)
    await expect(page.getByTestId('demo-noscript')).toBeHidden()
    const cls = await page.evaluate(
      () =>
        (window as unknown as { __layoutShifts: number[] }).__layoutShifts.reduce(
          (sum, value) => sum + value,
          0,
        ),
    )
    expect(cls).toBeLessThan(0.01)
  })

  test('supports keyboard entry into the iframe and exit back to the page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const frameLocator = await openDemo(page)
    await expectDemoReady(page, frameLocator)
    const frame = await demoFrame(page)
    const open = page.getByTestId('demo-open')
    await open.focus()
    await page.keyboard.press('Tab')
    const afterOpen = await page.evaluate(() => document.activeElement?.tagName ?? '')
    expect(afterOpen).toBe('IFRAME')
    await page.keyboard.press('Tab')
    await expect
      .poll(() => frame.evaluate(() => document.activeElement?.tagName ?? ''))
      .not.toBe('BODY')
    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press('Shift+Tab')
      const active = await page.evaluate(() => document.activeElement?.tagName ?? '')
      if (active !== 'IFRAME') break
    }
    const exited = await page.evaluate(() => document.activeElement?.tagName ?? '')
    expect(exited).not.toBe('IFRAME')
    await expect
      .poll(() => page.evaluate(() => Boolean(document.activeElement?.closest('main, header, footer'))))
      .toBe(true)
  })

  test('keeps inner panel scrolling and outer page scrolling independent', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    const frameLocator = await openDemo(page)
    await expectDemoReady(page, frameLocator)
    const frame = await demoFrame(page)
    const innerBefore = await frame.evaluate(() => {
      const orderBook = document.querySelector<HTMLElement>('[data-scroll-owner="orderbook"]')
      return {
        orderBookScrollable:
          orderBook !== null && orderBook.scrollHeight > orderBook.clientHeight,
        pageScrollTop: window.scrollY,
      }
    })
    expect(innerBefore.orderBookScrollable).toBe(true)
    await frame.evaluate(() => {
      const orderBook = document.querySelector<HTMLElement>('[data-scroll-owner="orderbook"]')
      if (orderBook !== null) orderBook.scrollTop = 60
    })
    expect(
      await frame.evaluate(
        () => document.querySelector<HTMLElement>('[data-scroll-owner="orderbook"]')?.scrollTop ?? 0,
      ),
    ).toBeGreaterThan(0)
    const outerScrollBefore = await page.evaluate(() => window.scrollY)
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await page.waitForTimeout(50)
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(outerScrollBefore)
    expect(await frame.evaluate(() => window.scrollY)).toBe(0)
    await expect(page.getByTestId('demo-open')).toBeVisible()
  })

  test('keeps shell reachable across terminal skins and densities and leaves site theme independent', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.addInitScript(() => {
      window.localStorage.setItem('x-docs-theme', 'trading-dark')
      window.localStorage.setItem('x-docs-density', 'default')
    })
    const frameLocator = await openDemo(page)
    await expectDemoReady(page, frameLocator)
    const frame = await demoFrame(page)
    const terminal = frameLocator.getByTestId('terminal-root')
    for (const skin of ['trading-dark', 'company', 'trading-light'] as const) {
      await frameLocator.getByTestId('skin-select').selectOption(skin)
      await expect(terminal).toHaveAttribute('data-x-theme', skin)
      await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
      await expect(page.getByTestId('demo-open')).toBeVisible()
      await expect(page.locator('.docs-header')).toBeVisible()
      const iframeBox = await page.getByTestId('demo-frame').boundingBox()
      expect(iframeBox).not.toBeNull()
      expect(iframeBox!.y).toBeGreaterThanOrEqual(0)
      expect(iframeBox!.y + iframeBox!.height).toBeLessThanOrEqual(902)
    }
    for (const density of ['compact', 'comfortable'] as const) {
      await frameLocator.getByTestId('density-select').selectOption(density)
      await expect(terminal).toHaveAttribute('data-x-density', density)
      await expect(page.locator('html')).toHaveAttribute('data-x-density', 'default')
      await expect(page.getByTestId('docs-density-toggle')).toBeVisible()
      await expect(page.getByTestId('demo-open')).toBeVisible()
    }

    await page.getByTestId('docs-theme-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(terminal).toHaveAttribute('data-x-theme', 'trading-light')
    await frameLocator.getByTestId('skin-select').selectOption('company')
    await expect(terminal).toHaveAttribute('data-x-theme', 'company')
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    expect(await frame.evaluate(() => document.querySelector('[data-testid="terminal-root"]')?.getAttribute('data-x-theme'))).toBe('company')
  })

  test('explains the desktop-first limit at 320/390 and keeps a full-window entry without page overflow', async ({
    page,
  }) => {
    for (const width of [320, 390] as const) {
      for (const entry of [
        {
          path: 'live-demo/' as const,
          lang: 'zh',
          heading: '模拟交易终端',
          note: /桌面优先/,
          open: /全窗口打开/,
          content: /模拟交易终端|真实 XUI 组件/,
        },
        {
          path: 'en/live-demo/' as const,
          lang: 'en',
          heading: 'Simulated trading terminal',
          note: /desktop-first/i,
          open: /Open full-window/,
          content: /simulated trading terminal/i,
        },
      ]) {
        await page.setViewportSize({ width, height: 844 })
        await page.goto(entry.path)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.heading)
        const open = page.getByTestId('demo-open')
        await expect(open).toBeVisible()
        await expect(open).toHaveAttribute('href', '/xui/demo/')
        await expect(open).toHaveAttribute('target', '_blank')
        await expect(open).toHaveAccessibleName(entry.open)
        const note = page.getByTestId('demo-mobile-note')
        await expect(note).toBeVisible()
        await expect(note).toContainText(entry.note)
        await expect(note).toContainText(entry.open)
        await expect(note).toContainText(entry.content)
        await expect(note.locator('a[href="/xui/demo/"]')).toBeVisible()
        await expect(page.getByTestId('demo-stage')).toBeHidden()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width + 1,
        )
      }
    }
  })

  test('serves a readable static fallback with descriptions and entry when JavaScript is disabled', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    })
    try {
      const page = await context.newPage()
      const response = await page.goto('/xui/en/live-demo/')
      expect(response?.status()).toBe(200)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Simulated trading terminal',
      )
      await expect(page.locator('main')).toContainText(
        'A simulated trading terminal built from real XUI components',
      )
      await expect(page.getByTestId('demo-open')).toBeVisible()
      await expect(page.getByTestId('demo-open')).toHaveAttribute('href', '/xui/demo/')
      await expect(page.getByTestId('demo-mobile-note')).toBeVisible()
      await expect(page.locator('main')).toContainText(/JavaScript/i)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        391,
      )
    } finally {
      await context.close()
    }
  })

  test('runs the embedded dynamic demo flow: symbol, pause, tick, resume, and a simulated order', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const frameLocator = await openDemo(page)
    await expectDemoReady(page, frameLocator)
    const frame = await demoFrame(page)

    await frameLocator.getByTestId('symbol-picker-input').click()
    await frameLocator.getByTestId('symbol-picker-input').fill('MSFT')
    await expect(frameLocator.getByTestId('symbol-option-MSFT')).toBeVisible()
    await frameLocator.getByTestId('symbol-option-MSFT').click()
    await expect(frameLocator.getByTestId('status-symbol')).toHaveText('MSFT')
    await expect(frameLocator.getByTestId('watchlist-row-MSFT')).toHaveAttribute(
      'data-selected',
      'true',
    )
    await expect(frameLocator.getByTestId('chart-panel')).toContainText('MSFT')
    await expect(frameLocator.getByTestId('order-entry-panel')).toContainText('MSFT')

    const last = frameLocator.getByTestId('status-last')
    await frameLocator.getByTestId('stream-toggle').click()
    await expect(frameLocator.getByTestId('stream-toggle')).toHaveText('Resume')
    await expect(frameLocator.getByTestId('stream-state')).toHaveText('Paused')
    const paused = await last.textContent()
    await page.waitForTimeout(600)
    expect(await last.textContent()).toBe(paused)
    await frameLocator.getByTestId('tick-quotes').click()
    await expect.poll(() => last.textContent()).not.toBe(paused)
    const stepped = await last.textContent()
    await page.waitForTimeout(450)
    expect(await last.textContent()).toBe(stepped)
    await frameLocator.getByTestId('stream-toggle').click()
    await expect(frameLocator.getByTestId('stream-toggle')).toHaveText('Pause')
    await expect(frameLocator.getByTestId('stream-state')).toContainText('Live · 250 ms')
    await expect.poll(() => last.textContent()).not.toBe(stepped)

    const countBefore = Number(await frameLocator.getByTestId('order-count').textContent())
    await frameLocator.getByTestId('order-buy').click()
    await expect(frameLocator.getByTestId('order-confirm-dialog')).toBeVisible()
    await frameLocator.getByRole('button', { name: 'Cancel' }).click()
    await expect(frameLocator.getByTestId('order-confirm-dialog')).toHaveCount(0)
    expect(Number(await frameLocator.getByTestId('order-count').textContent())).toBe(countBefore)
    await frameLocator.getByTestId('order-buy').click()
    await expect(frameLocator.getByTestId('order-confirm-dialog')).toBeVisible()
    await frameLocator.getByTestId('order-confirm').click()
    await expect(frameLocator.locator('.x-toast')).toContainText('Buy order submitted')
    await expect
      .poll(async () => Number(await frameLocator.getByTestId('order-count').textContent()))
      .toBe(countBefore + 1)
    await frameLocator.getByTestId('stream-state').scrollIntoViewIfNeeded()
    const frameElement = await frame.evaluate(() => ({
      scrollY: window.scrollY,
      innerHeight: window.innerHeight,
      scrollHeight: document.documentElement.scrollHeight,
    }))
    expect(frameElement.scrollY).toBe(0)
    expect(frameElement.scrollHeight).toBeLessThanOrEqual(frameElement.innerHeight + 1)
  })

  for (const scenario of [
    { name: 'empty 200 response', body: '' },
    { name: 'syntax error', body: 'export const = ;' },
    { name: 'runtime error', body: "throw new Error('main-boom')" },
    { name: 'top-level await that never resolves', body: 'await new Promise(() => {})' },
  ]) {
    test(`keeps fallback and terminal entry when the main bundle downloads but does not boot (${scenario.name})`, async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const active = new Set<number>()
        const originalSetInterval = window.setInterval.bind(window)
        const originalClearInterval = window.clearInterval.bind(window)
        ;(window as unknown as { __activeIntervals: Set<number> }).__activeIntervals = active
        window.setInterval = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
          const id = originalSetInterval(handler, timeout, ...args)
          active.add(id)
          return id
        }) as typeof window.setInterval
        window.clearInterval = ((id?: number) => {
          if (id !== undefined) active.delete(id)
          return originalClearInterval(id)
        }) as typeof window.clearInterval
      })
      await page.route('**/assets/main-*.js', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'text/javascript; charset=utf-8',
          body: scenario.body,
        }),
      )
      const response = await page.goto('live-demo/')
      expect(response?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('data-x-js', 'failed', { timeout: 5000 })
      const note = page.getByTestId('demo-noscript')
      await expect(note).toBeVisible()
      await expect(note).toContainText(/脚本|JavaScript/)
      const entry = page.getByTestId('demo-noscript-open')
      await expect(entry).toBeVisible()
      await expect(entry).toHaveAttribute('href', '/xui/demo/')
      await expect(entry).toHaveAttribute('target', '_blank')
      await expect
        .poll(
          async () =>
            page.getByTestId('demo-status').getAttribute('data-x-status'),
          { timeout: 10_000 },
        )
        .not.toBe('loading')
      await page.waitForTimeout(400)
      expect(await page.evaluate(() => [...(window as unknown as { __activeIntervals: Set<number> }).__activeIntervals])).toEqual([])
    })
  }

  test('clears the bootstrap polling interval after main-bundle failure shows the fallback state', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const active = new Set<number>()
      const originalSetInterval = window.setInterval.bind(window)
      const originalClearInterval = window.clearInterval.bind(window)
      ;(window as unknown as { __activeIntervals: Set<number> }).__activeIntervals = active
      window.setInterval = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
        const id = originalSetInterval(handler, timeout, ...args)
        active.add(id)
        return id
      }) as typeof window.setInterval
      window.clearInterval = ((id?: number) => {
        if (id !== undefined) active.delete(id)
        return originalClearInterval(id)
      }) as typeof window.clearInterval
    })
    await page.route('**/assets/main-*.js', (route) => route.abort())
    await page.route(/\/xui\/demo\//, (route) => route.abort())
    await page.goto('live-demo/')
    await expect(page.locator('html')).toHaveAttribute('data-x-js', 'failed', { timeout: 5000 })
    await expect(page.getByTestId('demo-failure')).toBeVisible({ timeout: 8000 })
    await page.waitForTimeout(400)
    expect(
      await page.evaluate(() => [
        ...(window as unknown as { __activeIntervals: Set<number> }).__activeIntervals,
      ]),
    ).toEqual([])
  })
  for (const delayMs of [4000, 8000]) {
    test(`keeps the live demo working without hydration errors when the main bundle arrives after the watchdog window (${delayMs}ms)`, async ({
      page,
    }) => {
      test.setTimeout(45_000)
      const errors = trackRuntimeErrors(page)
      await page.route('**/assets/main-*.js', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, delayMs))
        await route.continue()
      })
      const response = await page.goto('live-demo/', { waitUntil: 'commit' })
      expect(response?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('data-x-js', 'failed', {
        timeout: 5000,
      })
      const note = page.getByTestId('demo-noscript')
      await expect(note).toBeVisible()
      await expect(page.getByTestId('demo-noscript-open')).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-x-booted', '1', {
        timeout: delayMs + 15_000,
      })
      await expect(note).toBeHidden()
      await expect(page.locator('html')).toHaveAttribute('data-x-js', '1')
      const frame = page.frameLocator('[data-testid="demo-frame"]')
      await expectDemoReady(page, frame)
      await expect(page.getByTestId('demo-status')).toHaveText('模拟终端已就绪')
      await expect(page.getByTestId('demo-failure')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  }

  test('ignores unrelated error events while the main bundle is delayed', async ({ page }) => {
    test.setTimeout(30_000)
    const errors = trackRuntimeErrors(page)
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/assets/main-*.js', async (route) => {
      await gate
      await route.continue()
    })
    const response = await page.goto('live-demo/', { waitUntil: 'commit' })
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('data-x-js', 'slow', {
      timeout: 5000,
    })
    await page.evaluate(() => {
      window.dispatchEvent(
        new ErrorEvent('error', {
          message: 'unrelated third-party error',
          filename: 'https://cdn.example/third-party/widget.js',
        }),
      )
      window.dispatchEvent(
        new ErrorEvent('error', {
          message: 'unrelated extension error',
          filename: 'chrome-extension://abcdef/content.js',
        }),
      )
      window.setTimeout(() => {
        throw new Error('unrelated async error')
      }, 0)
    })
    await expect.poll(() => errors.some((message) => message.includes('unrelated async error'))).toBe(
      true,
    )
    await page.waitForTimeout(200)
    await expect(page.locator('html')).toHaveAttribute('data-x-js', 'slow')
    await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'loading')
    const note = page.getByTestId('demo-noscript')
    await expect(note).toBeVisible()
    release()
    await expect(page.locator('html')).toHaveAttribute('data-x-booted', '1', {
      timeout: 15_000,
    })
    await expect(note).toBeHidden()
    const frame = page.frameLocator('[data-testid="demo-frame"]')
    await expectDemoReady(page, frame)
    expect(errors.filter((message) => !message.includes('unrelated async error'))).toEqual([])
  })

  test('replaces an inline failure overlay when the main bundle arrives late', async ({ page }) => {
    test.setTimeout(45_000)
    const errors = trackRuntimeErrors(page)
    let releaseMain = () => {}
    const mainGate = new Promise<void>((resolve) => {
      releaseMain = resolve
    })
    let releaseDemoJs = () => {}
    const demoJsGate = new Promise<void>((resolve) => {
      releaseDemoJs = resolve
    })
    await page.route('**/assets/main-*.js', async (route) => {
      await mainGate
      await route.continue()
    })
    await page.route(DEMO_JS, async (route) => {
      await demoJsGate
      await route.continue()
    })
    const response = await page.goto('live-demo/', { waitUntil: 'commit' })
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('data-x-js', 'failed', {
      timeout: 5000,
    })
    await expect(page.getByTestId('demo-failure')).toBeVisible({ timeout: 8000 })
    await expect(page.getByTestId('demo-status')).toHaveAttribute('data-x-status', 'failed')
    const beforeTakeover = await page.evaluate(() =>
      Math.round(document.documentElement.scrollHeight),
    )
    await beginRootFrameProbe(page)
    releaseMain()
    await expect(page.locator('html')).toHaveAttribute('data-x-booted', '1', {
      timeout: 15_000,
    })
    await page.waitForFunction(
      () => !document.documentElement.hasAttribute('data-x-demo-pre-status'),
      null,
      { timeout: 5000 },
    )
    await page.waitForTimeout(150)
    const takeoverProbe = await endRootFrameProbe(page)
    const afterTakeover = await page.evaluate(() =>
      Math.round(document.documentElement.scrollHeight),
    )
    expectStableRootFrames(takeoverProbe, {
      before: beforeTakeover,
      after: afterTakeover,
    })
    releaseDemoJs()
    const frame = page.frameLocator('[data-testid="demo-frame"]')
    await expectDemoReady(page, frame)
    await expect(page.getByTestId('demo-failure')).toHaveCount(0)
    await expect(page.getByTestId('demo-status')).toHaveText('模拟终端已就绪')
    await expect(page.getByTestId('demo-noscript')).toBeHidden()
    expect(errors).toEqual([])
  })

  test('keeps #root populated and page height stable on every frame during client-render takeover', async ({
    page,
  }) => {
    test.setTimeout(45_000)
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/assets/main-*.js', async (route) => {
      await gate
      await route.continue()
    })
    const response = await page.goto('live-demo/', { waitUntil: 'commit' })
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('data-x-js', 'failed', {
      timeout: 5000,
    })
    await expect(page.locator('html')).toHaveAttribute('data-x-client-render', '1', {
      timeout: 5000,
    })
    await page.waitForTimeout(100)
    const before = await page.evaluate(() => Math.round(document.documentElement.scrollHeight))
    await beginRootFrameProbe(page)
    release()
    await expect(page.locator('html')).toHaveAttribute('data-x-booted', '1', {
      timeout: 15_000,
    })
    const frame = page.frameLocator('[data-testid="demo-frame"]')
    await expectDemoReady(page, frame)
    await page.waitForTimeout(300)
    const probe = await endRootFrameProbe(page)
    const after = await page.evaluate(() => Math.round(document.documentElement.scrollHeight))
    expectStableRootFrames(probe, { before, after })
  })

})
