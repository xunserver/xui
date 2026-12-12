import { expect, test, type Locator, type Page } from '@playwright/test'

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

test.describe('P2 menu grammar', () => {
  test('menu rows follow density and keep one text axis across item kinds', async ({ page }) => {
    await page.goto('/components/dropdown-menu/')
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
    await page.goto('/components/dropdown-menu/')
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
    await page.goto('/components/dialog/')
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
    await page.goto('/components/drawer/')
    await setPrefs(page, 'trading-dark', 'default')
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
    await page.goto('/components/toast/')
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
    await page.evaluate(() => {
      document.documentElement.dataset.xTheme = 'trading-light'
    })
    const after = await menu.evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(parseColor(after)).not.toEqual(parseColor(before))
  })
})
