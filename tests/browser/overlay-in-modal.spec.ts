import { expect, test, type Page } from '@playwright/test'

async function assertNotAriaHidden(locator: import('@playwright/test').Locator) {
  await expect(locator).toBeVisible()
  expect(
    await locator.evaluate((element) => element.closest('[aria-hidden="true"]') !== null),
  ).toBe(false)
}

async function exerciseFloating(page: Page, prefix: string) {
  const input = page.getByTestId(`${prefix}-combobox-input`)
  await input.click()
  const option = page.getByRole('option', { name: 'Apple' })
  await assertNotAriaHidden(option)
  await option.click()
  await expect(page.getByTestId(`${prefix}-combobox-value`)).toHaveText('apple')

  await page.getByTestId(`${prefix}-select-trigger`).click()
  const alpha = page.getByRole('option', { name: 'Alpha' })
  await assertNotAriaHidden(alpha)
  await page.getByRole('option', { name: 'Beta' }).click()
  await expect(page.getByTestId(`${prefix}-select-value`)).toHaveText('b')

  const popoverTrigger = page.getByTestId(`${prefix}-popover-trigger`)
  await popoverTrigger.click()
  await assertNotAriaHidden(page.getByTestId(`${prefix}-popover-content`))
  await page.keyboard.press('Escape')
  await expect(page.getByTestId(`${prefix}-popover-content`)).toHaveCount(0)
  await expect(popoverTrigger).toBeFocused()

  const menuTrigger = page.getByTestId(`${prefix}-menu-trigger`)
  await menuTrigger.click()
  const menuItem = page.getByTestId(`${prefix}-menu-item`)
  await assertNotAriaHidden(menuItem)
  await menuItem.click()
  await expect(menuItem).toHaveCount(0)

  const tooltipTrigger = page.getByTestId(`${prefix}-tooltip-trigger`)
  await tooltipTrigger.hover()
  await assertNotAriaHidden(page.getByTestId(`${prefix}-tooltip-content`))
  await page.keyboard.press('Escape')

  const contextRegion = page.getByTestId(`${prefix}-context-region`)
  await contextRegion.click({ button: 'right' })
  const contextItem = page.getByTestId(`${prefix}-context-item`)
  await assertNotAriaHidden(contextItem)
  await contextItem.click()
  await expect(contextItem).toHaveCount(0)
}

async function exerciseKeyboardAndDismiss(page: Page, prefix: string) {
  const input = page.getByTestId(`${prefix}-combobox-input`)
  await input.click()
  await input.fill('banana')
  await expect(page.getByRole('option', { name: 'Banana' })).toBeVisible()
  for (let step = 0; step < 4; step += 1) {
    await input.press('ArrowDown')
    const active = await input.getAttribute('aria-activedescendant')
    const text = await page.evaluate(
      (id) => (id === null ? '' : document.getElementById(id)?.textContent ?? ''),
      active,
    )
    if (text === 'Banana') break
  }
  await input.press('Enter')
  await expect(page.getByTestId(`${prefix}-combobox-value`)).toHaveText('banana')
  const comboboxContent = page.getByTestId(`${prefix}-combobox-content`)
  if (!(await comboboxContent.isVisible().catch(() => false))) await input.click()
  await expect(comboboxContent).toBeVisible()
  await input.focus()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId(`${prefix}-combobox-content`)).toBeHidden()
  await expect(input).toBeFocused()

  const selectTrigger = page.getByTestId(`${prefix}-select-trigger`)
  await selectTrigger.click()
  await expect(page.getByTestId(`${prefix}-select-content`)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId(`${prefix}-select-content`)).toHaveCount(0)
  await expect(selectTrigger).toBeFocused()

  const popoverTrigger = page.getByTestId(`${prefix}-popover-trigger`)
  await popoverTrigger.click()
  await expect(page.getByTestId(`${prefix}-popover-content`)).toBeVisible()
  await page.getByRole('heading', { name: /form|alert/i }).last().click()
  await expect(page.getByTestId(`${prefix}-popover-content`)).toHaveCount(0)
}

