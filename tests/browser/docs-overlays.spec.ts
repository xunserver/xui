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

async function resolvedColor(locator: Locator, variable: string) {
  return locator.evaluate((element, name) => {
    const probe = document.createElement('span')
    probe.style.color = getComputedStyle(element).getPropertyValue(name)
    element.appendChild(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  }, variable)
}

async function prepare(page: Page, theme: 'trading-dark' | 'trading-light' = 'trading-dark') {
  await page.addInitScript((value) => {
    window.localStorage.setItem('xui-docs-theme', value)
  }, theme)
}

function example(page: Page, slug: string, id = 'basic'): Locator {
  return page.getByTestId(`docs-example-${slug}-${id}`)
}

async function expectInsideViewport(page: Page, locator: Locator) {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  expect(box, 'floating content has a box').not.toBeNull()
  expect(viewport).not.toBeNull()
  expect(box!.x, 'left edge').toBeGreaterThanOrEqual(-0.5)
  expect(box!.y, 'top edge').toBeGreaterThanOrEqual(-0.5)
  expect(box!.x + box!.width, 'right edge').toBeLessThanOrEqual(viewport!.width + 0.5)
  expect(box!.y + box!.height, 'bottom edge').toBeLessThanOrEqual(viewport!.height + 1.5)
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
          () => document.activeElement?.closest('.xui-dialog-content') !== null,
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
    const trigger = example(page, 'context-menu').locator('.xui-context-menu-trigger')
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
    const popover = page.locator('.xui-popover-content')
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
    const toast = page.locator('.xui-toast').last()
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
    const popover = page.locator('.xui-popover-content')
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
    const toast = page.locator('.xui-toast').first()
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
      await page.locator('.xui-dialog-content').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')
    await page.keyboard.press('Escape')

    await page.goto('/components/popover/')
    await example(page, 'popover').getByRole('button', { name: 'Account details' }).click()
    await expect(page.locator('.xui-popover-content')).toBeVisible()
    expect(
      await page.locator('.xui-popover-content').evaluate((element) => getComputedStyle(element).animationName),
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
      await page.locator('.xui-drawer-content').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')
    await page.keyboard.press('Escape')

    await page.goto('/components/toast/')
    await example(page, 'toast').getByRole('button', { name: 'Show toast' }).click()
    await expect(page.locator('.xui-toast').first()).toBeVisible()
    expect(
      await page.locator('.xui-toast').first().evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('none')

    await page.goto('/components/skeleton/')
    expect(
      await page.locator('.xui-skeleton').first().evaluate(
        (element) => getComputedStyle(element, '::after').display,
      ),
    ).toBe('none')

    await page.goto('/components/spinner/')
    expect(
      await page.locator('.xui-spinner-indicator').first().evaluate(
        (element) => getComputedStyle(element).animationName,
      ),
    ).toBe('none')

    await page.goto('/components/progress/')
    expect(
      await page.locator('progress.xui-progress').last().evaluate(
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
      await page.locator('.xui-dialog-content').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('xui-overlay-in')
    await page.keyboard.press('Escape')

    await page.goto('/components/skeleton/')
    expect(
      await page.locator('.xui-skeleton').first().evaluate(
        (element) => getComputedStyle(element, '::after').animationName,
      ),
    ).toBe('xui-skeleton-shimmer')

    await page.goto('/components/spinner/')
    expect(
      await page.locator('.xui-spinner-indicator').first().evaluate(
        (element) => getComputedStyle(element).animationName,
      ),
    ).toBe('xui-spin')

    await page.goto('/components/dropdown-menu/')
    await example(page, 'dropdown-menu').getByRole('button', { name: 'Actions' }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    expect(
      await page.getByRole('menu').evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('xui-fade-in')
    await page.keyboard.press('Escape')

    await page.goto('/components/toast/')
    await example(page, 'toast').getByRole('button', { name: 'Show toast' }).click()
    await expect(page.locator('.xui-toast').first()).toBeVisible()
    expect(
      await page.locator('.xui-toast').first().evaluate((element) => getComputedStyle(element).animationName),
    ).toBe('xui-toast-in')
  })
})

test.describe('round-three semantic surfaces and contrast', () => {
  for (const theme of ['trading-dark', 'trading-light'] as const) {
    test(`overlay and feedback surfaces resolve ${theme} tokens with readable text`, async ({
      page,
    }) => {
      await prepare(page, theme)

      await page.goto('/components/alert/')
      await expect(page.locator('html')).toHaveAttribute('data-xui-theme', theme)
      const alerts = example(page, 'alert', 'tones').locator('.xui-alert')
      await expect(alerts).toHaveCount(5)
      const alertTitle = alerts.filter({ hasText: 'danger' }).locator('.xui-alert-title')
      const alertDescription = alerts
        .filter({ hasText: 'danger' })
        .locator('.xui-alert-description')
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
      const toast = page.locator('.xui-toast').first()
      await expect(toast).toBeVisible()
      const toastBackground = await toast.evaluate((element) => getComputedStyle(element).backgroundColor)
      const toastDescription = toast.locator('.xui-toast-description')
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
      const arrow = await tooltip.evaluate(
        (element) => getComputedStyle(element, '::after').backgroundColor,
      )
      expect(arrow).toBe(tooltipStyles['background-color'])

      await page.goto('/components/dropdown-menu/')
      await example(page, 'dropdown-menu').getByRole('button', { name: 'Actions' }).click()
      const menu = page.getByRole('menu')
      await expect(menu).toBeVisible()
      const disabled = menu.locator('.xui-menu-item[data-disabled]').first()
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
      const progress = page.locator('progress.xui-progress').first()
      const progressTrack = await progress.evaluate(
        (element) => getComputedStyle(element, '::-webkit-progress-bar').backgroundColor,
      )
      const progressBar = await resolvedColor(progress, '--progress-bar')
      expect(contrast(parseColor(progressBar), parseColor(progressTrack))).toBeGreaterThanOrEqual(3)
    })
  }
})
