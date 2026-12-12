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

const P1_DENSITY = { compact: 28, default: 32, comfortable: 36 } as const

async function setP1Preferences(page: Page, theme: string, density: string) {
  await page.addInitScript(
    ({ theme, density }) => {
      localStorage.setItem('x-docs-theme', theme)
      localStorage.setItem('x-docs-density', density)
    },
    { theme, density },
  )
}

async function pageOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
}

test('P1 matrix renders all 18 components with their variants, sizes, and states', async ({
  page,
}) => {
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  const matrix = page.getByTestId('p1-component-matrix')
  await expect(matrix).toBeVisible()

  const required = [
    'x-button',
    'x-icon-button',
    'x-button-group',
    'x-toggle',
    'x-toggle-group',
    'x-input',
    'x-input-group',
    'x-field',
    'x-textarea',
    'x-number-field',
    'x-checkbox',
    'x-radio-group',
    'x-switch',
    'x-select-trigger',
    'x-native-select',
    'x-combobox-input',
    'x-calendar',
    'x-date-picker',
  ]
  for (const className of required) {
    expect(await matrix.locator(`.${className}`).count(), className).toBeGreaterThan(0)
  }

  for (const variant of ['primary', 'secondary', 'outline', 'ghost', 'danger']) {
    expect(
      await matrix.locator(`.x-button[data-variant="${variant}"]`).count(),
      `button variant ${variant}`,
    ).toBeGreaterThan(0)
  }
  for (const size of ['xs', 'sm', 'md', 'lg']) {
    expect(
      await matrix.locator(`.x-button[data-size="${size}"]`).count(),
      `button size ${size}`,
    ).toBeGreaterThan(0)
  }

  expect(await matrix.locator('.x-button[data-loading]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-button[data-disabled]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-input[data-invalid]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-input[data-disabled]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-textarea[data-invalid]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-number-field[data-invalid]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-checkbox[data-state="indeterminate"]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-checkbox[data-disabled]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-switch[data-disabled]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-select-trigger[data-disabled]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-native-select[data-disabled]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-calendar-day[data-today]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-calendar-day[data-outside-month]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-calendar-day[data-disabled]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-date-picker[data-invalid]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-date-picker[data-disabled]').count()).toBeGreaterThan(0)
  expect(await matrix.locator('.x-date-picker[data-readonly]').count()).toBeGreaterThan(0)
})

test('P1 compact toolbar shares one md height and paints clean seams', async ({ page }) => {
  for (const theme of ['trading-dark', 'trading-light'] as const) {
    for (const density of ['compact', 'default', 'comfortable'] as const) {
      await page.context().clearCookies()
      await setP1Preferences(page, theme, density)
      await page.goto('/design-system/')
      await page.locator('#compositions').scrollIntoViewIfNeeded()
      const toolbar = page.getByTestId('p1-compact-toolbar').locator('.ds-demo-toolbar')
      const boxes = await toolbar.evaluate((element) =>
        Array.from(element.children)
          .map((child) => {
            const box = child.getBoundingClientRect()
            return {
              className: child.className,
              height: box.height,
              top: box.top,
              center: box.top + box.height / 2,
            }
          })
          .filter((box) => box.height > 0),
      )
      expect(boxes.length, `${theme}/${density} toolbar children`).toBeGreaterThanOrEqual(7)
      for (const box of boxes) {
        expect(box.height, `${theme}/${density} ${box.className} height`).toBe(P1_DENSITY[density])
      }
      const centers = boxes.map((box) => box.center)
      expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1)

      const group = page.getByTestId('p1-compact-toolbar').locator('.x-button-group').first()
      const seams = await group.evaluate((element) => {
        const children = Array.from(element.children) as HTMLElement[]
        const style = getComputedStyle(element)
        return {
          overflow: style.overflow,
          firstBorderStart: getComputedStyle(children[0]!).borderInlineStartWidth,
          secondBorderStart: getComputedStyle(children[1]!).borderInlineStartWidth,
          secondMarginStart: getComputedStyle(children[1]!).marginInlineStart,
        }
      })
      expect(seams.overflow).toBe('visible')
      expect(seams.firstBorderStart).toBe('1px')
      expect(seams.secondBorderStart).toBe('1px')
      expect(seams.secondMarginStart).toBe('-1px')

      const first = group.getByRole('button').first()
      await first.focus()
      await expect(first).toHaveCSS('outline-width', '2px')
      await expect(first).toHaveCSS('outline-style', 'solid')
    }
  }
})

test('P1 joined and layered controls keep one boundary and one surface', async ({ page }) => {
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  await page.locator('#p1-components').scrollIntoViewIfNeeded()
  const matrix = page.getByTestId('p1-component-matrix')

  const group = matrix.locator('.x-input-group').first()
  expect(await computed(group, 'border-top-width')).toBe('1px')
  const groupChild = group.locator('.x-input').first()
  expect(await computed(groupChild, 'border-top-width')).toBe('0px')
  expect(await computed(group, 'overflow')).toBe('visible')

  const picker = page.getByTestId('p1-time-filter').locator('.x-date-picker').first()
  expect(await computed(picker, 'border-top-width')).toBe('1px')
  expect(await computed(picker.locator('.x-date-picker-field'), 'border-top-width')).toBe('0px')
  const trigger = picker.locator('.x-date-picker-trigger')
  expect(await computed(trigger, 'border-inline-start-width')).toBe('1px')
  await expect(trigger).toHaveAccessibleName('Open calendar')
  expect(await trigger.locator('.x-date-picker-trigger-icon').count()).toBe(1)
  expect(
    await trigger.locator('.x-date-picker-trigger-icon').evaluate((element) => {
      const style = getComputedStyle(element)
      return { width: style.width, height: style.height }
    }),
  ).toEqual({ width: '14px', height: '14px' })

  await trigger.click()
  const content = page.getByTestId('date-picker-content')
  const grid = content.getByRole('grid')
  await expect(grid).toBeVisible()
  expect(await computed(content, 'border-top-width')).toBe('0px')
  expect(await computed(content, 'box-shadow')).toBe('none')
  expect(await computed(page.locator('#compositions .x-calendar').first(), 'border-top-width')).toBe('1px')
  await page.keyboard.press('Escape')
  await expect(grid).toBeHidden()
  await expect(picker.locator('[role="spinbutton"]').first()).toBeFocused()
})

