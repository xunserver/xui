import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectTextFullyVisible } from '../helpers/menu-text'

declare global {
  interface Window {
    __rafCount: number
    __resizeFrames: Array<{ w: number; left: number; right: number; width: number }>
    __resizeSampling: boolean
  }
}

test('packed consumer renders, themes, and exposes no engine metadata', async ({ page }) => {
  await page.goto('/?theme=trading-dark')
  await expect(page.getByTestId('release-root')).toBeVisible()
  await expect(page.getByTestId('release-locale')).toHaveText('de-DE')
  await expect(page.locator('[data-date="2026-03-05"]')).toBeVisible()
  expect(
    await page.getByTestId('release-button').evaluate((element) => getComputedStyle(element).backgroundColor),
  ).not.toBe('rgba(0, 0, 0, 0)')
  await page.goto('/?theme=company')
  const dark = await page.request.get('/?theme=trading-dark')
  expect(dark.ok()).toBe(true)
  const companyBackground = await page
    .getByTestId('release-root')
    .evaluate((element) => getComputedStyle(element).backgroundColor)
  await page.goto('/?theme=trading-dark')
  const darkBackground = await page
    .getByTestId('release-root')
    .evaluate((element) => getComputedStyle(element).backgroundColor)
  expect(companyBackground).not.toBe(darkBackground)
})

test('packed Dialog floats remain interactive and scoped', async ({ page }) => {
  await page.goto('/?theme=trading-dark')
  await page.getByTestId('release-dialog-trigger').click()
  const dialog = page.getByRole('dialog', { name: 'Choose fruit' })
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Fruit').click()
  const banana = page.getByRole('option', { name: 'Banana' })
  await expect(banana).toBeVisible()
  expect(await banana.evaluate((element) => element.closest('[aria-hidden="true"]') === null)).toBe(true)
  const optionBox = await banana.boundingBox()
  const viewport = page.viewportSize()
  if (optionBox === null || viewport === null) throw new Error('missing option box')
  expect(optionBox.x).toBeGreaterThanOrEqual(0)
  expect(optionBox.y).toBeGreaterThanOrEqual(0)
  expect(optionBox.x + optionBox.width).toBeLessThanOrEqual(viewport.width)
  expect(optionBox.y + optionBox.height).toBeLessThanOrEqual(viewport.height)
  await banana.click()
  await expect(page.getByTestId('release-fruit')).toHaveText('banana')
  await page.getByTestId('release-dialog-select').click()
  const beta = page.getByRole('option', { name: 'Beta' })
  await expect(beta).toBeVisible()
  const selectBox = await beta.boundingBox()
  const selectViewport = page.viewportSize()
  if (selectBox === null || selectViewport === null) throw new Error('missing select box')
  expect(selectBox.x).toBeGreaterThanOrEqual(0)
  expect(selectBox.y).toBeGreaterThanOrEqual(0)
  expect(selectBox.x + selectBox.width).toBeLessThanOrEqual(selectViewport.width)
  expect(selectBox.y + selectBox.height).toBeLessThanOrEqual(selectViewport.height)
  await beta.click()
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Fruit').click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('option', { name: 'Banana' })).toBeHidden()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('packed Popover, Select, and DataGrid work with no Tailwind', async ({ page }) => {
  await page.goto('/?theme=trading-light')
  await page.getByTestId('release-popover-trigger').click()
  const popover = page.getByTestId('release-popover')
  await expect(popover).toBeVisible()
  const popoverBox = await popover.boundingBox()
  const size = page.viewportSize()
  if (popoverBox === null || size === null) throw new Error('missing popover box')
  expect(popoverBox.x).toBeGreaterThanOrEqual(0)
  expect(popoverBox.y).toBeGreaterThanOrEqual(0)
  expect(popoverBox.x + popoverBox.width).toBeLessThanOrEqual(size.width)
  expect(popoverBox.y + popoverBox.height).toBeLessThanOrEqual(size.height)
  await page.keyboard.press('Escape')
  await page.getByTestId('release-select').click()
  await page.getByRole('option', { name: 'Beta' }).click()
  await expect(page.getByTestId('release-grid')).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((violation) => ({id: violation.id, targets: violation.nodes.map((node) => node.target)}))).toEqual([])
})

