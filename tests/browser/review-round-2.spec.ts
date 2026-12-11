import { expect, test, type Locator } from '@playwright/test'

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

async function readStyles(locator: Locator, properties: string[]) {
  return locator.evaluate((element, names) => {
    const style = getComputedStyle(element)
    return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]))
  }, properties)
}

async function resolvedColor(locator: Locator, variable: string) {
  return locator.evaluate((element, name) => {
    const probe = document.createElement('span')
    probe.style.color = getComputedStyle(element).getPropertyValue(name)
    document.body.appendChild(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  }, variable)
}

test.describe('round-two review fixes', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'published CSS probe runs on vite-react')
    await page.goto('/')
  })

  test('native select and combobox icons follow semantic color and direction', async ({ page }) => {
    const select = page.getByTestId('native-select')
    const selectBackground = await select.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    )
    const selectIcon = await resolvedColor(select, '--native-select-icon')
    expect(contrast(parseColor(selectIcon), parseColor(selectBackground))).toBeGreaterThanOrEqual(3)

    const ltr = await readStyles(select, ['padding-left', 'padding-right', 'background-position-x'])
    expect(Number.parseFloat(ltr['padding-right'] ?? '0')).toBeGreaterThan(
      Number.parseFloat(ltr['padding-left'] ?? '0'),
    )
    expect(ltr['background-position-x']).toContain('100%')

    await select.evaluate((element) => element.setAttribute('dir', 'rtl'))
    const rtl = await readStyles(select, ['padding-left', 'padding-right', 'background-position-x'])
    expect(Number.parseFloat(rtl['padding-left'] ?? '0')).toBeGreaterThan(
      Number.parseFloat(rtl['padding-right'] ?? '0'),
    )
    expect(rtl['background-position-x']).toBe('8px, 13px')

    const field = page.getByTestId('combobox-input').locator('..')
    const combobox = page.getByTestId('combobox-input')
    const icon = field.locator('.xui-combobox-icon')
    await expect(icon).toHaveCount(1)
    const comboboxBackground = await combobox.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    )
    const iconColor = await icon.evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(contrast(parseColor(iconColor), parseColor(comboboxBackground))).toBeGreaterThanOrEqual(3)

    const fieldLtr = await field.boundingBox()
    const inputLtr = await combobox.boundingBox()
    const iconLtr = await icon.boundingBox()
    expect(iconLtr!.x).toBeLessThan(inputLtr!.x + inputLtr!.width / 2)
    const paddingLtr = await readStyles(combobox, ['padding-left', 'padding-right'])
    expect(Number.parseFloat(paddingLtr['padding-left'] ?? '0')).toBeGreaterThan(
      Number.parseFloat(paddingLtr['padding-right'] ?? '0'),
    )

    await combobox.evaluate((element) => element.setAttribute('dir', 'rtl'))
    await expect(combobox).toHaveAttribute('dir', 'rtl')
    expect(await field.evaluate((element) => getComputedStyle(element).direction)).toBe('ltr')
    const directRtlIcon = await icon.boundingBox()
    const directRtlInput = await combobox.boundingBox()
    expect(directRtlIcon!.x).toBeGreaterThan(directRtlInput!.x + directRtlInput!.width / 2)
    const directRtlPadding = await readStyles(combobox, ['padding-left', 'padding-right'])
    expect(Number.parseFloat(directRtlPadding['padding-right'] ?? '0')).toBeGreaterThan(
      Number.parseFloat(directRtlPadding['padding-left'] ?? '0'),
    )
    await combobox.evaluate((element) => element.removeAttribute('dir'))

    await field.evaluate((element) => element.setAttribute('dir', 'rtl'))
    await expect(combobox).not.toHaveAttribute('dir', 'rtl')
    expect(await field.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
    const inheritedRtlIcon = await icon.boundingBox()
    const inheritedRtlInput = await combobox.boundingBox()
    expect(inheritedRtlIcon!.x).toBeGreaterThan(inheritedRtlInput!.x + inheritedRtlInput!.width / 2)
    const inheritedRtlPadding = await readStyles(combobox, ['padding-left', 'padding-right'])
    expect(Number.parseFloat(inheritedRtlPadding['padding-right'] ?? '0')).toBeGreaterThan(
      Number.parseFloat(inheritedRtlPadding['padding-left'] ?? '0'),
    )
    expect((await field.boundingBox())!.width).toBeGreaterThan(0)

    await page.emulateMedia({ forcedColors: 'active' })
    expect(await select.evaluate((element) => getComputedStyle(element).appearance)).toBe('auto')
    await expect(icon).toHaveCSS('display', 'none')
  })

  test('disabled pressed toggles and toggle-group items use muted surfaces', async ({ page }) => {
    const toggle = page.getByTestId('toggle')
    await expect(toggle).toHaveAttribute('data-state', 'on')

    for (const variant of ['primary', 'danger', 'outline', 'ghost']) {
      await toggle.evaluate((element, value) => {
        element.setAttribute('data-variant', value)
        element.removeAttribute('data-disabled')
        ;(element as HTMLButtonElement).disabled = false
      }, variant)
      await page.waitForTimeout(200)
      const enabled = await readStyles(toggle, [
        'background-color',
        'border-color',
        'color',
        'opacity',
      ])

      await toggle.evaluate((element) => {
        element.setAttribute('data-disabled', '')
        ;(element as HTMLButtonElement).disabled = true
      })
      await page.waitForTimeout(200)
      const disabled = await readStyles(toggle, [
        'background-color',
        'border-color',
        'color',
        'opacity',
      ])
      expect(disabled['background-color'], `${variant} background`).not.toBe(
        enabled['background-color'],
      )
      expect(disabled['border-color'], `${variant} border`).not.toBe(enabled['border-color'])
      expect(disabled['color'], `${variant} text`).not.toBe(enabled['color'])
      expect(disabled.opacity, `${variant} opacity`).toBe('1')
    }

    const pressed = page.getByTestId('toggle')
    await expect(pressed).toBeDisabled()
    const pressedState = await pressed.getAttribute('aria-pressed')
    await pressed.click({ force: true })
    await expect(pressed).toHaveAttribute('aria-pressed', pressedState ?? 'true')

    const item = page.getByTestId('toggle-group-left')
    await expect(item).toHaveAttribute('data-state', 'on')
    await item.evaluate((element) => element.setAttribute('data-variant', 'primary'))
    await page.waitForTimeout(200)
    const enabledItem = await readStyles(item, ['background-color', 'border-color'])
    await item.evaluate((element) => element.setAttribute('data-disabled', ''))
    await page.waitForTimeout(200)
    const disabledItem = await readStyles(item, ['background-color', 'border-color'])
    expect(disabledItem['background-color']).not.toBe(enabledItem['background-color'])
    expect(disabledItem['border-color']).not.toBe(enabledItem['border-color'])
  })

  test('icon-button loading respects reduced motion while keeping its accessible state', async ({
    page,
  }) => {
    const loading = page.getByTestId('icon-button-loading')
    const small = page.getByTestId('icon-button-loading-sm')
    await expect(loading).toHaveAttribute('aria-busy', 'true')
    await expect(loading).toHaveAccessibleName('Saving')
    await expect(small).toHaveAttribute('aria-busy', 'true')

    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const button of [loading, small]) {
      const marker = await button.evaluate((element) => {
        const style = getComputedStyle(element, '::after')
        return {
          animation: style.animationName,
          width: style.width,
          borderWidth: style.borderWidth,
        }
      })
      expect(marker.animation).toBe('none')
      expect(marker.width).not.toBe('auto')
      expect(marker.borderWidth).toBe('2px')
    }

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const animated = await loading.evaluate(
      (element) => getComputedStyle(element, '::after').animationName,
    )
    expect(animated).toBe('xui-control-spin')
  })

  test('select keeps a highlighted focus outline and a persistent selected marker', async ({
    page,
  }) => {
    for (const triggerId of ['select-trigger', 'light-select-trigger']) {
      const trigger = page.getByTestId(triggerId)
      await trigger.focus()
      await page.keyboard.press('Enter')
      const options = page.getByRole('option')
      await expect(options.first()).toBeVisible()
      const unselectedBackground = await options.nth(1).evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      )

      await page.keyboard.press('ArrowDown')
      await page.waitForTimeout(150)
      const highlighted = page.locator('.xui-select-item[data-highlighted]').first()
      await expect(highlighted).toBeFocused()
      await expect(highlighted).toHaveCSS('outline-style', 'solid')
      await expect(highlighted).toHaveCSS('outline-width', '2px')

      const selected = page.locator('.xui-select-item[data-state="checked"]').first()
      await expect(selected).toHaveAttribute('data-state', 'checked')
      await expect(selected.locator('.xui-select-item-indicator')).toBeVisible()
      const selectedBackground = await selected.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      )
      expect(selectedBackground).not.toBe(unselectedBackground)

      await page.keyboard.press('Escape')
      await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    }
  })
})
