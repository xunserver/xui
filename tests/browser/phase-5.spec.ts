import { expect, test } from '@playwright/test'

test.describe('Phase 5 overlay and navigation', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'Phase 5 behavior runs on the vite-react probe')
    await page.goto('/?probe=1')
  })

  test('Tooltip is non-interactive, normalized, and never locks scroll', async ({ page }) => {
    const trigger = page.getByTestId('p5-tooltip-trigger')
    const tooltip = page.getByRole('tooltip')

    await expect(tooltip).toHaveCount(0)
    await trigger.hover()
    await expect(tooltip).toBeVisible()
    await expect(tooltip).toHaveAttribute('data-state', 'open')
    await expect(tooltip).toHaveAttribute('data-side', /^(top|right|bottom|left)$/)

    const ownRadixAttributes = await tooltip.evaluate((element) =>
      Array.from(element.attributes)
        .map((attribute) => attribute.name)
        .filter((name) => name.startsWith('data-radix-')),
    )
    expect(ownRadixAttributes).toEqual([])
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(tooltip).toHaveCount(0)
  })

  test('DropdownMenu supports keyboard, typeahead, and Escape focus return', async ({ page }) => {
    const trigger = page.getByTestId('p5-menu-trigger')
    await trigger.click()
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')

    await page.keyboard.press('ArrowDown')
    await expect(menu.getByRole('menuitem', { name: 'Buy' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.keyboard.press('ArrowDown')
    await expect(menu.getByRole('menuitemcheckbox', { name: 'Auto refresh' })).toHaveAttribute(
      'data-highlighted',
      '',
    )

    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('DropdownMenu toggles checkbox and radio items without closing', async ({ page }) => {
    await page.getByTestId('p5-menu-trigger').click()
    const checkbox = page.getByRole('menuitemcheckbox', { name: 'Auto refresh' })
    await expect(checkbox).toHaveAttribute('aria-checked', 'true')
    await checkbox.click()
    await expect(checkbox).toHaveAttribute('aria-checked', 'false')
    await expect(page.getByRole('menu')).toBeVisible()

    const week = page.getByRole('menuitemradio', { name: 'Week' })
    await week.click()
    await expect(week).toHaveAttribute('data-state', 'checked')
    await expect(page.getByRole('menu')).toBeVisible()
  })


  test('DropdownMenu Escape closes a submenu that just appeared', async ({ page }) => {
    await page.getByTestId('p5-menu-trigger').focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('End')
    const subTrigger = page.getByRole('menuitem', { name: 'More' })
    await expect(subTrigger).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('ArrowRight')
    // No wait: Escape must work inside the layer-registration window.
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menuitem', { name: 'Export' })).toHaveCount(0)
    await expect(page.getByRole('menuitem', { name: 'Buy' })).toBeVisible()
    await expect(subTrigger).toBeFocused()
  })

  test('DropdownMenu Escape after ArrowLeft closes the root menu', async ({ page }) => {
    await page.getByTestId('p5-menu-trigger').focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('End')
    const subTrigger = page.getByRole('menuitem', { name: 'More' })
    await expect(subTrigger).toHaveAttribute('data-highlighted', '')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('menuitem', { name: 'Export' })).toBeVisible()
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByRole('menuitem', { name: 'Export' })).toHaveCount(0)
    await expect(page.getByRole('menuitem', { name: 'Buy' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
  })

  test('DropdownMenu typeahead matches item text', async ({ page }) => {
    await page.getByTestId('p5-menu-trigger').click()
    await page.keyboard.type('a')
    await expect(page.getByRole('menuitemcheckbox', { name: 'Auto refresh' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
    await page.waitForTimeout(1200)
    await page.keyboard.type('w')
    await expect(page.getByRole('menuitemradio', { name: 'Week' })).toHaveAttribute(
      'data-highlighted',
      '',
    )
  })

  const MENUS = [
    {
      name: 'DropdownMenu',
      open: async (page: import('@playwright/test').Page) => {
        const trigger = page.getByTestId('p5-menu-trigger')
        await trigger.focus()
        await page.keyboard.press('Enter')
      },
      rootItem: 'Buy',
    },
    {
      name: 'ContextMenu',
      open: async (page: import('@playwright/test').Page) => {
        await page.getByTestId('p5-context-region').focus()
        await page.keyboard.press('Shift+F10')
      },
      rootItem: 'Copy',
    },
  ]

  for (const menu of MENUS) {
    for (const delay of [0, 16, 32, 64, 100, 150]) {
      test(`${menu.name} closes a submenu on Escape ${delay}ms after it appears`, async ({
        page,
      }) => {
        await menu.open(page)
        await page.keyboard.press('End')
        const subTrigger = page.getByRole('menuitem', { name: 'More' })
        await expect(subTrigger).toHaveAttribute('data-highlighted', '')
        await page.keyboard.press('ArrowRight')
        await expect(page.getByRole('menuitem', { name: 'Export' })).toBeVisible()
        if (delay > 0) await page.waitForTimeout(delay)
        await page.keyboard.press('Escape')
        await expect(page.getByRole('menuitem', { name: 'Export' })).toHaveCount(0)
        await expect(page.getByRole('menuitem', { name: menu.rootItem })).toBeVisible()
        await expect(subTrigger).toBeFocused()
      })
    }

    test(`${menu.name} closes the root menu on Escape after ArrowLeft`, async ({ page }) => {
      await menu.open(page)
      await page.keyboard.press('End')
      const subTrigger = page.getByRole('menuitem', { name: 'More' })
      await expect(subTrigger).toHaveAttribute('data-highlighted', '')
      await page.keyboard.press('ArrowRight')
      await expect(page.getByRole('menuitem', { name: 'Export' })).toBeVisible()
      await page.keyboard.press('ArrowLeft')
      await expect(page.getByRole('menuitem', { name: 'Export' })).toHaveCount(0)
      await expect(page.getByRole('menuitem', { name: menu.rootItem })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)
    })

    test(`${menu.name} closes nested submenus one level at a time`, async ({ page }) => {
      await menu.open(page)
      await page.keyboard.press('End')
      const subTrigger = page.getByRole('menuitem', { name: 'More' })
      await expect(subTrigger).toHaveAttribute('data-highlighted', '')
      await page.keyboard.press('ArrowRight')
      await expect(page.getByRole('menuitem', { name: 'Export' })).toBeVisible()

      const nestedTrigger = page.getByRole('menuitem', { name: 'Nested' })
      await page.keyboard.press('ArrowDown')
      await expect(nestedTrigger).toHaveAttribute('data-highlighted', '')
      await page.keyboard.press('ArrowRight')
      await expect(page.getByRole('menuitem', { name: 'Inner' })).toBeVisible()

      await page.keyboard.press('Escape')
      await expect(page.getByRole('menuitem', { name: 'Inner' })).toHaveCount(0)
      await expect(page.getByRole('menuitem', { name: 'Export' })).toBeVisible()
      await expect(nestedTrigger).toBeFocused()

      await page.keyboard.press('Escape')
      await expect(page.getByRole('menuitem', { name: 'Export' })).toHaveCount(0)
      await expect(page.getByRole('menuitem', { name: menu.rootItem })).toBeVisible()
      await expect(subTrigger).toBeFocused()

      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)
    })
  }

  test('ContextMenu opens from the keyboard and returns focus', async ({ page }) => {
    const region = page.getByTestId('p5-context-region')
    await region.focus()
    await page.keyboard.press('Shift+F10')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
    await expect(region).toBeFocused()
  })

  test('AlertDialog does not dismiss on outside press and restores focus', async ({ page }) => {
    const trigger = page.getByTestId('p5-alert-trigger')
    await trigger.click()
    const dialog = page.getByRole('alertdialog', { name: 'Delete trade?' })
    await expect(dialog).toBeVisible()
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).overflow)).toBe(
      'hidden',
    )
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()

    await page.mouse.click(5, 5)
    await expect(dialog).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).overflow))
      .not.toBe('hidden')
  })

  test('Drawer opens on the requested edge, locks scroll, and closes on Escape', async ({
    page,
  }) => {
    const trigger = page.getByTestId('p5-drawer-trigger')
    await trigger.click()
    const drawer = page.getByRole('dialog', { name: 'Filters' })
    await expect(drawer).toBeVisible()
    await expect(drawer).toHaveAttribute('data-side', 'right')
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).overflow)).toBe(
      'hidden',
    )
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('Tabs moves focus with arrows and keeps inactive panels mounted and hidden', async ({
    page,
  }) => {
    const tabs = page.getByTestId('p5-tabs')
    const overview = tabs.getByRole('tab', { name: 'Overview' })
    const activity = tabs.getByRole('tab', { name: 'Activity' })
    const input = page.getByTestId('p5-tabs-input')

    await expect(overview).toHaveAttribute('data-state', 'active')
    await input.fill('typed state')
    await overview.focus()
    await page.keyboard.press('ArrowRight')
    await expect(activity).toBeFocused()
    await expect(activity).toHaveAttribute('data-state', 'active')
    const overviewPanel = tabs.locator('.xui-tabs-content').first()
    await expect(overviewPanel).toHaveAttribute('hidden', '')
    await expect(page.getByTestId('p5-tabs-input')).toHaveValue('typed state')
    expect(await page.evaluate(() => window.location.href)).toContain('/')

    await activity.press('ArrowLeft')
    await expect(overview).toHaveAttribute('data-state', 'active')
  })

  test('Tabs skips disabled triggers with the keyboard', async ({ page }) => {
    const tabs = page.getByTestId('p5-tabs')
    await tabs.getByRole('tab', { name: 'Overview' }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(tabs.getByRole('tab', { name: 'Activity' })).toBeFocused()
    await expect(tabs.getByRole('tab', { name: 'Disabled' })).toHaveAttribute('data-disabled', '')
  })

  test('Accordion and Collapsible disclose with aria-expanded and hidden content', async ({
    page,
  }) => {
    const accordionTrigger = page.getByTestId('p5-accordion').getByRole('button', { name: /Positions/ })
    const accordionContent = page.getByText('Position details', { exact: true })
    await expect(accordionTrigger).toHaveAttribute('aria-expanded', 'false')
    await accordionTrigger.click()
    await expect(accordionTrigger).toHaveAttribute('aria-expanded', 'true')
    await expect(accordionContent).toBeVisible()

    const collapsibleTrigger = page.getByTestId('p5-collapsible').getByRole('button', { name: /Advanced/ })
    await expect(collapsibleTrigger).toHaveAttribute('aria-expanded', 'false')
    await collapsibleTrigger.click()
    await expect(collapsibleTrigger).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('Advanced settings', { exact: true })).toBeVisible()
  })

  test('Escape closes a menu before the dialog it is nested in', async ({ page }) => {
    await page.getByTestId('p5-nested-dialog-trigger').click()
    const dialog = page.getByRole('dialog', { name: 'Nested menu' })
    await expect(dialog).toBeVisible()
    await dialog.getByTestId('p5-nested-menu-trigger').click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await expect(dialog.getByTestId('p5-nested-menu-trigger')).toBeFocused()
  })

  test('Escape closes an alert dialog before the drawer it is nested in', async ({ page }) => {
    await page.getByTestId('p5-nested-drawer-trigger').click()
    const drawer = page.getByRole('dialog', { name: 'Nested alert' })
    await expect(drawer).toBeVisible()
    await page.getByTestId('p5-nested-alert-trigger').click()
    const alert = page.getByRole('alertdialog', { name: 'Confirm' })
    await expect(alert).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(alert).toHaveCount(0)
    await expect(drawer).toBeVisible()
    await expect(page.getByTestId('p5-nested-alert-trigger')).toBeFocused()
  })
})
