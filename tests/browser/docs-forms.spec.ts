import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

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

const ROUND_TWO_COMPONENTS = [
  'button-group',
  'icon-button',
  'toggle',
  'toggle-group',
  'calendar',
  'checkbox',
  'combobox',
  'date-picker',
  'input-group',
  'native-select',
  'number-field',
  'radio-group',
  'select',
  'switch',
  'textarea',
] as const

async function computed(locator: ReturnType<Page['locator']>, property: string) {
  return locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property)
}

async function platformFonts(page: Page, selector: string) {
  const client = await page.context().newCDPSession(page)
  try {
    await client.send('DOM.enable')
    await client.send('CSS.enable')
    const { root } = await client.send('DOM.getDocument')
    const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    expect(nodeId, `${selector} exists`).toBeTruthy()
    const { fonts } = await client.send('CSS.getPlatformFontsForNode', { nodeId })
    return fonts.map((font) => font.familyName)
  } finally {
    await client.detach()
  }
}

test('action controls distinguish pressed, hover, focus, and disabled states', async ({ page }) => {
  await page.goto('/components/toggle/')
  const example = page.getByTestId('docs-example-toggle-states')
  const on = example.getByRole('button', { name: 'Bold' })
  const off = example.getByRole('button', { name: 'Italic' })
  const disabled = example.getByRole('button', { name: 'Disabled' })

  await expect(on).toHaveAttribute('data-state', 'on')
  expect(await computed(on, 'background-color')).not.toBe(await computed(off, 'background-color'))
  expect(await computed(on, 'border-color')).not.toBe(await computed(off, 'border-color'))
  expect(await computed(off, 'box-shadow')).toBe('none')
  expect(await computed(on, 'box-shadow')).toContain('inset')
  await expect(disabled).toHaveCSS('opacity', '1')
  expect(await computed(disabled, 'color')).not.toBe(await computed(off, 'color'))

  await off.focus()
  await expect(off).toHaveCSS('outline-style', 'solid')
  await expect(off).toHaveCSS('outline-width', '2px')

  await page.goto('/components/toggle-group/')
  const group = page.getByTestId('docs-example-toggle-group-basic')
  await expect(group.getByRole('radio', { name: 'Left' })).toHaveAttribute('data-state', 'on')
  await group.getByRole('radio', { name: 'Left' }).press('ArrowRight')
  await expect(group.getByRole('radio', { name: 'Center' })).toBeFocused()
})

test('choice controls keep checked, invalid, and disabled states legible', async ({ page }) => {
  await page.goto('/components/checkbox/')
  const checkbox = page.getByTestId('docs-example-checkbox-states')
  const checked = checkbox.getByRole('checkbox', { name: 'Checked', exact: true })
  const disabledChecked = checkbox.getByRole('checkbox', { name: 'Disabled checked', exact: true })
  const disabledUnchecked = checkbox.getByRole('checkbox', { name: 'Disabled unchecked', exact: true })
  expect(await computed(checked, 'background-color')).not.toBe(
    await computed(disabledChecked, 'background-color'),
  )
  await expect(disabledChecked).toHaveCSS('opacity', '1')
  await expect(disabledUnchecked).toHaveCSS('opacity', '1')

  await page.goto('/components/radio-group/')
  const radios = page.getByTestId('docs-example-radio-group-states')
  await expect(radios.getByRole('radio', { name: 'Limit' })).toHaveAttribute('data-state', 'checked')
  await expect(radios.getByRole('radio', { name: 'GTC' })).toBeDisabled()
  await radios.getByRole('radio', { name: 'Limit' }).press('ArrowRight')
  await expect(radios.getByRole('radio', { name: 'Stop' })).toBeFocused()

  await page.goto('/components/switch/')
  const switches = page.getByTestId('docs-example-switch-states')
  const on = switches.getByRole('switch', { name: 'On', exact: true })
  const off = switches.getByRole('switch', { name: 'Off', exact: true })
  expect(await computed(on.locator('.x-switch-thumb'), 'transform')).not.toBe(
    await computed(off.locator('.x-switch-thumb'), 'transform'),
  )
  expect(await computed(on, 'background-color')).not.toBe(await computed(off, 'background-color'))
  await expect(switches.getByRole('switch', { name: 'Disabled on', exact: true })).toHaveCSS('opacity', '1')

  await page.goto('/components/native-select/')
  const selects = page.getByTestId('docs-example-native-select-states')
  await expect(selects.locator('.x-native-select[data-disabled]')).toHaveCSS('opacity', '1')
  const invalid = selects.locator('.x-native-select[data-invalid]')
  await expect(invalid).toBeVisible()
  expect(await computed(invalid, 'border-color')).not.toBe(
    await computed(selects.locator('.x-native-select[data-disabled]'), 'border-color'),
  )
})