test('P1 selection states stay independently identifiable', async ({ page }) => {
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  await page.locator('#p1-components').scrollIntoViewIfNeeded()
  const matrix = page.getByTestId('p1-component-matrix')

  const checked = matrix.locator('.x-checkbox[data-state="checked"]').first()
  const unchecked = matrix.locator('.x-checkbox[data-state="unchecked"]').first()
  const indeterminate = matrix.locator('.x-checkbox[data-state="indeterminate"]').first()
  expect(await computed(checked, 'background-color')).not.toBe(
    await computed(unchecked, 'background-color'),
  )
  expect(
    await indeterminate.evaluate((element) => getComputedStyle(element, '::before').content),
  ).toBe('none')
  expect(
    await indeterminate.locator('.x-checkbox-indicator').evaluate(
      (element) => getComputedStyle(element, '::before').content,
    ),
  ).toContain('–')

  const on = matrix.locator('.x-switch[data-state="checked"]').first()
  const off = matrix.locator('.x-switch[data-state="unchecked"]').first()
  expect(await computed(on, 'background-color')).not.toBe(await computed(off, 'background-color'))
  expect(
    await on.locator('.x-switch-thumb').evaluate((element) => getComputedStyle(element).transform),
  ).not.toBe(
    await off
      .locator('.x-switch-thumb')
      .evaluate((element) => getComputedStyle(element).transform),
  )

  const timeFilter = page.getByTestId('p1-time-filter')
  await timeFilter.scrollIntoViewIfNeeded()
  const select = timeFilter.getByRole('combobox', { name: '时区' })
  await select.click()
  const listbox = page.getByRole('listbox')
  await expect(listbox).toBeVisible()
  const selected = listbox.locator('[data-state="checked"]')
  await expect(selected).toContainText('Asia/Shanghai')
  const selectedBackground = await computed(selected, 'background-color')
  const other = listbox.getByRole('option', { name: 'America/New_York' })
  await other.hover()
  expect(await computed(other, 'background-color')).not.toBe(selectedBackground)
  await page.mouse.move(1, 1)
  await page.keyboard.press('ArrowDown')
  const highlighted = listbox.locator('[data-highlighted]')
  await expect(highlighted).toHaveCount(1)
  await expect
    .poll(() => computed(highlighted, 'outline-width'))
    .toBe('2px')
  await expect(selected).toHaveAttribute('data-state', 'checked')
  await page.keyboard.press('Escape')
  await expect(select).toBeFocused()
})

test('P1 empty combobox, long text, and error states remain readable', async ({ page }) => {
  await setP1Preferences(page, 'trading-light', 'default')
  await page.goto('/design-system/')
  const toolbar = page.getByTestId('p1-compact-toolbar')
  await toolbar.scrollIntoViewIfNeeded()
  const combobox = toolbar.getByRole('combobox', { name: '标的' })
  await combobox.click()
  await combobox.fill('ZZZZ_NOT_FOUND')
  const empty = page.locator('.x-combobox-empty')
  await expect(empty).toBeVisible()
  const emptyColors = await empty.evaluate((element) => ({
    foreground: getComputedStyle(element).color,
    background: getComputedStyle(element.parentElement!).backgroundColor,
  }))
  expect(
    contrast(parseColor(emptyColors.foreground), parseColor(emptyColors.background)),
  ).toBeGreaterThanOrEqual(4.5)
  await page.keyboard.press('Escape')

  const timeFilter = page.getByTestId('p1-time-filter')
  await expect(timeFilter.locator('.x-date-picker')).toHaveCount(2)
  await expect(timeFilter.getByTestId('p1-date-range')).toContainText('2026-03-01')
})

test('P1 keyboard paths work across toggle group, radio group, calendar, and date picker', async ({
  page,
}) => {
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  const toolbar = page.getByTestId('p1-compact-toolbar')
  await toolbar.scrollIntoViewIfNeeded()
  const group = toolbar.locator('.x-toggle-group[aria-label="视图"]')
  const table = group.getByRole('radio', { name: '表格' })
  await table.focus()
  await page.keyboard.press('ArrowRight')
  await expect(group.getByRole('radio', { name: '列表' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(group.getByRole('radio', { name: '列表' })).toHaveAttribute('data-state', 'on')

  const settings = page.getByTestId('p1-settings-panel')
  await settings.scrollIntoViewIfNeeded()
  const radios = settings.getByRole('radiogroup', { name: '订单类型' })
  const limit = radios.getByRole('radio', { name: '限价' })
  await limit.focus()
  await page.keyboard.press('ArrowRight')
  await expect(radios.getByRole('radio', { name: '止损' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(radios.getByRole('radio', { name: '止损' })).toHaveAttribute('data-state', 'checked')

  const timeFilter = page.getByTestId('p1-time-filter')
  await timeFilter.scrollIntoViewIfNeeded()
  const trigger = timeFilter.locator('.x-date-picker').first().locator('.x-date-picker-trigger')
  await trigger.click()
  const grid = page.getByTestId('date-picker-content').getByRole('grid')
  await expect(grid).toBeVisible()
  await grid.locator('[data-selected]').focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(grid).toBeHidden()
  await expect(timeFilter.locator('[role="spinbutton"]').first()).toBeFocused()
  await expect(timeFilter.getByRole('status').first()).not.toContainText('未选择')

  const calendar = timeFilter.locator('.x-calendar')
  const selectedDay = calendar.locator('.x-calendar-day[data-selected]')
  const startDate = await selectedDay.getAttribute('data-date')
  await selectedDay.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  const nextDay = calendar.locator('.x-calendar-day[data-selected]')
  await expect(nextDay).not.toHaveAttribute('data-date', startDate ?? '')
})

test('P1 reduced motion removes the spin, slide, and chevron transitions but keeps state', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  await page.locator('#compositions').scrollIntoViewIfNeeded()
  const loading = page.getByTestId('p1-component-matrix').locator('.x-button[data-loading]').first()
  expect(
    await loading.evaluate((element) => getComputedStyle(element, '::after').animationName),
  ).toBe('none')
  const thumb = page.getByTestId('p1-settings-panel').locator('.x-switch-thumb').first()
  expect(await computed(thumb, 'transition-duration')).toBe('0s')
  const chevron = page.getByTestId('p1-compact-toolbar').locator('.x-select-trigger').first()
  expect(
    await chevron.evaluate((element) => getComputedStyle(element, '::after').transitionDuration),
  ).toBe('0s')

  const toggle = page.getByTestId('p1-settings-panel').getByRole('switch', { name: '自动刷新' })
  await expect(toggle).toHaveAttribute('data-state', 'checked')
  await toggle.click()
  await expect(toggle).toHaveAttribute('data-state', 'unchecked')
})

test('P1 compositions stay inside 320 and 390 without page overflow', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 })
    for (const lang of ['', '/en']) {
      await page.goto(`${lang}/design-system/`)
      expect(await pageOverflow(page), `${lang || '/'} ${width}px`).toBeLessThanOrEqual(0)
      await page.locator('#compositions').scrollIntoViewIfNeeded()
      expect(await pageOverflow(page), `${lang || '/'} ${width}px compositions`).toBeLessThanOrEqual(0)

      const scroll = page.getByTestId('p1-compact-toolbar').locator('.ds-demo-toolbar-scroll')
      const scrollState = await scroll.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          overflowX: style.overflowX,
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
        }
      })
      expect(scrollState.overflowX).toBe('auto')
      expect(scrollState.scrollWidth).toBeGreaterThan(scrollState.clientWidth)

      const timeFilter = page.getByTestId('p1-time-filter')
      const trigger = timeFilter.locator('.x-date-picker-trigger').first()
      await trigger.scrollIntoViewIfNeeded()
      await trigger.click()
      const grid = page.getByTestId('date-picker-content').getByRole('grid')
      await expect(grid).toBeVisible()
      const box = await grid.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(width)
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0)
      await page.keyboard.press('Escape')

      const select = timeFilter.getByRole('combobox').first()
      await select.scrollIntoViewIfNeeded()
      await select.click()
      const listbox = page.getByRole('listbox')
      await expect(listbox).toBeVisible()
      const listboxBox = await listbox.boundingBox()
      expect(listboxBox).not.toBeNull()
      expect(listboxBox!.x).toBeGreaterThanOrEqual(0)
      expect(listboxBox!.x + listboxBox!.width).toBeLessThanOrEqual(width)
      await page.keyboard.press('Escape')
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0)
    }
  }
})

