import { expect, test, type Locator, type Page } from '@playwright/test'

type Prefs = {
  theme?: 'trading-dark' | 'trading-light'
  density?: 'compact' | 'default' | 'comfortable'
}

async function openPath(page: Page, path: string, prefs: Prefs = {}) {
  const theme = prefs.theme ?? 'trading-dark'
  const density = prefs.density ?? 'compact'
  await page.addInitScript(
    ({ themeName, densityName }) => {
      window.localStorage.setItem('x-docs-theme', themeName)
      window.localStorage.setItem('x-docs-density', densityName)
    },
    { themeName: theme, densityName: density },
  )
  await page.goto(path)
  await page.waitForFunction(() => document.documentElement.dataset.xDensity !== undefined)
}

async function openExample(page: Page, slug: string, id: string, prefs: Prefs = {}): Promise<Locator> {
  await openPath(page, `/en/components/${slug}/`, prefs)
  const frame = page.getByTestId(`docs-example-${slug}-${id}`)
  await frame.scrollIntoViewIfNeeded()
  await expect(frame).toBeVisible()
  return frame
}

async function openShowcase(page: Page, lang: 'zh' | 'en' = 'en', prefs: Prefs = {}): Promise<Locator> {
  await openPath(page, lang === 'zh' ? '/design-system/' : '/en/design-system/', prefs)
  const showcase = page.getByTestId('p3-navigation-showcase')
  await showcase.scrollIntoViewIfNeeded()
  await expect(showcase).toBeVisible()
  return showcase
}

async function expectNoPageOverflow(page: Page) {
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(sizes.scrollWidth, 'document has no horizontal overflow').toBeLessThanOrEqual(
    sizes.clientWidth + 1,
  )
}