test('text entry controls share focus, invalid, read-only, and disabled treatment', async ({ page }) => {
  await page.goto('/components/input-group/')
  const group = page.getByTestId('docs-example-input-group-basic').locator('.x-input-group')
  await group.getByRole('textbox').focus()
  await expect(group).toHaveCSS('outline-style', 'solid')
  await expect(group).toHaveCSS('outline-width', '2px')

  await page.goto('/components/number-field/')
  const numbers = page.getByTestId('docs-example-number-field-states')
  const fields = numbers.locator('.x-number-field')
  await expect(fields.nth(0)).toHaveCSS('opacity', '1')
  await expect(fields.nth(1)).toHaveAttribute('readonly', '')
  await expect(numbers.locator('.x-number-field[data-invalid]')).toBeVisible()
  expect(await computed(fields.nth(0), 'background-color')).not.toBe(
    await computed(fields.nth(1), 'background-color'),
  )

  await page.goto('/components/textarea/')
  const textareas = page.getByTestId('docs-example-textarea-states')
  const invalid = textareas.locator('.x-textarea[data-invalid]')
  await expect(invalid).toBeVisible()
  await expect(textareas.locator('.x-textarea[data-disabled]')).toHaveCSS('opacity', '1')
  expect(await computed(invalid, 'border-color')).not.toBe(
    await computed(textareas.locator('.x-textarea[data-disabled]'), 'border-color'),
  )
})

test('select, combobox, date picker, and calendar keep their interaction contracts', async ({ page }) => {
  await page.goto('/components/select/')
  const select = page.getByTestId('docs-example-select-controlled')
  await select.getByRole('combobox', { name: 'Symbol' }).press('Enter')
  await expect(page.getByRole('listbox')).toBeVisible()
  await page.getByRole('option', { name: 'NVIDIA' }).click()
  await expect(select.getByRole('status')).toContainText('Selected nvda')

  await page.goto('/components/combobox/')
  const combobox = page.getByTestId('docs-example-combobox-basic')
  const input = combobox.getByRole('combobox')
  await input.click()
  await input.fill('NVIDIA')
  await expect(page.getByRole('option', { name: 'NVIDIA' })).toBeVisible()

  await page.goto('/components/date-picker/')
  const picker = page.getByTestId('docs-example-date-picker-basic').locator('.x-date-picker')
  await expect(picker).toHaveCSS('border-top-width', '1px')
  await page.getByTestId('date-picker-trigger').click()
  await expect(page.getByRole('grid')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('grid')).toBeHidden()

  await page.goto('/components/calendar/')
  const calendar = page.getByTestId('docs-example-calendar-basic')
  const selected = calendar.locator('[data-date="2026-03-05"]')
  await expect(selected).toHaveAttribute('data-selected', '')
  await expect(calendar.locator('[data-today]')).toHaveCount(1)
  expect(await calendar.locator('[data-outside-month]').count()).toBeGreaterThan(0)
  await selected.focus()
  await page.keyboard.press('ArrowRight')
  await expect(calendar.locator('[data-date="2026-03-06"]')).toBeFocused()
})