for (const modal of [
  { name: 'dialog', trigger: 'mim-dialog-trigger', content: 'mim-dialog-content', prefix: 'mim-dialog' },
  { name: 'drawer', trigger: 'mim-drawer-trigger', content: 'mim-drawer-content', prefix: 'mim-drawer' },
  { name: 'alert', trigger: 'mim-alert-trigger', content: 'mim-alert-content', prefix: 'mim-alert' },
] as const) {
  test(`${modal.name}: floating overlays inside the modal are interactive and scoped`, async ({
    page,
  }, testInfo) => {
    test.skip(
      !['vite-react', 'company-theme'].includes(testInfo.project.name),
      'runs on dark and company fixtures',
    )
    await page.goto('/?probe=1')
    const trigger = page.getByTestId(modal.trigger)
    await trigger.click()
    const content = page.getByTestId(modal.content)
    await expect(content).toBeVisible()
    const expectedTheme = testInfo.project.name === 'company-theme' ? 'company' : 'trading-dark'
    expect(
      await content.evaluate(
        (element) => element.closest('[data-xui-theme]')?.getAttribute('data-xui-theme') ?? null,
      ),
    ).toBe(expectedTheme)

    await exerciseFloating(page, modal.prefix)
    await exerciseKeyboardAndDismiss(page, modal.prefix)
    await expect(content).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
}

test('alert: last opened floating layer is on top and receives the click', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'runs on vite')
  await page.goto('/?probe=1')
  const trigger = page.getByTestId('mim-alert-trigger')
  await trigger.click()
  const content = page.getByTestId('mim-alert-content')
  await expect(content).toBeVisible()
  await page.getByTestId('mim-alert-combobox-input').click()
  await expect(page.getByTestId('mim-alert-combobox-content')).toBeVisible()
  await page.getByTestId('mim-alert-select-trigger').click()
  const selectContent = page.getByTestId('mim-alert-select-content')
  await expect(selectContent).toBeVisible()
  const beta = page.getByRole('option', { name: 'Beta' })
  const box = await beta.boundingBox()
  if (box === null) throw new Error('missing option box')
  const topmost = await page.evaluate(
    ({ x, y }) => document.elementFromPoint(x, y)?.closest('[role="option"]') !== null,
    { x: box.x + box.width / 2, y: box.y + box.height / 2 },
  )
  expect(topmost).toBe(true)
  await beta.click()
  await expect(page.getByTestId('mim-alert-select-value')).toHaveText('b')
  await expect(content).toBeVisible()
  await page.getByTestId('mim-alert-select-trigger').click()
  await expect(selectContent).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(selectContent).toBeHidden()
  await expect(content).toBeVisible()
})

test('next-rsc hydrates floating overlays inside a dialog', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'next-rsc', 'next-rsc hydration proof')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/?probe=1')
  await page.getByTestId('mim-dialog-trigger').click()
  await page.getByTestId('mim-dialog-combobox-input').click()
  const option = page.getByRole('option', { name: 'Apple' })
  await expect(option).toBeVisible()
  await option.click()
  await expect(page.getByTestId('mim-dialog-combobox-value')).toHaveText('apple')
  expect(errors).toEqual([])
})

test('non-modal floating overlays still portal outside the dialog', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'runs on vite')
  await page.goto('/')
  await page.getByTestId('popover-trigger').click()
  const content = page.getByTestId('popover-content')
  await expect(content).toBeVisible()
  expect(
    await content.evaluate((element) => element.closest('.xui-dialog-content, .xui-drawer-content, .xui-alert-dialog-content') === null),
  ).toBe(true)
})

async function popoverSurface(page: Page, prefix: string) {
  await page.getByTestId(`${prefix}-popover-trigger`).click()
  const content = page.getByTestId(`${prefix}-popover-content`)
  await expect(content).toBeVisible()
  return content.evaluate((element) => {
    const scope = element.closest('[data-xui-theme]')
    if (scope === null) throw new Error('missing theme scope')
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'var(--xui-surface-raised)'
    scope.appendChild(probe)
    const token = getComputedStyle(probe).backgroundColor
    probe.remove()
    return { actual: getComputedStyle(element).backgroundColor, token }
  })
}

test('modal floating surfaces follow trading-light and company tokens', async ({
  page,
}, testInfo) => {
  test.skip(
    !['vite-react', 'company-theme'].includes(testInfo.project.name),
    'runs on dark/light and company fixtures',
  )
  await page.goto('/?probe=1')
  await page.getByTestId('mim-dialog-trigger').click()
  const dark = await popoverSurface(page, 'mim-dialog')
  expect(dark.actual).toBe(dark.token)
  if (testInfo.project.name !== 'vite-react') return
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('mim-dialog-content')).toHaveCount(0)
  await page.getByTestId('mim-light-trigger').click()
  const light = await popoverSurface(page, 'mim-light')
  expect(light.actual).toBe(light.token)
  expect(light.actual).not.toBe(dark.actual)
})

