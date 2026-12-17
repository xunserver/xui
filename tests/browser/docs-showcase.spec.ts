import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

type Rgb = [number, number, number]

async function setPreferences(page: Page, theme: string, density: string) {
  await page.addInitScript(
    ({ theme, density }) => {
      window.localStorage.setItem('x-docs-theme', theme)
      window.localStorage.setItem('x-docs-density', density)
    },
    { theme, density },
  )
}

function parseColor(value: string): Rgb {
  const rgb = value.match(/rgba?\(([^)]+)\)/)
  if (rgb) {
    const [r, g, b] = rgb[1]!.split(',').map(Number)
    return [r!, g!, b!]
  }
  const srgb = value.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/)
  if (srgb) {
    return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255]
  }
  throw new Error(`unsupported color: ${value}`)
}

function relativeLuminance([r, g, b]: Rgb): number {
  const linear = (channel: number) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const first = relativeLuminance(a)
  const second = relativeLuminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

async function colorContrast(locator: Locator): Promise<number> {
  const [foreground, background] = await locator.evaluate((element) => {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (context === null) throw new Error('2d context unavailable')
    const toRgb = (value: string): [number, number, number] => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = value
      context.fillRect(0, 0, 1, 1)
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data
      return [r!, g!, b!]
    }
    const computed = getComputedStyle(element)
    return [toRgb(computed.color), toRgb(computed.backgroundColor)]
  })
  return contrastRatio(foreground, background)
}

const DENSITY = {
  compact: { token: '1.75rem', px: 28 },
  default: { token: '2rem', px: 32 },
  comfortable: { token: '2.25rem', px: 36 },
} as const

async function workbenchHeights(page: Page): Promise<{ input: number; select: number }> {
  const input = await page.getByTestId('workbench-filter').boundingBox()
  const select = await page.getByTestId('workbench-venue').boundingBox()
  if (input === null || select === null) throw new Error('workbench controls are not visible')
  return { input: input.height, select: select.height }
}

