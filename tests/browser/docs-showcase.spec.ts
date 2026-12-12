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
    await expect(page.getByTestId('nav-design-system')).toBeVisible()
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

    await page.getByRole('button', { name: /切换主题/ }).click()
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

    const filter = page.getByTestId('workbench-filter')
    const venue = page.getByTestId('workbench-venue')
    const reset = page.getByTestId('workbench-reset')
    const rowCount = page.getByTestId('workbench-rowcount')

    await expect(rowCount).toHaveText('显示 24 / 24 条持仓')
    await filter.fill('ZZZZ_DOES_NOT_EXIST')
    await expect(rowCount).toHaveText('显示 0 / 24 条持仓')
    await expect(page.getByTestId('workbench-empty')).toBeVisible()
    expect(await page.locator('.x-data-grid-row').count()).toBe(0)

    await filter.fill('AAPL')
    await expect(rowCount).toContainText('显示 3 / 24 条持仓')
    expect(await page.locator('.x-data-grid-row').count()).toBe(3)

    await reset.click()
    await expect(rowCount).toHaveText('显示 24 / 24 条持仓')

    await venue.click()
    await page.getByRole('option', { name: 'NASDAQ' }).click()
    await expect(rowCount).toHaveText('显示 8 / 24 条持仓')
    expect(await page.locator('.x-data-grid-row').count()).toBe(8)

    await reset.click()
    await page.getByRole('checkbox', { name: '空头' }).click()
    await expect(rowCount).not.toHaveText('显示 24 / 24 条持仓')
    expect(await page.locator('.x-data-grid-row').count()).toBeLessThan(24)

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

      const rows = page.locator('.x-data-grid-row')
      const first = rows.first()
      const second = rows.nth(1)
      await first.click()
      await second.click()
      await page.getByTestId('workbench-filter').focus()

      await expect(first).toHaveAttribute('aria-selected', 'true')
      await expect(second).toHaveAttribute('aria-selected', 'true')
      await expect(page.getByTestId('workbench-selection-summary')).toHaveText('已选 2 行')

      for (const row of [first, second]) {
        const marker = await row.evaluate((element) => {
          const before = getComputedStyle(element, '::before')
          return {
            width: before.width,
            background: before.backgroundColor,
            shadow: getComputedStyle(element).boxShadow,
          }
        })
        expect(marker.width).toBe('3px')
        expect(marker.shadow).not.toBe('none')
        const background = await row
          .locator('.x-data-grid-cell')
          .first()
          .evaluate((element) => getComputedStyle(element).backgroundColor)
        expect(contrastRatio(parseColor(marker.background), parseColor(background))).toBeGreaterThanOrEqual(3)
      }

      await page.setViewportSize({ width: 390, height: 844 })
      await page.locator('.x-data-grid-viewport').evaluate((element) => {
        element.scrollLeft = element.scrollWidth
      })
      await expect(first).toHaveAttribute('aria-selected', 'true')
      await expect(page.getByTestId('workbench-selection-summary')).toHaveText('已选 2 行')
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

        const dialogTrigger = page.getByRole('button', { name: '打开对话框' })
        await dialogTrigger.click()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        const dialogBox = await dialog.boundingBox()
        expect(dialogBox).not.toBeNull()
        expect(dialogBox!.x).toBeGreaterThanOrEqual(0)
        expect(dialogBox!.x + dialogBox!.width).toBeLessThanOrEqual(width)
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ),
        ).toBeLessThanOrEqual(0)
        await page.keyboard.press('Escape')
        await expect(dialogTrigger).toBeFocused()

        const venue = page.getByTestId('workbench-venue')
        await venue.scrollIntoViewIfNeeded()
        await venue.click()
        const listbox = page.getByRole('listbox')
        await expect(listbox).toBeVisible()
        const listboxBox = await listbox.boundingBox()
        expect(listboxBox).not.toBeNull()
        expect(listboxBox!.x).toBeGreaterThanOrEqual(0)
        expect(listboxBox!.x + listboxBox!.width).toBeLessThanOrEqual(width)
        await page.keyboard.press('Escape')
        await expect(venue).toBeFocused()
      }
    }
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
