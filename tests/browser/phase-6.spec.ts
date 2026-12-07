import { expect, test, type Page } from '@playwright/test'

test.describe('Phase 6 desktop foundation', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'Phase 6 behavior runs on vite-react')
    await page.goto('/')
  })

  test('composes the desktop shell with one scroll owner per region', async ({ page }) => {
    await page.goto('/?shell=1')
    const shell = page.getByTestId('desktop-shell')
    await expect(shell).toBeVisible()
    await expect(shell.locator('.xui-toolbar')).toBeVisible()
    await expect(shell.locator('.xui-resizable-root').first()).toBeVisible()
    await expect(shell.locator('.xui-panel')).not.toHaveCount(0)
    await expect(shell.getByRole('tab', { name: 'Positions' })).toBeVisible()
    await expect(shell.locator('.xui-table').first()).toBeVisible()

    const ownership = await page.evaluate(() => {
      const regions = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-owner]'))
      return regions.map((owner) => {
        const panelBody = owner.closest('.xui-panel-body')
        if (panelBody === null) return -1
        const scrollable = Array.from(panelBody.querySelectorAll<HTMLElement>('*')).filter(
          (element) => {
            const style = getComputedStyle(element)
            return (
              ['auto', 'scroll'].includes(style.overflowY) ||
              ['auto', 'scroll'].includes(style.overflowX)
            )
          },
        )
        return scrollable.length
      })
    })
    expect(ownership.length).toBeGreaterThanOrEqual(2)
    expect(ownership.every((count) => count === 1)).toBe(true)

    const overflows = await page.evaluate(() => ({
      panelBody: getComputedStyle(document.querySelector('.xui-panel-body')!).overflow,
      root: getComputedStyle(document.querySelector('.xui-resizable-root')!).overflow,
      panel: getComputedStyle(document.querySelector('.xui-resizable-panel')!).overflow,
      table: getComputedStyle(document.querySelector('.xui-table')!).overflow,
    }))
    expect(overflows.panelBody).toBe('visible')
    // The engine may clip its group, but neither the root nor its panels is a
    // scroll owner (§34): no auto/scroll overflow.
    expect(['auto', 'scroll']).not.toContain(overflows.root)
    expect(['auto', 'scroll']).not.toContain(overflows.panel)
    expect(overflows.table).toBe('visible')
  })

  test('pointer drag changes geometry per move and commits once', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable')
    await page.evaluate(() => {
      window.__xuiLayoutChangeCount = 0
      window.__xuiCommitCount = 0
      window.__xuiLastCommit = undefined
    })
    const left = page.getByTestId('p6-resizable-left')
    const handle = page.getByTestId('p6-resizable-handle')
    const before = await left.boundingBox()
    const box = await handle.boundingBox()
    if (before === null || box === null) throw new Error('missing resize geometry')

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 80, box.y + box.height / 2, { steps: 40 })
    const during = await left.boundingBox()
    await page.mouse.up()

    const result = await page.evaluate(() => ({
      changes: window.__xuiLayoutChangeCount ?? 0,
      commits: window.__xuiCommitCount ?? 0,
      last: window.__xuiLastCommit,
    }))
    expect(during?.width).not.toBe(before.width)
    expect(result.changes).toBeGreaterThan(1)
    expect(result.commits).toBe(1)
    expect(result.last?.isUserInteraction).toBe(true)
    expect(Object.keys(result.last?.layout ?? {}).sort()).toEqual(['left', 'right'])
    for (const value of Object.values(result.last?.layout ?? {})) {
      expect(value).toMatch(/^\d+(\.\d+)?%$/)
    }
  })

  test('keyboard resize changes geometry and commits', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable')
    await page.evaluate(() => {
      window.__xuiCommitCount = 0
    })
    const handle = page.getByTestId('p6-resizable-handle')
    const left = page.getByTestId('p6-resizable-left')
    await handle.focus()
    const before = await left.boundingBox()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    const after = await left.boundingBox()
    expect(after?.width).not.toBe(before?.width)
    await expect.poll(() => page.evaluate(() => window.__xuiCommitCount ?? 0)).toBeGreaterThan(0)
    expect(await page.evaluate(() => window.__xuiLastCommit?.isUserInteraction)).toBe(true)
  })

  test('pointer resize does not rerender the application subtree', async ({ page }) => {
    await page.goto('/?shell=1')
    const sidebar = page.getByTestId('shell-sidebar')
    const handle = page.getByRole('separator', { name: 'Resize sidebar' })
    const before = await sidebar.boundingBox()
    const box = await handle.boundingBox()
    if (before === null || box === null) throw new Error('missing shell geometry')
    const renderCount = await page.evaluate(() => window.__xuiResizeRenderCount)
    const heavyWidth = await page.getByTestId('heavy-child').getAttribute('data-width')

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 100, box.y + box.height / 2, { steps: 40 })
    await page.mouse.up()

    const after = await sidebar.boundingBox()
    expect(after?.width).not.toBe(before.width)
    expect(await page.evaluate(() => window.__xuiResizeRenderCount)).toBe(renderCount)
    await expect
      .poll(() => page.getByTestId('heavy-child').getAttribute('data-width'))
      .not.toBe(heavyWidth)
  })

  test('nested split keeps both layouts', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable&state=nested')
    const section = page.getByTestId('p6-resizable')
    const handles = section.getByRole('separator')
    await expect(handles).toHaveCount(2)
    const outer = handles.first()
    const box = await outer.boundingBox()
    if (box === null) throw new Error('missing outer handle')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 60, box.y + box.height / 2, { steps: 20 })
    await page.mouse.up()
    await expect(page.getByTestId('p6-resizable-left')).toBeVisible()
    await expect(section.getByRole('separator')).toHaveCount(2)
  })

  test('restored initialLayout applies percentages', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable&state=restored')
    const root = page.getByTestId('p6-resizable-root')
    const left = page.getByTestId('p6-resizable-left')
    const rootBox = await root.boundingBox()
    const leftBox = await left.boundingBox()
    if (rootBox === null || leftBox === null) throw new Error('missing geometry')
    const ratio = leftBox.width / rootBox.width
    expect(ratio).toBeGreaterThan(0.5)
    expect(ratio).toBeLessThan(0.6)
  })

  test('disabled resizable ignores pointer and keyboard', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable&state=disabled')
    const left = page.getByTestId('p6-resizable-left')
    const handle = page.getByTestId('p6-resizable-handle')
    const before = await left.boundingBox()
    const box = await handle.boundingBox()
    if (before === null || box === null) throw new Error('missing geometry')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 80, box.y + box.height / 2, { steps: 10 })
    await page.mouse.up()
    const afterDrag = await left.boundingBox()
    expect(afterDrag?.width).toBe(before.width)
    await handle.focus()
    await page.keyboard.press('ArrowRight')
    expect((await left.boundingBox())?.width).toBe(before.width)
  })


  test('Resizable clamps to minimum and maximum', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable&state=constraints')
    const root = page.getByTestId('p6-resizable-root')
    const left = page.getByTestId('p6-resizable-left')
    const handle = page.getByTestId('p6-resizable-handle')
    const rootBox = await root.boundingBox()
    let handleBox = await handle.boundingBox()
    if (rootBox === null || handleBox === null) throw new Error('missing constraint geometry')

    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(rootBox.x + rootBox.width + 200, handleBox.y + handleBox.height / 2, {
      steps: 30,
    })
    await page.mouse.up()
    const maxWidth = (await left.boundingBox())?.width ?? 0
    expect(maxWidth / rootBox.width).toBeLessThanOrEqual(0.51)

    handleBox = await handle.boundingBox()
    if (handleBox === null) throw new Error('missing clamped handle')
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(rootBox.x - 200, handleBox.y + handleBox.height / 2, { steps: 30 })
    await page.mouse.up()
    const minWidth = (await left.boundingBox())?.width ?? 0
    expect(minWidth).toBeGreaterThanOrEqual(119)
  })

  test('Resizable keyboard resize stops at constraints', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable&state=constraints')
    await page.evaluate(() => {
      window.__xuiCommitCount = 0
      window.__xuiLastCommit = undefined
    })
    const root = page.getByTestId('p6-resizable-root')
    const left = page.getByTestId('p6-resizable-left')
    const handle = page.getByTestId('p6-resizable-handle')
    const rootBox = await root.boundingBox()
    if (rootBox === null) throw new Error('missing root geometry')
    await handle.focus()
    for (let index = 0; index < 40; index += 1) await page.keyboard.press('ArrowRight')
    const maxWidth = (await left.boundingBox())?.width ?? 0
    expect(maxWidth / rootBox.width).toBeLessThanOrEqual(0.51)
    for (let index = 0; index < 80; index += 1) await page.keyboard.press('ArrowLeft')
    const minWidth = (await left.boundingBox())?.width ?? 0
    expect(minWidth).toBeGreaterThanOrEqual(119)
    expect(await page.evaluate(() => window.__xuiLastCommit?.isUserInteraction)).toBe(true)
  })

  test('Resizable collapses and expands', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable&state=collapse')
    const left = page.getByTestId('p6-resizable-left')
    const root = page.getByTestId('p6-resizable-root')
    const handle = page.getByTestId('p6-resizable-handle')
    const rootBox = await root.boundingBox()
    const handleBox = await handle.boundingBox()
    if (rootBox === null || handleBox === null) throw new Error('missing collapse geometry')
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(rootBox.x - 200, handleBox.y + handleBox.height / 2, { steps: 30 })
    await page.mouse.up()
    await expect.poll(async () => (await left.boundingBox())?.width ?? 999).toBeLessThan(2)

    await handle.focus()
    for (let index = 0; index < 30; index += 1) await page.keyboard.press('ArrowRight')
    await expect.poll(async () => (await left.boundingBox())?.width ?? 0).toBeGreaterThan(100)
  })

  test('nested resizable layouts stay independent', async ({ page }) => {
    await page.goto('/?probe=1&component=resizable&state=nested')
    const left = page.getByTestId('p6-resizable-left')
    const top = page.getByTestId('p6-resizable-top')
    const outer = page.getByRole('separator', { name: 'Resize left panel' })
    const inner = page.getByRole('separator', { name: 'Resize top panel' })

    const leftBefore = await left.boundingBox()
    const topBefore = await top.boundingBox()
    const outerBox = await outer.boundingBox()
    if (leftBefore === null || topBefore === null || outerBox === null) {
      throw new Error('missing nested geometry')
    }
    await page.mouse.move(outerBox.x + outerBox.width / 2, outerBox.y + outerBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(outerBox.x + 60, outerBox.y + outerBox.height / 2, { steps: 20 })
    await page.mouse.up()

    const leftAfterOuter = await left.boundingBox()
    const topAfterOuter = await top.boundingBox()
    expect(leftAfterOuter?.width).not.toBe(leftBefore.width)
    expect(Math.abs((topAfterOuter?.height ?? 0) - topBefore.height)).toBeLessThanOrEqual(1)

    const innerBox = await inner.boundingBox()
    if (innerBox === null) throw new Error('missing inner handle')
    await page.mouse.move(innerBox.x + innerBox.width / 2, innerBox.y + innerBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(innerBox.x, innerBox.y + 60, { steps: 20 })
    await page.mouse.up()
    const topAfterInner = await top.boundingBox()
    expect(topAfterInner?.height).not.toBe(topAfterOuter?.height)
    expect((await left.boundingBox())?.width).toBe(leftAfterOuter?.width)
  })

  test('Table renders native semantics', async ({ page }) => {
    await page.goto('/?probe=1&component=table')
    await expect(page.locator('table > thead > tr > th').first()).toBeVisible()
    await expect(page.locator('table > tbody > tr > td').first()).toBeVisible()
    await expect(page.locator('table > tfoot > tr > td').first()).toBeVisible()
    await expect(page.locator('table > caption')).toHaveText('Positions')
  })

  test('Toolbar is a named roving-focus toolbar', async ({ page }) => {
    await page.goto('/?probe=1&component=toolbar')
    const toolbar = page.getByTestId('p6-toolbar').getByRole('toolbar')
    await expect(toolbar).toHaveAttribute('aria-label', 'Editor toolbar')
    const items = toolbar.locator('.xui-toolbar-item')
    await expect(items).not.toHaveCount(0)
    await items.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(items.nth(1)).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(items.first()).toBeFocused()

    await page.goto('/?probe=1&component=toolbar&state=vertical')
    await expect(page.getByRole('toolbar')).toHaveAttribute('aria-orientation', 'vertical')
  })
})

declare global {
  interface Window {
    __xuiLayoutChangeCount?: number
    __xuiCommitCount?: number
    __xuiLastCommit?: { layout: Record<string, string>; isUserInteraction: boolean }
    __xuiResizeRenderCount?: number
  }
}

test('forwards dir=rtl and reverses toolbar arrow navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'toolbar probe is mounted in vite-react')
  await page.goto('/?probe=1')
  const rtl = page.getByTestId('p6-toolbar-rtl').locator('.xui-toolbar')
  await expect(rtl).toHaveAttribute('dir', 'rtl')
  const items = rtl.getByRole('button')
  await expect(items).toHaveCount(3)
  await items.first().focus()
  await page.keyboard.press('ArrowLeft')
  await expect(items.nth(1)).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(items.first()).toBeFocused()
})