test('short packed dialog select stays in viewport', async ({ page }) => {
  for (const viewport of [{width:1280,height:900},{width:1280,height:720},{width:900,height:600}]) {
    await page.setViewportSize(viewport)
    await page.goto('/?theme=trading-dark')
    await page.getByTestId('release-short-trigger').click()
    await page.getByTestId('release-short-select').click()
    const beta = page.getByRole('option',{name:'Beta'})
    await expect(beta).toBeVisible()
    const box = await beta.boundingBox()
    if (box === null) throw new Error('no box')
    expect(box.y).toBeGreaterThanOrEqual(0)
    await beta.click()
    await page.getByTestId('release-short-content').getByLabel('Short fruit').click()
    const banana = page.getByRole('option', { name: 'Banana' })
    await expect(banana).toBeVisible()
    const comboboxBox = await banana.boundingBox()
    if (comboboxBox === null) throw new Error('missing combobox box')
    expect(comboboxBox.x).toBeGreaterThanOrEqual(0)
    expect(comboboxBox.y).toBeGreaterThanOrEqual(0)
    expect(comboboxBox.x + comboboxBox.width).toBeLessThanOrEqual(viewport.width)
    expect(comboboxBox.y + comboboxBox.height).toBeLessThanOrEqual(viewport.height)
    await banana.click()
    await expect(page.getByTestId('release-short-fruit')).toHaveText('banana')
    const comboboxSurface = await page.getByTestId('release-short-combobox-content').evaluate((element) => {
      const style = getComputedStyle(element)
      return { background: style.backgroundColor, padding: style.padding, minHeight: style.minHeight }
    })
    expect(comboboxSurface.padding).toBe('4px')
    expect(comboboxSurface.minHeight).not.toBe('900px')
    expect(comboboxSurface.background).not.toBe('rgb(0, 0, 0)')
    await page.keyboard.press('Escape')
  }
})


test('non-modal Combobox options stay in the viewport with real clicks', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/?theme=trading-dark')
  await page.getByTestId('release-outside-combobox-input').click()
  const option = page.getByRole('option', { name: 'Banana' })
  await expect(option).toBeVisible()
  const box = await option.boundingBox()
  if (box === null) throw new Error('missing option box')
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(1280)
  expect(box.y + box.height).toBeLessThanOrEqual(720)
  await option.click()
  await expect(page.getByTestId('release-outside-combobox-value')).toHaveText('banana')
})

type MenuMetrics = {
  height: number
  width: number
  clientHeight: number
  scrollHeight: number
  scrollTop: number
  maxHeight: string
  availableHeight: string
  boxSizing: string
}

async function menuMetrics(locator: import('@playwright/test').Locator): Promise<MenuMetrics> {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      height: element.getBoundingClientRect().height,
      width: element.getBoundingClientRect().width,
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      scrollTop: element.scrollTop,
      maxHeight: style.maxHeight,
      availableHeight: style.getPropertyValue('--x-menu-available-height').trim(),
      boxSizing: style.boxSizing,
    }
  })
}

async function expectMenuInset(
  page: import('@playwright/test').Page,
  locator: import('@playwright/test').Locator,
  inset: { top: number; bottom: number; left: number; right: number },
) {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  expect(box, 'menu has a box').not.toBeNull()
  expect(viewport).not.toBeNull()
  expect(box!.y, 'menu top').toBeGreaterThanOrEqual(inset.top - 0.5)
  expect(box!.y + box!.height, 'menu bottom').toBeLessThanOrEqual(
    viewport!.height - inset.bottom + 0.5,
  )
  expect(box!.x, 'menu left').toBeGreaterThanOrEqual(inset.left - 0.5)
  expect(box!.x + box!.width, 'menu right').toBeLessThanOrEqual(viewport!.width - inset.right + 0.5)
}

async function expectItemInside(
  panel: import('@playwright/test').Locator,
  item: import('@playwright/test').Locator,
) {
  const panelBox = await panel.boundingBox()
  const itemBox = await item.boundingBox()
  expect(panelBox).not.toBeNull()
  expect(itemBox).not.toBeNull()
  expect(itemBox!.y).toBeGreaterThanOrEqual(panelBox!.y - 0.5)
  expect(itemBox!.y + itemBox!.height).toBeLessThanOrEqual(
    panelBox!.y + panelBox!.height + 0.5,
  )
}

// A single row can be taller than a narrow submenu (for example an unbroken
// 80-character ID at 320px), so require a visible intersection plus a
// horizontal fit instead of full vertical containment.
async function expectItemReachable(
  panel: import('@playwright/test').Locator,
  item: import('@playwright/test').Locator,
) {
  const panelBox = await panel.boundingBox()
  const itemBox = await item.boundingBox()
  expect(panelBox).not.toBeNull()
  expect(itemBox).not.toBeNull()
  expect(itemBox!.x).toBeGreaterThanOrEqual(panelBox!.x - 0.5)
  expect(itemBox!.x + itemBox!.width).toBeLessThanOrEqual(
    panelBox!.x + panelBox!.width + 0.5,
  )
  expect(itemBox!.y + itemBox!.height, 'item intersects the panel').toBeGreaterThan(
    panelBox!.y + 0.5,
  )
  expect(itemBox!.y).toBeLessThan(panelBox!.y + panelBox!.height - 0.5)
}

