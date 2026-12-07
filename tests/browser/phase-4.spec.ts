import { expect, test } from '@playwright/test'

test.describe('Phase 4 controls', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('IconButton exposes an accessible name and ButtonGroup groups its children', async ({
    page,
  }) => {
    const iconButton = page.getByTestId('icon-button')
    await expect(iconButton).toHaveAttribute('aria-label', 'Close panel')
    await expect(iconButton).toHaveAttribute('data-variant', 'secondary')
    await expect(iconButton).toHaveAttribute('type', 'button')
    await expect(iconButton).toHaveClass(/\bxui-icon-button\b/)

    const group = page.getByTestId('button-group')
    await expect(group).toHaveAttribute('role', 'group')
    await expect(group).toHaveAttribute('data-orientation', 'horizontal')
    await expect(group.getByRole('button')).toHaveCount(2)
  })

  test('Toggle flips aria-pressed and ToggleGroup owns the group value', async ({ page }) => {
    const toggle = page.getByTestId('toggle')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')

    const left = page.getByTestId('toggle-group-left')
    const center = page.getByTestId('toggle-group-center')
    await expect(left).toHaveAttribute('aria-checked', 'true')
    await center.click()
    await expect(center).toHaveAttribute('aria-checked', 'true')
    await expect(left).toHaveAttribute('aria-checked', 'false')
  })

  test('Field + InputGroup + Textarea + NumberField compose without XUI owning value', async ({
    page,
  }) => {
    const fieldInput = page.getByTestId('input-group-input')
    const label = page.getByText('Notional', { exact: true })
    const description = page.getByText('Composed notional', { exact: true })
    await expect(label).toHaveAttribute('for', (await fieldInput.getAttribute('id')) ?? '')
    await expect(fieldInput).toHaveAttribute(
      'aria-describedby',
      (await description.getAttribute('id')) ?? '',
    )
    await expect(page.locator('.xui-input-group-prefix')).toHaveText('$')
    await expect(page.locator('.xui-input-group-suffix')).toHaveText('USD')

    await fieldInput.fill('2500')
    await expect(fieldInput).toHaveValue('2500')

    const textarea = page.getByTestId('textarea')
    await expect(textarea).toHaveJSProperty('tagName', 'TEXTAREA')
    await textarea.fill('Updated note')
    await expect(textarea).toHaveValue('Updated note')

    const number = page.getByTestId('number-field')
    await expect(number).toHaveAttribute('type', 'number')
    await number.fill('9')
    await expect(number).toHaveValue('9')
  })

  test('Checkbox exposes checked and indeterminate states', async ({ page }) => {
    const checkbox = page.getByTestId('checkbox')
    await expect(checkbox).toHaveAttribute('role', 'checkbox')
    await expect(checkbox).toHaveAttribute('aria-checked', 'mixed')
    await expect(checkbox).toHaveAttribute('data-state', 'indeterminate')

    await checkbox.click()
    await expect(checkbox).toHaveAttribute('aria-checked', 'true')
    await expect(checkbox).toHaveAttribute('data-state', 'checked')
  })

  test('Switch flips checked state without indeterminate', async ({ page }) => {
    const control = page.getByTestId('switch')
    await expect(control).toHaveAttribute('role', 'switch')
    await expect(control).toHaveAttribute('aria-checked', 'true')
    await control.click()
    await expect(control).toHaveAttribute('aria-checked', 'false')
    await expect(control).toHaveAttribute('data-state', 'unchecked')
  })

  test('RadioGroup owns the value and moves selection with the keyboard', async ({ page }) => {
    const free = page.getByTestId('radio-free')
    const pro = page.getByTestId('radio-pro')
    await expect(page.getByRole('radio', { name: 'Free' })).toBeVisible()
    await expect(free).toHaveAttribute('aria-checked', 'true')

    await pro.click()
    await expect(pro).toHaveAttribute('aria-checked', 'true')
    await expect(free).toHaveAttribute('aria-checked', 'false')

    await pro.focus()
    await page.keyboard.press('ArrowRight')
    await expect(free).toBeFocused()
    await page.keyboard.press('Space')
    await expect(free).toHaveAttribute('aria-checked', 'true')
  })

  test('NativeSelect uses the native select element', async ({ page }) => {
    const select = page.getByTestId('native-select')
    await expect(select).toHaveJSProperty('tagName', 'SELECT')
    await select.selectOption('sell')
    await expect(select).toHaveValue('sell')
  })

  test('Select opens a listbox, selects by typeahead, and keeps value plus open state separate', async ({
    page,
  }) => {
    const trigger = page.getByTestId('select-trigger')
    const content = page.getByTestId('select-content')
    await expect(page.getByTestId('select-state')).toHaveText('aapl|closed')

    await trigger.click()
    await expect(content).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByTestId('select-state')).toHaveText('aapl|open')
    await expect(content.locator('input')).toHaveCount(0)

    await page.getByRole('option', { name: 'Microsoft' }).click()
    await expect(page.getByTestId('select-state')).toHaveText('msft|closed')
    await expect(trigger).toContainText('Microsoft')

    await trigger.click()
    await expect(content).toBeVisible()
    await page.keyboard.press('n')
    await expect(page.getByRole('option', { name: 'NVIDIA' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('select-state')).toHaveText('nvda|closed')
    await expect(trigger).toContainText('NVIDIA')
  })

  test('Combobox keeps selected value, input value, and open state separate and filters app-side', async ({
    page,
  }) => {
    const input = page.getByTestId('combobox-input')
    const content = page.getByTestId('combobox-content')

    await input.fill('app')
    await expect(content).toBeVisible()
    await expect(page.getByRole('option', { name: 'Apple' })).toBeVisible()
    await expect(page.getByRole('option', { name: 'Microsoft' })).toHaveCount(0)
    await expect(page.getByTestId('combobox-state')).toContainText('|app|')

    await page.getByRole('option', { name: 'Apple' }).click()
    await expect(input).toHaveValue('aapl')
    await expect(page.getByTestId('combobox-state')).toHaveText('aapl|aapl|closed')

    const hidden = page.locator('input[type="hidden"][name="instrument"]')
    await expect(hidden).toHaveValue('aapl')
    await page.getByTestId('combobox-submit').click()
    await expect(page.getByTestId('combobox-submitted')).toHaveText('aapl')

    await input.fill('mic')
    await expect(page.getByRole('option', { name: 'Microsoft' })).toBeVisible()
    await page.getByRole('option', { name: 'Microsoft' }).click()
    await expect(page.getByTestId('combobox-state')).toHaveText('msft|msft|closed')

    await input.fill('nv')
    await expect(content).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(content).toBeHidden()
  })

  test('Combobox content owns collection scroll', async ({ page }) => {
    const input = page.getByTestId('combobox-input')
    await input.fill('a')
    const content = page.getByTestId('combobox-content')
    await expect(content).toBeVisible()

    const scroll = await content.evaluate((element) => {
      const style = getComputedStyle(element)
      return { overflowY: style.overflowY, maxHeight: style.maxHeight }
    })
    expect(scroll.overflowY).toBe('auto')
    expect(scroll.maxHeight).not.toBe('none')
  })
})

test('disabled Combobox disables both inputs and omits the value from submission', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'Combobox probe is mounted in vite-react')
  await page.goto('/?combobox-disabled=1')
  const input = page.getByTestId('combobox-input')
  await expect(input).toBeDisabled()
  const hidden = page.locator('input[type="hidden"][name="instrument"]')
  await expect(hidden).toBeDisabled()
  await expect(hidden).toHaveValue('')
  expect(
    await page.evaluate(() => new FormData(document.querySelector('form')!).has('instrument')),
  ).toBe(false)
})