test('P1 rendered contrast holds for primary actions and calendar today', async ({ page }) => {
  for (const theme of ['trading-dark', 'trading-light'] as const) {
    await setP1Preferences(page, theme, 'default')
    await page.goto('/design-system/')
    const matrix = page.getByTestId('p1-component-matrix')
    await matrix.scrollIntoViewIfNeeded()
    const primary = matrix.locator('.x-button[data-variant="primary"]').first()
    const primaryColors = await primary.evaluate((element) => {
      const style = getComputedStyle(element)
      return { foreground: style.color, background: style.backgroundColor }
    })
    expect(
      contrast(parseColor(primaryColors.foreground), parseColor(primaryColors.background)),
      `${theme} primary`,
    ).toBeGreaterThanOrEqual(4.5)

    const today = matrix.locator('.x-calendar-day[data-today]').first()
    const todayColors = await today.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        foreground: style.color,
        background: style.backgroundColor,
        parent: getComputedStyle(element.closest('.x-calendar')!).backgroundColor,
      }
    })
    const background =
      parseColor(todayColors.background)[3] === 0
        ? parseColor(todayColors.parent)
        : parseColor(todayColors.background)
    expect(contrast(parseColor(todayColors.foreground), background), `${theme} today`).toBeGreaterThanOrEqual(4.5)
  }
})

async function clipPixels(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const buffer = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' })
  const base64 = buffer.toString('base64')
  return page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')
    if (context === null) throw new Error('2d context unavailable')
    context.drawImage(image, 0, 0)
    const pixels = context.getImageData(0, 0, image.width, image.height).data
    return { width: image.width, height: image.height, pixels: Array.from(pixels) }
  }, base64)
}

function nearColor(
  pixels: number[],
  width: number,
  rgb: [number, number, number],
  tolerance = 40,
): number {
  let count = 0
  for (let index = 0; index < pixels.length; index += 4) {
    const alpha = pixels[index + 3] ?? 0
    if (alpha < 200) continue
    if (
      Math.abs((pixels[index] ?? 0) - rgb[0]) <= tolerance &&
      Math.abs((pixels[index + 1] ?? 0) - rgb[1]) <= tolerance &&
      Math.abs((pixels[index + 2] ?? 0) - rgb[2]) <= tolerance
    ) {
      count += 1
    }
  }
  void width
  return count
}

async function focusRingPixels(page: Page, locator: ReturnType<Page['locator']>) {
  const box = await locator.boundingBox()
  if (box === null) throw new Error('missing focus target')
  const ring = await page.evaluate(() => {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--x-focus-ring').trim()
    const probe = document.createElement('div')
    probe.style.color = value
    document.body.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    const match = color.match(/rgba?\(([^)]+)\)/)
    if (match === null) throw new Error(`unsupported ring color: ${color}`)
    const [r, g, b] = (match[1] ?? '').split(',').map(Number)
    return [r ?? 0, g ?? 0, b ?? 0] as [number, number, number]
  })
  const clip = {
    x: Math.max(0, box.x - 8),
    y: Math.max(0, box.y - 8),
    width: box.width + 16,
    height: box.height + 16,
  }
  const image = await clipPixels(page, clip)
  let top = 0
  let bottom = 0
  for (let pixel = 0; pixel < image.width * image.height; pixel += 1) {
    const index = pixel * 4
    if ((image.pixels[index + 3] ?? 0) < 200) continue
    const row = Math.floor(pixel / image.width)
    const matches =
      Math.abs((image.pixels[index] ?? 0) - ring[0]) <= 40 &&
      Math.abs((image.pixels[index + 1] ?? 0) - ring[1]) <= 40 &&
      Math.abs((image.pixels[index + 2] ?? 0) - ring[2]) <= 40
    if (!matches) continue
    if (row < 8) top += 1
    if (row >= image.height - 8) bottom += 1
  }
  return { top, bottom }
}

test('P1 matrix exposes every public variant, size, and representative state', async ({ page }) => {
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  const actions = page.getByTestId('p1-group-actions')
  const selection = page.getByTestId('p1-group-selection')

  for (const variant of ['primary', 'secondary', 'outline', 'ghost', 'danger']) {
    expect(
      await actions.locator(`.x-icon-button[data-variant="${variant}"]`).count(),
      `IconButton ${variant}`,
    ).toBeGreaterThan(0)
    expect(
      await actions.locator(`.x-toggle[data-variant="${variant}"]`).count(),
      `Toggle ${variant}`,
    ).toBeGreaterThan(0)
    expect(
      await actions.locator(`.x-toggle-group-item[data-variant="${variant}"]`).count(),
      `ToggleGroupItem ${variant}`,
    ).toBeGreaterThan(0)
  }
  for (const size of ['xs', 'sm', 'md', 'lg']) {
    expect(
      await actions.locator(`.x-icon-button[data-size="${size}"]`).count(),
      `IconButton ${size}`,
    ).toBeGreaterThan(0)
    expect(
      await actions.locator(`.x-toggle[data-size="${size}"]`).count(),
      `Toggle ${size}`,
    ).toBeGreaterThan(0)
    expect(
      await actions.locator(`.x-toggle-group-item[data-size="${size}"]`).count(),
      `ToggleGroupItem ${size}`,
    ).toBeGreaterThan(0)
  }
  await expect(actions.locator('.x-toggle[data-state="on"][data-disabled]')).toHaveCount(1)
  await expect(actions.locator('.x-toggle[data-state="off"][data-disabled]')).toHaveCount(1)
  await expect(selection.locator('.x-switch[data-disabled][data-state="unchecked"]')).toHaveCount(1)
  await expect(selection.locator('.x-switch[data-disabled][data-state="checked"]')).toHaveCount(1)
  const disabledCombobox = selection.getByRole('combobox', { name: '标的 disabled' })
  await expect(disabledCombobox).toBeDisabled()
  const invalidCombobox = selection.getByRole('combobox', { name: '标的 invalid' })
  await expect(invalidCombobox).toHaveAttribute('aria-invalid', 'true')
  await expect(invalidCombobox).toHaveAttribute('data-invalid', '')

  const primaryIcon = actions.locator('.x-icon-button[data-variant="primary"]').first()
  const ghostIcon = actions.locator('.x-icon-button[data-variant="ghost"]').first()
  expect(await computed(primaryIcon, 'background-color')).not.toBe(
    await computed(ghostIcon, 'background-color'),
  )
})

