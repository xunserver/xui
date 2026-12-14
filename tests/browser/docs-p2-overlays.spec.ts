import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectTextFullyVisible } from '../helpers/menu-text'

type Rgba = [number, number, number, number]

function parseColor(value: string): Rgba {
  const srgb = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(value)
  if (srgb !== null) {
    return [
      Number(srgb[1]) * 255,
      Number(srgb[2]) * 255,
      Number(srgb[3]) * 255,
      Number(srgb[4] ?? 1),
    ]
  }
  const match = /rgba?\(([^)]+)\)/.exec(value)
  if (match === null) return [0, 0, 0, 0]
  const parts = (match[1] ?? '').split(',').map((part) => Number(part.trim()))
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1]
}

function luminance([red, green, blue]: Rgba): number {
  const channel = (value: number) => {
    const normalized = value / 255
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

function contrast(first: Rgba, second: Rgba): number {
  const a = luminance(first)
  const b = luminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

async function samplePixels(
  page: Page,
  locator: Locator,
  points: Array<{ x: number; y: number }>,
): Promise<Rgba[]> {
  const image = (await locator.screenshot({ animations: 'disabled' })).toString('base64')
  return page.evaluate(
    async ({ source, samples }) => {
      const element = new Image()
      element.src = `data:image/png;base64,${source}`
      await element.decode()
      const canvas = document.createElement('canvas')
      canvas.width = element.naturalWidth
      canvas.height = element.naturalHeight
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('2d canvas unavailable')
      context.drawImage(element, 0, 0)
      return samples.map(({ x, y }) => {
        const pixel = context.getImageData(x, y, 1, 1).data
        return [pixel[0] ?? 0, pixel[1] ?? 0, pixel[2] ?? 0, (pixel[3] ?? 255) / 255]
      })
    },
    { source: image, samples: points },
  )
}

async function setPrefs(page: Page, theme: string, density: string) {
  await page.evaluate(
    ({ theme, density }) => {
      localStorage.setItem('x-docs-theme', theme)
      localStorage.setItem('x-docs-density', density)
      localStorage.setItem('x-docs-lang', 'zh')
    },
    { theme, density },
  )
}

async function example(page: Page, slug: string, id: string): Promise<Locator> {
  const frame = page.getByTestId(`docs-example-${slug}-${id}`)
  await frame.scrollIntoViewIfNeeded()
  return frame
}

async function expectInsideViewport(page: Page, locator: Locator, padding = 0) {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  expect(box, 'floating content has a box').not.toBeNull()
  expect(viewport).not.toBeNull()
  expect(box!.x, 'left edge').toBeGreaterThanOrEqual(padding - 0.5)
  expect(box!.y, 'top edge').toBeGreaterThanOrEqual(padding - 0.5)
  expect(box!.x + box!.width, 'right edge').toBeLessThanOrEqual(viewport!.width - padding + 0.5)
  expect(box!.y + box!.height, 'bottom edge').toBeLessThanOrEqual(viewport!.height - padding + 1)
}

async function expectItemInsidePanel(panel: Locator, item: Locator) {
  const panelBox = await panel.boundingBox()
  const itemBox = await item.boundingBox()
  expect(panelBox, 'menu has a box').not.toBeNull()
  expect(itemBox, 'menu item has a box').not.toBeNull()
  expect(itemBox!.y, 'item top stays inside the menu').toBeGreaterThanOrEqual(panelBox!.y - 0.5)
  expect(itemBox!.y + itemBox!.height, 'item bottom stays inside the menu').toBeLessThanOrEqual(
    panelBox!.y + panelBox!.height + 0.5,
  )
  expect(itemBox!.x, 'item left stays inside the menu').toBeGreaterThanOrEqual(panelBox!.x - 0.5)
  expect(itemBox!.x + itemBox!.width, 'item right stays inside the menu').toBeLessThanOrEqual(
    panelBox!.x + panelBox!.width + 0.5,
  )
}

test.describe('P2 menu grammar', () => {
  test('menu rows follow density and keep one text axis across item kinds', async ({ page }) => {
    await page.goto('/en/components/dropdown-menu/')
    for (const [density, expected] of [
      ['compact', 28],
      ['default', 32],
      ['comfortable', 36],
    ] as const) {
      await setPrefs(page, 'trading-dark', density)
      await page.reload()
      const frame = await example(page, 'dropdown-menu', 'states')
      await frame.getByRole('button', { name: 'Actions' }).click()
      const menu = page.getByRole('menu')
      await menu.waitFor()
      for (const selector of [
        '.x-menu-item:not([data-disabled])',
        '.x-menu-checkbox-item',
        '.x-menu-radio-item',
        '.x-menu-sub-trigger',
      ]) {
        const height = await menu.locator(selector).first().evaluate((element) => {
          return Number.parseFloat(getComputedStyle(element).minHeight)
        })
        expect(height, `${density} ${selector}`).toBe(expected)
      }

      const textLeft = async (locator: Locator) =>
        locator.evaluate((element) => {
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
          let node = walker.nextNode()
          while (node !== null && node.textContent !== null && node.textContent.trim().length === 0) {
            node = walker.nextNode()
          }
          if (node === null) return -1
          const range = document.createRange()
          range.selectNodeContents(node)
          return range.getBoundingClientRect().left
        })

      const plain = await textLeft(menu.locator('.x-menu-item').filter({ hasText: 'Rename' }))
      const checked = await textLeft(
        menu.locator('.x-menu-checkbox-item').filter({ hasText: 'Show completed' }),
      )
      const radio = await textLeft(
        menu.locator('.x-menu-radio-item').filter({ hasText: 'Compact' }),
      )
      const submenu = await textLeft(
        menu.locator('.x-menu-sub-trigger').filter({ hasText: 'Sort by' }),
      )
      expect(Math.abs(plain - checked)).toBeLessThanOrEqual(0.5)
      expect(Math.abs(plain - radio)).toBeLessThanOrEqual(0.5)
      expect(Math.abs(plain - submenu)).toBeLessThanOrEqual(0.5)

      const indicator = menu.locator('.x-menu-checkbox-item .x-menu-item-indicator').first()
      expect(await indicator.getAttribute('data-state')).toBe('checked')
      expect(await indicator.evaluate((element) => getComputedStyle(element).visibility)).toBe(
        'visible',
      )
      const hidden = menu.locator('.x-menu-radio-item .x-menu-item-indicator').first()
      expect(await hidden.getAttribute('data-state')).toBe('unchecked')
      expect(await hidden.evaluate((element) => getComputedStyle(element).visibility)).toBe(
        'hidden',
      )

      const dangerColor = await menu
        .locator('.x-menu-item[data-tone="danger"]')
        .evaluate((element) => getComputedStyle(element).color)
      const dangerProbe = await page.evaluate(() => {
        const probe = document.createElement('div')
        probe.style.color = 'var(--x-danger)'
        document.body.append(probe)
        const color = getComputedStyle(probe).color
        probe.remove()
        return color
      })
      expect(parseColor(dangerColor).slice(0, 3)).toEqual(parseColor(dangerProbe).slice(0, 3))

      await page.keyboard.press('Escape')
    }
  })

  test('checked state survives focus movement and disabled items cannot activate', async ({
    page,
  }) => {
    await page.goto('/en/components/dropdown-menu/')
    await setPrefs(page, 'trading-dark', 'default')
    await page.reload()
    const frame = await example(page, 'dropdown-menu', 'states')
    await frame.getByRole('button', { name: 'Actions' }).click()
    const menu = page.getByRole('menu')
    await menu.waitFor()
    const checkedItem = menu.locator('.x-menu-checkbox-item').filter({ hasText: 'Show completed' })
    await checkedItem.focus()
    const indicator = checkedItem.locator('.x-menu-item-indicator')
    expect(await indicator.evaluate((element) => getComputedStyle(element).visibility)).toBe(
      'visible',
    )
    await expect
      .poll(async () =>
        parseColor(
          await checkedItem.evaluate((element) => getComputedStyle(element).backgroundColor),
        )[3],
      )
      .toBeGreaterThan(0)
    await page.keyboard.press('ArrowDown')
    expect(await indicator.evaluate((element) => getComputedStyle(element).visibility)).toBe(
      'visible',
    )
    const disabled = menu.locator('.x-menu-item[data-disabled]').first()
    await disabled.focus()
    await page.keyboard.press('Enter')
    await expect(menu).toBeVisible()
  })

  test('context menu long labels and submenus stay inside 320 and 390 viewports', async ({
    page,
  }) => {
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/components/context-menu/')
      await setPrefs(page, 'trading-light', 'default')
      await page.reload()
      const frame = await example(page, 'context-menu', 'long-label')
      const triggers = frame.locator('.x-context-menu-trigger')
      await triggers.nth(0).click({ button: 'right' })
      const menu = page.locator('.x-menu-content')
      await menu.waitFor()
      await expectInsideViewport(page, menu, 0)
      await page.keyboard.press('Escape')

      await triggers.nth(1).click({ button: 'right' })
      await menu.waitFor()
      await expectInsideViewport(page, menu, 0)
      await menu.locator('.x-menu-sub-trigger').click()
      const submenu = page.locator('.x-menu-sub-content')
      await submenu.waitFor()
      await expectInsideViewport(page, submenu, 0)
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
    }
  })
})

test.describe('P2 tooltip and modal layers', () => {
  test('tooltip stays in the viewport and keeps its arrow inside the trigger at both edges', async ({
    page,
  }) => {
    for (const width of [390, 320]) {
      for (const index of [0, 1]) {
        await page.setViewportSize({ width, height: 844 })
        await page.goto('/components/tooltip/')
        await setPrefs(page, 'trading-dark', 'default')
        await page.reload()
        const frame = await example(page, 'tooltip', 'edge')
        const trigger = frame.getByRole('button').nth(index)
        await trigger.hover()
        const tooltip = page.getByRole('tooltip')
        await tooltip.waitFor()
        await expectInsideViewport(page, tooltip, 0)
        const arrow = tooltip.locator('.x-tooltip-arrow')
        await expect(arrow).toHaveCount(1)
        const triggerBox = await trigger.boundingBox()
        const arrowBox = await arrow.boundingBox()
        expect(triggerBox).not.toBeNull()
        expect(arrowBox).not.toBeNull()
        expect(arrowBox!.x).toBeGreaterThanOrEqual(triggerBox!.x - 0.5)
        expect(arrowBox!.x + arrowBox!.width).toBeLessThanOrEqual(
          triggerBox!.x + triggerBox!.width + 0.5,
        )
      }
    }
  })

  test('nested dialog overlays close the top layer first and restore the trigger', async ({
    page,
  }) => {
    await page.goto('/en/components/dialog/')
    await setPrefs(page, 'trading-dark', 'default')
    await page.reload()
    const frame = await example(page, 'dialog', 'form')
    const trigger = frame.getByRole('button', { name: 'Edit strategy' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await dialog.getByRole('combobox', { name: 'Venue' }).click()
    const listbox = page.getByRole('listbox')
    await listbox.waitFor()
    await page.keyboard.press('Escape')
    await expect(listbox).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('drawer sides attach to the viewport at 390 and keep the close action reachable', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      await page.goto('/en/components/drawer/')
      await setPrefs(page, theme, 'default')
      await page.reload()
      const frame = await example(page, 'drawer', 'sides')
      for (const side of ['top', 'right', 'bottom', 'left']) {
        await frame.getByRole('button', { name: `Open ${side}` }).click()
        const drawer = page.getByRole('dialog', { name: `${side} drawer` })
        await drawer.waitFor()
        await page.waitForTimeout(260)
        await expectInsideViewport(page, drawer, 0)
        await expect(drawer.getByRole('button', { name: 'Close' })).toBeVisible()
        await drawer.getByRole('button', { name: 'Close' }).click()
        await expect(drawer).toBeHidden()
      }
    }
  })
})

test.describe('P2 feedback contracts', () => {
  test('alert and toast keep a neutral surface with a small tone accent', async ({ page }) => {
    await page.goto('/components/alert/')
    await setPrefs(page, 'trading-dark', 'default')
    await page.reload()
    const alert = page.getByTestId('example-alert-tones').locator('.x-alert').first()
    const border = await alert.evaluate((element) => getComputedStyle(element).borderTopColor)
    const accent = await alert.evaluate(
      (element) => getComputedStyle(element).borderInlineStartColor,
    )
    const backgroundImage = await alert.evaluate(
      (element) => getComputedStyle(element).backgroundImage,
    )
    expect(backgroundImage).toBe('none')
    expect(parseColor(border).slice(0, 3)).not.toEqual(parseColor(accent).slice(0, 3))

    await page.goto('/components/toast/')
    await page.reload()
    const frame = await example(page, 'toast', 'tones')
    await frame.getByRole('button', { name: 'Info' }).click()
    const toast = page.locator('.x-toast').last()
    await toast.waitFor()
    expect(
      await toast.evaluate((element) => getComputedStyle(element).backgroundImage),
    ).toBe('none')
    const toastBorder = await toast.evaluate(
      (element) => getComputedStyle(element).borderTopColor,
    )
    const toastAccent = await toast.evaluate(
      (element) => getComputedStyle(element).borderInlineStartColor,
    )
    expect(parseColor(toastBorder).slice(0, 3)).not.toEqual(parseColor(toastAccent).slice(0, 3))
  })

  test('progress painted fill clears 3:1 against the track at low, middle, and full values', async ({
    page,
  }) => {
    for (const theme of ['trading-dark', 'trading-light']) {
      await page.goto('/components/progress/')
      await setPrefs(page, theme, 'default')
      await page.reload()
      const bars = page.getByTestId('example-progress-low').locator('.x-progress')
      const zeroBox = await bars.nth(0).boundingBox()
      expect(zeroBox).not.toBeNull()
      const [track] = await samplePixels(page, bars.nth(0), [
        { x: 2, y: Math.floor(zeroBox!.height / 2) },
      ])
      for (const index of [1, 2, 4, 6, 7]) {
        const bar = bars.nth(index)
        const box = await bar.boundingBox()
        expect(box).not.toBeNull()
        const points = [
          { x: 2, y: Math.floor(box!.height / 2) },
          { x: Math.floor(box!.width / 2), y: Math.floor(box!.height / 2) },
          { x: box!.width - 2, y: Math.floor(box!.height / 2) },
        ]
        const [start, middle, end] = await samplePixels(page, bar, points)
        const filled =
          index === 6
            ? [start, middle, end]
            : index === 4
              ? [start, middle]
              : [start]
        for (const sample of filled) {
          const ratio = contrast(sample!, track!)
          expect(
            ratio,
            `${theme} progress ${index} ${JSON.stringify(sample)} vs ${JSON.stringify(track)}`,
          ).toBeGreaterThanOrEqual(3)
        }
      }
    }
  })

  test('toast queue is FIFO, keeps focus, and keeps long text inside a narrow viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/en/components/toast/')
    await setPrefs(page, 'trading-dark', 'default')
    await page.reload()
    const frame = await example(page, 'toast', 'queue')
    const add = frame.getByRole('button', { name: 'Add three' })
    await add.focus()
    await add.click()
    await expect(page.locator('.x-toast')).toHaveCount(2)
    await expect(page.locator('.x-toast-title')).toHaveText(['Connection unstable', 'Sync failed'])
    await expect(add).toBeFocused()

    await frame.getByRole('button', { name: 'Long text' }).click()
    const toast = page.locator('.x-toast').last()
    await toast.waitFor()
    await expectInsideViewport(page, toast, 0)
    const content = toast.locator('.x-toast-content')
    const close = toast.locator('.x-toast-close')
    const contentBox = await content.boundingBox()
    const closeBox = await close.boundingBox()
    expect(contentBox).not.toBeNull()
    expect(closeBox).not.toBeNull()
    expect(closeBox!.x).toBeGreaterThanOrEqual(contentBox!.x + contentBox!.width - 0.5)
  })

  test('skeleton loading and ready rows keep the same measured height', async ({ page }) => {
    await page.goto('/design-system/')
    await setPrefs(page, 'trading-dark', 'default')
    await page.reload()
    const list = page.getByTestId('p2-skeleton-list')
    await list.scrollIntoViewIfNeeded()
    const before = await list.evaluate((element) => element.getBoundingClientRect().height)
    await page.getByTestId('p2-loading-toggle').click()
    await expect(list.locator('.p2-ready-row')).toHaveCount(3)
    const after = await list.evaluate((element) => element.getBoundingClientRect().height)
    expect(Math.abs(after - before), `skeleton ${before} vs ready ${after}`).toBeLessThanOrEqual(1)
  })

  test('reduced motion keeps skeleton, spinner, progress, and toast identifiable', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/design-system/')
    await setPrefs(page, 'trading-dark', 'default')
    await page.reload()
    const section = page.getByTestId('p2-overlays-showcase')
    await section.scrollIntoViewIfNeeded()

    expect(
      await section.locator('.x-skeleton').first().evaluate(
        (element) => getComputedStyle(element, '::after').display,
      ),
    ).toBe('none')
    expect(
      await section.locator('.x-spinner-indicator').first().evaluate(
        (element) => getComputedStyle(element).animationName,
      ),
    ).toBe('none')
    const indeterminate = section.locator('.x-progress[data-state="indeterminate"]').first()
    expect(
      await indeterminate.evaluate(
        (element) => getComputedStyle(element, '::-webkit-progress-bar').animationName,
      ),
    ).toBe('none')
    const bar = (await indeterminate.screenshot({ animations: 'disabled' })).toString('base64')
    const painted = await page.evaluate(async ({ source }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${source}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')
      if (context === null) return false
      context.drawImage(image, 0, 0)
      const row = context.getImageData(0, Math.floor(image.naturalHeight / 2), image.naturalWidth, 1)
      for (let index = 0; index < row.data.length; index += 4) {
        const pixel = [row.data[index] ?? 0, row.data[index + 1] ?? 0, row.data[index + 2] ?? 0]
        if (pixel[2] > pixel[0] + 20) return true
      }
      return false
    }, { source: bar })
    expect(painted, 'indeterminate band remains painted').toBe(true)

    await page.getByTestId('p2-toast-info').click()
    const toast = page.locator('.x-toast').first()
    await toast.waitFor()
    expect(await toast.evaluate((element) => getComputedStyle(element).animationName)).toBe('none')
  })
})

test.describe('P2 integrated workspace', () => {
  test('rename, sync success/failure, delete to empty, create, and reset', async ({ page }) => {
    await page.goto('/design-system/')
    await setPrefs(page, 'trading-dark', 'default')
    await page.reload()
    const workspace = page.getByTestId('p2-workspace')
    await workspace.scrollIntoViewIfNeeded()

    await page.getByTestId('p2-workspace-row-4812').click()
    await page.getByTestId('p2-workspace-rename').click()
    const rename = page.getByTestId('p2-rename-dialog')
    await rename.waitFor()
    await page.getByTestId('p2-rename-input').fill('AAPL · Renamed 120')
    await page.getByTestId('p2-rename-save').click()
    await expect(rename).toBeHidden()
    await expect(page.getByTestId('p2-workspace-row-4812')).toContainText('AAPL · Renamed 120')

    await page.getByTestId('p2-workspace-sync').click()
    await expect(page.getByTestId('p2-workspace-success')).toBeVisible({ timeout: 5000 })

    await page.getByTestId('p2-workspace-state').getByText('模拟同步失败', { exact: true }).click()
    await page.getByTestId('p2-workspace-sync').click()
    await expect(page.getByTestId('p2-workspace-error')).toBeVisible({ timeout: 5000 })
    await page.getByTestId('p2-workspace-state').getByText('模拟同步失败', { exact: true }).click()
    await page.getByTestId('p2-workspace-state').getByRole('button', { name: '重试' }).click()
    await expect(page.getByTestId('p2-workspace-success')).toBeVisible({ timeout: 5000 })

    let remaining = await page.locator('[data-testid^="p2-workspace-row-"]').count()
    while (remaining > 0) {
      const first = page.locator('[data-testid^="p2-workspace-row-"]').first()
      await first.click()
      await page.getByTestId('p2-workspace-delete').click()
      const dialog = page.getByTestId('p2-delete-dialog')
      await dialog.waitFor()
      await page.getByTestId('p2-delete-confirm').click()
      await expect(dialog).toBeHidden()
      remaining -= 1
    }
    await expect(page.getByTestId('p2-workspace-empty')).toBeVisible()

    await page.getByTestId('p2-workspace-empty').getByRole('button', { name: '创建示例记录' }).click()
    await expect(page.locator('[data-testid^="p2-workspace-row-"]')).toHaveCount(1)
    await page.getByTestId('p2-workspace-reset').click()
    await expect(page.locator('[data-testid^="p2-workspace-row-"]')).toHaveCount(5)
  })

  test('showcase pages stay inside 320, 390, and a 200% zoom proxy without overflow', async ({
    page,
  }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
      { width: 320, height: 844 },
      { width: 720, height: 450 },
    ]) {
      await page.setViewportSize(viewport)
      await page.goto('/design-system/#overlays')
      await setPrefs(page, 'trading-dark', 'default')
      await page.reload()
      const section = page.getByTestId('p2-overlays-showcase')
      await section.waitFor()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${viewport.width}x${viewport.height}`).toBe(0)
    }
  })

  test('open portal surfaces follow a live root theme switch', async ({ page }) => {
    await page.goto('/design-system/#overlays')
    await setPrefs(page, 'trading-dark', 'default')
    await page.reload()
    const trigger = page.getByTestId('p2-menu-anatomy-trigger')
    await trigger.scrollIntoViewIfNeeded()
    await trigger.click()
    const menu = page.getByTestId('p2-menu-anatomy')
    await menu.waitFor()
    const before = await menu.evaluate((element) => getComputedStyle(element).backgroundColor)
    const densityBefore = await menu.evaluate((element) => getComputedStyle(element).paddingTop)
    await page.evaluate(() => {
      document.documentElement.dataset.xTheme = 'trading-light'
      document.documentElement.dataset.xDensity = 'comfortable'
    })
    const after = await menu.evaluate((element) => getComputedStyle(element).backgroundColor)
    const densityAfter = await menu.evaluate((element) => getComputedStyle(element).paddingTop)
    expect(parseColor(after)).not.toEqual(parseColor(before))
    expect(densityAfter).not.toBe(densityBefore)
  })
})

async function activeTestId(page: Page): Promise<string | null> {
  return page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? null)
}

async function activeInside(page: Page, selector: string): Promise<boolean> {
  return page.evaluate(
    (value) => document.activeElement?.closest(value) !== null,
    selector,
  )
}

async function measureMenuLabels(root: Locator): Promise<number[]> {
  return root
    .locator('.x-menu-item, .x-menu-checkbox-item, .x-menu-sub-trigger')
    .evaluateAll((elements) =>
      elements.flatMap((element) => {
        const label = element.querySelector('.x-menu-sub-trigger-label') ?? element
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode()
        while (node !== null && (node.textContent ?? '').trim().length === 0) {
          node = walker.nextNode()
        }
        if (node === null) return []
        const range = document.createRange()
        range.selectNodeContents(node)
        return [range.getBoundingClientRect().left]
      }),
    )
}

test.describe('P2 review follow-ups', () => {
  test('AlertDialog keeps focus inside when the backdrop is pressed', async ({ page }) => {
    for (const width of [320, 390]) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        await page.setViewportSize({ width, height: 844 })
        await page.goto('/components/alert-dialog/')
        await setPrefs(page, theme, 'default')
        await page.reload()
        const frame = await example(page, 'alert-dialog', 'basic')
        const trigger = frame.getByRole('button', { name: 'Delete trade' })
        await trigger.focus()
        await page.keyboard.press('Enter')
        const dialog = page.getByRole('alertdialog')
        await dialog.waitFor()
        expect(await activeInside(page, '[role="alertdialog"]')).toBe(true)
        await page.mouse.click(3, 3)
        await expect(dialog).toBeVisible()
        expect(await activeInside(page, '[role="alertdialog"]')).toBe(true)
        await page.keyboard.press('Shift+Tab')
        expect(await activeInside(page, '[role="alertdialog"]')).toBe(true)
        await page.keyboard.press('Tab')
        expect(await activeInside(page, '[role="alertdialog"]')).toBe(true)
        await page.keyboard.press('Escape')
        await expect(dialog).toBeHidden()
        await expect(trigger).toBeFocused()
      }
    }
  })

  test('showcase overlay delete returns focus to its own launcher, not the workbench', async ({
    page,
  }) => {
    for (const [route, theme] of [
      ['/design-system/#overlays', 'trading-dark'],
      ['/en/design-system/#overlays', 'trading-light'],
    ] as const) {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(route)
      await setPrefs(page, theme, 'default')
      await page.reload()
      await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
      const launcher = page.getByTestId('p2-overlay-confirm-delete')
      await launcher.focus()
      await page.keyboard.press('Enter')
      const dialog = page.getByTestId('p2-delete-dialog')
      await dialog.waitFor()
      expect(await activeInside(page, '[role="alertdialog"]')).toBe(true)
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(launcher).toBeFocused()
    }
  })

  test('workspace Save, Cancel, and delete restore focus to a live row or control', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/en/design-system/#overlays')
    await setPrefs(page, 'trading-dark', 'compact')
    await page.reload()
    const row = page.getByTestId('p2-workspace-row-4812')
    await row.scrollIntoViewIfNeeded()

    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Rename' }).click()
    const rename = page.getByTestId('p2-rename-dialog')
    await rename.waitFor()
    await page.getByTestId('p2-rename-input').fill('AAPL · Focus restored')
    await page.getByTestId('p2-rename-save').click()
    await expect(rename).toBeHidden()
    await expect.poll(() => activeTestId(page)).toBe('p2-workspace-row-4812')
    await page.keyboard.press('Tab')
    expect(await activeInside(page, '[data-testid="p2-workspace"]')).toBe(true)

    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Delete record' }).click()
    const dialog = page.getByTestId('p2-delete-dialog')
    await dialog.waitFor()
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(dialog).toBeHidden()
    await expect.poll(() => activeTestId(page)).toBe('p2-workspace-row-4812')

    await row.click()
    await page.getByTestId('p2-workspace-delete').click()
    await dialog.waitFor()
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(dialog).toBeHidden()
    await expect.poll(() => activeTestId(page)).toBe('p2-workspace-row-4812')

    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Delete record' }).click()
    await dialog.waitFor()
    await page.getByTestId('p2-delete-confirm').click()
    await expect(dialog).toBeHidden()
    await expect
      .poll(async () => {
        const id = await activeTestId(page)
        if (id === 'p2-workspace-reset') return true
        const live = await page.evaluate(
          () => document.activeElement?.closest('[data-testid="p2-workspace"]') !== null,
        )
        return id?.startsWith('p2-workspace-row-') === true && live
      })
      .toBe(true)
  })

  test('workspace reset clears sync results, the failure switch, and in-flight timers', async ({
    page,
  }) => {
    await page.goto('/en/design-system/#overlays')
    await setPrefs(page, 'trading-dark', 'compact')
    await page.reload()
    const state = page.getByTestId('p2-workspace-state')
    const fail = state.getByRole('checkbox', { name: 'Simulate sync failure' })
    const sync = page.getByTestId('p2-workspace-sync')
    const reset = page.getByTestId('p2-workspace-reset')
    await state.scrollIntoViewIfNeeded()

    await fail.click()
    await expect(fail).toBeChecked()
    await sync.click()
    await expect(page.getByTestId('p2-workspace-error')).toBeVisible({ timeout: 5000 })
    await reset.click()
    await expect(state).toContainText('Not synced yet')
    await expect(fail).not.toBeChecked()
    await page.waitForTimeout(1200)
    await expect(page.getByTestId('p2-workspace-success')).toHaveCount(0)
    await expect(page.getByTestId('p2-workspace-error')).toHaveCount(0)
    await expect(page.locator('[data-testid^="p2-workspace-row-"]')).toHaveCount(5)

    await sync.click()
    await page.waitForTimeout(120)
    await reset.click()
    await page.waitForTimeout(1200)
    await expect(page.getByTestId('p2-workspace-success')).toHaveCount(0)
    await expect(page.getByTestId('p2-workspace-error')).toHaveCount(0)
    await expect(state).toContainText('Not synced yet')
  })

  test('right-click rename, copy, cancel, delete, and reset complete the workspace flow', async ({
    page,
  }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/en/design-system/#overlays')
    await setPrefs(page, 'trading-dark', 'compact')
    await page.reload()
    const row = page.getByTestId('p2-workspace-row-4812')
    await row.scrollIntoViewIfNeeded()

    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Rename' }).click()
    await page.getByTestId('p2-rename-dialog').waitFor()
    await page.getByTestId('p2-rename-input').fill('AAPL · Context renamed')
    await page.getByTestId('p2-rename-save').click()
    await expect(row).toContainText('AAPL · Context renamed')
    await expect(page.locator('.x-toast-title').filter({ hasText: 'Saved' })).toHaveCount(1)

    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Copy ID' }).click()
    await expect(page.locator('.x-toast-title').filter({ hasText: 'ID copied' })).toHaveCount(1)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('4812')

    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Delete record' }).click()
    const dialog = page.getByTestId('p2-delete-dialog')
    await dialog.waitFor()
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(row).toHaveCount(1)

    let remaining = await page.locator('[data-testid^="p2-workspace-row-"]').count()
    while (remaining > 0) {
      const first = page.locator('[data-testid^="p2-workspace-row-"]').first()
      await first.click({ button: 'right' })
      await page.getByRole('menuitem', { name: 'Delete record' }).click()
      await dialog.waitFor()
      await page.getByTestId('p2-delete-confirm').click()
      await expect(dialog).toBeHidden()
      remaining -= 1
    }
    await expect(page.getByTestId('p2-workspace-empty')).toBeVisible()
    await page.getByTestId('p2-workspace-reset').click()
    await expect(page.locator('[data-testid^="p2-workspace-row-"]')).toHaveCount(5)
  })

  test('right-click Copy ID reports a denied clipboard write instead of success', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: () => Promise.reject(new DOMException('Write denied', 'NotAllowedError')),
          readText: () => Promise.resolve('clipboard sentinel'),
        },
      })
    })
    await page.goto('/en/design-system/#overlays')
    await setPrefs(page, 'trading-light', 'default')
    await page.reload()
    const row = page.getByTestId('p2-workspace-row-4812')
    await row.scrollIntoViewIfNeeded()

    await row.click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Copy ID' }).click()
    await expect(page.locator('.x-toast-title').filter({ hasText: 'Copy failed' })).toHaveCount(1)
    await expect(page.locator('.x-toast-title').filter({ hasText: 'ID copied' })).toHaveCount(0)
    await expect(
      page.locator('.x-toast-description').filter({ hasText: 'clipboard could not be written' }),
    ).toHaveCount(1)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('clipboard sentinel')
  })

  test('nested density uses the nearest scope for direct and portalled surfaces', async ({
    page,
  }) => {
    for (const [rootDensity, probeDensity] of [
      ['comfortable', 'compact'],
      ['compact', 'comfortable'],
    ] as const) {
      await page.goto('/design-system/#overlays')
      await setPrefs(page, 'trading-dark', rootDensity)
      await page.reload()
      const panel = page.getByTestId(`p2-density-${probeDensity}`)
      await panel.scrollIntoViewIfNeeded()
      const compact = probeDensity === 'compact'
      await expect(panel.locator('.x-alert')).toHaveCSS('padding-top', compact ? '12px' : '16px')
      const toastPadding = await panel.evaluate((element) =>
        getComputedStyle(element).getPropertyValue('--x-toast-padding').trim(),
      )
      expect(toastPadding).toBe(compact ? '.75rem' : '1rem')

      await page.getByTestId(`p2-density-${probeDensity}-popover`).click()
      const popover = page.getByTestId(`p2-density-${probeDensity}-popover-content`)
      await popover.waitFor()
      await expect(popover).toHaveCSS('padding-top', compact ? '12px' : '16px')
      expect(
        await popover.evaluate(
          (element) => element.closest('[data-x-density]')?.getAttribute('data-x-density'),
        ),
      ).toBe(probeDensity)
      await page.keyboard.press('Escape')

      await page.getByTestId(`p2-density-${probeDensity}-menu`).click()
      const menu = page.getByTestId(`p2-density-${probeDensity}-menu-content`)
      await menu.waitFor()
      await expect(menu).toHaveCSS('padding-top', compact ? '4px' : '6px')
      const item = menu.locator('.x-menu-item').first()
      await expect(item).toHaveCSS('min-height', compact ? '28px' : '36px')
      await expect(item).toHaveCSS('padding-inline-start', compact ? '8px' : '12px')
      expect(
        await menu.evaluate(
          (element) => element.closest('[data-x-density]')?.getAttribute('data-x-density'),
        ),
      ).toBe(probeDensity)
      await page.keyboard.press('Escape')
    }
  })

  test('text close buttons fit and stay clear of the title at narrow widths', async ({ page }) => {
    for (const width of [320, 390]) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        for (const density of ['compact', 'default', 'comfortable'] as const) {
          for (const [slug, id, triggerName, closeTestId] of [
            ['dialog', 'header-close', '打开对话框', 'dialog-header-close'],
            ['drawer', 'header-close', '打开抽屉', 'drawer-header-close'],
          ] as const) {
            await page.setViewportSize({ width, height: 844 })
            await page.goto(`/components/${slug}/`)
            await setPrefs(page, theme, density)
            await page.reload()
            const frame = await example(page, slug, id)
            const trigger = frame.getByRole('button', { name: triggerName })
            await trigger.click()
            const dialog = page.getByRole('dialog')
            await dialog.waitFor()
            await page.waitForTimeout(220)
            const close = page.getByTestId(closeTestId)
            const metrics = await close.evaluate((element) => ({
              scrollWidth: element.scrollWidth,
              clientWidth: element.clientWidth,
              scrollHeight: element.scrollHeight,
              clientHeight: element.clientHeight,
            }))
            expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1)
            expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 1)
            const title = dialog.locator(
              slug === 'dialog' ? '.x-dialog-title' : '.x-drawer-title',
            )
            const titleBox = await title.boundingBox()
            const closeBox = await close.boundingBox()
            expect(titleBox).not.toBeNull()
            expect(closeBox).not.toBeNull()
            expect(closeBox!.x).toBeGreaterThanOrEqual(titleBox!.x + titleBox!.width - 1)
            expect(titleBox!.width).toBeGreaterThan(0)
            for (const textElement of [
              title,
              ...(slug === 'dialog'
                ? [dialog.locator('.x-dialog-description')]
                : []),
            ]) {
              const textMetrics = await textElement.evaluate((element) => {
                const range = document.createRange()
                range.selectNodeContents(element)
                const rect = range.getBoundingClientRect()
                return {
                  clientWidth: element.clientWidth,
                  scrollWidth: element.scrollWidth,
                  right: rect.right,
                }
              })
              expect(textMetrics.clientWidth, `${slug} header text keeps a readable column`).toBeGreaterThan(0)
              expect(textMetrics.scrollWidth).toBeLessThanOrEqual(textMetrics.clientWidth + 1)
              expect(
                textMetrics.right,
                `${slug} header text stays clear of the close column`,
              ).toBeLessThanOrEqual(closeBox!.x + 0.5)
            }
            let focused = false
            for (let attempt = 0; attempt < 6; attempt += 1) {
              await page.keyboard.press('Tab')
              if (await close.evaluate((element) => document.activeElement === element)) {
                focused = true
                break
              }
            }
            expect(focused, `${slug} header close is reachable with Tab`).toBe(true)
            const outline = await close.evaluate((element) => {
              const style = getComputedStyle(element)
              return { width: style.outlineWidth, style: style.outlineStyle }
            })
            expect(outline).toEqual({ width: '2px', style: 'solid' })
            await close.click()
            await expect(dialog).toBeHidden()
            await expect(trigger).toBeFocused()
          }
        }
      }
    }
  })

  test('a long header close label leaves the title and description readable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 })
    for (const [slug, id, triggerName, closeTestId] of [
      ['dialog', 'header-close', '打开对话框', 'dialog-header-close'],
      ['drawer', 'header-close', '打开抽屉', 'drawer-header-close'],
    ] as const) {
      await page.goto(`/components/${slug}/`)
      await setPrefs(page, 'trading-light', 'comfortable')
      await page.reload()
      const frame = await example(page, slug, id)
      await frame.getByRole('button', { name: triggerName }).click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      await page.waitForTimeout(220)
      const close = page.getByTestId(closeTestId)
      const title = dialog.locator(slug === 'dialog' ? '.x-dialog-title' : '.x-drawer-title')
      const description = dialog.locator(
        slug === 'dialog' ? '.x-dialog-description' : '.x-drawer-description',
      )
      await title.evaluate((element) => {
        element.textContent = 'Visible title'
      })
      if ((await description.count()) > 0) {
        await description.evaluate((element) => {
          element.textContent = 'Supporting text'
        })
      }
      await close.evaluate((element) => {
        element.textContent = '取消关闭并返回尚未完成的所有对账记录和过滤条件'
      })
      await page.waitForTimeout(80)

      const closeMetrics = await close.evaluate((element) => ({
        clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth,
      }))
      expect(closeMetrics.scrollWidth).toBeLessThanOrEqual(closeMetrics.clientWidth + 1)
      const closeBox = await close.boundingBox()
      expect(closeBox).not.toBeNull()
      for (const textElement of [
        title,
        ...((await description.count()) > 0 ? [description] : []),
      ]) {
        const metrics = await textElement.evaluate((element) => {
          const range = document.createRange()
          range.selectNodeContents(element)
          const rect = range.getBoundingClientRect()
          return {
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
            right: rect.right,
          }
        })
        expect(metrics.clientWidth).toBeGreaterThan(0)
        expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1)
        expect(metrics.right).toBeLessThanOrEqual(closeBox!.x + 0.5)
      }
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(frame.getByRole('button', { name: triggerName })).toBeFocused()
    }
  })

  test('root and submenu text axes align across icon, plain, checked, and subtrigger items', async ({
    page,
  }) => {
    for (const slug of ['dropdown-menu', 'context-menu'] as const) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        for (const density of ['compact', 'default', 'comfortable'] as const) {
          await page.goto(`/components/${slug}/`)
          await setPrefs(page, theme, density)
          await page.reload()
          const frame = await example(page, slug, 'alignment')
          if (slug === 'dropdown-menu') {
            await frame.getByRole('button', { name: '操作' }).click()
          } else {
            await frame.locator('.x-context-menu-trigger').click({ button: 'right' })
          }
          const menu = page.locator('.x-menu-content')
          await menu.waitFor()
          const rootLabels = await measureMenuLabels(menu)
          expect(rootLabels.length).toBeGreaterThanOrEqual(5)
          expect(Math.max(...rootLabels) - Math.min(...rootLabels)).toBeLessThanOrEqual(1)
          await menu.locator('.x-menu-sub-trigger').first().click()
          const submenu = page.locator('.x-menu-sub-content')
          await submenu.waitFor()
          const subLabels = await measureMenuLabels(submenu)
          expect(subLabels.length).toBeGreaterThanOrEqual(2)
          expect(Math.max(...subLabels) - Math.min(...subLabels)).toBeLessThanOrEqual(1)
          await page.keyboard.press('Escape')
          await page.keyboard.press('Escape')
        }
      }
    }
  })

  test('unbroken Toast text stays inside the content column in default and custom containers', async ({
    page,
  }) => {
    for (const width of [320, 390]) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        await page.setViewportSize({ width, height: 400 })
        await page.goto('/components/toast/')
        await setPrefs(page, theme, 'default')
        await page.reload()

        for (const [buttonId, containerId] of [
          ['toast-queue-unbroken', null],
          ['toast-container-long', 'toast-custom-container'],
        ] as const) {
          const frame = await example(page, 'toast', containerId === null ? 'queue' : 'container')
          await frame.getByTestId(buttonId).click()
          const toast = page.locator('.x-toast').last()
          await toast.waitFor()
          const content = toast.locator('.x-toast-content')
          const title = toast.locator('.x-toast-title')
          const description = toast.locator('.x-toast-description')
          for (const element of [content, title, description]) {
            const metrics = await element.evaluate((node) => ({
              scrollWidth: node.scrollWidth,
              clientWidth: node.clientWidth,
            }))
            expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1)
          }
          const contentBox = await content.boundingBox()
          const closeBox = await toast.locator('.x-toast-close').boundingBox()
          expect(contentBox).not.toBeNull()
          expect(closeBox).not.toBeNull()
          expect(closeBox!.x).toBeGreaterThanOrEqual(contentBox!.x + contentBox!.width - 0.5)
          if (containerId !== null) {
            expect(
              await page.evaluate((id) => {
                const container = document.querySelector(`[data-testid="${id}"]`)
                const viewport = container?.querySelector('.x-toast-viewport') ?? null
                return container !== null && viewport !== null
              }, containerId),
            ).toBe(true)
          }
        }
      }
    }
  })

  test('new examples render localized text and accessible names in both languages', async ({
    page,
  }) => {
    const cases = [
      ['alert-dialog', 'long', '删除 3 条记录', 'Delete 3 records'],
      ['alert', 'long', '当前使用默认配置', 'Using the default profile'],
      ['context-menu', 'long-label', '右键点击左侧区域', 'Right-click the leading edge'],
      ['dialog', 'form', '编辑策略', 'Edit strategy'],
      ['drawer', 'sides', '打开右侧抽屉', 'Open right'],
      ['dropdown-menu', 'states', '操作', 'Actions'],
      ['dropdown-menu', 'alignment', '操作', 'Actions'],
      ['context-menu', 'alignment', '操作', 'Actions'],
      ['empty-state', 'no-permission', '无权查看此内容', 'You do not have access'],
      ['empty-state', 'search', '未找到匹配结果', 'No matching results'],
      ['popover', 'filter', '筛选', 'Filter'],
      ['progress', 'low', '不确定', 'Indeterminate'],
      ['spinner', 'scenes', '正在加载记录…', 'Loading records…'],
      ['toast', 'queue', '连续添加三条', 'Add three'],
      ['toast', 'container', '无空格长标识符', 'Unbroken ID'],
      ['tooltip', 'edge', '左边缘', 'Leading edge'],
      ['dialog', 'header-close', '打开对话框', 'Open dialog'],
      ['drawer', 'header-close', '打开抽屉', 'Open drawer'],
    ] as const
    for (const [slug, id, zhMarker, enMarker] of cases) {
      await page.goto(`/components/${slug}/`)
      await page.waitForLoadState('load')
      const zhFrame = page.getByTestId(`docs-example-${slug}-${id}`)
      await expect(zhFrame).toContainText(zhMarker)
      await page.goto(`/en/components/${slug}/`)
      await page.waitForLoadState('load')
      const enFrame = page.getByTestId(`docs-example-${slug}-${id}`)
      await expect(enFrame).toContainText(enMarker)
      expect(await enFrame.innerText()).not.toMatch(/[一-鿿]/)
    }

    await page.goto('/components/skeleton/')
    await page.waitForLoadState('load')
    await expect(page.getByTestId('example-skeleton-list')).toHaveAttribute(
      'aria-label',
      '正在加载记录',
    )
    await page.goto('/en/components/skeleton/')
    await page.waitForLoadState('load')
    await expect(page.getByTestId('example-skeleton-list')).toHaveAttribute(
      'aria-label',
      'Loading records',
    )
  })

  test('Tooltip edge opens localized copy behind both trigger names', async ({ page }) => {
    for (const [route, leading, trailing, body] of [
      [
        '/components/tooltip/',
        '左边缘',
        '右边缘',
        '将指针悬停在边缘触发器上时，长提示会向视口中心方向调整，并保持完整可读。',
      ],
      [
        '/en/components/tooltip/',
        'Leading edge',
        'Trailing edge',
        'A long tooltip with enough words to shift toward the viewport center at the leading edge.',
      ],
    ] as const) {
      await page.goto(route)
      await page.waitForLoadState('load')
      const frame = await example(page, 'tooltip', 'edge')
      for (const name of [leading, trailing]) {
        const trigger = frame.getByRole('button', { name })
        await expect(trigger).toBeVisible()
        await trigger.focus()
        await trigger.hover()
        const tooltip = page.getByRole('tooltip')
        await expect(tooltip).toBeVisible()
        await expect(tooltip).toContainText(body)
        await page.keyboard.press('Escape')
        await expect(tooltip).toBeHidden()
        await expect(trigger).toBeFocused()
      }
    }
  })

  test('EmptyState search clears the filter, restores records, and can search again', async ({
    page,
  }) => {
    for (const lang of ['zh', 'en'] as const) {
      await page.goto(lang === 'zh' ? '/components/empty-state/' : '/en/components/empty-state/')
      await page.waitForLoadState('load')
      const frame = page.getByTestId('docs-example-empty-state-search')
      const clearName = lang === 'zh' ? '清除筛选' : 'Clear filters'
      const againName = lang === 'zh' ? '重新搜索' : 'Search again'
      const clear = frame.getByRole('button', { name: clearName })
      await clear.focus()
      await page.keyboard.press('Enter')
      await expect(frame.getByTestId('empty-state-results')).toBeVisible()
      await expect(frame.getByTestId('empty-state-results').locator('li')).toHaveCount(3)
      await frame.getByRole('button', { name: againName }).click()
      await expect(frame.getByRole('button', { name: clearName })).toBeVisible()
    }
  })

  test('Dialog nests Combobox, Drawer opens DatePicker and errors, Progress switches modes', async ({
    page,
  }) => {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      await page.goto('/design-system/#overlays')
      await setPrefs(page, theme, 'default')
      await page.reload()
      await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()

      await page.getByTestId('p2-dialog-trigger').click()
      const dialog = page.getByTestId('p2-dialog')
      await dialog.waitFor()
      await dialog.getByTestId('p2-dialog-combobox').click()
      await expect(page.getByRole('listbox')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('listbox')).toHaveCount(0)
      await expect(dialog).toBeVisible()
      await dialog.locator('.x-select-trigger').click()
      await expect(page.getByRole('listbox')).toBeVisible()
      await page.keyboard.press('Escape')
      await dialog.getByRole('button', { name: '嵌套 Popover' }).click()
      await expect(page.getByRole('dialog', { name: '嵌套 Popover' })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()

      await page.getByTestId('p2-drawer-trigger').click()
      const drawer = page.getByTestId('p2-drawer')
      await drawer.waitFor()
      await page.waitForTimeout(220)
      await drawer.getByRole('combobox', { name: '标的' }).click()
      await expect(page.getByRole('listbox'), 'Drawer Combobox opens its portal').toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('listbox')).toHaveCount(0)
      await expect(drawer).toBeVisible()
      await drawer.getByRole('button', { name: '打开日历' }).click()
      await expect(page.getByRole('grid')).toBeVisible()
      await page.keyboard.press('Escape')
      await drawer.getByTestId('p2-drawer-quantity').fill('0')
      await expect(drawer.getByTestId('p2-drawer-quantity-error')).toBeVisible()
      await expect(drawer.getByRole('button', { name: '保存更改' })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(drawer).toBeHidden()

      const progress = page.getByTestId('p2-progress-live')
      await page.getByRole('button', { name: '不确定', exact: true }).first().click()
      await expect(progress).toHaveAttribute('data-state', 'indeterminate')
      await expect(progress).toHaveAttribute('aria-label', '不确定进度')
      await page.getByTestId('p2-progress-input').fill('37')
      await expect(progress).toHaveAttribute('data-state', 'determinate')
      await expect(progress).toHaveAttribute('value', '37')
      await expect(progress).toHaveAttribute('aria-label', '37%')
      await page.getByRole('button', { name: '完成', exact: true }).click()
      await expect(progress).toHaveAttribute('value', '100')
    }
  })

  test('Dialog form Help tooltip opens across themes, densities, and narrow widths', async ({
    page,
  }) => {
    for (const width of [320, 390]) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        for (const density of ['compact', 'default', 'comfortable'] as const) {
          await page.setViewportSize({ width, height: 844 })
          await page.goto('/components/dialog/')
          await setPrefs(page, theme, density)
          await page.reload()
          const frame = await example(page, 'dialog', 'form')
          await frame.getByRole('button', { name: '编辑策略' }).click()
          const dialog = page.getByRole('dialog')
          await dialog.waitFor()
          const help = dialog.getByRole('button', { name: '帮助' })
          await help.focus()
          await help.hover()
          const tooltip = page.getByRole('tooltip')
          await expect(tooltip).toBeVisible()
          await expect(tooltip).toContainText('嵌套 Tooltip 保持在模态层内。')
          await page.keyboard.press('Escape')
          await expect(tooltip).toBeHidden()
          await page.keyboard.press('Escape')
          await expect(dialog).toBeHidden()
        }
      }
    }
  })

  test('corner Popover copy matches an arrowless panel in both languages', async ({ page }) => {
    for (const [route, titles, body, forbidden] of [
      [
        '/design-system/#overlays',
        ['左上', '右上', '左下', '右下'],
        '面板与触发器保持 4px 距离',
        '箭头',
      ],
      [
        '/en/design-system/#overlays',
        ['Top left', 'Top right', 'Bottom left', 'Bottom right'],
        'surface keeps a 4px distance',
        'arrow',
      ],
    ] as const) {
      await page.goto(route)
      await page.waitForLoadState('load')
      for (const title of titles) {
        await page.getByRole('button', { name: title }).click()
        const panel = page.getByRole('dialog', { name: title })
        await panel.waitFor()
        await expect(panel).toContainText(body)
        expect(await panel.innerText()).not.toContain(forbidden)
        await expect(panel.locator('.x-popover-arrow')).toHaveCount(0)
        await page.keyboard.press('Escape')
      }
    }
  })
  test('touch taps and the 200% zoom equivalent keep overlays reachable', async ({ browser }) => {
    const touchContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    await touchContext.addInitScript(() => {
      localStorage.setItem('x-docs-theme', 'trading-dark')
      localStorage.setItem('x-docs-density', 'default')
      localStorage.setItem('x-docs-lang', 'zh')
    })
    const touch = await touchContext.newPage()
    await touch.goto('/design-system/#overlays')
    await touch.waitForLoadState('load')
    await touch.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
    await touch.getByTestId('p2-quick-filter-trigger').tap()
    await expect(touch.getByTestId('p2-quick-filter')).toBeVisible()
    await touch.keyboard.press('Escape')
    await touch.getByTestId('p2-dialog-trigger').tap()
    await expect(touch.getByTestId('p2-dialog')).toBeVisible()
    await touch.keyboard.press('Escape')
    await touch.getByTestId('p2-toast-info').tap()
    await expect(touch.locator('.x-toast')).toHaveCount(1)
    await touchContext.close()

    const zoomContext = await browser.newContext({
      viewport: { width: 720, height: 450 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    })
    await zoomContext.addInitScript(() => {
      localStorage.setItem('x-docs-theme', 'trading-light')
      localStorage.setItem('x-docs-density', 'default')
      localStorage.setItem('x-docs-lang', 'zh')
    })
    const zoom = await zoomContext.newPage()
    await zoom.goto('/design-system/#overlays')
    await zoom.waitForLoadState('load')
    await zoom.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
    expect(
      await zoom.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBe(0)
    await zoom.getByTestId('p2-dialog-trigger').click()
    await expect(zoom.getByTestId('p2-dialog')).toBeVisible()
    await zoom.keyboard.press('Escape')
    await zoom.getByTestId('p2-overlay-confirm-delete').click()
    await expect(zoom.getByTestId('p2-delete-dialog')).toBeVisible()
    await zoom.keyboard.press('Escape')
    await zoom.getByTestId('p2-drawer-trigger').click()
    await expect(zoom.getByTestId('p2-drawer')).toBeVisible()
    await zoom.waitForTimeout(220)
    await zoom.keyboard.press('Escape')
    await zoom.getByTestId('p2-menu-anatomy-trigger').click()
    await expect(zoom.getByTestId('p2-menu-anatomy')).toBeVisible()
    await zoom.keyboard.press('Escape')
    await zoom.getByTestId('p2-toast-three').click()
    await expect(zoom.locator('.x-toast')).toHaveCount(2)
    await zoomContext.close()
  })

  test('long menus stay inside the 200% viewport and scroll to every item', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 720, height: 450 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    })
    await context.addInitScript(() => {
      localStorage.setItem('x-docs-theme', 'trading-dark')
      localStorage.setItem('x-docs-density', 'default')
      localStorage.setItem('x-docs-lang', 'zh')
    })
    const page = await context.newPage()
    await page.goto('/design-system/#overlays')
    await page.waitForLoadState('load')
    await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
    await page.getByTestId('p2-dialog-trigger').click()
    const dialog = page.getByTestId('p2-dialog')
    await dialog.waitFor()
    await dialog.getByRole('checkbox').click()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    const menus = [
      ['p2-menu-long-trigger', 'p2-menu-long'],
      ['p2-menu-long-top-trigger', 'p2-menu-long-top'],
      ['p2-menu-anatomy-trigger', 'p2-menu-anatomy'],
    ] as const

    for (const theme of ['trading-dark', 'trading-light'] as const) {
      await setPrefs(page, theme, 'default')
      await page.reload()
      await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
      for (const [triggerId, panelId] of menus) {
        await page.evaluate((id) => {
          const trigger = document.querySelector(`[data-testid="${id}"]`)
          if (!(trigger instanceof HTMLElement)) throw new Error(`missing ${id}`)
          window.scrollBy(0, trigger.getBoundingClientRect().top - 211)
        }, triggerId)
        const trigger = page.getByTestId(triggerId)
        await trigger.click()
        const panel = page.getByTestId(panelId)
        await panel.waitFor()
        await page.waitForTimeout(120)

        await expectInsideViewport(page, panel, 0)
        const metrics = await panel.evaluate((element) => ({
          clientHeight: element.clientHeight,
          scrollHeight: element.scrollHeight,
          scrollTop: element.scrollTop,
        }))
        expect(metrics.scrollHeight, `${panelId} scrolls internally`).toBeGreaterThan(
          metrics.clientHeight,
        )

        const items = panel.locator('[role^="menuitem"]:not([data-disabled])')
        const first = items.first()
        const last = items.last()
        const lastLabel = (await last.innerText()).trim()
        if (triggerId.startsWith('p2-menu-long')) {
          await expect(items).toHaveCount(30)
          expect(lastLabel, 'DM-05 keeps an 80-character unbroken item').toHaveLength(80)
          const longLabel = panel.getByText(
            '这是一条用于验证长菜单换行与右缘子菜单定位的中文长标签',
            { exact: true },
          )
          await expect(longLabel, 'DM-05 keeps a Chinese long label').toBeVisible()
          await longLabel.scrollIntoViewIfNeeded()
          await expectItemInsidePanel(panel, longLabel)
          await expect(panel.locator('.x-menu-shortcut')).toHaveText('Ctrl C')
          await expect(panel.getByTestId(`${panelId}-sub-trigger`)).toBeVisible()
          await panel.evaluate((element) => element.scrollTo({ top: 0 }))
        }

        await page.keyboard.press('ArrowDown')
        await expect(first, `${panelId} reaches the first item`).toBeFocused()
        expect(await panel.evaluate((element) => element.scrollTop)).toBe(0)
        await expectItemInsidePanel(panel, first)

        await page.keyboard.press('ArrowUp')
        await expect(last, `${panelId} wraps to the last item`).toBeFocused()
        expect(
          await panel.evaluate((element) => element.scrollTop),
          `${panelId} scrolls to the last item`,
        ).toBeGreaterThan(0)
        await expectItemInsidePanel(panel, last)

        await page.keyboard.press('ArrowDown')
        await expect(first, `${panelId} wraps back to the first item`).toBeFocused()
        expect(await panel.evaluate((element) => element.scrollTop)).toBe(0)

        await page.keyboard.press('Escape')
        await expect(panel).toBeHidden()
        await expect(trigger, `${panelId} restores focus to its trigger`).toBeFocused()
      }
    }

    await page.evaluate(() => {
      const trigger = document.querySelector('[data-testid="p2-menu-long-trigger"]')
      if (!(trigger instanceof HTMLElement)) throw new Error('missing long menu trigger')
      window.scrollBy(0, trigger.getBoundingClientRect().top - 211)
    })
    await page.getByTestId('p2-menu-long-trigger').click()
    const longPanel = page.getByTestId('p2-menu-long')
    await longPanel.waitFor()
    await page.waitForTimeout(120)
    const longBox = await longPanel.boundingBox()
    expect(longBox).not.toBeNull()
    await page.mouse.move(longBox!.x + longBox!.width / 2, longBox!.y + longBox!.height / 2)
    await page.mouse.wheel(0, 600)
    await expect
      .poll(() => longPanel.evaluate((element) => element.scrollTop), {
        message: 'the mouse wheel scrolls the long menu',
      })
      .toBeGreaterThan(0)
    await longPanel.evaluate((element) => element.scrollTo({ top: element.scrollHeight }))
    await expectItemInsidePanel(longPanel, longPanel.locator('[role^="menuitem"]').last())
    await page.keyboard.press('Escape')
    await expect(longPanel).toBeHidden()

    await page.evaluate(() => {
      const trigger = document.querySelector('[data-testid="p2-menu-long-top-trigger"]')
      if (!(trigger instanceof HTMLElement)) throw new Error('missing right long menu trigger')
      window.scrollBy(0, trigger.getBoundingClientRect().top - 211)
    })
    const rightTrigger = page.getByTestId('p2-menu-long-top-trigger')
    await rightTrigger.click()
    const rightPanel = page.getByTestId('p2-menu-long-top')
    await rightPanel.waitFor()
    await page.waitForTimeout(120)
    const rightPanelBox = await rightPanel.boundingBox()
    const rightViewport = page.viewportSize()
    expect(rightPanelBox).not.toBeNull()
    expect(rightViewport).not.toBeNull()
    expect(rightPanelBox!.x + rightPanelBox!.width).toBeGreaterThan(rightViewport!.width - 120)
    const parentItem = page.getByTestId('p2-menu-long-top-sub-trigger')
    await parentItem.focus()
    await page.keyboard.press('ArrowRight')
    const rightSubmenu = page.locator('.x-menu-sub-content')
    await rightSubmenu.waitFor()
    await expectInsideViewport(page, rightSubmenu, 0)
    const rightSubItems = rightSubmenu.locator('[role^="menuitem"]:not([data-disabled])')
    await page.keyboard.press('End')
    await expect(rightSubItems.last(), 'right-edge submenu reaches its last item').toBeFocused()
    await expectItemInsidePanel(rightSubmenu, rightSubItems.last())
    await page.keyboard.press('Escape')
    await expect(rightSubmenu).toHaveCount(0)
    await expect(rightPanel).toBeVisible()
    await expect(parentItem, 'closing the submenu restores the parent item').toBeFocused()
    await page.keyboard.press('Escape')
    await expect(rightPanel).toBeHidden()
    await expect(rightTrigger).toBeFocused()

    await page.getByTestId('p2-menu-anatomy-trigger').click()
    const anatomy = page.getByTestId('p2-menu-anatomy')
    await anatomy.waitFor()
    const subTrigger = anatomy.getByRole('menuitem', { name: '排序方式' })
    await subTrigger.focus()
    await page.keyboard.press('ArrowRight')
    const submenu = page.locator('.x-menu-sub-content')
    await submenu.waitFor()
    await expectInsideViewport(page, submenu, 0)
    await page.keyboard.press('Escape')
    await expect(submenu).toHaveCount(0)
    await expect(anatomy).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(anatomy).toBeHidden()
    await expect(page.getByTestId('p2-menu-anatomy-trigger')).toBeFocused()
    await context.close()
  })

  test('narrow right-edge submenus stay readable for mouse and keyboard', async ({ browser }) => {
    for (const width of [320, 390]) {
      for (const lang of ['zh', 'en'] as const) {
        for (const theme of ['trading-dark', 'trading-light'] as const) {
          const context = await browser.newContext({
            viewport: { width, height: 844 },
            reducedMotion: 'reduce',
          })
          await context.addInitScript(
            ({ lang, theme }) => {
              localStorage.setItem('x-docs-theme', theme)
              localStorage.setItem('x-docs-density', 'default')
              localStorage.setItem('x-docs-lang', lang)
            },
            { lang, theme },
          )
          const page = await context.newPage()
          await page.goto(
            lang === 'zh' ? '/design-system/#overlays' : '/en/design-system/#overlays',
          )
          await page.waitForLoadState('load')
          await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()

          const trigger = page.getByTestId('p2-menu-long-top-trigger')
          await trigger.click()
          const root = page.getByTestId('p2-menu-long-top')
          await root.waitFor()
          const subTrigger = page.getByTestId('p2-menu-long-top-sub-trigger')
          await subTrigger.focus()
          await page.keyboard.press('ArrowRight')
          const submenu = page.locator('.x-menu-sub-content')
          await submenu.waitFor()
          await page.waitForTimeout(150)

          const box = await submenu.boundingBox()
          expect(box, `${lang}/${theme}/${width} submenu has a box`).not.toBeNull()
          expect(box!.width, `${lang}/${theme}/${width} submenu keeps a readable width`).toBeGreaterThanOrEqual(96)
          await expectInsideViewport(page, submenu, 0)
          const items = submenu.locator('[role^="menuitem"]:not([data-disabled])')
          await expect(items).toHaveCount(2)
          await expectTextFullyVisible(items.first(), submenu, `${lang}/${theme}/${width} first`)
          await page.keyboard.press('End')
          await expect(items.last(), `${lang}/${theme}/${width} End reaches the last item`).toBeFocused()
          await expectTextFullyVisible(items.last(), submenu, `${lang}/${theme}/${width} last`)

          await page.keyboard.press('Escape')
          await expect(submenu).toHaveCount(0)
          await expect(root).toBeVisible()
          await expect(subTrigger, 'closing the submenu restores its parent').toBeFocused()
          await page.keyboard.press('Escape')
          await expect(root).toBeHidden()
          await expect(trigger, 'closing the root restores its launcher').toBeFocused()

          await trigger.click()
          await root.waitFor()
          await subTrigger.focus()
          await page.keyboard.press('ArrowRight')
          await submenu.waitFor()
          await page.waitForTimeout(150)
          const mouseItem = submenu.locator('[role^="menuitem"]:not([data-disabled])').first()
          await expectTextFullyVisible(mouseItem, submenu, `${lang}/${theme}/${width} mouse item`)
          await mouseItem.click()
          await expect(page.locator('.x-menu-sub-content')).toHaveCount(0)
          await expect(root).toBeHidden()
          await expect(trigger, 'selecting an item restores its launcher').toBeFocused()
          await context.close()
        }
      }
    }
  })

})