test('scrollable modal content keeps floating layers anchored and inside the viewport', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'runs on vite')
  await page.setViewportSize({ width: 900, height: 700 })
  await page.goto('/?probe=1')
  await page.getByTestId('mim-scroll-trigger').click()
  const content = page.getByTestId('mim-scroll-content')
  await expect(content).toBeVisible()
  await content.evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
  const viewport = page.viewportSize()
  if (viewport === null) throw new Error('missing viewport')

  const popoverTrigger = page.getByTestId('mim-scroll-popover-trigger')
  await popoverTrigger.click()
  const popover = page.getByTestId('mim-scroll-popover-content')
  await assertNotAriaHidden(popover)
  const popoverBox = await popover.boundingBox()
  const triggerBox = await popoverTrigger.boundingBox()
  if (popoverBox === null || triggerBox === null) throw new Error('missing box')
  expect(popoverBox.x).toBeGreaterThanOrEqual(0)
  expect(popoverBox.y).toBeGreaterThanOrEqual(0)
  expect(popoverBox.x + popoverBox.width).toBeLessThanOrEqual(viewport.width)
  expect(popoverBox.y + popoverBox.height).toBeLessThanOrEqual(viewport.height)
  expect(Math.abs(popoverBox.y - (triggerBox.y + triggerBox.height))).toBeLessThan(120)
  await page.keyboard.press('Escape')

  const selectTrigger = page.getByTestId('mim-scroll-select-trigger')
  await selectTrigger.click()
  const selectContent = page.getByTestId('mim-scroll-select-content')
  await expect(selectContent).toBeVisible()
  const selectBox = await selectContent.boundingBox()
  if (selectBox === null) throw new Error('missing select box')
  expect(selectBox.x).toBeGreaterThanOrEqual(0)
  expect(selectBox.y).toBeGreaterThanOrEqual(0)
  expect(selectBox.x + selectBox.width).toBeLessThanOrEqual(viewport.width)
  expect(selectBox.y + selectBox.height).toBeLessThanOrEqual(viewport.height)
  await expect(content).toBeVisible()
})

const compactModals = [
  { name: 'Dialog', trigger: 'mim-compact-trigger', content: 'mim-compact-content', prefix: 'mim-compact' },
  { name: 'Drawer', trigger: 'mim-compact-drawer-trigger', content: 'mim-compact-drawer-content', prefix: 'mim-compact-drawer' },
  { name: 'AlertDialog', trigger: 'mim-compact-alert-trigger', content: 'mim-compact-alert-content', prefix: 'mim-compact-alert' },
] as const
const compactViewports = [
  { width: 1280, height: 900 },
  { width: 1280, height: 720 },
  { width: 900, height: 600 },
] as const

function expectInViewport(box: { x: number; y: number; width: number; height: number } | null, viewport: { width: number; height: number }) {
  if (box === null) throw new Error('missing floating box')
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
}

async function exerciseCompactOverlay(
  page: Page,
  modal: (typeof compactModals)[number],
  overlay: 'Select' | 'Combobox' | 'Popover' | 'DropdownMenu' | 'ContextMenu',
  viewport: { width: number; height: number },
) {
  await page.setViewportSize(viewport)
  await page.goto('/?probe=1')
  await page.getByTestId(modal.trigger).click()
  const content = page.getByTestId(modal.content)
  await expect(content).toBeVisible()
  const prefix = modal.prefix
  if (overlay === 'Select') {
    await page.getByTestId(`${prefix}-select-trigger`).click()
    const option = page.getByRole('option', { name: 'Beta' })
    await expect(option).toBeVisible()
    expectInViewport(await option.boundingBox(), viewport)
    await option.click()
    await expect(page.getByTestId(`${prefix}-select-value`)).toHaveText('b')
  } else if (overlay === 'Combobox') {
    await page.getByTestId(`${prefix}-combobox-input`).click()
    const option = page.getByRole('option', { name: 'Banana' })
    await expect(option).toBeVisible()
    expectInViewport(await option.boundingBox(), viewport)
    await option.click()
    await expect(page.getByTestId(`${prefix}-combobox-value`)).toHaveText('banana')
  } else if (overlay === 'Popover') {
    await page.getByTestId(`${prefix}-popover-trigger`).click()
    const floating = page.getByTestId(`${prefix}-popover-content`)
    await expect(floating).toBeVisible()
    expectInViewport(await floating.boundingBox(), viewport)
    await page.keyboard.press('Escape')
    await expect(floating).toHaveCount(0)
  } else if (overlay === 'DropdownMenu') {
    await page.getByTestId(`${prefix}-menu-trigger`).click()
    const item = page.getByTestId(`${prefix}-menu-item`)
    await expect(item).toBeVisible()
    expectInViewport(await item.boundingBox(), viewport)
    await item.click()
    await expect(item).toHaveCount(0)
  } else {
    await page.getByTestId(`${prefix}-context-region`).click({ button: 'right' })
    const item = page.getByTestId(`${prefix}-context-item`)
    await expect(item).toBeVisible()
    expectInViewport(await item.boundingBox(), viewport)
    await item.click()
    await expect(item).toHaveCount(0)
  }
  await expect(content).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(content).toHaveCount(0)
}