test('P1 toolbar actions update visible results and keep the applied snapshot stable', async ({
  page,
}) => {
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  const toolbar = page.getByTestId('p1-compact-toolbar')
  const status = page.getByTestId('p1-toolbar-status')
  const applied = page.getByTestId('p1-toolbar-applied')

  await toolbar.getByRole('button', { name: '拆分' }).click()
  await expect(status).toContainText('布局：拆分')
  await toolbar.getByRole('button', { name: '合并' }).click()
  await expect(status).toContainText('布局：合并')
  await toolbar.getByRole('button', { name: '刷新' }).click()
  await expect(status).toContainText('刷新 1 次')
  await expect(applied).toHaveText('尚未应用')
  await toolbar.getByRole('button', { name: '应用' }).click()
  await expect(applied).toContainText('已应用：表格 · 全部场所 · 仅今日 · 全部标的')

  const today = toolbar.getByRole('button', { name: '仅今日' })
  await today.click()
  await expect(toolbar.getByRole('button', { name: '全部日期' })).toBeVisible()

  const symbol = toolbar.getByRole('combobox', { name: '标的' })
  await symbol.click()
  await page.getByRole('option', { name: /AAPL/ }).click()
  await toolbar.getByRole('button', { name: '应用' }).click()
  await expect(applied).toContainText('已应用：表格 · 全部场所 · 全部日期 · AAPL')

  await toolbar.getByRole('radio', { name: '列表' }).click()
  await expect(status).toContainText('列表 · 全部场所 · 全部日期 · AAPL')
  await expect(applied).toContainText('已应用：表格 · 全部场所 · 全部日期 · AAPL')

  await toolbar.getByRole('radio', { name: '列表' }).click()
  await toolbar.getByRole('radio', { name: '列表' }).press('ArrowRight')
  await expect(toolbar.getByRole('radio', { name: '看板' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(toolbar.getByRole('radio', { name: '看板' })).toHaveAttribute('data-state', 'on')

  await toolbar.getByRole('button', { name: '拆分' }).focus()
  await page.keyboard.press('Enter')
  await expect(status).toContainText('布局：拆分')

  await toolbar.getByRole('combobox', { name: '交易场所' }).click()
  await page.getByRole('option', { name: 'NASDAQ' }).click()
  await toolbar.getByRole('button', { name: '应用' }).click()
  await expect(applied).toContainText('已应用：看板 · NASDAQ · 全部日期 · AAPL')

  await page.goto('/en/design-system/')
  const english = page.getByTestId('p1-compact-toolbar')
  await english.scrollIntoViewIfNeeded()
  await english.getByRole('button', { name: 'Split' }).click()
  await english.getByRole('button', { name: 'Refresh' }).click()
  await english.getByRole('button', { name: 'Today only' }).click()
  await english.getByRole('combobox', { name: 'Symbol' }).click()
  await page.getByRole('option', { name: /MSFT/ }).click()
  await english.getByRole('button', { name: 'Apply' }).click()
  await expect(page.getByTestId('p1-toolbar-status')).toContainText('Layout: split')
  await expect(page.getByTestId('p1-toolbar-status')).toContainText('Refreshed 1×')
  await expect(page.getByTestId('p1-toolbar-applied')).toContainText('Table · All venues · All dates · MSFT')
})

test('P1 toolbar keeps every control keyboard reachable at 320 and 390', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await setP1Preferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    const toolbar = page.getByTestId('p1-compact-toolbar')
    const scroll = page.getByTestId('p1-toolbar-scroll')
    await toolbar.scrollIntoViewIfNeeded()
    const first = toolbar.getByRole('button', { name: '拆分' })
    await first.focus()
    const seen: string[] = []
    for (let step = 0; step < 14; step += 1) {
      await page.keyboard.press('Tab')
      const active = page.locator(':focus')
      const name = (await active.getAttribute('aria-label')) ?? (await active.innerText())
      seen.push(name ?? '')
      const box = await active.boundingBox()
      const viewport = await scroll.boundingBox()
      expect(box, `${width} focused ${name}`).not.toBeNull()
      expect(viewport).not.toBeNull()
      expect(box!.x).toBeGreaterThanOrEqual(viewport!.x - 1)
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.x + viewport!.width + 1)
      if (name === '应用') break
    }
    await expect(toolbar.getByRole('button', { name: '应用' })).toBeFocused()
    expect(seen.length).toBeGreaterThanOrEqual(7)
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0)

    const symbol = toolbar.getByRole('combobox', { name: '标的' })
    await symbol.click()
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    const listboxBox = await listbox.boundingBox()
    expect(listboxBox!.x).toBeGreaterThanOrEqual(0)
    expect(listboxBox!.x + listboxBox!.width).toBeLessThanOrEqual(width)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0)
  }
})

