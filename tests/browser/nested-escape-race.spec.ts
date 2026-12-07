import { expect, test, type Page } from '@playwright/test'

async function setup(page: Page, delay = 600): Promise<void> {
  await page.addInitScript(
    ({ delay: cleanupDelay }) => {
      const originalAdd = EventTarget.prototype.addEventListener
      const originalRemove = EventTarget.prototype.removeEventListener
      const pending = new Map<
        EventListenerOrEventListenerObject,
        Array<{ target: EventTarget; type: string; timer: ReturnType<typeof setTimeout> }>
      >()
      EventTarget.prototype.addEventListener = function (
        type: string,
        listener: EventListenerOrEventListenerObject | null,
        options?: boolean | AddEventListenerOptions,
      ) {
        if (type === 'keydown' && listener !== null) {
          const entries = pending.get(listener)
          const entry = entries?.find((item) => item.target === this && item.type === type)
          if (entry !== undefined) {
            clearTimeout(entry.timer)
            entries?.splice(entries.indexOf(entry), 1)
            if (entries?.length === 0) pending.delete(listener)
          }
        }
        return originalAdd.call(this, type, listener, options)
      } as typeof EventTarget.prototype.addEventListener
      EventTarget.prototype.removeEventListener = function (
        type: string,
        listener: EventListenerOrEventListenerObject | null,
        options?: boolean | EventListenerOptions,
      ) {
        if (type === 'keydown' && listener !== null) {
          const target = this
          const entries = pending.get(listener) ?? []
          for (const entry of entries) {
            if (entry.target === target && entry.type === type) clearTimeout(entry.timer)
          }
          const remaining = entries.filter(
            (entry) => entry.target !== target || entry.type !== type,
          )
          const timer = setTimeout(() => {
            const current = pending.get(listener) ?? []
            pending.set(
              listener,
              current.filter((entry) => entry.timer !== timer),
            )
            originalRemove.call(target, type, listener, options)
          }, cleanupDelay)
          remaining.push({ target, type, timer })
          pending.set(listener, remaining)
          return
        }
        return originalRemove.call(this, type, listener, options)
      } as typeof EventTarget.prototype.removeEventListener
    },
    { delay },
  )
  await page.goto('/?probe=1')
  await page.getByTestId('phase5-probe').waitFor()
}

for (const delay of [80, 300, 600]) {
  test(`three nested modal layers close one at a time (${delay}ms window)`, async ({ page }) => {
    test.skip(test.info().project.name !== 'vite-react', 'runs on the vite probe')
    test.setTimeout(60_000)
    await setup(page, delay)
    const dialogTrigger = page.getByTestId('p5-three-dialog-trigger')
    await dialogTrigger.click()
    await page.getByTestId('p5-three-drawer-trigger').click()
    await page.getByTestId('p5-three-alert-trigger').click()
    const alert = page.getByTestId('p5-three-alert-content')
    const drawer = page.getByTestId('p5-three-drawer-content')
    const dialog = page.getByTestId('p5-three-dialog-content')
    await expect(alert).toBeVisible()
    await page.waitForTimeout(150)

    await page.keyboard.press('Escape')
    await expect(alert).toHaveCount(0)
    await expect(drawer).toBeVisible()
    await expect(dialog).toBeVisible()
    await page.waitForTimeout(Math.max(250, delay + 100))

    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await page.waitForTimeout(Math.max(250, delay + 100))

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(dialogTrigger).toBeFocused()
  })
}

test('closes only the top floating layer inside a dialog', async ({ page }) => {
  test.skip(test.info().project.name !== 'vite-react', 'runs on the vite probe')
  test.setTimeout(60_000)
  await setup(page, 600)
  const trigger = page.getByTestId('p5-dialog-floating-trigger')
  const dialog = page.getByRole('dialog', { name: 'Dialog with floating content' })
  await trigger.scrollIntoViewIfNeeded()
  await trigger.click()
  if (!(await dialog.isVisible().catch(() => false))) {
    await page.waitForTimeout(100)
    await trigger.click()
  }
  await expect(dialog).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(120)

  await page.getByTestId('p5-dialog-popover-trigger').click()
  await expect(page.getByTestId('p5-dialog-popover-content')).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(100)
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('p5-dialog-popover-content')).toHaveCount(0)
  await expect(dialog).toBeVisible()

  await page.getByTestId('p5-dialog-select-trigger').click()
  await expect(page.getByTestId('p5-dialog-select-content')).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(100)
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('p5-dialog-select-content')).toHaveCount(0)
  await expect(dialog).toBeVisible()

  await page.getByTestId('p5-dialog-tooltip-trigger').hover()
  await expect(page.getByTestId('p5-dialog-tooltip-content')).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(100)
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('p5-dialog-tooltip-content')).toHaveCount(0)
  await expect(dialog).toBeVisible()
})

test('controlled dialog reports one close when the engine and stack both close', async ({ page }) => {
  test.skip(test.info().project.name !== 'vite-react', 'runs on the vite probe')
  await setup(page, 600)
  await page.getByTestId('p5-controlled-dialog-trigger').click()
  await expect(page.getByRole('dialog', { name: 'Controlled dialog' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Controlled dialog' })).toHaveCount(0)
  await expect(page.getByTestId('p5-controlled-dialog-changes')).toHaveText(
    /^opened(,true)?,false$/,
  )
})

for (const overlay of [
  { name: 'DropdownMenu', open: async (page: Page) => page.getByTestId('p5-menu-trigger').click() },
  {
    name: 'ContextMenu',
    open: async (page: Page) => {
      await page.getByTestId('p5-context-region').focus()
      await page.keyboard.press('Shift+F10')
    },
  },
  { name: 'Drawer', open: async (page: Page) => page.getByTestId('p5-drawer-trigger').click() },
  { name: 'AlertDialog', open: async (page: Page) => page.getByTestId('p5-alert-trigger').click() },
] as const) {
  test(`${overlay.name} closes once on Escape with a 600ms cleanup window`, async ({ page }) => {
    test.skip(test.info().project.name !== 'vite-react', 'runs on the vite probe')
    await setup(page, 600)
    await overlay.open(page)
    const layer =
      overlay.name === 'AlertDialog'
        ? page.getByRole('alertdialog')
        : page.getByRole(overlay.name === 'Drawer' ? 'dialog' : 'menu')
    await expect(layer).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(layer).toHaveCount(0)
  })
}