for (const modal of compactModals) {
  for (const overlay of ['Select', 'Combobox', 'Popover', 'DropdownMenu', 'ContextMenu'] as const) {
    for (const viewport of compactViewports) {
      test(`compact ${modal.name} ${overlay} ${viewport.width}x${viewport.height} accepts real clicks`, async ({
        page,
      }, testInfo) => {
        test.skip(testInfo.project.name !== 'vite-react', 'runs on vite')
        await exerciseCompactOverlay(page, modal, overlay, viewport)
      })
    }
  }
}

test('a nested modal overlay intercepts pointer events over the outer modal', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'runs on vite')
  await page.goto('/?probe=1')
  await page.getByTestId('p5-three-dialog-trigger').click()
  await page.getByTestId('p5-three-drawer-trigger').click()
  const drawer = page.getByTestId('p5-three-drawer-content')
  await expect(drawer).toBeVisible()
  const button = page.getByTestId('p5-three-dialog-button')
  const box = await button.boundingBox()
  if (box === null) throw new Error('missing outer button')
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page.getByTestId('p5-three-dialog-clicks')).toHaveText('0')
})

for (const modal of [
  { name: 'Dialog', trigger: 'mim-dp-dialog-trigger', content: 'mim-dp-dialog-content', prefix: 'mim-dp-dialog' },
  { name: 'Drawer', trigger: 'mim-dp-drawer-trigger', content: 'mim-dp-drawer-content', prefix: 'mim-dp-drawer' },
  { name: 'AlertDialog', trigger: 'mim-dp-alert-trigger', content: 'mim-dp-alert-content', prefix: 'mim-dp-alert' },
] as const) {
  test(`${modal.name}: DatePicker opens, selects, and stays scoped in the modal`, async ({
    page,
  }, testInfo) => {
    test.skip(!['vite-react', 'company-theme'].includes(testInfo.project.name), 'dark/company fixtures')
    await page.goto('/?probe=1')
    await page.getByTestId(modal.trigger).click()
    const content = page.getByTestId(modal.content)
    await expect(content).toBeVisible()
    const picker = content.getByTestId(modal.prefix)
    await picker.getByRole('button', { name: 'Open calendar' }).click()
    const grid = content.getByRole('grid')
    await expect(grid).toBeVisible()
    expect(await grid.evaluate((element) => element.closest('[aria-hidden="true"]') === null)).toBe(true)
    const box = await grid.boundingBox()
    const viewport = page.viewportSize()
    if (box === null || viewport === null) throw new Error('missing grid box')
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
    const expectedTheme = testInfo.project.name === 'company-theme' ? 'company' : 'trading-dark'
    expect(
      await content.evaluate(
        (element) => element.closest('[data-xui-theme]')?.getAttribute('data-xui-theme') ?? null,
      ),
    ).toBe(expectedTheme)
    await grid.locator('[data-date="2026-03-10"]').click()
    await expect(picker.getByTestId(`${modal.prefix}-value`)).toHaveText('2026-03-10')
    await expect(grid).toBeHidden()
    await expect(content).toBeVisible()
    await picker.getByRole('button', { name: 'Open calendar' }).click()
    await expect(grid).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(grid).toBeHidden()
    await expect(content).toBeVisible()
    await expect(picker.getByRole('spinbutton').first()).toBeFocused()
  })
}