async function keyboardFocus(page: Page, target: Locator) {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await target.evaluate((element) => (element as HTMLElement).focus())
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expect(target).toBeFocused()
  expect(await target.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()
  expect(box, 'element has a box').not.toBeNull()
  return box!
}

async function backgroundAfterHover(page: Page, target: Locator) {
  const before = await target.evaluate((element) => getComputedStyle(element).backgroundColor)
  await target.hover()
  await page.waitForTimeout(200)
  const after = await target.evaluate((element) => getComputedStyle(element).backgroundColor)
  expect(after).not.toBe(before)
}

test.describe('P3 density and theme matrix', () => {
  test('P3 density metrics drive Tabs, Accordion, Pagination, and Panel', async ({ page }) => {
    const expected = {
      compact: { nav: 32, control: 28, chrome: 36 },
      default: { nav: 36, control: 32, chrome: 40 },
      comfortable: { nav: 40, control: 36, chrome: 44 },
    } as const
    for (const [density, metrics] of Object.entries(expected)) {
      const tabs = await openExample(page, 'tabs', 'basic', {
        density: density as keyof typeof expected,
      })
      expect((await boxOf(tabs.getByRole('tab', { name: 'Overview' }))).height).toBe(metrics.nav)
      expect((await boxOf(tabs.locator('.x-tabs-list'))).height).toBeGreaterThanOrEqual(
        metrics.nav,
      )

      const accordion = await openExample(page, 'accordion', 'basic', {
        density: density as keyof typeof expected,
      })
      expect(
        (await boxOf(accordion.getByRole('button', { name: 'General' }))).height,
      ).toBe(metrics.nav)

      const pagination = await openExample(page, 'pagination', 'basic', {
        density: density as keyof typeof expected,
      })
      expect(
        (await boxOf(pagination.locator('.x-pagination-link').first())).height,
      ).toBe(metrics.control)

      const panel = await openExample(page, 'panel', 'basic', {
        density: density as keyof typeof expected,
      })
      expect((await boxOf(panel.locator('.x-panel-header'))).height).toBe(metrics.chrome)
    }
  })

  test('P3 navigation components stay legible in the light theme', async ({ page }) => {
    const theme = 'trading-light' as const
    const tabs = await openExample(page, 'tabs', 'basic', { theme })
    await expect(tabs.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'data-state',
      'active',
    )
    const accordion = await openExample(page, 'accordion', 'basic', { theme })
    await expect(accordion.getByRole('button', { name: 'General' })).toBeVisible()
    const breadcrumb = await openExample(page, 'breadcrumb', 'basic', { theme })
    await expect(breadcrumb.locator('[aria-current="page"]')).toBeVisible()
    const pagination = await openExample(page, 'pagination', 'basic', { theme })
    await expect(pagination.locator('[aria-current="page"]')).toHaveText('7')
    const panel = await openExample(page, 'panel', 'basic', { theme })
    const backgrounds = await panel.locator('.x-panel').evaluate((element) => ({
      panel: getComputedStyle(element).backgroundColor,
      header: getComputedStyle(element.querySelector('.x-panel-header')!).backgroundColor,
    }))
    expect(backgrounds.header).toBe(backgrounds.panel)
    await expectNoPageOverflow(page)
  })
})

test.describe('P3 Tabs', () => {
  test('TB-01 selected tab uses a thin underline on one hairline row', async ({ page }) => {
    const frame = await openExample(page, 'tabs', 'basic')
    const tabs = frame.locator('.x-tabs').first()
    const list = tabs.locator('.x-tabs-list')
    const overview = tabs.getByRole('tab', { name: 'Overview' })
    const orders = tabs.getByRole('tab', { name: 'Orders' })

    await expect(overview).toHaveAttribute('data-state', 'active')
    await expect(orders).toHaveAttribute('data-state', 'inactive')

    const metrics = await list.evaluate((element) => {
      const style = getComputedStyle(element)
      const active = element.querySelector('[data-state="active"]') as HTMLElement
      const activeStyle = getComputedStyle(active)
      const marker = getComputedStyle(active, '::after')
      return {
        listBackground: style.backgroundColor,
        listBorderTop: style.borderTopWidth,
        listBorderBottom: style.borderBottomWidth,
        listBoxShadow: style.boxShadow,
        listMinHeight: style.minHeight,
        triggerBorder: activeStyle.borderTopWidth,
        markerHeight: marker.height,
        markerBottom: marker.bottom,
        markerColor: marker.backgroundColor,
        activeColor: activeStyle.color,
      }
    })
    const inactiveColor = await orders.evaluate((element) => getComputedStyle(element).color)

    expect(metrics.listBackground).toBe('rgba(0, 0, 0, 0)')
    expect(metrics.listBorderTop).toBe('0px')
    expect(metrics.listBorderBottom).toBe('0px')
    expect(metrics.listBoxShadow).not.toBe('none')
    expect(metrics.listMinHeight).toBe('32px')
    expect(metrics.triggerBorder).toBe('0px')
    expect(metrics.markerHeight).toBe('2px')
    expect(metrics.markerBottom).toBe('0px')
    expect(metrics.markerColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(metrics.activeColor).not.toBe(inactiveColor)

    const height = (await boxOf(overview)).height
    expect(height).toBe(32)
  })

  test('TB-02 hover and focus keep geometry while selection stays independent', async ({ page }) => {
    const frame = await openExample(page, 'tabs', 'states')
    const tabs = frame.locator('.x-tabs').first()
    const activity = tabs.getByRole('tab', { name: 'Activity' })
    const disabled = tabs.getByRole('tab', { name: 'Disabled' })

    const base = await boxOf(activity)
    await activity.hover()
    const hovered = await boxOf(activity)
    expect(hovered.width).toBeCloseTo(base.width, 1)
    expect(hovered.height).toBeCloseTo(base.height, 1)
    const hoverBackground = await activity.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    )
    expect(hoverBackground).toBe('rgba(0, 0, 0, 0)')
    const hoverPaint = await activity.evaluate((element) => ({
      image: getComputedStyle(element).backgroundImage,
      color: getComputedStyle(element).color,
    }))
    expect(hoverPaint.image).not.toBe('none')
    expect(hoverPaint.color).not.toBe('rgba(0, 0, 0, 0)')
    const hoverShot = await activity.screenshot()
    const distinctColors = await page.evaluate(async (base64) => {
      const image = new Image()
      image.src = `data:image/png;base64,${base64}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')
      if (context === null) return 0
      context.drawImage(image, 0, 0)
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data
      const colors = new Set<string>()
      for (let index = 0; index < data.length; index += 4) {
        colors.add(`${data[index]},${data[index + 1]},${data[index + 2]}`)
      }
      return colors.size
    }, hoverShot.toString('base64'))
    expect(distinctColors).toBeGreaterThan(2)

    const beforeSelection = await boxOf(activity)
    await activity.click()
    const afterSelection = await boxOf(activity)
    expect(afterSelection.width).toBeCloseTo(beforeSelection.width, 1)
    expect(afterSelection.height).toBeCloseTo(beforeSelection.height, 1)
    expect(afterSelection.x).toBeCloseTo(beforeSelection.x, 1)
    expect(afterSelection.y).toBeCloseTo(beforeSelection.y, 1)

    await expect(disabled).toBeDisabled()
    expect(await disabled.evaluate((element) => getComputedStyle(element).opacity)).toBe('0.75')
    await keyboardFocus(page, activity)
    expect(
      await activity.evaluate((element) => getComputedStyle(element).outlineOffset),
    ).toBe('-2px')

    const manual = await openExample(page, 'tabs', 'manual')
    const manualTabs = manual.locator('.x-tabs').first()
    const manualActivity = manualTabs.getByRole('tab', { name: 'Activity' })
    const manualOrders = manualTabs.getByRole('tab', { name: 'Orders' })
    await manualActivity.click()
    await manualActivity.focus()
    await page.keyboard.press('ArrowRight')
    await expect(manualOrders).toBeFocused()
    expect(await manualOrders.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
    await expect(manualActivity).toHaveAttribute('data-state', 'active')
  })

  test('TB-03 manual activation moves focus first, auto activation follows focus', async ({ page }) => {
    const manual = await openExample(page, 'tabs', 'manual')
    const manualTabs = manual.locator('.x-tabs').first()
    const overview = manualTabs.getByRole('tab', { name: 'Overview' })
    await overview.focus()
    await page.keyboard.press('ArrowRight')
    const activity = manualTabs.getByRole('tab', { name: 'Activity' })
    await expect(activity).toBeFocused()
    await expect(overview).toHaveAttribute('data-state', 'active')
    await page.keyboard.press('Enter')
    await expect(activity).toHaveAttribute('data-state', 'active')
    await page.keyboard.press('End')
    await expect(manualTabs.getByRole('tab', { name: 'Orders' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(overview).toBeFocused()

    const auto = await openExample(page, 'tabs', 'states')
    const autoTabs = auto.locator('.x-tabs').first()
    const autoOverview = autoTabs.getByRole('tab', { name: 'Overview' })
    await autoOverview.focus()
    await page.keyboard.press('ArrowRight')
    await expect(autoTabs.getByRole('tab', { name: 'Activity' })).toHaveAttribute(
      'data-state',
      'active',
    )
  })

  test('TB-04 vertical tabs adapt the marker and no default selection stays empty', async ({ page }) => {
    const vertical = await openExample(page, 'tabs', 'vertical')
    const verticalList = vertical.locator('.x-tabs-list[data-orientation="vertical"]')
    await expect(verticalList).toHaveCount(1)
    const verticalMetrics = await verticalList.evaluate((element) => {
      const trigger = element.querySelector('[data-state="active"]') as HTMLElement
      const marker = getComputedStyle(trigger, '::after')
      return {
        markerWidth: marker.width,
        markerHeight: marker.height,
        triggerWidth: trigger.getBoundingClientRect().width,
        listWidth: element.getBoundingClientRect().width,
      }
    })
    expect(verticalMetrics.markerWidth).toBe('2px')
    expect(verticalMetrics.markerHeight).not.toBe('2px')
    expect(verticalMetrics.triggerWidth).toBeGreaterThanOrEqual(verticalMetrics.listWidth - 2)

    const summary = verticalList.getByRole('tab', { name: 'Summary' })
    await summary.focus()
    await page.keyboard.press('ArrowDown')
    await expect(verticalList.getByRole('tab', { name: 'Execution' })).toBeFocused()

    const states = await openExample(page, 'tabs', 'states')
    const unselected = states.locator('.x-tabs').nth(1)
    await expect(unselected.locator('[role="tab"][data-state="active"]')).toHaveCount(0)
    for (const panel of await unselected.locator('[role="tabpanel"]').all()) {
      await expect(panel).toHaveAttribute('hidden', '')
    }
  })

  test('TB-05 controlled value, repeated clicks, and content association', async ({ page }) => {
    const frame = await openExample(page, 'tabs', 'controlled')
    const tabs = frame.locator('.x-tabs').first()
    const value = frame.getByTestId('example-tabs-controlled-value')
    await frame.getByRole('button', { name: 'Select orders' }).click()
    const orders = tabs.getByRole('tab', { name: 'Orders' })
    await expect(orders).toHaveAttribute('data-state', 'active')
    await expect(value).toHaveText('Selected: orders')

    await orders.click()
    await expect(value).toHaveText('Selected: orders')

    const controls = await orders.getAttribute('aria-controls')
    expect(controls).toBeTruthy()
    const panel = tabs.locator(`[role="tabpanel"]#${controls}`)
    await expect(panel).toBeVisible()
    await expect(panel).toHaveAttribute('aria-labelledby', (await orders.getAttribute('id')) ?? '')

    const inactive = tabs.locator('[role="tabpanel"][hidden]')
    expect(await inactive.count()).toBeGreaterThan(0)
  })

  test('TB-06 many tabs scroll inside the strip without page overflow', async ({ page }) => {
    for (const width of [320, 390, 640, 960] as const) {
      await page.setViewportSize({ width, height: 844 })
      const frame = await openExample(page, 'tabs', 'many')
      await expectNoPageOverflow(page)
      const list = frame.locator('.x-tabs-list')
      const metrics = await list.evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        height: element.getBoundingClientRect().height,
      }))
      expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth)
      expect(metrics.height).toBeGreaterThanOrEqual(32)
      const content = frame.locator('.x-tabs-content:not([hidden])').first()
      await expect(content).toBeVisible()
      const contentBox = await boxOf(content)
      expect(contentBox.width).toBeLessThanOrEqual(width)
    }
  })

  test('TB-07 scene B switches panels in place on the shared axis', async ({ page }) => {
    const showcase = await openShowcase(page)
    const scene = showcase.getByTestId('p3-scene-b')
    const tabs = scene.getByTestId('p3-scene-b-tabs')
    const url = page.url()

    const header = scene.getByTestId('p3-scene-b-settings-panel').locator('.x-panel-header')
    const active = tabs.getByRole('tab', { name: 'General' })
    await expect(header).toBeVisible()
    const triggerBox = await boxOf(active)
    const headerBox = await boxOf(header.locator('span').first())
    expect(headerBox.x).toBeCloseTo(triggerBox.x + 12, 0)

    await tabs.getByRole('tab', { name: 'Execution' }).click()
    await expect(scene.getByText('Execution parameters', { exact: true }).first()).toBeVisible()
    expect(page.url()).toBe(url)
    await tabs.getByRole('tab', { name: 'Permissions' }).click()
    await expect(scene.getByText('Access', { exact: true }).first()).toBeVisible()
    expect(page.url()).toBe(url)
    await expect(scene.getByRole('button', { name: /close tab/i })).toHaveCount(0)
  })
})