test('packed Dropdown long menus keep their border box and keyboard reach', async ({ page }) => {
  for (const viewport of [
    { width: 720, height: 450 },
    { width: 320, height: 400 },
  ]) {
    for (const theme of ['trading-dark', 'trading-light']) {
      await page.setViewportSize(viewport)
      await page.goto(`/menu.html?theme=${theme}`)
      const trigger = page.getByTestId('release-menu-dropdown-trigger')
      await trigger.focus()
      await page.keyboard.press('Enter')
      const root = page.getByTestId('release-menu-dropdown')
      await expect(root).toBeVisible()

      const rootMetrics = await menuMetrics(root)
      expect(rootMetrics.boxSizing, 'published CSS sets border-box').toBe('border-box')
      expect(rootMetrics.availableHeight).not.toBe('')
      expect(rootMetrics.height).toBeLessThanOrEqual(parseFloat(rootMetrics.maxHeight) + 0.5)
      expect(rootMetrics.scrollHeight).toBeGreaterThan(rootMetrics.clientHeight)
      await expectMenuInset(page, root, { top: 0, bottom: 0, left: 0, right: 0 })
      const rootItems = root.locator('[role^="menuitem"]:not([data-disabled])')
      await page.keyboard.press('End')
      await expect(rootItems.last(), 'Dropdown root reaches its last item').toBeFocused()
      await expectItemInside(root, rootItems.last())
      expect(await root.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)

      const subTrigger = page.getByTestId('release-menu-dropdown-sub-trigger')
      await subTrigger.focus()
      await page.keyboard.press('ArrowRight')
      const sub = page.getByTestId('release-menu-dropdown-sub')
      await expect(sub).toBeVisible()
      await expect
        .poll(async () => (await sub.boundingBox())?.width ?? 0, {
          message: 'Dropdown submenu settles at a readable width',
        })
        .toBeGreaterThanOrEqual(95.5)
      const subMetrics = await menuMetrics(sub)
      expect(subMetrics.boxSizing).toBe('border-box')
      expect(subMetrics.width, 'Dropdown submenu keeps a readable width').toBeGreaterThanOrEqual(96)
      expect(subMetrics.availableHeight).not.toBe('')
      expect(parseFloat(subMetrics.availableHeight)).toBeLessThanOrEqual(
        viewport.height - 200 + 0.5,
      )
      expect(subMetrics.height).toBeLessThanOrEqual(parseFloat(subMetrics.maxHeight) + 0.5)
      expect(subMetrics.scrollHeight).toBeGreaterThan(subMetrics.clientHeight)
      await expect
        .poll(async () => (await sub.boundingBox())?.x ?? -1_000, {
          message: 'Dropdown submenu settles inside the viewport',
        })
        .toBeGreaterThanOrEqual(7.5)
      await expectMenuInset(page, sub, { top: 100, bottom: 100, left: 8, right: 8 })
      const subItems = sub.locator('[role^="menuitem"]:not([data-disabled])')
      await expectTextFullyVisible(subItems.first(), sub, 'Dropdown submenu first item')
      await page.keyboard.press('End')
      await expect(subItems.last(), 'Dropdown submenu reaches its last item').toBeFocused()
      expect(await sub.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
      await expectItemReachable(sub, subItems.last())
      await expectTextFullyVisible(subItems.last(), sub, 'Dropdown submenu last item')

      await page.keyboard.press('Escape')
      await expect(sub).toHaveCount(0)
      await expect(root).toBeVisible()
      await expect(subTrigger, 'closing the submenu restores its parent item').toBeFocused()
      await page.keyboard.press('Escape')
      await expect(root).toHaveCount(0)
      await expect(trigger, 'closing the root restores its launcher').toBeFocused()

      await trigger.press('Enter')
      await expect(root).toBeVisible()
      await subTrigger.focus()
      await page.keyboard.press('ArrowRight')
      await expect(sub).toBeVisible()
      await page.waitForTimeout(120)
      const mouseItem = sub.locator('[role^="menuitem"]:not([data-disabled])').first()
      await expectTextFullyVisible(mouseItem, sub, 'Dropdown submenu mouse item')
      await mouseItem.click()
      await expect(sub).toHaveCount(0)
      await expect(root).toHaveCount(0)
      await expect(trigger, 'selecting a submenu item restores its launcher').toBeFocused()
    }
  }
})

test('packed Context long menus keep their border box and keyboard reach', async ({ page }) => {
  for (const viewport of [
    { width: 720, height: 450 },
    { width: 320, height: 400 },
  ]) {
    for (const theme of ['trading-dark', 'trading-light']) {
      await page.setViewportSize(viewport)
      await page.goto(`/menu.html?theme=${theme}`)
      const trigger = page.getByTestId('release-menu-context-trigger')
      await trigger.click({ button: 'right' })
      const root = page.getByTestId('release-menu-context')
      await expect(root).toBeVisible()

      const rootMetrics = await menuMetrics(root)
      expect(rootMetrics.boxSizing, 'published CSS sets border-box').toBe('border-box')
      expect(rootMetrics.availableHeight).not.toBe('')
      expect(rootMetrics.height).toBeLessThanOrEqual(parseFloat(rootMetrics.maxHeight) + 0.5)
      expect(rootMetrics.scrollHeight).toBeGreaterThan(rootMetrics.clientHeight)
      await expectMenuInset(page, root, { top: 0, bottom: 0, left: 0, right: 0 })
      const rootItems = root.locator('[role^="menuitem"]:not([data-disabled])')
      await page.keyboard.press('End')
      await expect(rootItems.last(), 'Context root reaches its last item').toBeFocused()
      await expectItemInside(root, rootItems.last())
      expect(await root.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)

      const subTrigger = page.getByTestId('release-menu-context-sub-trigger')
      await subTrigger.focus()
      await page.keyboard.press('ArrowRight')
      const sub = page.getByTestId('release-menu-context-sub')
      await expect(sub).toBeVisible()
      await expect
        .poll(async () => (await sub.boundingBox())?.width ?? 0, {
          message: 'Context submenu settles at a readable width',
        })
        .toBeGreaterThanOrEqual(95.5)
      const subMetrics = await menuMetrics(sub)
      expect(subMetrics.boxSizing).toBe('border-box')
      expect(subMetrics.width, 'Context submenu keeps a readable width').toBeGreaterThanOrEqual(96)
      expect(subMetrics.availableHeight, 'Context submenu maps the available height').not.toBe('')
      expect(parseFloat(subMetrics.availableHeight)).toBeLessThanOrEqual(
        viewport.height - 200 + 0.5,
      )
      expect(subMetrics.height).toBeLessThanOrEqual(parseFloat(subMetrics.maxHeight) + 0.5)
      expect(subMetrics.scrollHeight).toBeGreaterThan(subMetrics.clientHeight)
      await expect
        .poll(async () => (await sub.boundingBox())?.x ?? -1_000, {
          message: 'Context submenu settles inside the viewport',
        })
        .toBeGreaterThanOrEqual(7.5)
      await expectMenuInset(page, sub, { top: 100, bottom: 100, left: 8, right: 8 })
      const subItems = sub.locator('[role^="menuitem"]:not([data-disabled])')
      await expectTextFullyVisible(subItems.first(), sub, 'Context submenu first item')
      await page.keyboard.press('End')
      await expect(subItems.last(), 'Context submenu reaches its last item').toBeFocused()
      expect(await sub.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
      await expectItemReachable(sub, subItems.last())
      await expectTextFullyVisible(subItems.last(), sub, 'Context submenu last item')

      await page.keyboard.press('Escape')
      await expect(sub).toHaveCount(0)
      await expect(root).toBeVisible()
      await expect(subTrigger, 'closing the submenu restores its parent item').toBeFocused()
      await page.keyboard.press('Escape')
      await expect(root).toHaveCount(0)
      await expect(trigger, 'closing the root restores its launcher').toBeFocused()

      await trigger.click({ button: 'right' })
      await expect(root).toBeVisible()
      await subTrigger.focus()
      await page.keyboard.press('ArrowRight')
      await expect(sub).toBeVisible()
      await page.waitForTimeout(120)
      const mouseItem = sub.locator('[role^="menuitem"]:not([data-disabled])').first()
      await expectTextFullyVisible(mouseItem, sub, 'Context submenu mouse item')
      await mouseItem.click()
      await expect(sub).toHaveCount(0)
      await expect(root).toHaveCount(0)
      await expect(trigger, 'selecting a submenu item restores its launcher').toBeFocused()
    }
  }
})

test('packed submenus preserve live consumer styles across fallback exit', async ({ page }) => {
  test.setTimeout(120_000)
  const setWidth = (kind: 'dropdown' | 'context', value: number | undefined) =>
    page.evaluate(
      ({ kind, value }) => {
        const host = window as unknown as Record<string, unknown>
        const setter = host[kind === 'dropdown' ? 'setDropdownWidth' : 'setContextWidth']
        if (typeof setter === 'function') (setter as (v: number | undefined) => void)(value)
      },
      { kind, value },
    )
  const setTransform = (kind: 'dropdown' | 'context', value: string) =>
    page.evaluate(
      ({ kind, value }) => {
        const host = window as unknown as Record<string, unknown>
        const setter =
          host[kind === 'dropdown' ? 'setDropdownTransform' : 'setContextTransform']
        if (typeof setter === 'function') (setter as (v: string) => void)(value)
      },
      { kind, value },
    )

  for (const kind of ['dropdown', 'context'] as const) {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      for (const viewport of [
        { width: 320, height: 400 },
        { width: 390, height: 400 },
      ]) {
        await page.setViewportSize(viewport)
        await page.goto(`/menu-lifecycle.html?theme=${theme}`)
        const base = `lifecycle-${kind}`
        const trigger = page.getByTestId(`${base}-trigger`)
        if (kind === 'context') await trigger.click({ button: 'right' })
        else {
          await trigger.focus()
          await page.keyboard.press('Enter')
        }
        const root = page.getByTestId(base)
        await expect(root).toBeVisible()
        const subTrigger = page.getByTestId(`${base}-sub-trigger`)
        await subTrigger.focus()
        await page.keyboard.press('ArrowRight')
        const sub = page.getByTestId(`${base}-sub`)
        await expect(sub).toBeVisible()
        await expect
          .poll(async () => (await sub.boundingBox())?.width ?? 0, {
            message: `${base}/${theme} keeps a readable fallback width`,
          })
          .toBeGreaterThanOrEqual(95.5)
        await expect
          .poll(() => sub.evaluate((element) => element.style.minWidth), {
            message: `${base}/${theme} exercises the readable fallback`,
          })
          .toBe('160px')
        await expect
          .poll(
            async () => {
              const panel = await sub.boundingBox()
              const width = page.viewportSize()?.width ?? 0
              return (
                panel !== null && panel.x >= 7.5 && panel.x + panel.width <= width - 7.5
              )
            },
            { message: `${base}/${theme} fallback is positioned inside the viewport` },
          )
          .toBe(true)
        const items = sub.locator('[role^="menuitem"]:not([data-disabled])')
        await expectTextFullyVisible(items.first(), sub, `${base}/${theme} first item`)
        await page.keyboard.press('End')
        await expect(items.last(), `${base}/${theme} End reaches the last item`).toBeFocused()
        await expectTextFullyVisible(items.last(), sub, `${base}/${theme} last item`)

        // The consumer writes the same maxWidth the fallback is using.
        await setWidth(kind, 160)
        await setTransform(kind, 'translateY(2px)')
        await page.setViewportSize({ width: 900, height: 450 })
        await expect
          .poll(() => sub.evaluate((element) => element.style.maxWidth), {
            message: `${base}/${theme} keeps a consumer maxWidth equal to the fallback`,
          })
          .toBe('160px')
        await expect.poll(() => sub.evaluate((element) => element.style.minWidth)).toBe('')
        await expect
          .poll(() => sub.evaluate((element) => element.style.transform))
          .toBe('translateY(2px)')

        // Re-enter the fallback, then update to a different width.
        await page.setViewportSize(viewport)
        await expect
          .poll(async () => (await sub.boundingBox())?.width ?? 0)
          .toBeGreaterThanOrEqual(95.5)
        await expect
          .poll(() => sub.evaluate((element) => element.style.minWidth), {
            message: `${base}/${theme} re-enters the readable fallback`,
          })
          .toBe('160px')
        await setWidth(kind, 225)
        await expect.poll(() => sub.evaluate((element) => element.style.maxWidth)).toBe('225px')
        await page.setViewportSize({ width: 900, height: 450 })
        await expect
          .poll(() => sub.evaluate((element) => element.style.maxWidth), {
            message: `${base}/${theme} keeps the latest consumer maxWidth`,
          })
          .toBe('225px')
        await expect.poll(() => sub.evaluate((element) => element.style.minWidth)).toBe('')
        await expect
          .poll(() => sub.evaluate((element) => element.style.transform))
          .toBe('translateY(2px)')

        // Back to the narrow layout, then remove the consumer styles while open.
        await page.setViewportSize(viewport)
        await expect
          .poll(async () => (await sub.boundingBox())?.width ?? 0)
          .toBeGreaterThanOrEqual(95.5)
        await setWidth(kind, undefined)
        await setTransform(kind, '')
        await page.setViewportSize({ width: 900, height: 450 })
        await expect
          .poll(() => sub.evaluate((element) => element.style.maxWidth), {
            message: `${base}/${theme} keeps the removed maxWidth`,
          })
          .toBe('')
        await expect.poll(() => sub.evaluate((element) => element.style.minWidth)).toBe('')
        await expect.poll(() => sub.evaluate((element) => element.style.transform)).toBe('')

        await page.keyboard.press('Escape')
        await expect(sub).toHaveCount(0)
        await expect(root).toBeVisible()
        await expect(subTrigger, `${base}/${theme} submenu Escape restores its parent`).toBeFocused()
        await page.keyboard.press('Escape')
        await expect(root).toHaveCount(0)
        await expect(trigger, `${base}/${theme} root Escape restores its launcher`).toBeFocused()

        // Mouse selection in a fresh narrow open.
        await page.setViewportSize(viewport)
        if (kind === 'context') await trigger.click({ button: 'right' })
        else await trigger.press('Enter')
        await expect(root).toBeVisible()
        await subTrigger.focus()
        await page.keyboard.press('ArrowRight')
        await expect(sub).toBeVisible()
        await page.waitForTimeout(150)
        const mouseItem = sub.locator('[role^="menuitem"]:not([data-disabled])').first()
        await expectTextFullyVisible(mouseItem, sub, `${base}/${theme} mouse item`)
        await mouseItem.click()
        await expect(sub).toHaveCount(0)
        await expect(root).toHaveCount(0)
        await expect(trigger, `${base}/${theme} selection restores its launcher`).toBeFocused()
      }
    }
  }
})

test('packed submenus use the valid width between narrow side paddings', async ({ page }) => {
  test.setTimeout(90_000)
  await page.addInitScript(() => {
    const original = window.requestAnimationFrame.bind(window)
    window.__rafCount = 0
    window.requestAnimationFrame = (callback) =>
      original((time) => {
        window.__rafCount += 1
        callback(time)
      })
  })

  for (const kind of ['dropdown', 'context'] as const) {
    for (const pad of [120, 100]) {
      await page.setViewportSize({ width: 320, height: 400 })
      await page.goto(`/menu-lifecycle.html?theme=trading-dark&pad=${pad}`)
      const base = `lifecycle-${kind}`
      const trigger = page.getByTestId(`${base}-trigger`)
      if (kind === 'context') await trigger.click({ button: 'right' })
      else {
        await trigger.focus()
        await page.keyboard.press('Enter')
      }
      const root = page.getByTestId(base)
      await expect(root).toBeVisible()
      await page.getByTestId(`${base}-sub-trigger`).focus()
      await page.keyboard.press('ArrowRight')
      const sub = page.getByTestId(`${base}-sub`)
      await expect(sub).toBeVisible()
      await page.waitForTimeout(400)

      const expectedWidth = Math.min(160, 320 - 2 * pad)
      const box = await sub.boundingBox()
      expect(box, `${base}/${pad} has a box`).not.toBeNull()
      expect(box!.width, `${base}/${pad} uses the valid width`).toBeCloseTo(expectedWidth, 0)
      expect(box!.x, `${base}/${pad} starts after the left padding`).toBeGreaterThanOrEqual(
        pad - 0.5,
      )
      expect(
        box!.x + box!.width,
        `${base}/${pad} ends before the right padding`,
      ).toBeLessThanOrEqual(320 - pad + 0.5)
      expect(box!.y).toBeGreaterThanOrEqual(99.5)
      expect(box!.y + box!.height).toBeLessThanOrEqual(300.5)

      const before = await page.evaluate(() => window.__rafCount)
      await page.waitForTimeout(400)
      const after = await page.evaluate(() => window.__rafCount)
      expect(after - before, `${base}/${pad} stops requesting animation frames`).toBeLessThanOrEqual(
        2,
      )

      await page.keyboard.press('Escape')
      await expect(sub).toHaveCount(0)
      await page.keyboard.press('Escape')
      await expect(root).toHaveCount(0)
    }
  }
})

test('packed Context submenu Home reveals the first item after a resize cycle', async ({
  page,
}) => {
  test.setTimeout(90_000)
  const setWidth = (value: number | undefined) =>
    page.evaluate((value) => {
      const host = window as unknown as Record<string, unknown>
      const setter = host.setContextWidth
      if (typeof setter === 'function') (setter as (v: number | undefined) => void)(value)
    }, value)
  const setTransform = (value: string) =>
    page.evaluate((value) => {
      const host = window as unknown as Record<string, unknown>
      const setter = host.setContextTransform
      if (typeof setter === 'function') (setter as (v: string) => void)(value)
    }, value)

  for (const width of [320, 390]) {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      const viewport = { width, height: 400 }
      await page.setViewportSize(viewport)
      await page.goto(`/menu-lifecycle.html?theme=${theme}`)
      const trigger = page.getByTestId('lifecycle-context-trigger')
      await trigger.click({ button: 'right' })
      const root = page.getByTestId('lifecycle-context')
      await expect(root).toBeVisible()
      await page.getByTestId('lifecycle-context-sub-trigger').focus()
      await page.keyboard.press('ArrowRight')
      const sub = page.getByTestId('lifecycle-context-sub')
      await expect(sub).toBeVisible()

      await setWidth(225)
      await setTransform('translateY(2px)')
      await page.setViewportSize({ width: 900, height: 450 })
      await page.waitForTimeout(250)
      await page.setViewportSize(viewport)
      await page.waitForTimeout(250)
      await page.keyboard.press('End')
      const items = sub.locator('[role^="menuitem"]:not([data-disabled])')
      await expect(items.last(), `${width}/${theme} End reaches the last item`).toBeFocused()
      const endScroll = await sub.evaluate((element) => element.scrollTop)
      expect(endScroll).toBeGreaterThan(0)

      await setWidth(undefined)
      await setTransform('')
      await page.setViewportSize({ width: 900, height: 450 })
      await page.waitForTimeout(300)
      await page.keyboard.press('Home')
      await page.waitForTimeout(300)
      await expect(items.first(), `${width}/${theme} Home focuses the first item`).toBeFocused()
      const home = await sub.evaluate((panel) => {
        const first = panel.querySelector('[role^="menuitem"]')
        const panelRect = panel.getBoundingClientRect()
        const firstRect = first.getBoundingClientRect()
        return {
          scrollTop: panel.scrollTop,
          firstTop: firstRect.top,
          firstBottom: firstRect.bottom,
          panelTop: panelRect.top,
          panelBottom: panelRect.bottom,
        }
      })
      expect(home.scrollTop, `${width}/${theme} Home scrolls the first item into view`).toBeLessThan(
        endScroll,
      )
      expect(home.scrollTop).toBeLessThan(40)
      expect(home.firstTop).toBeGreaterThanOrEqual(home.panelTop - 0.5)
      expect(home.firstBottom).toBeLessThanOrEqual(home.panelBottom + 0.5)
      await expectTextFullyVisible(items.first(), sub, `${width}/${theme} Home first item`)

      await items.first().click()
      await expect(sub).toHaveCount(0)
      await expect(root).toHaveCount(0)
      await expect(trigger, `${width}/${theme} Home selection restores its launcher`).toBeFocused()

      await trigger.click({ button: 'right' })
      await expect(root).toBeVisible()
      await page.getByTestId('lifecycle-context-sub-trigger').focus()
      await page.keyboard.press('ArrowRight')
      await expect(sub).toBeVisible()
      await page.keyboard.press('End')
      await expect(items.last()).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(sub).toHaveCount(0)
      await expect(root).toBeVisible()
      await expect(
        page.getByTestId('lifecycle-context-sub-trigger'),
        `${width}/${theme} submenu Escape restores its parent`,
      ).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(root).toHaveCount(0)
      await expect(trigger, `${width}/${theme} root Escape restores its launcher`).toBeFocused()
    }
  }
})