test('component index exposes families, examples, and import paths', async ({ page }) => {
  await page.goto('/components/')
  await expect(page.locator('.docs-index-stats > div')).toHaveCount(4)
  await expect(page.locator('.docs-category')).toHaveCount(10)
  const firstCard = page.locator('.docs-component-grid li a').first()
  await expect(firstCard).toContainText('@xunserver/xui/button')
  await expect(firstCard).toContainText('3 个示例')
  await expect(page.getByTestId('category-actions')).toContainText('触发操作')
  await expect(page.getByTestId('category-forms')).toContainText('同一套状态模型')

  await page.goto('/en/components/')
  await expect(page.locator('.docs-category')).toHaveCount(10)
  await expect(page.locator('.docs-component-grid li a').first()).toContainText('3 examples')
})

test('installation and theming guides render live previews and token groups', async ({ page }) => {
  await page.goto('/guides/installation/')
  await expect(page.locator('.docs-guide-step')).toHaveCount(4)
  await expect(page.locator('.docs-package-card')).toHaveCount(1)
  await expect(page.locator('.docs-package-card')).toContainText('@xunserver/xui')
  await expect(page.locator('[data-testid="theme-preview-trading-dark"]')).toBeVisible()
  await expect(page.locator('[data-testid="theme-preview-trading-light"]')).toBeVisible()

  await page.goto('/guides/theming/')
  const dark = page.getByTestId('theme-preview-trading-dark')
  const light = page.getByTestId('theme-preview-trading-light')
  await expect(dark).toHaveAttribute('data-x-theme', 'trading-dark')
  await expect(light).toHaveAttribute('data-x-theme', 'trading-light')
  expect(await computed(dark, 'background-color')).not.toBe(await computed(light, 'background-color'))
  await expect(page.getByTestId('docs-token-table').locator('tbody tr')).not.toHaveCount(0)
  expect(await page.locator('.docs-token-swatch').count()).toBeGreaterThan(10)

  const compact = await page.getByTestId('density-compact').getByRole('button').boundingBox()
  const standard = await page.getByTestId('density-default').getByRole('button').boundingBox()
  const comfortable = await page.getByTestId('density-comfortable').getByRole('button').boundingBox()
  expect(compact?.height ?? 0).toBeLessThan(standard?.height ?? 0)
  expect(standard?.height ?? 0).toBeLessThan(comfortable?.height ?? 0)
})

test('Chinese component chrome uses the bundled CJK face', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const fonts = await platformFonts(page, '[data-testid="docs-theme-toggle"]')
  expect(fonts.some((font) => font.includes('Noto Sans SC')), fonts.join(', ')).toBe(true)
})

test('round-two pages keep a narrow viewport without horizontal overflow', async ({ page }) => {
  const routes = [
    '/components/',
    '/en/components/',
    '/guides/installation/',
    '/en/guides/installation/',
    '/guides/theming/',
    '/en/guides/theming/',
    ...ROUND_TWO_COMPONENTS.map((slug) => `/components/${slug}/`),
  ]
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 })
    for (const route of routes) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(scrollWidth, `${route} at ${width}px`).toBeLessThanOrEqual(width)
    }
  }
})

test('installation code blocks are keyboard-focusable and copyable at narrow widths', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const requiredBlocks = [
    'docs-code-install',
    'docs-code-order',
    'docs-code-setup',
    'docs-code-first',
  ]
  for (const lang of ['', '/en']) {
    for (const theme of ['trading-dark', 'trading-light']) {
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 })
        await page.goto(`${lang}/guides/installation/`)
        await page.evaluate((value) => {
          localStorage.setItem('x-docs-theme', value)
          document.documentElement.dataset.xTheme = value
        }, theme)
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          `${lang || '/'} ${theme} ${width}px`,
        ).toBeLessThanOrEqual(width)

        for (const id of requiredBlocks) {
          const pre = page.getByTestId(`${id}-pre`)
          await expect(pre).toHaveAttribute('role', 'region')
          await expect(pre).toHaveAttribute('tabindex', '0')

          const code = (await pre.locator('code').textContent()) ?? ''
          expect(code.length).toBeGreaterThan(0)
          const copy = page.getByTestId(`${id}-copy`)
          const copyLabel = lang === '/en' ? 'Copy code' : '复制代码'
          const copiedLabel = lang === '/en' ? 'Copied' : '已复制'
          await expect(copy).toHaveAccessibleName(new RegExp(copyLabel))
          await copy.click()
          await expect(copy).toHaveText(copiedLabel)
          await expect(copy).toHaveAccessibleName(new RegExp(copiedLabel))
          await expect
            .poll(() => page.evaluate(() => navigator.clipboard.readText()))
            .toBe(code)

          await page.keyboard.press('Tab')
          await expect(pre, `${id} keyboard focus`).toBeFocused()
          await expect(pre, `${id} focus ring`).toHaveCSS('outline-style', 'solid')
        }

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()
        expect(
          results.violations
            .filter((violation) => violation.id === 'scrollable-region-focusable')
            .map((violation) => violation.id),
          `${lang || '/'} ${theme} ${width}px`,
        ).toEqual([])
      }
    }
  }
})