test.describe('P3 Accordion', () => {
  test('AC-01 disclosure rows use the navigation height and hairline dividers', async ({ page }) => {
    const frame = await openExample(page, 'accordion', 'basic')
    const accordion = frame.locator('.x-accordion')
    const general = frame.getByRole('button', { name: 'General' })
    const execution = frame.getByRole('button', { name: 'Execution' })

    const metrics = await accordion.evaluate((element) => {
      const style = getComputedStyle(element)
      const items = element.querySelectorAll('.x-accordion-item')
      const second = items[1] as HTMLElement
      const trigger = element.querySelector('.x-accordion-trigger') as HTMLElement
      const triggerStyle = getComputedStyle(trigger)
      return {
        borderTop: style.borderTopWidth,
        radius: style.borderRadius,
        secondDivider: getComputedStyle(second).borderTopWidth,
        triggerHeight: trigger.getBoundingClientRect().height,
        fontSize: triggerStyle.fontSize,
        fontWeight: triggerStyle.fontWeight,
      }
    })
    expect(metrics.borderTop).toBe('0px')
    expect(metrics.radius).toBe('0px')
    expect(metrics.secondDivider).toBe('1px')
    expect(metrics.triggerHeight).toBe(32)
    expect(metrics.fontSize).toBe('13px')
    expect(metrics.fontWeight).toBe('500')

    const titleBox = await boxOf(general.locator('span').first())
    const triggerBox = await boxOf(execution)
    await execution.click({ position: { x: triggerBox.width - 8, y: triggerBox.height / 2 } })
    await expect(execution).toHaveAttribute('aria-expanded', 'true')
    await expect(general).toHaveAttribute('aria-expanded', 'false')
    const afterBox = await boxOf(general.locator('span').first())
    expect(afterBox.x).toBeCloseTo(titleBox.x, 1)
    expect(afterBox.y).toBeCloseTo(titleBox.y, 1)
  })

  test('AC-02 aria-expanded, indicator rotation, and disabled state agree', async ({ page }) => {
    const frame = await openExample(page, 'accordion', 'states')
    const open = frame.getByRole('button', { name: 'Open section' })
    const closed = frame.getByRole('button', { name: 'Closed section' })
    const disabled = frame.getByRole('button', { name: 'Disabled section' })

    await expect(open).toHaveAttribute('aria-expanded', 'true')
    await expect(closed).toHaveAttribute('aria-expanded', 'false')
    await expect(disabled).toBeDisabled()
    expect(await disabled.evaluate((element) => getComputedStyle(element).opacity)).toBe('0.75')

    const indicator = await open.locator('.x-accordion-indicator').evaluate((element) => ({
      hidden: element.getAttribute('aria-hidden'),
      transform: getComputedStyle(element).transform,
    }))
    expect(indicator.hidden).toBe('true')
    expect(indicator.transform).not.toBe('none')

    await closed.click()
    await expect(closed).toHaveAttribute('aria-expanded', 'true')
    const controls = await closed.getAttribute('aria-controls')
    expect(controls).toBeTruthy()
    if (controls !== null) {
      await expect(frame.locator(`#${controls}`)).not.toHaveAttribute('hidden', '')
    }
  })

  test('AC-03 single, allowCollapse, and multiple selection modes stay independent', async ({ page }) => {
    const basic = await openExample(page, 'accordion', 'basic')
    const general = basic.getByRole('button', { name: 'General' })
    const execution = basic.getByRole('button', { name: 'Execution' })
    await execution.click()
    await expect(execution).toHaveAttribute('aria-expanded', 'true')
    await expect(general).toHaveAttribute('aria-expanded', 'false')

    const states = await openExample(page, 'accordion', 'states')
    const openSection = states.getByRole('button', { name: 'Open section' })
    await openSection.click()
    await expect(openSection).toHaveAttribute('aria-expanded', 'false')

    const multiple = await openExample(page, 'accordion', 'multiple')
    const shipping = multiple.getByRole('button', { name: 'Shipping' })
    const returns = multiple.getByRole('button', { name: 'Returns' })
    const fees = multiple.getByRole('button', { name: 'Fees' })
    await expect(shipping).toHaveAttribute('aria-expanded', 'true')
    await expect(returns).toHaveAttribute('aria-expanded', 'true')
    await fees.click()
    await expect(shipping).toHaveAttribute('aria-expanded', 'true')
    await expect(fees).toHaveAttribute('aria-expanded', 'true')
  })

  test('AC-04 keyboard moves between headers and into open content', async ({ page }) => {
    const frame = await openExample(page, 'accordion', 'settings')
    const general = frame.getByRole('button', { name: 'General settings' })
    const execution = frame.getByRole('button', { name: 'Execution parameters' })
    const firstInput = frame.getByLabel('Display name')

    await expect(general).toHaveAttribute('aria-expanded', 'true')
    await general.focus()
    await page.keyboard.press('Tab')
    await expect(firstInput).toBeFocused()

    await general.focus()
    await page.keyboard.press('ArrowDown')
    await expect(execution).toBeFocused()
    await page.keyboard.press('Space')
    await expect(execution).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('ArrowUp')
    await expect(general).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(general).toHaveAttribute('aria-expanded', 'true')

    await general.click()
    await expect(general).toHaveAttribute('aria-expanded', 'false')
    await general.focus()
    await page.keyboard.press('Tab')
    await expect(execution).toBeFocused()
  })

  test('AC-05 disclosure composes fields and application state survives close/open', async ({ page }) => {
    const frame = await openExample(page, 'accordion', 'settings')
    await expect(frame.locator('.x-accordion-content .x-field').first()).toBeVisible()
    await expect(frame.locator('.x-accordion-content .x-input').first()).toBeVisible()
    await expect(frame.locator('.x-accordion-content .x-textarea').first()).toBeVisible()

    const execution = frame.getByRole('button', { name: 'Execution parameters' })
    await execution.click()
    await expect(frame.locator('.x-accordion-content .x-switch').first()).toBeVisible()

    const general = frame.getByRole('button', { name: 'General settings' })
    await general.click()
    await expect(general).toHaveAttribute('aria-expanded', 'true')
    const displayName = frame.getByLabel('Display name')
    await displayName.fill('Kept by the application')
    await general.click()
    await expect(general).toHaveAttribute('aria-expanded', 'false')
    await expect(frame.locator('.x-accordion-content:not([hidden])')).toHaveCount(0)
    await general.click()
    expect(await frame.getByLabel('Display name').inputValue()).toBe('Kept by the application')
  })

  test('AC-06 dense accordion and reduced motion keep long content readable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const frame = await openExample(page, 'accordion', 'dense')
    await expectNoPageOverflow(page)

    const body = frame.locator('.x-panel-body')
    const scroll = await body.evaluate((element) => ({
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
      overflow: getComputedStyle(element).overflow,
    }))
    expect(scroll.overflow).toBe('auto')
    expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight)

    const firstTrigger = frame.locator('.x-accordion-trigger').first()
    const title = firstTrigger.locator('span').first()
    const indicator = firstTrigger.locator('.x-accordion-indicator')
    const titleBox = await boxOf(title)
    const indicatorBox = await boxOf(indicator)
    expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(indicatorBox.x)
    const content = frame.locator('.x-accordion-content').first()
    await expect(content).toBeVisible()
    expect((await boxOf(content)).height).toBeGreaterThan(0)
  })
})

