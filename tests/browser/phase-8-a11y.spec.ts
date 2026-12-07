import { expect, test } from '@playwright/test'

test.describe('Phase 8 explicit keyboard and ARIA contracts', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'a11y behavior runs on vite-react')
  })

  test('Dialog exposes labelled dialog semantics, traps focus, and returns it', async ({ page }) => {
    await page.goto('/')
    const trigger = page.getByTestId('dialog-trigger')
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Settings' })
    await expect(dialog).toHaveAttribute('aria-modal', 'true')
    const labelledBy = await dialog.getAttribute('aria-labelledby')
    expect(labelledBy).not.toBeNull()
    await expect(page.locator(`[id="${labelledBy}"]`)).toHaveText('Settings')

    for (let index = 0; index < 4; index += 1) {
      await page.keyboard.press('Tab')
      expect(
        await page.evaluate(
          () => document.activeElement?.closest('[data-testid="dialog-content"]') !== null,
        ),
      ).toBe(true)
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('AlertDialog exposes alertdialog semantics and refuses outside dismissal', async ({
    page,
  }) => {
    await page.goto('/?probe=1')
    const trigger = page.getByTestId('p5-alert-trigger')
    await trigger.click()
    const dialog = page.getByRole('alertdialog', { name: 'Delete trade?' })
    await expect(dialog).toHaveAttribute('aria-modal', 'true')
    await page.mouse.click(5, 5)
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('DropdownMenu exposes menu trigger and item roles', async ({ page }) => {
    await page.goto('/?probe=1')
    const trigger = page.getByTestId('p5-menu-trigger')
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitem')).not.toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('ContextMenu is keyboard-openable and returns focus', async ({ page }) => {
    await page.goto('/?probe=1')
    const region = page.getByTestId('p5-context-region')
    await region.focus()
    await page.keyboard.press('Shift+F10')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitem', { name: 'Copy' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
    await expect(region).toBeFocused()
  })

  test('Select maps to combobox and listbox semantics', async ({ page }) => {
    await page.goto('/')
    const trigger = page.getByTestId('select-trigger')
    await expect(trigger).toHaveAttribute('role', 'combobox')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    const selected = page.getByRole('option', { name: 'Apple' })
    await expect(selected).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    await expect(listbox).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('Combobox exposes combobox/listbox linkage', async ({ page }) => {
    await page.goto('/')
    const input = page.getByTestId('combobox-input')
    await expect(input).toHaveAttribute('role', 'combobox')
    await expect(input).toHaveAttribute('aria-expanded', 'false')
    await input.fill('app')
    await expect(input).toHaveAttribute('aria-expanded', 'true')
    const controls = await input.getAttribute('aria-controls')
    expect(controls).not.toBeNull()
    await expect(page.locator(`[id="${controls}"]`)).toHaveAttribute('role', 'listbox')
    const option = page.getByRole('option', { name: 'Apple' })
    await expect(option).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  test('Tabs links tablist, tabs, and tabpanels', async ({ page }) => {
    await page.goto('/?probe=1')
    const tabs = page.getByTestId('p5-tabs')
    const tablist = tabs.getByRole('tablist')
    await expect(tablist).toBeVisible()
    const overview = tabs.getByRole('tab', { name: 'Overview' })
    await expect(overview).toHaveAttribute('aria-selected', 'true')
    const controls = await overview.getAttribute('aria-controls')
    expect(controls).not.toBeNull()
    const panel = page.locator(`[id="${controls}"]`)
    await expect(panel).toHaveAttribute('role', 'tabpanel')
    await expect(panel).toHaveAttribute('aria-labelledby', (await overview.getAttribute('id')) ?? '')
    await overview.focus()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.getByRole('tab', { name: 'Activity' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  test('Resizable handle exposes separator semantics and keyboard resizing', async ({ page }) => {
    await page.goto('/?probe=1')
    const section = page.getByTestId('p6-resizable')
    const handle = section.getByTestId('p6-resizable-handle')
    await expect(handle).toHaveAttribute('role', 'separator')
    await expect(handle).toHaveAttribute('aria-orientation', 'vertical')
    await expect(handle).toHaveAttribute('tabindex', '0')
    const left = section.getByTestId('p6-resizable-left')
    const before = await left.evaluate((element) => element.getBoundingClientRect().width)
    await handle.focus()
    await page.keyboard.press('ArrowLeft')
    await expect
      .poll(async () => left.evaluate((element) => element.getBoundingClientRect().width))
      .not.toBe(before)
  })
})

test('controlled Dialog emits one closed change per Escape', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'a11y behavior runs on vite-react')
  await page.goto('/?probe=1')
  await page.getByTestId('p5-controlled-dialog-trigger').click()
  const dialog = page.getByRole('dialog', { name: 'Controlled dialog' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  const changes = page.getByTestId('p5-controlled-dialog-changes')
  await expect(changes).toHaveText(/^opened(,true)?,false$/)
})