test('P1 settings submit result matches the current validation state', async ({ page }) => {
  for (const lang of ['', '/en']) {
    await setP1Preferences(page, 'trading-dark', 'default')
    await page.goto(`${lang}/design-system/`)
    const settings = page.getByTestId('p1-settings-panel')
    const save = settings.getByRole('button', { name: lang === '' ? '保存设置' : 'Save settings' })
    const reset = settings.getByRole('button', { name: lang === '' ? '重置' : 'Reset' })
    const name = settings.getByRole('textbox', { name: lang === '' ? '显示名称' : 'Display name' })
    const quantity = settings.getByRole('spinbutton', {
      name: lang === '' ? '数量' : 'Quantity',
    })
    const saved = page.getByTestId('p1-settings-saved')

    await save.click()
    await expect(saved).toBeVisible()
    await name.fill('')
    await expect(saved).toHaveCount(0)
    await save.click()
    await expect(saved).toHaveCount(0)
    await expect(settings.locator('.x-field-error')).toHaveCount(1)
    await expect(settings.locator('.x-field-error')).toContainText(
      lang === '' ? '名称不能为空' : 'Name is required',
    )
    expect(await name.getAttribute('aria-invalid')).toBe('true')

    await name.fill('Momentum')
    await quantity.fill('1001')
    await save.click()
    await expect(saved).toHaveCount(0)
    await expect(settings.locator('.x-field-error')).toHaveCount(1)
    await expect(settings.locator('.x-field-error')).toContainText(
      lang === '' ? '1–1000' : '1–1000',
    )

    await quantity.fill('120.5')
    await save.click()
    await expect(saved).toBeVisible()
    await expect(settings.locator('.x-field-error')).toHaveCount(0)

    await reset.click()
    await expect(name).toHaveValue('Momentum')
    await expect(quantity).toHaveValue('120')
    await expect(saved).toHaveCount(0)
    await expect(settings.locator('.x-field-error')).toHaveCount(0)
    await expect(settings.getByRole('textbox', { name: lang === '' ? '只读值' : 'Read-only value' })).toHaveAttribute('readonly', '')
    expect(await settings.getByRole('textbox', { name: lang === '' ? '禁用字段' : 'Disabled field' }).isDisabled()).toBe(true)
  }
})

test('P1 time filter reports and clears an inverted range from pointer and keyboard', async ({
  page,
}) => {
  for (const lang of ['', '/en']) {
    await setP1Preferences(page, 'trading-dark', 'default')
    await page.goto(`${lang}/design-system/`)
    const filter = page.getByTestId('p1-time-filter')
    const start = filter.locator('.x-date-picker').first()
    const end = filter.locator('.x-date-picker').nth(1)
    const error = page.getByTestId('p1-range-error')
    const status = page.getByTestId('p1-date-range')
    await expect(error).toHaveCount(0)

    const startTrigger = start.locator('.x-date-picker-trigger')
    await startTrigger.click()
    const startGrid = page.getByTestId('date-picker-content').getByRole('grid')
    await expect(startGrid).toBeVisible()
    await startGrid.locator('.x-calendar-day[data-date="2026-03-10"]').focus()
    await page.keyboard.press('Enter')
    await expect(startGrid).toBeHidden()
    await expect(error).toBeVisible()
    await expect(error).toContainText(
      lang === '' ? '开始日期晚于结束日期' : 'start date is after the end date',
    )
    await expect(start).toHaveAttribute('data-invalid', '')
    await expect(end).toHaveAttribute('data-invalid', '')
    await expect(status).toContainText('2026-03-10')

    const startSegment = start.locator('[role="spinbutton"]').first()
    const endSegment = end.locator('[role="spinbutton"]').first()
    const startDescribedBy = await startSegment.getAttribute('aria-describedby')
    const endDescribedBy = await endSegment.getAttribute('aria-describedby')
    expect(startDescribedBy, `${lang || '/'} start describedby`).toBeTruthy()
    expect(endDescribedBy, `${lang || '/'} end describedby`).toBeTruthy()
    for (const describedBy of [startDescribedBy!, endDescribedBy!]) {
      const text = await page.evaluate((ids) =>
        ids
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent ?? '')
          .join(' '),
        describedBy,
      )
      expect(text).toContain(
        lang === '' ? '开始日期晚于结束日期' : 'start date is after the end date',
      )
    }

    const later = filter.locator('.x-calendar-day[data-date="2026-03-20"]')
    await later.focus()
    await page.keyboard.press('Enter')
    await expect(error).toHaveCount(0)
    await expect(start).not.toHaveAttribute('data-invalid', '')
    await expect(end).not.toHaveAttribute('data-invalid', '')
    await expect(status).toContainText('2026-03-20')
    expect(await startSegment.getAttribute('aria-describedby')).not.toBe(startDescribedBy)
    expect(await endSegment.getAttribute('aria-describedby')).not.toBe(endDescribedBy)

    const trigger = filter.locator('.x-date-picker-trigger').first()
    await trigger.click()
    const grid = page.getByTestId('date-picker-content').getByRole('grid')
    await expect(grid).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(grid).toBeHidden()
    await expect(filter.locator('[role="spinbutton"]').first()).toBeFocused()

    const zone = filter.getByRole('combobox', { name: lang === '' ? '时区' : 'Time zone' })
    await zone.click()
    await expect(page.getByRole('option', { name: lang === '' ? /Asia\/Shanghai（中国标准时间）/ : /China Standard Time/ })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(zone).toBeFocused()
  }
})

test('InputGroup keeps a focused action ring visible in every theme and density', async ({
  page,
}) => {
  for (const theme of ['trading-dark', 'trading-light'] as const) {
    for (const density of ['compact', 'default', 'comfortable'] as const) {
      await setP1Preferences(page, theme, density)
      await page.goto('/design-system/')
      const action = page.getByTestId('p1-input-group-action')
      await action.scrollIntoViewIfNeeded()
      const group = action.locator('xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " x-input-group ")][1]')
      const input = group.locator('input').first()
      await input.focus()
      await page.keyboard.press('Tab')
      await expect(action).toBeFocused()
      await expect(action).toHaveCSS('outline-width', '2px')
      expect(await computed(group, 'overflow')).toBe('visible')
      const ring = await focusRingPixels(page, action)
      expect(ring.top, `${theme}/${density} top ring`).toBeGreaterThan(0)
      expect(ring.bottom, `${theme}/${density} bottom ring`).toBeGreaterThan(0)
    }
  }
})

test('RTL Switch keeps both thumbs inside the track and toggles with Space', async ({ page }) => {
  for (const theme of ['trading-dark', 'trading-light'] as const) {
    await setP1Preferences(page, theme, 'default')
    await page.goto('/design-system/')
    const rtl = page.getByTestId('p1-switch-rtl')
    await rtl.scrollIntoViewIfNeeded()
    for (const [name, checked] of [
      ['RTL 开启', true],
      ['RTL 关闭', false],
    ] as const) {
      const control = rtl.getByRole('switch', { name })
      const geometry = await control.evaluate((element) => {
        const track = element.getBoundingClientRect()
        const thumb = element.querySelector('.x-switch-thumb')!.getBoundingClientRect()
        return {
          track: { left: track.left, right: track.right },
          thumb: { left: thumb.left, right: thumb.right },
        }
      })
      expect(geometry.thumb.left, `${theme} ${name} left`).toBeGreaterThanOrEqual(geometry.track.left)
      expect(geometry.thumb.right, `${theme} ${name} right`).toBeLessThanOrEqual(geometry.track.right)
      const gap = checked
        ? geometry.thumb.left - geometry.track.left
        : geometry.track.right - geometry.thumb.right
      expect(gap, `${theme} ${name} edge gap`).toBeGreaterThanOrEqual(2.5)
      expect(gap, `${theme} ${name} edge gap`).toBeLessThanOrEqual(3.5)
    }
    const off = rtl.getByRole('switch', { name: 'RTL 关闭' })
    await off.focus()
    await page.keyboard.press('Space')
    await expect(off).toHaveAttribute('data-state', 'checked')
    await page.keyboard.press('Space')
    await expect(off).toHaveAttribute('data-state', 'unchecked')
  }
})