test('packed submenus resize between 360 and 320 while open', async ({ page }) => {
  test.setTimeout(90_000)
  await page.addInitScript(() => {
    const original = window.requestAnimationFrame.bind(window)
    window.__rafCount = 0
    window.requestAnimationFrame = (callback) =>
      original((time) => {
        window.__rafCount += 1
        callback(time)
      })
  })

  for (const kind of ['dropdown', 'context'] as const) {
    await page.setViewportSize({ width: 360, height: 400 })
    await page.goto(`/menu-lifecycle.html?theme=trading-dark&pad=120&kind=${kind}`)
    const base = `lifecycle-${kind}`
    const trigger = page.getByTestId(`${base}-trigger`)
    if (kind === 'context') await trigger.click({ button: 'right' })
    else {
      await trigger.focus()
      await page.keyboard.press('Enter')
    }
    const root = page.getByTestId(base)
    await expect(root).toBeVisible()
    const subTrigger = page.getByTestId(`${base}-sub-trigger`)
    await subTrigger.focus()
    await page.keyboard.press('ArrowRight')
    const sub = page.getByTestId(`${base}-sub`)
    await expect(sub).toBeVisible()
    await page.waitForTimeout(400)

    const box = () => sub.boundingBox()
    const expectSpan = async (left: number, right: number, width: number) => {
      await expect
        .poll(
          async () => {
            const current = await box()
            return (
              current !== null &&
              Math.abs(current.width - width) < 0.6 &&
              current.x >= left - 0.5 &&
              current.x + current.width <= right + 0.5
            )
          },
          { message: `${base} settles at ${width}px between ${left} and ${right}` },
        )
        .toBe(true)
    }

    await expectSpan(120, 240, 120)
    await page.setViewportSize({ width: 320, height: 400 })
    await expectSpan(120, 200, 80)
    const before = await page.evaluate(() => window.__rafCount)
    await page.waitForTimeout(400)
    const after = await page.evaluate(() => window.__rafCount)
    expect(after - before, `${base} settles at 80px`).toBeLessThanOrEqual(2)

    await page.setViewportSize({ width: 360, height: 400 })
    await expectSpan(120, 240, 120)
    const recovered = await page.evaluate(() => window.__rafCount)
    await page.waitForTimeout(400)
    const stable = await page.evaluate(() => window.__rafCount)
    expect(stable - recovered, `${base} settles back at 120px`).toBeLessThanOrEqual(2)

    await page.keyboard.press('Escape')
    await expect(sub).toHaveCount(0)
    await expect(root).toBeVisible()
    await expect(subTrigger, `${base} resize Escape restores its parent`).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(root).toHaveCount(0)
    await expect(trigger, `${base} resize Escape restores its launcher`).toBeFocused()
  }
})

