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

function contrast(foreground: Rgba, background: Rgba): number {
  const first = luminance(foreground)
  const second = luminance(background)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

async function styles(locator: Locator, names: string[]) {
  return locator.evaluate((element, properties) => {
    const style = getComputedStyle(element)
    return Object.fromEntries(properties.map((name) => [name, style.getPropertyValue(name)]))
  }, names)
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

async function expectInsideViewport(page: Page, locator: Locator, padding = 0) {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  expect(box, 'floating content has a box').not.toBeNull()
  expect(viewport).not.toBeNull()
  expect(box!.x, 'left edge').toBeGreaterThanOrEqual(padding - 0.5)
  expect(box!.y, 'top edge').toBeGreaterThanOrEqual(padding - 0.5)
  expect(box!.x + box!.width, 'right edge').toBeLessThanOrEqual(viewport!.width - padding + 0.5)
  expect(box!.y + box!.height, 'bottom edge').toBeLessThanOrEqual(viewport!.height - padding + 1.5)
}

async function prepare(page: Page, theme: 'trading-dark' | 'trading-light' = 'trading-dark') {
  await page.addInitScript((value) => {
    window.localStorage.setItem('x-docs-theme', value)
  }, theme)
}

function example(page: Page, slug: string, id = 'basic'): Locator {
  return page.getByTestId(`docs-example-${slug}-${id}`)
}

test.describe('round-three overlay keyboard and focus', () => {
  test('dialog opens from the keyboard, traps focus, and restores it on Escape', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/en/components/dialog/')
    const trigger = example(page, 'dialog').getByRole('button', { name: 'Edit trade' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Edit trade' })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator(':focus')).toHaveCount(1)
    for (let index = 0; index < 4; index += 1) {
      await page.keyboard.press('Tab')
      expect(
        await page.evaluate(
          () => document.activeElement?.closest('.x-dialog-content') !== null,
        ),
      ).toBe(true)
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('alert dialog closes on Escape and returns focus to the trigger', async ({ page }) => {
    await prepare(page)
    await page.goto('/components/alert-dialog/')
    const trigger = example(page, 'alert-dialog').getByRole('button', { name: 'Delete trade' })
    await trigger.focus()
    await page.keyboard.press('Space')
    const dialog = page.getByRole('alertdialog', { name: 'Delete trade?' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('drawer opens from the keyboard and restores focus', async ({ page }) => {
    await prepare(page)
    await page.goto('/components/drawer/')
    const trigger = example(page, 'drawer').getByRole('button', { name: 'Open filters' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const drawer = page.getByRole('dialog', { name: 'Filters' })
    await expect(drawer).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('dropdown menu moves focus with arrows and restores it on Escape', async ({ page }) => {
    await prepare(page)
    await page.goto('/components/dropdown-menu/')
    const trigger = example(page, 'dropdown-menu').getByRole('button', { name: 'Actions' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await page.keyboard.press('ArrowDown')
    expect(
      await page.evaluate(() => document.activeElement?.closest('[role="menu"]') !== null),
    ).toBe(true)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('context menu opens from the keyboard and restores focus', async ({ page }) => {
    await prepare(page)
    await page.goto('/en/components/context-menu/')
    const trigger = example(page, 'context-menu').locator('.x-context-menu-trigger')
    await trigger.focus()
    await page.keyboard.press('Shift+F10')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('popover opens from the keyboard and closes on Escape', async ({ page }) => {
    await prepare(page)
    await page.goto('/components/popover/')
    const trigger = example(page, 'popover').getByRole('button', { name: 'Account details' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const popover = page.locator('.x-popover-content')
    await expect(popover).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('tooltip opens on trigger focus and closes on Escape', async ({ page }) => {
    await prepare(page)
    await page.goto('/en/components/tooltip/')
    const trigger = example(page, 'tooltip').getByRole('button', { name: 'Hover for help' })
    await trigger.focus()
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(tooltip).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('toast keeps focus out of the live region and uses alert for danger', async ({ page }) => {
    await prepare(page)
    await page.goto('/components/toast/')
    const tones = example(page, 'toast', 'tones')
    await tones.getByRole('button', { name: 'Danger' }).click()
    const toast = page.locator('.x-toast').last()
    await expect(toast).toHaveAttribute('role', 'alert')
    await expect(toast).toHaveAttribute('data-tone', 'danger')
    expect(
      await page.evaluate(
        () => document.querySelector('[data-testid="toast-viewport"]')?.contains(document.activeElement) ?? false,
      ),
    ).toBe(false)
    await toast.getByRole('button', { name: 'Dismiss notification' }).click()
    await expect(toast).toHaveCount(0)
  })
})

test.describe('round-three narrow viewport positioning', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('popover, dropdown menu, tooltip, drawer, and toast stay inside the viewport', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await prepare(page, 'trading-light')

    await page.goto('/en/components/popover/')
    await example(page, 'popover', 'placement')
      .getByRole('button', { name: 'Open order summary' })
      .click()
    const popover = page.locator('.x-popover-content')
    await expect(popover).toBeVisible()
    await expectInsideViewport(page, popover)
    await page.keyboard.press('Escape')

    await page.goto('/en/components/dropdown-menu/')
    await example(page, 'dropdown-menu', 'placement')
      .getByRole('button', { name: 'Row actions' })
      .click()
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expectInsideViewport(page, menu)
    await page.keyboard.press('Escape')

    await page.goto('/en/components/tooltip/')
    await example(page, 'tooltip', 'sides').getByRole('button', { name: 'Right' }).hover()
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toBeVisible()
    await expectInsideViewport(page, tooltip)

    await page.goto('/components/drawer/')
    await example(page, 'drawer', 'left').getByRole('button', { name: 'Open watchlist' }).click()
    const drawer = page.getByRole('dialog', { name: 'Watchlist' })
    await expect(drawer).toBeVisible()
    await expectInsideViewport(page, drawer)
    await page.keyboard.press('Escape')

    await page.goto('/components/toast/')
    await example(page, 'toast').getByRole('button', { name: 'Show toast' }).click()
    const toast = page.locator('.x-toast').first()
    await expect(toast).toBeVisible()
    await expectInsideViewport(page, toast)
  })
})

test.describe('round-three reduced motion', () => {
  test('entry and loading animations stop when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await prepare(page)

    await page.goto('/components/dialog/')
    await example(page, 'dialog').getByRole('button', { name: 'Edit trade' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    expect(
      await page.locator('.x-dialog-content').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')
    await page.keyboard.press('Escape')

    await page.goto('/components/popover/')
    await example(page, 'popover').getByRole('button', { name: 'Account details' }).click()
    await expect(page.locator('.x-popover-content')).toBeVisible()
    expect(
      await page.locator('.x-popover-content').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')
    await page.keyboard.press('Escape')

    await page.goto('/components/dropdown-menu/')
    await example(page, 'dropdown-menu').getByRole('button', { name: 'Actions' }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    expect(
      await page.getByRole('menu').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')
    await page.keyboard.press('Escape')

    await page.goto('/components/drawer/')
    await example(page, 'drawer').getByRole('button', { name: 'Open filters' }).click()
    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible()
    expect(
      await page.locator('.x-drawer-content').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')
    await page.keyboard.press('Escape')

    await page.goto('/components/toast/')
    await example(page, 'toast').getByRole('button', { name: 'Show toast' }).click()
    await expect(page.locator('.x-toast').first()).toBeVisible()
    expect(
      await page.locator('.x-toast').first().evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')

    await page.goto('/components/skeleton/')
    expect(
      await page.locator('.x-skeleton').first().evaluate(
        (element) => getComputedStyle(element, '::after').display,
      ),
    ).toBe('none')

    await page.goto('/components/spinner/')
    expect(
      await page.locator('.x-spinner-indicator').first().evaluate(
        (element) => getComputedStyle(element).animationName,
      ),
    ).toBe('none')

    await page.goto('/components/progress/')
    expect(
      await page.locator('progress.x-progress').last().evaluate(
        (element) => getComputedStyle(element, '::-webkit-progress-bar').animationName,
      ),
    ).toBe('none')
  })

  test('animations stay enabled without a reduced-motion preference', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await prepare(page)

    await page.goto('/components/dialog/')
    await example(page, 'dialog').getByRole('button', { name: 'Edit trade' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    expect(
      await page.locator('.x-dialog-content').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('x-overlay-in')
    await page.keyboard.press('Escape')

    await page.goto('/components/skeleton/')
    expect(
      await page.locator('.x-skeleton').first().evaluate(
        (element) => getComputedStyle(element, '::after').animationName,
      ),
    ).toBe('x-skeleton-shimmer')

    await page.goto('/components/spinner/')
    expect(
      await page.locator('.x-spinner-indicator').first().evaluate(
        (element) => getComputedStyle(element).animationName,
      ),
    ).toBe('x-spin')

    await page.goto('/components/dropdown-menu/')
    await example(page, 'dropdown-menu').getByRole('button', { name: 'Actions' }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    expect(
      await page.getByRole('menu').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('x-fade-in')
    await page.keyboard.press('Escape')

    await page.goto('/components/toast/')
    await example(page, 'toast').getByRole('button', { name: 'Show toast' }).click()
    await expect(page.locator('.x-toast').first()).toBeVisible()
    expect(
      await page.locator('.x-toast').first().evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('x-toast-in')
  })
})

test.describe('round-three semantic surfaces and contrast', () => {
  for (const theme of ['trading-dark', 'trading-light'] as const) {
    test(`overlay and feedback surfaces resolve ${theme} tokens with readable text`, async ({
      page,
    }) => {
      await prepare(page, theme)

      await page.goto('/components/alert/')
      await expect(page.locator('html')).toHaveAttribute('data-x-theme', theme)
      const alerts = example(page, 'alert', 'tones').locator('.x-alert')
      await expect(alerts).toHaveCount(5)
      const alertTitle = alerts.filter({ hasText: 'danger' }).locator('.x-alert-title')
      const alertDescription = alerts
        .filter({ hasText: 'danger' })
        .locator('.x-alert-description')
      const alertBackground = await alerts.first().evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      )
      expect(
        contrast(parseColor(await alertTitle.evaluate((element) => getComputedStyle(element).color)), parseColor(alertBackground)),
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(
          parseColor(await alertDescription.evaluate((element) => getComputedStyle(element).color)),
          parseColor(alertBackground),
        ),
      ).toBeGreaterThanOrEqual(4.5)
      for (const tone of ['info', 'success', 'warning', 'danger']) {
        const accent = await alerts.filter({ hasText: tone }).evaluate(
          (element) => getComputedStyle(element).borderInlineStartColor,
        )
        expect(accent, tone).not.toBe('rgba(0, 0, 0, 0)')
      }

      await page.goto('/components/toast/')
      await example(page, 'toast', 'tones').getByRole('button', { name: 'Success' }).click()
      const toast = page.locator('.x-toast').first()
      await expect(toast).toBeVisible()
      const toastBackground = await toast.evaluate((element) => getComputedStyle(element).backgroundColor)
      const toastDescription = toast.locator('.x-toast-description')
      expect(
        contrast(
          parseColor(await toastDescription.evaluate((element) => getComputedStyle(element).color)),
          parseColor(toastBackground),
        ),
      ).toBeGreaterThanOrEqual(4.5)

      await page.goto('/components/tooltip/')
      await example(page, 'tooltip').getByRole('button', { name: 'Hover for help' }).hover()
      const tooltip = page.getByRole('tooltip')
      await expect(tooltip).toBeVisible()
      const tooltipStyles = await styles(tooltip, ['color', 'background-color', 'border-top-color'])
      expect(
        contrast(parseColor(tooltipStyles.color), parseColor(tooltipStyles['background-color'])),
      ).toBeGreaterThanOrEqual(4.5)
      const arrow = tooltip.locator('.x-tooltip-arrow')
      await expect(arrow).toHaveCount(1)
      expect(await arrow.evaluate((element) => getComputedStyle(element).fill)).toBe(
        tooltipStyles['background-color'],
      )

      await page.goto('/components/dropdown-menu/')
      await example(page, 'dropdown-menu').getByRole('button', { name: 'Actions' }).click()
      const menu = page.getByRole('menu')
      await expect(menu).toBeVisible()
      const disabled = menu.locator('.x-menu-item[data-disabled]').first()
      const menuBackground = await menu.evaluate((element) => getComputedStyle(element).backgroundColor)
      expect(
        contrast(
          parseColor(await disabled.evaluate((element) => getComputedStyle(element).color)),
          parseColor(menuBackground),
        ),
      ).toBeGreaterThanOrEqual(4.5)

      await page.goto('/components/alert-dialog/')
      await example(page, 'alert-dialog').getByRole('button', { name: 'Delete trade' }).click()
      const dialog = page.getByRole('alertdialog')
      const cancel = dialog.getByRole('button', { name: 'Cancel' })
      const action = dialog.getByRole('button', { name: 'Delete' })
      for (const button of [cancel, action]) {
        const buttonStyles = await styles(button, ['color', 'background-color', 'border-top-color'])
        expect(
          contrast(parseColor(buttonStyles.color), parseColor(buttonStyles['background-color'])),
        ).toBeGreaterThanOrEqual(4.5)
      }
      await page.keyboard.press('Escape')

      await page.goto('/components/progress/')
      const progressBars = example(page, 'progress', 'values').locator('progress.x-progress')
      await expect(progressBars).toHaveCount(5)
      for (const index of [1, 2]) {
        const bar = progressBars.nth(index)
        const box = await bar.boundingBox()
        expect(box).not.toBeNull()
        const center = Math.floor(box!.height / 2)
        const ratio = index === 1 ? 0.25 : 0.6
        const [start, end, track] = await samplePixels(page, bar, [
          { x: 2, y: center },
          { x: Math.floor(box!.width * ratio) - 2, y: center },
          { x: Math.floor(box!.width) - 3, y: center },
        ])
        expect(contrast(start!, track!), `${index} fill start / track`).toBeGreaterThanOrEqual(3)
        expect(contrast(end!, track!), `${index} fill end / track`).toBeGreaterThanOrEqual(3)
      }

      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/components/progress/')
      const indeterminate = example(page, 'progress').locator('progress.x-progress').nth(1)
      const indeterminateBox = await indeterminate.boundingBox()
      expect(indeterminateBox).not.toBeNull()
      const center = Math.floor(indeterminateBox!.height / 2)
      const [band, indeterminateTrack] = await samplePixels(page, indeterminate, [
        { x: Math.round(indeterminateBox!.width * 0.38), y: center },
        { x: Math.floor(indeterminateBox!.width) - 3, y: center },
      ])
      expect(contrast(band!, indeterminateTrack!), 'indeterminate band / track').toBeGreaterThanOrEqual(3)
    })
  }
})

test.describe('round-three follow-up fixes', () => {
  test('date picker trigger keeps its compact shell while plain popover triggers use the control surface', async ({
    page,
  }) => {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      for (const density of ['compact', 'default', 'comfortable'] as const) {
        await prepare(page, theme)
        await page.goto('/en/components/date-picker/')
        await page.evaluate((value) => {
          document.documentElement.setAttribute('data-x-density', value)
        }, density)
        const trigger = page.getByTestId('date-picker-trigger').first()
        const computed = await styles(trigger, [
          'border-top-width',
          'border-inline-start-width',
          'border-top-left-radius',
          'background-color',
          'font-size',
          'font-weight',
          'color',
          'min-height',
        ])
        const expectedHeight = await trigger.evaluate((element) => {
          const probe = document.createElement('div')
          probe.style.height = 'var(--x-control-height-md)'
          element.appendChild(probe)
          const height = getComputedStyle(probe).height
          probe.remove()
          return height
        })
        expect(computed['border-top-width'], `${theme}/${density}`).toBe('0px')
        expect(computed['border-inline-start-width'], `${theme}/${density}`).toBe('1px')
        expect(computed['border-top-left-radius'], `${theme}/${density}`).toBe('0px')
        expect(computed['background-color'], `${theme}/${density}`).toBe('rgba(0, 0, 0, 0)')
        expect(computed['font-size'], `${theme}/${density}`).toBe('12px')
        expect(computed['font-weight'], `${theme}/${density}`).toBe('500')
        expect(Number.parseFloat(computed['min-height']), `${theme}/${density}`).toBeCloseTo(
          Number.parseFloat(expectedHeight) - 2,
          1,
        )

        await trigger.focus()
        const focused = await styles(trigger, ['outline-offset', 'outline-width', 'color'])
        expect(focused['outline-width'], `${theme}/${density} focus`).not.toBe('0px')

        await trigger.evaluate((element) => {
          ;(element as HTMLButtonElement).disabled = true
        })
        expect(
          await trigger.evaluate((element) => getComputedStyle(element).color),
          `${theme}/${density} disabled`,
        ).not.toBe(computed.color)
        await trigger.evaluate((element) => {
          ;(element as HTMLButtonElement).disabled = false
        })
      }
    }

    await prepare(page, 'trading-dark')
    await page.goto('/en/components/popover/')
    const popoverTrigger = example(page, 'popover').getByRole('button', { name: 'Account details' })
    const popoverStyles = await styles(popoverTrigger, [
      'border-top-width',
      'border-top-left-radius',
      'background-color',
    ])
    expect(popoverStyles['border-top-width']).toBe('1px')
    expect(popoverStyles['border-top-left-radius']).not.toBe('0px')
    expect(popoverStyles['background-color']).not.toBe('rgba(0, 0, 0, 0)')
  })

  test('context menu root and submenu keep long labels inside narrow viewports', async ({
    page,
  }) => {
    test.setTimeout(120_000)
    const longLabel =
      'Volume — This is a deliberately long translated menu label with enough words to wrap at a mobile viewport edge.'
    for (const width of [320, 390]) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        await page.setViewportSize({ width, height: 844 })
        await prepare(page, theme)
        await page.goto('/en/components/context-menu/')

        const trigger = example(page, 'context-menu', 'selection').locator(
          '.x-context-menu-trigger',
        )
        await trigger.click({ button: 'right' })
        const menu = page.locator('.x-menu-content')
        await expect(menu).toBeVisible()
        await menu.getByText('Volume', { exact: true }).evaluate((element, value) => {
          element.textContent = value
        }, longLabel)
        await page.waitForTimeout(150)
        await expectInsideViewport(page, menu, 8)
        await expect(menu).toContainText('deliberately long translated')

        await page.keyboard.press('Escape')
        await expect(menu).toBeHidden()
        await expect(trigger).toBeFocused()

        const triggerBox = await trigger.boundingBox()
        expect(triggerBox).not.toBeNull()
        await trigger.click({
          button: 'right',
          position: { x: triggerBox!.width - 4, y: 20 },
        })
        const edgeMenu = page.locator('.x-menu-content')
        await expect(edgeMenu).toBeVisible()
        await edgeMenu.getByText('Volume', { exact: true }).evaluate((element, value) => {
          element.textContent = value
        }, longLabel)
        await page.waitForTimeout(150)
        await expectInsideViewport(page, edgeMenu, 8)
        await page.keyboard.press('Escape')

        await page.goto('/en/components/context-menu/')
        const basic = example(page, 'context-menu')
        const basicTrigger = basic.locator('.x-context-menu-trigger')
        await basicTrigger.click({ button: 'right' })
        const rootMenu = page.locator('.x-menu-content')
        await expect(rootMenu).toBeVisible()
        await rootMenu.getByText('More', { exact: true }).hover()
        const submenu = page.locator('.x-menu-sub-content')
        await expect(submenu).toBeVisible()
        await submenu.getByText('Export', { exact: true }).evaluate((element, value) => {
          element.textContent = value
        }, longLabel)
        await page.waitForTimeout(150)
        await expectInsideViewport(page, submenu, 8)
        await page.keyboard.press('Escape')
        await page.keyboard.press('Escape')
        await expect(basicTrigger).toBeFocused()

        const basicBox = await basicTrigger.boundingBox()
        expect(basicBox).not.toBeNull()
        await basicTrigger.click({
          button: 'right',
          position: { x: basicBox!.width - 4, y: 20 },
        })
        const edgeRoot = page.locator('.x-menu-content')
        await expect(edgeRoot).toBeVisible()
        await edgeRoot.getByText('More', { exact: true }).hover()
        const edgeSubmenu = page.locator('.x-menu-sub-content')
        await expect(edgeSubmenu).toBeVisible()
        await edgeSubmenu.getByText('Export', { exact: true }).evaluate((element, value) => {
          element.textContent = value
        }, longLabel)
        await page.waitForTimeout(150)
        await expectInsideViewport(page, edgeRoot, 8)
        await expectInsideViewport(page, edgeSubmenu, 8)
        await page.keyboard.press('Escape')
        await page.keyboard.press('Escape')
        await expect(basicTrigger).toBeFocused()
      }
    }
  })

  test('tooltip arrow points at the anchor across sides, alignment, and edge shifts', async ({
    page,
  }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width: 390, height: 844 })
    await prepare(page, 'trading-dark')

    const arrowAimsAt = async (
      trigger: Locator,
      arrow: Locator,
      axis: 'x' | 'y',
    ): Promise<void> => {
      const triggerBox = await trigger.boundingBox()
      const arrowBox = await arrow.boundingBox()
      expect(triggerBox).not.toBeNull()
      expect(arrowBox).not.toBeNull()
      const arrowCenter =
        axis === 'x' ? arrowBox!.x + arrowBox!.width / 2 : arrowBox!.y + arrowBox!.height / 2
      const start = axis === 'x' ? triggerBox!.x : triggerBox!.y
      const end = axis === 'x' ? triggerBox!.x + triggerBox!.width : triggerBox!.y + triggerBox!.height
      expect(arrowCenter).toBeGreaterThanOrEqual(start - 1)
      expect(arrowCenter).toBeLessThanOrEqual(end + 1)
    }

    const expectAdjacent = async (
      trigger: Locator,
      tooltip: Locator,
      side: string | null,
    ): Promise<void> => {
      const triggerBox = await trigger.boundingBox()
      const tooltipBox = await tooltip.boundingBox()
      expect(triggerBox).not.toBeNull()
      expect(tooltipBox).not.toBeNull()
      const gap =
        side === 'top'
          ? triggerBox!.y - (tooltipBox!.y + tooltipBox!.height)
          : side === 'bottom'
            ? tooltipBox!.y - (triggerBox!.y + triggerBox!.height)
            : side === 'left'
              ? triggerBox!.x - (tooltipBox!.x + tooltipBox!.width)
              : tooltipBox!.x - (triggerBox!.x + triggerBox!.width)
      expect(gap, `${side} gap`).toBeGreaterThanOrEqual(0)
      expect(gap, `${side} gap`).toBeLessThanOrEqual(20)
    }

    await page.goto('/en/components/tooltip/')
    for (const label of ['Top', 'Right', 'Bottom', 'Left']) {
      const trigger = example(page, 'tooltip', 'sides').getByRole('button', { name: label })
      await trigger.focus()
      await trigger.hover()
      const tooltip = page.getByRole('tooltip')
      await expect(tooltip).toBeVisible()
      const side = await tooltip.getAttribute('data-side')
      const arrow = tooltip.locator('.x-tooltip-arrow')
      await expect(arrow).toBeVisible()
      await expect(arrow).not.toHaveCSS('visibility', 'hidden')
      await arrowAimsAt(trigger, arrow, side === 'left' || side === 'right' ? 'y' : 'x')
      await expectAdjacent(trigger, tooltip, side)
      await page.keyboard.press('Escape')
      await expect(tooltip).toBeHidden()
      await expect(trigger).toBeFocused()
    }

    const topTrigger = example(page, 'tooltip', 'sides').getByRole('button', { name: 'Top' })
    await topTrigger.focus()
    await topTrigger.hover()
    const shiftedTooltip = page.getByRole('tooltip')
    await expect(shiftedTooltip).toBeVisible()
    await shiftedTooltip.evaluate((element) => {
      const text = Array.from(element.childNodes).find((node) => node.nodeType === 3)
      if (text !== undefined) {
        text.textContent =
          'A long tooltip with enough words to shift toward the viewport center at the leading edge.'
      }
    })
    await page.waitForTimeout(150)
    await expectInsideViewport(page, shiftedTooltip, 8)
    await arrowAimsAt(topTrigger, shiftedTooltip.locator('.x-tooltip-arrow'), 'x')
    await expectAdjacent(topTrigger, shiftedTooltip, await shiftedTooltip.getAttribute('data-side'))

    await page.goto('/en/components/tooltip/')
    for (const label of ['Start', 'Center', 'End', 'Offset']) {
      const trigger = example(page, 'tooltip', 'alignment').getByRole('button', { name: label })
      await trigger.focus()
      await trigger.hover()
      const tooltip = page.getByRole('tooltip')
      await expect(tooltip).toBeVisible()
      const side = await tooltip.getAttribute('data-side')
      await arrowAimsAt(
        trigger,
        tooltip.locator('.x-tooltip-arrow'),
        side === 'left' || side === 'right' ? 'y' : 'x',
      )
      await expectAdjacent(trigger, tooltip, side)
      await page.keyboard.press('Escape')
      await expect(tooltip).toBeHidden()
    }
  })
})

test.describe('P5 round three tooltip alignment offset example', () => {
  test('alignment Offset renders a real 24px alignmentOffset from start alignment and declares it accurately', async ({
    page,
  }) => {
    test.setTimeout(180_000)
    for (const prefix of ['', '/en']) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        for (const viewport of [
          { width: 1440, height: 900 },
          { width: 390, height: 844 },
        ]) {
          await prepare(page, theme)
          await page.setViewportSize(viewport)
          await page.goto(`${prefix}/components/tooltip/`)
          await page.waitForLoadState('load')
          const frame = example(page, 'tooltip', 'alignment')
          await frame.scrollIntoViewIfNeeded()
          const rel: Record<string, number> = {}
          const leftRel: Record<string, number> = {}
          let declaredOffset = 0
          for (const label of ['Start', 'Center', 'End', 'Offset'] as const) {
            const trigger = frame.getByRole('button', { name: label, exact: true })
            await trigger.focus()
            await trigger.hover()
            const tooltip = page.getByRole('tooltip')
            await expect(tooltip).toBeVisible()
            const text = (await tooltip.innerText()).trim()
            const align = await tooltip.getAttribute('data-align')
            if (label === 'Offset') {
              expect(text, `${prefix || '/'} ${theme} ${viewport.width} Offset text`).toBe(
                'Aligned start with a 24px offset.',
              )
              expect(align, `${prefix || '/'} ${theme} ${viewport.width} Offset align`).toBe(
                'start',
              )
              declaredOffset = Number(/with a (\d+)px offset/.exec(text)?.[1])
              expect(declaredOffset, `${prefix || '/'} ${theme} ${viewport.width} declared`).toBe(
                24,
              )
            } else {
              expect(text, `${prefix || '/'} ${theme} ${viewport.width} ${label} text`).toBe(
                `Aligned ${label.toLowerCase()}.`,
              )
              expect(align, `${prefix || '/'} ${theme} ${viewport.width} ${label} align`).toBe(
                label.toLowerCase(),
              )
            }
            const triggerBox = await trigger.boundingBox()
            const tooltipBox = await tooltip.boundingBox()
            expect(triggerBox).not.toBeNull()
            expect(tooltipBox).not.toBeNull()
            rel[label] =
              tooltipBox!.x +
              tooltipBox!.width / 2 -
              (triggerBox!.x + triggerBox!.width / 2)
            leftRel[label] = tooltipBox!.x - triggerBox!.x
            await page.keyboard.press('Escape')
            await expect(tooltip).toBeHidden()
          }
          const label = `${prefix || '/'} ${theme} ${viewport.width}`
          expect(rel.Start, `${label} Start alignment`).toBeGreaterThan(5)
          expect(Math.abs(rel.Center), `${label} Center alignment`).toBeLessThan(1)
          expect(rel.End, `${label} End alignment`).toBeLessThan(-5)
          expect(
            Math.abs(rel.Offset - rel.Center - declaredOffset),
            `${label} Offset tooltip shifts the declared ${declaredOffset}px from Center`,
          ).toBeLessThanOrEqual(0.5)
          expect(
            Math.abs(leftRel.Offset - leftRel.Start - declaredOffset),
            `${label} Offset edge is the declared ${declaredOffset}px from Start`,
          ).toBeLessThanOrEqual(1)
        }
      }
    }
  })
})