test('DatePicker icon fallbacks keep names when children are null', async ({ page }) => {
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  const matrix = page.getByTestId('p1-component-matrix')
  const trigger = matrix.getByRole('button', { name: 'Open calendar' }).first()
  await expect(trigger).toBeVisible()
  await expect(trigger.locator('.x-date-picker-trigger-icon')).toHaveCount(1)
  const clear = matrix.getByRole('button', { name: 'Clear' }).first()
  await expect(clear).toHaveCount(1)
  await expect(clear.locator('.x-date-picker-clear-icon')).toHaveCount(1)
  const labelled = matrix.getByRole('button', { name: 'Custom clear' })
  if ((await labelled.count()) > 0) {
    await expect(labelled).toBeVisible()
  }
})

test('nested Field keeps the required marker with its own context', async ({ page }) => {
  await setP1Preferences(page, 'trading-dark', 'default')
  await page.goto('/design-system/')
  const labels = page.locator('#p1-components .x-field-label')
  const star = (label: string) =>
    labels.filter({ hasText: label }).evaluate((element) => getComputedStyle(element, '::after').content)
  expect(await star('外层必填')).toContain('*')
  expect(await star('内层可选')).toBe('none')
  expect(await star('包装可选')).toBe('none')
})

test('forced colors keep Select and DatePicker icons distinguishable', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme })
    await setP1Preferences(page, 'trading-dark', 'default')
    await page.goto('/design-system/')
    const matrix = page.getByTestId('p1-component-matrix')
    await matrix.scrollIntoViewIfNeeded()

    const selectChevron = await matrix.locator('.x-select-trigger').first().evaluate((element) => {
      const computed = getComputedStyle(element, '::after')
      return {
        adjust: computed.forcedColorAdjust,
        background: computed.backgroundColor,
        mask: computed.maskImage,
      }
    })
    expect(selectChevron.adjust).toBe('none')
    expect(selectChevron.background).not.toBe('rgba(0, 0, 0, 0)')
    expect(selectChevron.mask).not.toBe('none')

    for (const icon of [
      matrix.getByRole('button', { name: 'Open calendar' }).first().locator('.x-date-picker-trigger-icon'),
      matrix.getByRole('button', { name: 'Clear' }).first().locator('.x-date-picker-clear-icon'),
    ]) {
      const style = await icon.evaluate((element) => {
        const computed = getComputedStyle(element)
        return {
          adjust: computed.forcedColorAdjust,
          background: computed.backgroundColor,
          mask: computed.maskImage,
        }
      })
      expect(style.adjust).toBe('none')
      expect(style.background).not.toBe('rgba(0, 0, 0, 0)')
      expect(style.mask).not.toBe('none')
    }

    const select = matrix.locator('.x-select-trigger').first()
    await select.focus()
    await expect(select).toHaveCSS('outline-width', '2px')
    await select.click()
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await page.waitForTimeout(200)
    const expanded = await select.evaluate((element) => {
      const chevron = getComputedStyle(element, '::after')
      return { transform: chevron.transform, background: chevron.backgroundColor }
    })
    expect(expanded.transform).toContain('matrix(-1')
    expect(expanded.background).not.toBe('rgba(0, 0, 0, 0)')
    await page.keyboard.press('Escape')
    await expect(select).toBeFocused()
  }
  await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light' })
})

test('open and later overlays follow live theme switches in both languages and densities', async ({
  page,
}) => {
  for (const lang of ['', '/en'] as const) {
    for (const density of ['compact', 'default', 'comfortable'] as const) {
      await setP1Preferences(page, 'trading-dark', density)
      await page.goto(`${lang}/design-system/`)
      const toolbar = page.getByTestId('p1-compact-toolbar')
      await toolbar.scrollIntoViewIfNeeded()
      const venue = toolbar.getByRole('combobox', { name: lang === '' ? '交易场所' : 'Venue' })
      const symbol = toolbar.getByRole('combobox', { name: lang === '' ? '标的' : 'Symbol' })
      const dateTrigger = page
        .getByTestId('p1-time-filter')
        .locator('.x-date-picker-trigger')
        .first()

      await page.getByTestId('docs-theme-toggle').click()
      await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')

      await venue.click()
      const select = page.locator('.x-select-content')
      await expect(select).toBeVisible()
      expect(await computed(select, 'background-color')).toBe('rgb(255, 255, 255)')
      await page.keyboard.press('ArrowDown')
      await expect(page.locator('.x-select-item[data-highlighted]')).toHaveCount(1)
      await page.keyboard.press('Escape')
      await expect(venue).toBeFocused()

      await symbol.click()
      const combobox = page.locator('.x-combobox-content[data-open="true"]')
      await expect(combobox).toBeVisible()
      expect(await computed(combobox, 'background-color')).toBe('rgb(255, 255, 255)')
      await page.keyboard.press('Escape')
      await expect(symbol).toBeFocused()

      await dateTrigger.click()
      const calendar = page.getByTestId('date-picker-content').locator('.x-calendar')
      await expect(calendar).toBeVisible()
      expect(await computed(calendar, 'background-color')).toBe('rgb(255, 255, 255)')
      await page.keyboard.press('Escape')
      await expect(page.getByTestId('p1-time-filter').locator('[role="spinbutton"]').first()).toBeFocused()

      await venue.click()
      await expect(page.locator('.x-select-content')).toBeVisible()
      await page.evaluate(() => {
        document.documentElement.dataset.xTheme = 'trading-dark'
      })
      await expect(page.locator('.x-select-content')).toHaveCSS(
        'background-color',
        'rgb(28, 29, 31)',
      )
      await page.keyboard.press('Escape')
      await expect(venue).toBeFocused()
      await page.evaluate(() => {
        document.documentElement.dataset.xTheme = 'trading-light'
      })
    }
  }
})