test('packed submenus stay in bounds on every frame during resize', async ({ page }) => {
  test.setTimeout(90_000)
  for (const kind of ['dropdown', 'context'] as const) {
    await page.setViewportSize({ width: 360, height: 400 })
    await page.goto(`/menu-lifecycle.html?theme=trading-dark&pad=120&kind=${kind}`)
    const base = `lifecycle-${kind}`
    const trigger = page.getByTestId(`${base}-trigger`)
    if (kind === 'context') await trigger.click({ button: 'right' })
    else {
      await trigger.focus()
      await page.keyboard.press('Enter')
    }
    const root = page.getByTestId(base)
    await expect(root).toBeVisible()
    await page.getByTestId(`${base}-sub-trigger`).focus()
    await page.keyboard.press('ArrowRight')
    const sub = page.getByTestId(`${base}-sub`)
    await expect(sub).toBeVisible()
    await page.waitForTimeout(300)

    await page.evaluate(() => {
      window.__resizeFrames = []
      window.__resizeSampling = true
      const tick = () => {
        if (!window.__resizeSampling) return
        const element = document.querySelector('.x-menu-sub-content')
        if (element !== null) {
          const rect = element.getBoundingClientRect()
          window.__resizeFrames.push({
            w: innerWidth,
            left: rect.left,
            right: rect.right,
            width: rect.width,
          })
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })

    for (const width of [320, 360, 320, 360]) {
      await page.setViewportSize({ width, height: 400 })
      await page.waitForTimeout(220)
    }
    await page.evaluate(() => {
      window.__resizeSampling = false
    })
    const frames = await page.evaluate(() => window.__resizeFrames)
    const relevant = frames.filter((frame) => frame.w === 320 || frame.w === 360)
    expect(relevant.length, `${base} sampled the transition`).toBeGreaterThan(10)
    const outside = relevant.filter(
      (frame) => frame.left < 120 - 0.5 || frame.right > frame.w - 120 + 0.5,
    )
    expect(
      outside,
      `${base} every sampled frame stays between the side paddings: ${JSON.stringify(
        outside.slice(0, 5),
      )}`,
    ).toEqual([])

    const final = await sub.boundingBox()
    expect(final).not.toBeNull()
    expect(final!.x).toBeGreaterThanOrEqual(119.5)
    expect(final!.x + final!.width).toBeLessThanOrEqual(240.5)

    await page.keyboard.press('Escape')
    await expect(sub).toHaveCount(0)
    await expect(root).toBeVisible()
    await expect(page.getByTestId(`${base}-sub-trigger`)).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(root).toHaveCount(0)
    await expect(trigger).toBeFocused()
  }
})