test.describe('P3 Collapsible', () => {
  test('CO-01 starts closed and reveals fields without a group card', async ({ page }) => {
    const frame = await openExample(page, 'collapsible', 'basic')
    const trigger = frame.getByRole('button', { name: 'Advanced options' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    const root = frame.locator('.x-collapsible')
    const style = await root.evaluate((element) => ({
      border: getComputedStyle(element).borderTopWidth,
      radius: getComputedStyle(element).borderRadius,
    }))
    expect(style.border).toBe('0px')
    expect(style.radius).toBe('0px')

    const triggerBox = await boxOf(trigger)
    expect(triggerBox.height).toBe(32)
    const titleBox = await boxOf(trigger.locator('span').first())
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(frame.locator('.x-collapsible-content .x-field')).toHaveCount(3)
    const afterBox = await boxOf(trigger.locator('span').first())
    expect(afterBox.x).toBeCloseTo(titleBox.x, 1)
    expect(afterBox.y).toBeCloseTo(titleBox.y, 1)
  })

  test('CO-02 aria, hover, focus, and the full-row trigger agree', async ({ page }) => {
    const frame = await openExample(page, 'collapsible', 'basic')
    const trigger = frame.getByRole('button', { name: 'Advanced options' })
    await backgroundAfterHover(page, trigger)
    await keyboardFocus(page, trigger)
    await page.keyboard.press('Enter')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const controls = await trigger.getAttribute('aria-controls')
    expect(controls).toBeTruthy()
    if (controls !== null) {
      await expect(frame.locator(`#${controls}`)).toHaveCount(1)
    }
    const indicator = await trigger.locator('.x-collapsible-indicator').evaluate((element) => ({
      hidden: element.getAttribute('aria-hidden'),
      transform: getComputedStyle(element).transform,
      width: element.offsetWidth,
    }))
    expect(indicator.hidden).toBe('true')
    expect(indicator.width).toBe(16)
    expect(indicator.transform).not.toBe('none')
  })

  test('CO-03 keepMounted preserves an input value across controlled close and open', async ({ page }) => {
    const frame = await openExample(page, 'collapsible', 'keep-mounted')
    const trigger = frame.getByRole('button', { name: 'Advanced options' })
    const external = frame.getByTestId('example-collapsible-external')
    await external.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const input = frame.getByTestId('example-collapsible-input')
    await input.fill('example-2')
    await external.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(frame.locator('.x-collapsible-content')).toHaveAttribute('hidden', '')
    await expect(input).toBeHidden()
    await external.click()
    await expect(input).toHaveValue('example-2')
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).toBeFocused()
  })

  test('CO-04 independent regions and narrow containers do not clip', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const frame = await openExample(page, 'collapsible', 'independent')
    await expectNoPageOverflow(page)
    const triggers = frame.locator('.x-collapsible-trigger')
    await expect(triggers).toHaveCount(3)
    await triggers.nth(0).click()
    await triggers.nth(1).click()
    await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true')
    await expect(triggers.nth(1)).toHaveAttribute('aria-expanded', 'true')
    await expect(triggers.nth(2)).toHaveAttribute('aria-expanded', 'false')
    const visibleContents = frame.locator('.x-collapsible-content:not([hidden])')
    await expect(visibleContents).toHaveCount(2)
    for (const content of await visibleContents.all()) {
      const box = await boxOf(content)
      expect(box.width).toBeLessThanOrEqual(320)
    }
  })

  test('CO-05 scene B advanced settings preserve state without an overlay', async ({ page }) => {
    const showcase = await openShowcase(page)
    const scene = showcase.getByTestId('p3-scene-b')
    const trigger = scene.getByRole('button', { name: 'Advanced options' })
    await trigger.click()
    const input = scene.getByTestId('p3-scene-b-advanced-input')
    await input.fill('preserved-value')
    await trigger.click()
    await trigger.click()
    await expect(input).toHaveValue('preserved-value')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})

test.describe('P3 Breadcrumb', () => {
  test('BC-01 path semantics, arrow separators, and current-page weight', async ({ page }) => {
    const frame = await openExample(page, 'breadcrumb', 'basic')
    const nav = frame.getByRole('navigation', { name: 'Breadcrumb' })
    const links = nav.getByRole('link')
    await expect(links).toHaveCount(2)
    const current = nav.locator('[aria-current="page"]')
    await expect(current).toHaveText('Mean reversion')
    expect(await current.evaluate((element) => element.tagName)).toBe('SPAN')
    expect(await current.evaluate((element) => getComputedStyle(element).fontWeight)).toBe('600')

    const separators = nav.locator('.x-breadcrumb-separator')
    await expect(separators).toHaveCount(2)
    const separatorMetrics = await separators.first().evaluate((element) => ({
      text: element.textContent,
      fontSize: getComputedStyle(element).fontSize,
      ariaHidden: element.getAttribute('aria-hidden'),
      role: element.getAttribute('role'),
    }))
    expect(separatorMetrics.text).toBe('›')
    expect(separatorMetrics.fontSize).toBe('12px')
    expect(separatorMetrics.ariaHidden).toBe('true')
    expect(separatorMetrics.role).toBe('presentation')

    const gap = await nav.locator('.x-breadcrumb-list').evaluate(
      (element) => getComputedStyle(element).gap,
    )
    expect(['4px', '6px', '8px']).toContain(gap)
  })

  test('BC-02 hover does not move the trail and separators stay out of focus', async ({ page }) => {
    const frame = await openExample(page, 'breadcrumb', 'basic')
    const nav = frame.getByRole('navigation', { name: 'Breadcrumb' })
    const link = nav.getByRole('link').first()
    const listBefore = await boxOf(nav.locator('.x-breadcrumb-list'))
    await link.hover()
    const listAfter = await boxOf(nav.locator('.x-breadcrumb-list'))
    expect(listAfter.x).toBeCloseTo(listBefore.x, 1)
    expect(listAfter.y).toBeCloseTo(listBefore.y, 1)
    expect(listAfter.width).toBeCloseTo(listBefore.width, 1)
    const decoration = await nav.locator('.x-breadcrumb-separator').first().evaluate((element) => ({
      tabIndex: element.tabIndex,
      textDecoration: getComputedStyle(element).textDecorationLine,
    }))
    expect(decoration.tabIndex).toBe(-1)
  })

  test('BC-03 long paths wrap inside narrow containers without page overflow', async ({ page }) => {
    for (const width of [320, 1440] as const) {
      await page.setViewportSize({ width, height: 900 })
      const frame = await openExample(page, 'breadcrumb', 'long-path')
      await expectNoPageOverflow(page)
      const list = frame.locator('.x-breadcrumb-list')
      const metrics = await list.evaluate((element) => ({
        height: element.getBoundingClientRect().height,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      }))
      expect(metrics.height).toBeGreaterThan(28)
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1)
      await expect(frame.locator('[aria-current="page"]')).toHaveText('Overview')
    }
  })

  test('BC-04/BC-05 breadcrumb sits beside page chrome and follows link tab order', async ({ page }) => {
    const showcase = await openShowcase(page)
    const scene = showcase.getByTestId('p3-scene-b')
    const breadcrumb = scene.getByTestId('p3-scene-b-breadcrumb')
    const list = breadcrumb.locator('.x-breadcrumb-list')
    const box = await boxOf(list)
    expect(box.height).toBeLessThanOrEqual(32)
    await expect(scene.getByRole('button', { name: 'Save settings' })).toBeVisible()

    const links = breadcrumb.getByRole('link')
    const first = links.nth(0)
    const second = links.nth(1)
    await first.focus()
    await page.keyboard.press('Tab')
    await expect(second).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(second).not.toBeFocused()
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveAttribute('aria-current', 'page')
    expect(
      await breadcrumb.locator('[aria-current="page"]').evaluate((element) => element.tabIndex),
    ).toBe(-1)
  })
})

test.describe('P3 Pagination', () => {
  test('PN-01 current page is a 28px neutral marker with ellipses', async ({ page }) => {
    const frame = await openExample(page, 'pagination', 'basic')
    const nav = frame.locator('.x-pagination')
    const current = nav.locator('[aria-current="page"]')
    await expect(current).toHaveText('7')
    await expect(nav.locator('.x-pagination-ellipsis')).toHaveCount(2)
    const metrics = await nav.evaluate((element) => {
      const buttons = element.querySelectorAll('.x-pagination-link')
      const first = buttons[0] as HTMLElement
      const active = element.querySelector('[aria-current="page"]') as HTMLElement
      return {
        height: first.getBoundingClientRect().height,
        minWidth: getComputedStyle(first).minWidth,
        tabular: getComputedStyle(first).fontVariantNumeric,
        activeBackground: getComputedStyle(active).backgroundColor,
        activeWeight: getComputedStyle(active).fontWeight,
      }
    })
    expect(metrics.height).toBe(28)
    expect(metrics.minWidth).toBe('28px')
    expect(metrics.tabular).toBe('tabular-nums')
    expect(metrics.activeBackground).not.toBe('rgb(94, 106, 210)')
    expect(metrics.activeWeight).toBe('600')
    await expect(nav.getByRole('button', { name: 'Previous page' })).toBeEnabled()
    await expect(nav.getByRole('button', { name: 'Next page' })).toBeEnabled()
  })

  test('PN-02 boundaries and sibling counts never lose the first or last page', async ({ page }) => {
    const frame = await openExample(page, 'pagination', 'boundaries')
    const navs = frame.locator('.x-pagination')
    await expect(navs).toHaveCount(6)

    const first = navs.nth(0)
    await expect(first.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    await expect(first.getByRole('button', { name: 'Next page' })).toBeDisabled()
    await expect(first.locator('.x-pagination-ellipsis')).toHaveCount(0)

    const labelsFor = async (nav: Locator) =>
      (await nav.locator('.x-pagination-link').allTextContents()).filter(
        (text) => text !== '‹' && text !== '›',
      )
    expect(await labelsFor(navs.nth(1))).toEqual(['1', '2'])
    expect(await labelsFor(navs.nth(2))).toEqual(['1', '4', '7'])
    expect(await labelsFor(navs.nth(3))).toEqual(['1', '2', '3', '4', '5', '6', '7'])
    const big = await labelsFor(navs.nth(4))
    expect(big[0]).toBe('1')
    expect(big[big.length - 1]).toBe('10000')
    expect(new Set(big).size).toBe(big.length)
    expect(await labelsFor(navs.nth(5))).toEqual(['1'])

    const zero = navs.nth(5)
    await expect(zero.locator('[aria-current="page"]')).toHaveText('1')
    await expect(zero.getByRole('button', { name: 'Previous page' })).toBeDisabled()
  })

  test('PN-03 hover, focus, disabled, and ellipsis are independent', async ({ page }) => {
    const frame = await openExample(page, 'pagination', 'boundaries')
    const nav = frame.locator('.x-pagination').first()
    const disabledPrev = nav.getByRole('button', { name: 'Previous page' })
    const background = await disabledPrev.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    )
    expect(background).toBe('rgba(0, 0, 0, 0)')
    expect(await disabledPrev.evaluate((element) => getComputedStyle(element).opacity)).toBe('0.75')

    const basic = await openExample(page, 'pagination', 'basic')
    const basicNav = basic.locator('.x-pagination')
    const pageSix = basicNav.getByRole('button', { name: '6', exact: true })
    await backgroundAfterHover(page, pageSix)
    await keyboardFocus(page, pageSix)
    expect(await pageSix.evaluate((element) => element.matches(':focus-visible'))).toBe(true)

    const ellipsis = basicNav.locator('.x-pagination-ellipsis').first()
    expect(await ellipsis.evaluate((element) => element.tagName)).toBe('SPAN')
    await expect(ellipsis).toHaveAttribute('aria-hidden', 'true')
  })

  test('PN-04 Enter and Space activate pages once through the controlled value', async ({ page }) => {
    const frame = await openExample(page, 'pagination', 'basic')
    const nav = frame.locator('.x-pagination')
    const pageSix = nav.getByRole('button', { name: '6', exact: true })
    await pageSix.focus()
    await page.keyboard.press('Enter')
    await expect(nav.locator('[aria-current="page"]')).toHaveText('6')
    const pageFive = nav.getByRole('button', { name: '5', exact: true })
    await pageFive.focus()
    await page.keyboard.press('Space')
    await expect(nav.locator('[aria-current="page"]')).toHaveText('5')
    await expect(nav.getByRole('button', { name: 'Next page' })).toBeEnabled()
  })

  test('PN-05 narrow viewports and long ranges stay reachable', async ({ page }) => {
    for (const width of [320, 390] as const) {
      await page.setViewportSize({ width, height: 900 })
      const frame = await openExample(page, 'pagination', 'basic')
      await expectNoPageOverflow(page)
      for (const link of await frame.locator('.x-pagination-link').all()) {
        const box = await boxOf(link)
        expect(box.x).toBeGreaterThanOrEqual(-0.5)
        expect(box.x + box.width).toBeLessThanOrEqual(width + 0.5)
      }
      await expect(frame.locator('.docs-example-render p', { hasText: 'Showing 121–140 of 398 records' })).toBeVisible()
    }
  })

  test('PN-06 53 records page correctly while the table header stays put', async ({ page }) => {
    const frame = await openExample(page, 'pagination', 'table')
    const nav = frame.locator('.x-pagination')
    const rows = frame.getByTestId('example-pagination-row')
    const header = frame.locator('.x-table-header')
    await expect(rows).toHaveCount(10)
    await expect(frame.getByTestId('example-pagination-range')).toHaveText(
      'Showing 1–10 of 53',
    )
    const headerBefore = await boxOf(header)

    await nav.getByRole('button', { name: 'Next page' }).click()
    await expect(frame.getByTestId('example-pagination-range')).toHaveText(
      'Showing 11–20 of 53',
    )
    await expect(rows.first()).toContainText('REC-011')

    await nav.getByRole('button', { name: '6', exact: true }).click()
    await expect(frame.getByTestId('example-pagination-range')).toHaveText(
      'Showing 51–53 of 53',
    )
    await expect(rows).toHaveCount(3)

    await nav.getByRole('button', { name: '5', exact: true }).click()
    await expect(frame.getByTestId('example-pagination-range')).toHaveText(
      'Showing 41–50 of 53',
    )
    await expect(rows).toHaveCount(10)
    const headerAfter = await boxOf(header)
    expect(headerAfter.y).toBeCloseTo(headerBefore.y, 1)
  })
})

test.describe('P3 Panel', () => {
  test('PL-01 the header and body share one surface and one left axis', async ({ page }) => {
    const frame = await openExample(page, 'panel', 'basic')
    const panel = frame.locator('.x-panel')
    const header = panel.locator('.x-panel-header')
    const body = panel.locator('.x-panel-body')
    const headerTitle = header.locator('span').first()
    const metrics = await panel.evaluate((element) => {
      const headerElement = element.querySelector('.x-panel-header') as HTMLElement
      const bodyElement = element.querySelector('.x-panel-body') as HTMLElement
      return {
        panelBackground: getComputedStyle(element).backgroundColor,
        panelBorder: getComputedStyle(element).borderTopWidth,
        panelShadow: getComputedStyle(element).boxShadow,
        headerHeight: headerElement.getBoundingClientRect().height,
        headerBackground: getComputedStyle(headerElement).backgroundColor,
        bodyBackground: getComputedStyle(bodyElement).backgroundColor,
        headerDivider: getComputedStyle(headerElement).borderBottomWidth,
        headerPadding: getComputedStyle(headerElement).paddingLeft,
      }
    })
    expect(metrics.panelBorder).toBe('0px')
    expect(metrics.panelShadow).toBe('none')
    expect(metrics.headerHeight).toBe(36)
    expect(metrics.bodyBackground).toBe('rgba(0, 0, 0, 0)')
    expect(metrics.headerBackground).toBe(metrics.panelBackground)
    expect(metrics.headerDivider).toBe('1px')
    expect(metrics.headerPadding).toBe('12px')
    const titleBox = await boxOf(headerTitle)
    const bodyFirst = await boxOf(body.locator('li').first())
    expect(bodyFirst.x).toBeCloseTo(titleBox.x, 0)
    await expect(header.locator('.x-badge')).toHaveText('12')
    const size = await boxOf(frame.getByTestId('example-panel-basic'))
    expect(size.width).toBeLessThanOrEqual(480)
    expect(size.height).toBe(360)
  })

  test('PL-02 header variants avoid phantom height and keep actions reachable', async ({ page }) => {
    const noHeader = await openExample(page, 'panel', 'no-header')
    await expect(noHeader.locator('.x-panel-header')).toHaveCount(0)
    const body = noHeader.locator('.x-panel-body')
    const padding = await body.evaluate((element) => ({
      top: getComputedStyle(element).paddingTop,
      bottom: getComputedStyle(element).paddingBottom,
    }))
    expect(padding.top).toBe('12px')
    expect(padding.bottom).toBe('12px')

    await page.setViewportSize({ width: 390, height: 900 })
    const actions = await openExample(page, 'panel', 'header-actions')
    await expectNoPageOverflow(page)
    const buttons = actions.locator('.x-panel-header').getByRole('button')
    await expect(buttons).toHaveCount(5)
    for (const button of await buttons.all()) await expect(button).toBeVisible()
    const headerBox = await boxOf(actions.locator('.x-panel-header'))
    expect(headerBox.height).toBe(36)
  })

  test('PL-03 only the body scrolls and the header stays visible', async ({ page }) => {
    const frame = await openExample(page, 'panel', 'scrolling')
    const header = frame.locator('.x-panel-header')
    const body = frame.locator('.x-panel-body')
    const metrics = await body.evaluate((element) => ({
      overflow: getComputedStyle(element).overflow,
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
    }))
    expect(metrics.overflow).toBe('auto')
    expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight)
    const headerBefore = await boxOf(header)
    await body.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    const headerAfter = await boxOf(header)
    expect(headerAfter.y).toBeCloseTo(headerBefore.y, 1)
    expect(await body.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
    await expect(header).toBeVisible()

    expect(await body.getAttribute('tabindex')).toBe('0')
    await body.focus()
    await expect(body).toBeFocused()
    const focusStyle = await body.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        width: style.outlineWidth,
        style: style.outlineStyle,
        offset: style.outlineOffset,
        color: style.outlineColor,
      }
    })
    expect(focusStyle).toEqual({
      width: '2px',
      style: 'solid',
      offset: '-2px',
      color: 'rgb(137, 148, 245)',
    })
    await page.keyboard.press('End')
    expect(await body.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
    await expect(header).toBeVisible()

    await body.evaluate((element) => {
      for (const child of element.children) child.setAttribute('hidden', '')
    })
    await expect
      .poll(() => body.getAttribute('tabindex'))
      .toBeNull()
    await body.evaluate((element) => {
      for (const child of element.children) child.removeAttribute('hidden')
    })
    await expect
      .poll(() => body.getAttribute('tabindex'))
      .toBe('0')

    await body.evaluate((element) => {
      for (const child of element.children) child.setAttribute('hidden', '')
      const first = element.firstElementChild as HTMLElement | null
      if (first !== null) {
        first.removeAttribute('hidden')
        first.style.height = '700px'
      }
    })
    await expect
      .poll(() => body.getAttribute('tabindex'))
      .toBe('0')
    await body.evaluate((element) => {
      const first = element.firstElementChild as HTMLElement | null
      if (first !== null) first.style.display = 'none'
    })
    await expect
      .poll(() => body.getAttribute('tabindex'))
      .toBeNull()
  })

  test('PL-04 adjacent Panels share a single hairline seam', async ({ page }) => {
    const showcase = await openShowcase(page)
    const adjacent = showcase.getByTestId('p3-panel-adjacent')
    await adjacent.scrollIntoViewIfNeeded()
    const panels = adjacent.locator('.x-panel')
    await expect(panels).toHaveCount(2)
    const left = await boxOf(panels.nth(0))
    const right = await boxOf(panels.nth(1))
    expect(right.x - (left.x + left.width)).toBeCloseTo(1, 1)
    for (const panel of await panels.all()) {
      expect(await panel.evaluate((element) => getComputedStyle(element).borderTopWidth)).toBe('0px')
    }
  })

  test('PL-05 narrow detail column keeps header actions and content reachable', async ({ page }) => {
    const showcase = await openShowcase(page)
    const scene = showcase.getByTestId('p3-scene-b')
    const details = scene.getByTestId('p3-scene-b-details')
    await details.scrollIntoViewIfNeeded()
    const box = await boxOf(details)
    expect(box.width).toBeLessThanOrEqual(240)
    await expect(details.getByRole('button', { name: 'More actions' })).toHaveCount(0)
    await expect(scene.getByTestId('p3-scene-b-breadcrumb')).toBeVisible()
    const body = details.locator('.x-panel-body')
    const widths = await body.evaluate((element) => ({
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }))
    expect(widths.scrollWidth).toBeLessThanOrEqual(widths.clientWidth + 1)
  })

  test('PL-06 scene B composes P1 forms and P2 feedback without size jumps', async ({ page }) => {
    const showcase = await openShowcase(page)
    const scene = showcase.getByTestId('p3-scene-b')
    await expect(scene.locator('.x-field').first()).toBeVisible()
    await expect(scene.locator('.x-input').first()).toBeVisible()
    expect(await scene.locator('.x-switch').count()).toBeGreaterThan(0)
    await expect(scene.getByTestId('p3-scene-b-alert')).toBeVisible()
    await expect(scene.getByTestId('p3-scene-b-card')).toBeVisible()

    const feedback = showcase.getByTestId('p3-panel-feedback')
    await feedback.scrollIntoViewIfNeeded()
    await expect(feedback.locator('.x-skeleton').first()).toBeVisible()
    await expect(feedback.locator('.x-empty-state')).toBeVisible()

    const panel = scene.getByTestId('p3-scene-b-settings-panel')
    const before = await boxOf(panel)
    await scene.getByTestId('p3-scene-b-tabs').getByRole('tab', { name: 'Execution' }).click()
    await expect(scene.getByText('Execution parameters', { exact: true }).first()).toBeVisible()
    const executionPanel = scene.locator('.x-tabs-content:not([hidden]) .p3-settings-panel').first()
    const after = await boxOf(executionPanel)
    expect(after.height).toBeCloseTo(before.height, 0)
  })
})