test('P1 rendered text, boundaries, and focus keep their contrast floors', async ({ page }) => {
  const readColor = (value: string) =>
    page.evaluate((input) => {
      const probe = document.createElement('div')
      probe.style.color = input
      document.body.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }, value)

  for (const theme of ['trading-dark', 'trading-light'] as const) {
    await setP1Preferences(page, theme, 'default')
    await page.goto('/design-system/')
    const matrix = page.getByTestId('p1-component-matrix')
    await matrix.scrollIntoViewIfNeeded()
    const surface = parseColor(
      await readColor(
        await page.evaluate(() =>
          getComputedStyle(document.documentElement).getPropertyValue('--x-surface').trim(),
        ),
      ),
    )

    const description = matrix.locator('.x-field-description').first()
    expect(
      contrast(parseColor(await computed(description, 'color')), surface),
      `${theme} description`,
    ).toBeGreaterThanOrEqual(4.5)

    const error = matrix.locator('.x-field-error').first()
    expect(
      contrast(parseColor(await computed(error, 'color')), surface),
      `${theme} error`,
    ).toBeGreaterThanOrEqual(4.5)

    const input = matrix.locator('.x-input').first()
    expect(
      contrast(parseColor(await computed(input, 'border-top-color')), surface),
      `${theme} control boundary`,
    ).toBeGreaterThanOrEqual(3)

    await input.focus()
    expect(
      contrast(parseColor(await computed(input, 'outline-color')), surface),
      `${theme} focus ring`,
    ).toBeGreaterThanOrEqual(3)
  }
})

test('P1 toolbar keeps the full focus ring inside the scrollport in 48 bidirectional layouts', async ({
  page,
}) => {
  test.setTimeout(300_000)
  const configs = []
  for (const lang of ['', '/en'] as const) {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      for (const density of ['compact', 'default', 'comfortable'] as const) {
        for (const width of [320, 390, 1280, 1440]) {
          configs.push({ lang, theme, density, width })
        }
      }
    }
  }
  expect(configs).toHaveLength(48)

  const fits = async (
    page: Page,
    scroll: ReturnType<Page['locator']>,
    target: ReturnType<Page['locator']>,
    label: string,
  ) => {
    const box = await target.boundingBox()
    const viewport = await scroll.boundingBox()
    expect(box, label).not.toBeNull()
    expect(viewport, label).not.toBeNull()
    const ring = 4
    expect(box!.x - ring, `${label} left`).toBeGreaterThanOrEqual(viewport!.x - 0.5)
    expect(box!.x + box!.width + ring, `${label} right`).toBeLessThanOrEqual(
      viewport!.x + viewport!.width + 0.5,
    )
    expect(box!.y - ring, `${label} top`).toBeGreaterThanOrEqual(viewport!.y - 0.5)
    expect(box!.y + box!.height + ring, `${label} bottom`).toBeLessThanOrEqual(
      viewport!.y + viewport!.height + 0.5,
    )
  }

  for (const config of configs) {
    const { lang, theme, density, width } = config
    await page.setViewportSize({ width, height: 844 })
    await setP1Preferences(page, theme, density)
    await page.goto(`${lang}/design-system/`)
    const toolbar = page.getByTestId('p1-compact-toolbar')
    const scroll = page.getByTestId('p1-toolbar-scroll')
    await toolbar.scrollIntoViewIfNeeded()
    const splitName = lang === '' ? '拆分' : 'Split'
    const applyName = lang === '' ? '应用' : 'Apply'
    const split = toolbar.getByRole('button', { name: splitName })
    const apply = toolbar.getByRole('button', { name: applyName })

    await split.focus()
    await fits(page, scroll, split, `${lang || 'zh'}/${theme}/${density}/${width} split start`)
    let forward = 0
    while (!(await apply.evaluate((element) => element === document.activeElement))) {
      await page.keyboard.press('Tab')
      forward += 1
      const active = page.locator(':focus')
      await fits(page, scroll, active, `${lang || 'zh'}/${theme}/${density}/${width} forward ${forward}`)
      expect(forward, `${lang || 'zh'}/${theme}/${density}/${width} forward stops`).toBeLessThan(12)
    }
    expect(forward).toBeGreaterThanOrEqual(7)

    let reverse = 0
    while (!(await split.evaluate((element) => element === document.activeElement))) {
      await page.keyboard.press('Shift+Tab')
      reverse += 1
      const active = page.locator(':focus')
      await fits(page, scroll, active, `${lang || 'zh'}/${theme}/${density}/${width} reverse ${reverse}`)
      expect(reverse, `${lang || 'zh'}/${theme}/${density}/${width} reverse stops`).toBeLessThan(12)
    }
    expect(reverse).toBeGreaterThanOrEqual(7)
    expect(await pageOverflow(page), `${lang || 'zh'}/${theme}/${density}/${width} overflow`).toBeLessThanOrEqual(0)
  }
})

test('combobox popover stays inside 320/390 in both languages and themes', async ({ page }) => {
  const ringInside = async (
    input: ReturnType<Page['locator']>,
    scroll: ReturnType<Page['locator']>,
    label: string,
  ) => {
    const inputBox = await input.boundingBox()
    const scrollBox = await scroll.boundingBox()
    expect(inputBox, label).not.toBeNull()
    expect(scrollBox, label).not.toBeNull()
    const ring = 4
    expect(inputBox!.x - ring, `${label} left`).toBeGreaterThanOrEqual(scrollBox!.x - 0.5)
    expect(inputBox!.x + inputBox!.width + ring, `${label} right`).toBeLessThanOrEqual(
      scrollBox!.x + scrollBox!.width + 0.5,
    )
    expect(inputBox!.y - ring, `${label} top`).toBeGreaterThanOrEqual(scrollBox!.y - 0.5)
    expect(inputBox!.y + inputBox!.height + ring, `${label} bottom`).toBeLessThanOrEqual(
      scrollBox!.y + scrollBox!.height + 0.5,
    )
  }

  for (const lang of ['', '/en'] as const) {
    for (const width of [320, 390] as const) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        for (const mode of ['click', 'keyboard'] as const) {
          await page.setViewportSize({ width, height: 844 })
          await setP1Preferences(page, theme, 'default')
          await page.goto(`${lang}/design-system/`)
          const toolbar = page.getByTestId('p1-compact-toolbar')
          const scroll = page.getByTestId('p1-toolbar-scroll')
          await toolbar.scrollIntoViewIfNeeded()
          const input = toolbar.getByRole('combobox', {
            name: lang === '' ? '标的' : 'Symbol',
          })
          await input.focus()
          await expect(input).toHaveCSS('outline-width', '2px')
          if (mode === 'click') {
            await input.click()
          } else {
            await page.keyboard.press('ArrowDown')
          }
          const listbox = page.getByRole('listbox')
          await expect(listbox).toBeVisible()

          expect(
            await pageOverflow(page),
            `${lang || 'zh'}/${theme}/${width}/${mode} overflow`,
          ).toBeLessThanOrEqual(0)
          const box = await listbox.boundingBox()
          expect(box).not.toBeNull()
          expect(box!.x).toBeGreaterThanOrEqual(0)
          expect(box!.x + box!.width).toBeLessThanOrEqual(width)

          const content = page.locator('.x-combobox-content[data-open="true"]')
          const scrolling = await content.evaluate((element) => {
            const style = getComputedStyle(element)
            return {
              overflowY: style.overflowY,
              scrollWidth: element.scrollWidth,
              clientWidth: element.clientWidth,
            }
          })
          expect(scrolling.overflowY).toBe('auto')
          expect(scrolling.scrollWidth).toBeLessThanOrEqual(scrolling.clientWidth + 1)

          const longOption = page.getByRole('option', {
            name: lang === '' ? /非常长的标的名称为窄屏验证/ : /very long symbol name/,
          })
          await expect(longOption).toBeVisible()
          const optionBox = await longOption.boundingBox()
          expect(optionBox!.x).toBeGreaterThanOrEqual(box!.x)
          expect(optionBox!.x + optionBox!.width).toBeLessThanOrEqual(box!.x + box!.width)

          await page.keyboard.press('ArrowDown')
          await page.keyboard.press('ArrowDown')
          await page.keyboard.press('Enter')
          await expect(listbox).toHaveCount(0)
          expect(await input.inputValue()).not.toBe('')
          await expect(input).toBeFocused()
          await expect
            .poll(() => input.evaluate((element) => element.matches(':focus-visible')))
            .toBe(true)
          await ringInside(input, scroll, `${lang || 'zh'}/${theme}/${width}/${mode} closed ring`)
          expect(await pageOverflow(page)).toBeLessThanOrEqual(0)
        }
      }
    }
  }
})