test.describe('design system showcase', () => {
  test('renders the Chinese and English routes and navigation entry', async ({ page }) => {
    await setPreferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    await expect(page.getByRole('heading', { level: 1, name: '设计系统' })).toBeVisible()
    await expect(page.getByTestId('design-system-page')).toHaveCount(1)
    await expect(page.getByTestId('header-playground')).toBeVisible()
    await expect(page.getByTestId('header-playground')).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('#foundations')).toBeVisible()
    await expect(page.locator('#controls')).toBeVisible()
    await expect(page.locator('#overlays')).toBeVisible()
    await expect(page.locator('#workbench')).toBeVisible()

    await page.goto('/en/design-system/')
    await expect(page.getByRole('heading', { level: 1, name: 'Design system' })).toBeVisible()
    await expect(page.getByTestId('design-system-page')).toHaveCount(1)
  })

  test('theme and density controls change real tokens and exact workbench control heights', async ({
    page,
  }) => {
    await setPreferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--x-background').trim(),
      ),
    ).toBe('#08090a')

    await page.getByTestId('docs-theme-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--x-background').trim(),
      ),
    ).toBe('#f7f8fa')

    // The header cycles compact -> default -> comfortable -> compact.
    const toggle = page.getByTestId('docs-density-toggle')
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'default')
    expect(await workbenchHeights(page)).toEqual({ input: 32, select: 32 })

    await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'comfortable')
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--x-control-height-md').trim(),
      ),
    ).toBe('2.25rem')
    expect(await workbenchHeights(page)).toEqual({ input: 36, select: 36 })

    await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'compact')
    expect(await workbenchHeights(page)).toEqual({ input: 28, select: 28 })

    await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'default')
    expect(await workbenchHeights(page)).toEqual({ input: 32, select: 32 })
  })

  test('workbench filters text and venue, shows an empty state, and resets', async ({ page }) => {
    await setPreferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    await page.locator('#workbench').scrollIntoViewIfNeeded()
    const workbench = page.getByTestId('workbench')
    const workbenchRows = workbench.locator('.x-data-grid-row')

    const filter = page.getByTestId('workbench-filter')
    const venue = page.getByTestId('workbench-venue')
    const reset = page.getByTestId('workbench-reset')
    const rowCount = page.getByTestId('workbench-rowcount')

    await expect(rowCount).toHaveText('显示 24 / 24 条持仓')
    await filter.fill('ZZZZ_DOES_NOT_EXIST')
    await expect(rowCount).toHaveText('显示 0 / 24 条持仓')
    await expect(page.getByTestId('workbench-empty')).toBeVisible()
    expect(await workbenchRows.count()).toBe(0)

    await filter.fill('AAPL')
    await expect(rowCount).toContainText('显示 3 / 24 条持仓')
    expect(await workbenchRows.count()).toBe(3)

    await reset.click()
    await expect(rowCount).toHaveText('显示 24 / 24 条持仓')

    await venue.click()
    await page.getByRole('option', { name: 'NASDAQ' }).click()
    await expect(rowCount).toHaveText('显示 8 / 24 条持仓')
    expect(await workbenchRows.count()).toBe(8)

    await reset.click()
    await page.getByRole('checkbox', { name: '空头' }).click()
    await expect(rowCount).not.toHaveText('显示 24 / 24 条持仓')
    expect(await workbenchRows.count()).toBeLessThan(24)

    await reset.click()
    await expect(rowCount).toHaveText('显示 24 / 24 条持仓')

    await page.goto('/en/design-system/')
    await page.locator('#workbench').scrollIntoViewIfNeeded()
    await page.getByTestId('workbench-filter').fill('ZZZZ_DOES_NOT_EXIST')
    await expect(page.getByTestId('workbench-rowcount')).toHaveText('0 of 24 positions')
    await expect(page.getByTestId('workbench-empty')).toHaveText('No matching positions.')
  })

  test('selected rows keep a non-color marker when focus leaves the row', async ({ page }) => {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      await setPreferences(page, theme, 'default')
      await page.goto('/design-system/')
      await page.locator('#workbench').scrollIntoViewIfNeeded()

      const workbench = page.getByTestId('workbench')
      const rows = workbench.locator('.x-data-grid-row')
      const first = rows.first()
      const second = rows.nth(1)
      await first.click()
      await second.click()
      await page.getByTestId('workbench-filter').focus()

      await expect(first).toHaveAttribute('aria-selected', 'true')
      await expect(second).toHaveAttribute('aria-selected', 'true')
      await expect(page.getByTestId('workbench-selection-summary')).toHaveText('已选 2 行')

      for (const row of [first, second]) {
        const rowId = await row.getAttribute('data-row-id')
        const marker = workbench.locator(
          `.x-data-grid-selected-marker-track[data-selected-row-id="${rowId}"] .x-data-grid-selected-marker`,
        )
        await expect(marker).toBeVisible()
        const markerStyle = await marker.evaluate((element) => {
          const style = getComputedStyle(element)
          return {
            width: style.width,
            background: style.backgroundColor,
            position: style.position,
          }
        })
        expect(markerStyle.width).toBe('3px')
        expect(markerStyle.position).toBe('sticky')
        expect(await row.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe(
          'none',
        )
        const background = await row
          .locator('.x-data-grid-cell')
          .first()
          .evaluate((element) => getComputedStyle(element).backgroundColor)
        expect(
          contrastRatio(parseColor(markerStyle.background), parseColor(background)),
        ).toBeGreaterThanOrEqual(3)
      }

      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 })
        await page.locator('#workbench').scrollIntoViewIfNeeded()
        const viewport = workbench.locator('.x-data-grid-viewport')
        await viewport.evaluate((element) => {
          element.scrollLeft = 200
        })
        await expect(first).toHaveAttribute('aria-selected', 'true')
        await expect(page.getByTestId('workbench-selection-summary')).toHaveText('已选 2 行')
        const viewportBox = await viewport.boundingBox()
        expect(viewportBox).not.toBeNull()
        for (const row of [first, second]) {
          const rowId = await row.getAttribute('data-row-id')
          const marker = page.locator(
            `.x-data-grid-selected-marker-track[data-selected-row-id="${rowId}"] .x-data-grid-selected-marker`,
          )
          await expect(marker).toBeVisible()
          await expect(marker).toBeInViewport()
          const markerBox = await marker.boundingBox()
          expect(markerBox).not.toBeNull()
          expect(markerBox!.x).toBeGreaterThanOrEqual(viewportBox!.x)
          expect(markerBox!.x + markerBox!.width).toBeLessThanOrEqual(
            viewportBox!.x + viewportBox!.width,
          )
          // The marker is sticky at the scrollport edge, so it is still the
          // topmost painted element at its own center after 200px of scroll.
          expect(
            await marker.evaluate((element) => {
              const rect = element.getBoundingClientRect()
              const previous = element.style.pointerEvents
              element.style.pointerEvents = 'auto'
              const hit = document.elementFromPoint(
                rect.x + rect.width / 2,
                rect.y + rect.height / 2,
              )
              element.style.pointerEvents = previous
              return hit === element
            }),
          ).toBe(true)
        }
      }
    }
  })

  test('opens Dialog and Select at 320/390px, keeps them in bounds, and restores focus', async ({
    page,
  }) => {
    for (const width of [320, 390]) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        await page.setViewportSize({ width, height: 844 })
        await setPreferences(page, theme, 'default')
        await page.goto('/design-system/')

        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ),
        ).toBeLessThanOrEqual(0)
        const dialogTrigger = page.getByRole('button', { name: '打开对话框' })
        await dialogTrigger.click()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        const longText = page.getByTestId('dialog-long-text')
        await expect(longText).toBeVisible()
        const dialogBox = await dialog.boundingBox()
        expect(dialogBox).not.toBeNull()
        expect(dialogBox!.x).toBeGreaterThanOrEqual(0)
        expect(dialogBox!.x + dialogBox!.width).toBeLessThanOrEqual(width)
        const longTextBox = await longText.boundingBox()
        expect(longTextBox).not.toBeNull()
        expect(longTextBox!.width).toBeLessThanOrEqual(dialogBox!.width)
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ),
        ).toBeLessThanOrEqual(0)
        await page.keyboard.press('Escape')
        await expect(dialogTrigger).toBeFocused()

        const venue = page.getByTestId('workbench-venue')
        await venue.scrollIntoViewIfNeeded()
        await expect(page.getByRole('listbox')).toHaveCount(0)
        await venue.click()
        const listbox = page.getByRole('listbox')
        await expect(listbox).toBeVisible()
        const listboxBox = await listbox.boundingBox()
        expect(listboxBox).not.toBeNull()
        expect(listboxBox!.x).toBeGreaterThanOrEqual(0)
        expect(listboxBox!.x + listboxBox!.width).toBeLessThanOrEqual(width)
        await page.keyboard.press('Escape')
        await expect(listbox).toHaveCount(0)
        await expect(venue).toBeFocused()
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ),
        ).toBeLessThanOrEqual(0)

        const longSelect = page.locator('#controls').getByRole('combobox', { name: '交易场所' })
        await longSelect.scrollIntoViewIfNeeded()
        await longSelect.click()
        const longListbox = page.getByRole('listbox')
        await expect(longListbox).toBeVisible()
        const longOption = longListbox.getByRole('option', { name: /非常长的交易场所名称/ })
        await expect(longOption).toBeVisible()
        const longOptionBox = await longOption.boundingBox()
        expect(longOptionBox).not.toBeNull()
        expect(longOptionBox!.x + longOptionBox!.width).toBeLessThanOrEqual(width)
        await longOption.click()
        await expect(longSelect).toContainText('非常长的交易场所名称')
        await page.keyboard.press('Escape')
        await expect(longSelect).toBeFocused()
      }
    }
  })

  test('English narrow route handles long labels and closed/open Select states', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 })
    await setPreferences(page, 'trading-light', 'default')
    await page.goto('/en/design-system/')
    expect(await page.getByTestId('long-input').inputValue()).toContain('A very long venue name')
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0)

    await page.getByRole('button', { name: 'Open dialog' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const longText = page.getByTestId('dialog-long-text')
    await expect(longText).toContainText('longer English description')
    const dialogBox = await dialog.boundingBox()
    const longTextBox = await longText.boundingBox()
    expect(dialogBox).not.toBeNull()
    expect(longTextBox).not.toBeNull()
    expect(longTextBox!.width).toBeLessThanOrEqual(dialogBox!.width)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Open dialog' })).toBeFocused()

    const longSelect = page.locator('#controls').getByRole('combobox', { name: 'Venue' })
    await longSelect.scrollIntoViewIfNeeded()
    await longSelect.click()
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    const option = listbox.getByRole('option', { name: /very long venue name/ })
    await expect(option).toBeVisible()
    const optionBox = await option.boundingBox()
    expect(optionBox).not.toBeNull()
    expect(optionBox!.x + optionBox!.width).toBeLessThanOrEqual(320)
    await option.click()
    await expect(longSelect).toContainText('very long venue name')
    await page.keyboard.press('Escape')
    await expect(longSelect).toBeFocused()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0)
  })

  test('covers both themes and all three densities with applicable control states', async ({
    page,
  }) => {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      for (const density of ['compact', 'default', 'comfortable'] as const) {
        await setPreferences(page, theme, density)
        await page.goto('/design-system/')
        await page.locator('#workbench').scrollIntoViewIfNeeded()

        await expect(page.locator('html')).toHaveAttribute('data-x-theme', theme)
        await expect(page.locator('html')).toHaveAttribute('data-x-density', density)
        expect(
          await page.evaluate(() =>
            getComputedStyle(document.documentElement).getPropertyValue('--x-control-height-md').trim(),
          ),
        ).toBe(DENSITY[density].token)
        expect(await workbenchHeights(page)).toEqual({
          input: DENSITY[density].px,
          select: DENSITY[density].px,
        })

        const primary = page.locator('#controls .x-button[data-variant="primary"]').first()
        expect(await colorContrast(primary)).toBeGreaterThanOrEqual(4.5)
        await primary.hover()
        await page.waitForTimeout(150)
        expect(await colorContrast(primary)).toBeGreaterThanOrEqual(4.5)
        const box = await primary.boundingBox()
        expect(box).not.toBeNull()
        await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
        await page.mouse.down()
        await page.waitForTimeout(100)
        expect(await colorContrast(primary)).toBeGreaterThanOrEqual(4.5)
        await page.mouse.up()

        const disabledButton = page.getByTestId('disabled-button')
        const disabledStyle = await disabledButton.evaluate((element) => {
          const style = getComputedStyle(element)
          return { opacity: style.opacity, cursor: style.cursor }
        })
        expect(disabledStyle).toEqual({ opacity: '0.7', cursor: 'not-allowed' })

        const loadingButton = page.getByTestId('loading-button')
        await expect(loadingButton).toHaveAttribute('aria-busy', 'true')
        const primaryBox = await primary.boundingBox()
        const loadingBox = await loadingButton.boundingBox()
        expect(loadingBox?.height).toBe(primaryBox?.height)
        await expect(loadingButton).toHaveAttribute('data-loading', '')

        const longInput = page.getByTestId('long-input')
        const defaultBorder = await longInput.evaluate(
          (element) => getComputedStyle(element).borderTopColor,
        )
        const disabledInput = page.getByTestId('disabled-input')
        await expect(disabledInput).toBeDisabled()
        const disabledInputStyle = await disabledInput.evaluate((element) => {
          const style = getComputedStyle(element)
          return { background: style.backgroundColor, cursor: style.cursor, border: style.borderTopColor }
        })
        expect(disabledInputStyle.cursor).toBe('not-allowed')
        expect(disabledInputStyle.background).not.toBe(
          await longInput.evaluate((element) => getComputedStyle(element).backgroundColor),
        )
        const readonlyInput = page.getByTestId('readonly-input')
        await expect(readonlyInput).toHaveAttribute('readonly', '')
        expect(
          await readonlyInput.evaluate((element) => getComputedStyle(element).backgroundColor),
        ).not.toBe(await longInput.evaluate((element) => getComputedStyle(element).backgroundColor))
        const invalidInput = page.getByTestId('invalid-input')
        await expect(invalidInput).toHaveAttribute('aria-invalid', 'true')
        expect(
          await invalidInput.evaluate((element) => getComputedStyle(element).borderTopColor),
        ).not.toBe(defaultBorder)
        await expect(page.getByTestId('disabled-checkbox')).toBeDisabled()
        await expect(page.getByRole('switch', { name: '禁用开启' })).toBeDisabled()
        expect((await longInput.inputValue()).length).toBeGreaterThan(20)

        const input = page.getByRole('textbox', { name: '标的' }).first()
        await input.focus()
        const outline = await input.evaluate((element) => {
          const style = getComputedStyle(element)
          return { width: style.outlineWidth, style: style.outlineStyle }
        })
        expect(outline).toEqual({ width: '2px', style: 'solid' })

        const venue = page.getByTestId('workbench-venue')
        await venue.click()
        const listbox = page.getByRole('listbox')
        await expect(listbox).toBeVisible()
        await expect(listbox.getByRole('option').first()).toHaveAttribute('data-state', 'checked')
        await page.keyboard.press('Escape')
        await expect(venue).toBeFocused()

        const dialogTrigger = page.getByRole('button', { name: '打开对话框' })
        await dialogTrigger.click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(dialogTrigger).toBeFocused()

        await expect(page.getByRole('tab', { name: '概览' })).toHaveAttribute('data-state', 'active')
        await expect(page.getByRole('checkbox').first()).toBeChecked()
      }
    }
  })

  test('English route workbench follows both themes and all three densities', async ({ page }) => {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      for (const density of ['compact', 'default', 'comfortable'] as const) {
        await setPreferences(page, theme, density)
        await page.goto('/en/design-system/')
        await page.locator('#workbench').scrollIntoViewIfNeeded()
        await expect(page.locator('html')).toHaveAttribute('data-x-theme', theme)
        await expect(page.locator('html')).toHaveAttribute('data-x-density', density)
        expect(await workbenchHeights(page)).toEqual({
          input: DENSITY[density].px,
          select: DENSITY[density].px,
        })
      }
    }
  })

  test('reduced motion removes the dialog entry animation but keeps the open state', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await setPreferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    await page.getByRole('button', { name: '打开对话框' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const animation = await dialog.evaluate((element) => getComputedStyle(element).animationName)
    expect(animation === 'none' || animation === '').toBe(true)
    await page.keyboard.press('Escape')
  })

  test('AlertDialog confirm action stays at 4.5:1 in default, hover, and pressed', async ({
    page,
  }) => {
    await page.goto('/components/alert-dialog/')
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      await page.evaluate((theme) => localStorage.setItem('x-docs-theme', theme), theme)
      await page.reload()
      await page.locator('[data-testid="docs-example-alert-dialog-basic"] button').first().click()
      const action = page.locator('.x-alert-dialog-action')
      await expect(action).toBeVisible()
      expect(await colorContrast(action), `${theme} default`).toBeGreaterThanOrEqual(4.5)
      await action.hover()
      await page.waitForTimeout(200)
      expect(await colorContrast(action), `${theme} hover`).toBeGreaterThanOrEqual(4.5)
      const box = await action.boundingBox()
      expect(box).not.toBeNull()
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
      await page.mouse.down()
      await page.waitForTimeout(150)
      expect(await colorContrast(action), `${theme} pressed`).toBeGreaterThanOrEqual(4.5)
      await page.mouse.up()
      await page.keyboard.press('Escape')
    }
  })

  test('official themes keep the new divider token', async ({ page }) => {
    await page.goto('/design-system/')
    const readDivider = () =>
      page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--x-divider').trim(),
      )
    await page.evaluate(() => localStorage.setItem('x-docs-theme', 'trading-dark'))
    await page.reload()
    expect((await readDivider()).toLowerCase()).toBe('#292a2e')
    await page.evaluate(() => localStorage.setItem('x-docs-theme', 'trading-light'))
    await page.reload()
    expect((await readDivider()).toLowerCase()).toBe('#dfe1e5')
  })

  test('has no axe violations in closed, Dialog-open, and Select-open states', async ({ page }) => {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      await setPreferences(page, theme, 'default')
      await page.goto('/design-system/')

      const closed = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(
        closed.violations.map((violation) => `${violation.id}: ${violation.nodes.length}`),
      ).toEqual([])

      await page.getByRole('button', { name: '打开对话框' }).click()
      expect(
        await page.evaluate(
          () => document.activeElement?.closest('[role="dialog"]') !== null,
        ),
      ).toBe(true)
      // Radix marks the page root aria-hidden while a modal overlay is open;
      // axe cannot see the focus trap, so the focus-containment assertion
      // above covers the behavior this rule is meant to protect.
      const dialogOpen = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .disableRules(['aria-hidden-focus'])
        .analyze()
      expect(
        dialogOpen.violations.map((violation) => `${violation.id}: ${violation.nodes.length}`),
      ).toEqual([])
      await page.keyboard.press('Escape')

      await page.getByTestId('workbench-venue').click()
      expect(
        await page.evaluate(
          () => document.activeElement?.closest('[role="listbox"]') !== null,
        ),
      ).toBe(true)
      const selectOpen = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .disableRules(['aria-hidden-focus'])
        .analyze()
      expect(
        selectOpen.violations.map((violation) => `${violation.id}: ${violation.nodes.length}`),
      ).toEqual([])
      await page.keyboard.press('Escape')
    }
  })
})