test('calendar selected day keeps 4.5:1 while resting, hovered, and focused', async ({ page }) => {
  for (const theme of ['trading-dark', 'trading-light']) {
    await page.goto('/components/calendar/')
    await page.evaluate((value) => {
      localStorage.setItem('x-docs-theme', value)
      document.documentElement.dataset.xTheme = value
    }, theme)
    const selected = page.locator('.x-calendar-day[data-selected]')
    await expect(selected).toBeVisible()

    const read = () =>
      selected.evaluate((element) => {
        const style = getComputedStyle(element)
        return { foreground: style.color, background: style.backgroundColor }
      })

    const resting = await read()
    expect(
      contrast(parseColor(resting.foreground), parseColor(resting.background)),
      `${theme} resting`,
    ).toBeGreaterThanOrEqual(4.5)

    await selected.hover()
    await page.waitForTimeout(200)
    const hovered = await read()
    expect(
      contrast(parseColor(hovered.foreground), parseColor(hovered.background)),
      `${theme} hovered`,
    ).toBeGreaterThanOrEqual(4.5)

    await page.mouse.move(1, 1)
    await selected.focus()
    const focused = await read()
    expect(
      contrast(parseColor(focused.foreground), parseColor(focused.background)),
      `${theme} focused`,
    ).toBeGreaterThanOrEqual(4.5)

    const other = page.locator('.x-calendar-day[data-date="2026-03-06"]')
    await other.evaluate((element) => element.setAttribute('data-today', ''))
    await page.waitForTimeout(200)
    const today = await other.evaluate((element) => {
      const style = getComputedStyle(element)
      return { background: style.backgroundColor, border: style.borderTopColor }
    })
    expect(today.background).not.toBe(focused.background)
    expect(parseColor(today.background)[3]).toBe(0)
    expect(parseColor(today.border)[3]).toBeGreaterThan(0)
  }
})

test('installation copy success keeps visible and accessible labels aligned', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  for (const lang of ['', '/en']) {
    for (const theme of ['trading-dark', 'trading-light']) {
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 })
        await page.goto(`${lang}/guides/installation/`)
        await page.evaluate((value) => {
          localStorage.setItem('x-docs-theme', value)
          document.documentElement.dataset.xTheme = value
        }, theme)
        const copy = page.getByTestId('docs-code-install-copy')
        const copyLabel = lang === '/en' ? 'Copy code' : '复制代码'
        const copiedLabel = lang === '/en' ? 'Copied' : '已复制'

        await expect(copy).toHaveText(copyLabel)
        await expect(copy).toHaveAccessibleName(new RegExp(copyLabel))
        await copy.click()
        await expect(copy).toHaveText(copiedLabel)
        await expect(copy).toHaveAccessibleName(new RegExp(copiedLabel))

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()
        expect(
          results.violations
            .filter((violation) => violation.id === 'label-content-name-mismatch')
            .map((violation) => violation.id),
          `${lang || '/'} ${theme} ${width}px`,
        ).toEqual([])
      }
    }
  }
})