test('combobox long list scrolls vertically and keeps the closed focus ring', async ({ page }) => {
  for (const width of [320, 390] as const) {
    await page.setViewportSize({ width, height: 844 })
    await setP1Preferences(page, 'trading-light', 'default')
    await page.goto('/en/components/combobox/')
    const example = page.getByTestId('example-combobox-long-list')
    await example.scrollIntoViewIfNeeded()
    const input = example.getByRole('combobox')
    await input.focus()
    await page.keyboard.press('ArrowDown')
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    const content = page.locator('.x-combobox-content[data-open="true"]')
    const start = await content.evaluate((element) => ({
      scrollTop: element.scrollTop,
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
    }))
    expect(start.scrollHeight).toBeGreaterThan(start.clientHeight + 50)

    for (let step = 0; step < 24; step += 1) await page.keyboard.press('ArrowDown')
    const longOption = page.getByRole('option', { name: /long instrument name/ })
    await expect(longOption).toBeVisible()
    await expect(longOption).toBeInViewport()
    const end = await content.evaluate((element) => element.scrollTop)
    expect(end).toBeGreaterThan(start.scrollTop)
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0)
    expect(
      await content.evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    ).toBe(true)

    await page.keyboard.press('Enter')
    await expect(listbox).toHaveCount(0)
    await expect(input).toBeFocused()
    await expect
      .poll(() => input.evaluate((element) => element.matches(':focus-visible')))
      .toBe(true)
    const box = await input.boundingBox()
    expect(box!.x - 4).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width + 4).toBeLessThanOrEqual(width)
  }
})

test('combobox allows manual scroll while focused and restores the ring on keyboard navigation', async ({
  page,
}) => {
  for (const lang of ['', '/en'] as const) {
    for (const width of [320, 390] as const) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        await page.setViewportSize({ width, height: 844 })
        await setP1Preferences(page, theme, 'default')
        await page.goto(`${lang}/design-system/`)
        const toolbar = page.getByTestId('p1-compact-toolbar')
        const scroll = page.getByTestId('p1-toolbar-scroll')
        await toolbar.scrollIntoViewIfNeeded()
        const input = toolbar.getByRole('combobox', {
          name: lang === '' ? '标的' : 'Symbol',
        })
        await input.click()
        await page.getByRole('listbox').waitFor()
        for (let step = 0; step < 4; step += 1) await page.keyboard.press('ArrowDown')
        await page.keyboard.press('Enter')
        await expect(page.getByRole('listbox')).toHaveCount(0)
        await expect(input).toBeFocused()

        const before = await scroll.evaluate((element) => element.scrollLeft)
        const box = await scroll.boundingBox()
        await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
        await page.mouse.wheel(400, 0)
        await page.waitForTimeout(300)
        const manual = await scroll.evaluate((element) => ({
          scrollLeft: element.scrollLeft,
          max: element.scrollWidth - element.clientWidth,
        }))
        expect(manual.scrollLeft, `${lang || 'zh'}/${theme}/${width} manual scroll`).toBeGreaterThan(
          before,
        )
        await expect(input).toBeFocused()

        const apply = toolbar.getByRole('button', {
          name: lang === '' ? '应用' : 'Apply',
        })
        const applyBox = await apply.boundingBox()
        const scrollBox = await scroll.boundingBox()
        expect(applyBox!.x).toBeGreaterThanOrEqual(scrollBox!.x)
        expect(applyBox!.x + applyBox!.width).toBeLessThanOrEqual(
          scrollBox!.x + scrollBox!.width,
        )
        expect(await pageOverflow(page)).toBeLessThanOrEqual(0)

        // No scroll listener may pull the focused input back after the gesture.
        await page.waitForTimeout(400)
        expect(await scroll.evaluate((element) => element.scrollLeft)).toBe(manual.scrollLeft)

        await page.keyboard.press('Tab')
        await page.waitForTimeout(150)
        const venue = toolbar.getByRole('combobox', {
          name: lang === '' ? '交易场所' : 'Venue',
        })
        await expect(venue).toBeFocused()
        const venueBox = await venue.boundingBox()
        expect(venueBox!.x - 4).toBeGreaterThanOrEqual(scrollBox!.x - 0.5)
        expect(venueBox!.x + venueBox!.width + 4).toBeLessThanOrEqual(
          scrollBox!.x + scrollBox!.width + 0.5,
        )

        await page.keyboard.press('Shift+Tab')
        await page.waitForTimeout(150)
        await expect(input).toBeFocused()
        const inputBox = await input.boundingBox()
        expect(inputBox!.x - 4).toBeGreaterThanOrEqual(scrollBox!.x - 0.5)
        expect(inputBox!.x + inputBox!.width + 4).toBeLessThanOrEqual(
          scrollBox!.x + scrollBox!.width + 0.5,
        )

        // Adjacent Select keeps its keyboard highlight and Escape focus return.
        await page.keyboard.press('Tab')
        await expect(venue).toBeFocused()
        await page.keyboard.press('Enter')
        const listbox = page.getByRole('listbox')
        await expect(listbox).toBeVisible()
        await page.keyboard.press('ArrowDown')
        await expect(listbox.locator('[data-highlighted]')).toHaveCount(1)
        await page.keyboard.press('Escape')
        await expect(listbox).toHaveCount(0)
        await expect(venue).toBeFocused()
        expect(await pageOverflow(page)).toBeLessThanOrEqual(0)
      }
    }
  }
})
