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
  expect(await computed(group, 'overflow')).toBe('hidden')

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

  const errorField = page
    .getByTestId('p1-time-filter')
    .locator('.x-field[data-invalid]')
    .first()
  await expect(errorField.locator('.x-field-error')).toContainText('结束日期不能早于开始日期')
  const invalidPicker = errorField.locator('.x-date-picker')
  await expect(invalidPicker).toHaveAttribute('data-invalid', '')
  const segment = invalidPicker.locator('[role="spinbutton"]').first()
  await segment.focus()
  await expect(invalidPicker).toHaveCSS('outline-width', '2px')
  expect(await computed(invalidPicker, 'border-top-color')).not.toBe(
    await computed(page.getByTestId('p1-time-filter').locator('.x-date-picker').first(), 'border-top-color'),
  )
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
