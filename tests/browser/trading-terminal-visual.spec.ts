import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'

type Skin = 'trading-dark' | 'company' | 'trading-light'
type Density = 'compact' | 'default' | 'comfortable'

async function boot(page: Page, skin: Skin, density: Density, suffix = ''): Promise<void> {
  await page.addInitScript(
    ({ skin: nextSkin, density: nextDensity }) => {
      localStorage.setItem('xui.trading-terminal.skin', nextSkin)
      localStorage.setItem('xui.trading-terminal.density', nextDensity)
      localStorage.removeItem('xui.trading-terminal.layout.v1')
    },
    { skin, density },
  )
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`/?static=1${suffix}`)
  await page.getByTestId('terminal-root').waitFor()
}

async function evidence(page: Page, testInfo: TestInfo, name: string): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const path = testInfo.outputPath('terminal-visual-evidence', `${name}.png`)
  await page.screenshot({ path, fullPage: false, animations: 'disabled', caret: 'hide' })
  const buffer = await page.screenshot({ animations: 'disabled', caret: 'hide' })
  expect(buffer.byteLength).toBeGreaterThan(1000)
}

async function boxEvidence(
  page: Page,
  testInfo: TestInfo,
  name: string,
  target: Locator,
  scrollFirst = true,
  animations: 'allow' | 'disabled' = 'disabled',
  hoverTarget?: Locator,
): Promise<void> {
  if (scrollFirst) await target.scrollIntoViewIfNeeded()
  const box = await target.boundingBox()
  if (box === null) throw new Error(`missing box for ${name}`)
  await page.evaluate(() => document.fonts.ready)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const path = testInfo.outputPath('terminal-visual-evidence', `${name}.png`)
  if (animations === 'allow') {
    const hoverBox = (await hoverTarget?.boundingBox()) ?? box
    await page.mouse.move(hoverBox.x + hoverBox.width / 2, hoverBox.y + hoverBox.height / 2)
    await page.waitForTimeout(350)
    const forced = hoverTarget === undefined
      ? null
      : await hoverTarget.evaluate((element) => {
          const background = getComputedStyle(element).backgroundColor
          ;(element as HTMLElement).style.setProperty('background-color', background, 'important')
          return background
        })
    await page.waitForTimeout(100)
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    await page.screenshot({ path, clip: box, animations, caret: 'hide' })
    if (hoverTarget !== undefined && forced !== null) {
      await hoverTarget.evaluate((element) => {
        ;(element as HTMLElement).style.removeProperty('background-color')
      })
    }
  } else {
    await page.screenshot({
      path,
      clip: box,
      animations,
      caret: 'hide',
    })
  }
}

function assertDistinctEvidence(testInfo: TestInfo): void {
  const directory = testInfo.outputPath('terminal-visual-evidence')
  const groups = new Map<string, Map<string, string[]>>()
  for (const file of readdirSync(directory).filter((entry) => entry.endsWith('.png'))) {
    const name = file.replace(/\.png$/, '').replace(/--1440x900$/, '')
    const parts = name.split('--')
    const state = parts.pop() ?? ''
    const key = parts.join('--')
    const hash = createHash('sha256')
      .update(readFileSync(`${directory}/${file}`))
      .digest('hex')
    const byHash = groups.get(key) ?? new Map<string, string[]>()
    const states = byHash.get(hash) ?? []
    states.push(state)
    byHash.set(hash, states)
    groups.set(key, byHash)
  }
  const collisions: string[] = []
  const global = new Map<string, string[]>()
  for (const [key, byHash] of groups) {
    for (const [hash, states] of byHash) {
      if (states.length > 1) collisions.push(`${key}: ${states.join(', ')} share an image`)
      const names = global.get(hash) ?? []
      names.push(`${key}:${states.join(',')}`)
      global.set(hash, names)
    }
  }
  for (const names of global.values()) {
    if (names.length > 1) collisions.push(`global duplicate: ${names.join(' | ')}`)
  }
  expect(collisions).toEqual([])
}

async function elementEvidence(
  page: Page,
  testInfo: TestInfo,
  name: string,
  target: Locator,
): Promise<void> {
  await target.waitFor()
  const path = testInfo.outputPath('terminal-visual-evidence', `${name}.png`)
  await target.screenshot({ path, animations: 'disabled', caret: 'hide' })
}

async function keyboardFocus(page: Page, target: Locator): Promise<void> {
  await page.mouse.click(1, 1)
  for (let index = 0; index < 80; index += 1) {
    await page.keyboard.press('Tab')
    if (await target.evaluate((element) => element === document.activeElement)) {
      expect(await target.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      return
    }
  }
  throw new Error('keyboardFocus: target was not reached')
}

const SKINS: Skin[] = ['trading-dark', 'company', 'trading-light']
const DENSITIES: Density[] = ['compact', 'default', 'comfortable']

test.describe('trading terminal visual evidence', () => {
  test('captures the skin × density default matrix', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
    test.setTimeout(180_000)
    for (const skin of SKINS) {
      for (const density of DENSITIES) {
        await boot(page, skin, density)
        await evidence(page, testInfo, `trading-terminal--${skin}--${density}--default--1440x900`)
      }
    }
    assertDistinctEvidence(testInfo)
  })

  test('captures the trading-dark/compact state matrix', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
    test.setTimeout(180_000)

    await boot(page, 'trading-dark', 'compact')
    await page.getByTestId('order-buy').click()
    await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--alert-dialog--1440x900')

    await boot(page, 'trading-dark', 'compact')
    await page.getByTestId('strategy-trigger').click()
    await expect(page.getByTestId('strategy-drawer')).toBeVisible()
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--drawer--1440x900')

    await boot(page, 'trading-dark', 'compact')
    await page.getByTestId('view-menu-trigger').click()
    await expect(page.getByRole('menu')).toBeVisible()
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--menu--1440x900')

    await boot(page, 'trading-dark', 'compact')
    await page.getByTestId('order-quantity').fill('0')
    await page.getByTestId('order-buy').click()
    await expect(page.getByText('Quantity must be greater than zero')).toBeVisible()
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--invalid-form--1440x900')

    await boot(page, 'trading-dark', 'compact')
    const handle = page.getByRole('separator', { name: 'Resize watchlist' })
    const box = await handle.boundingBox()
    if (box === null) throw new Error('missing handle')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 90, box.y + box.height / 2, { steps: 8 })
    await page.mouse.up()
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--resized--1440x900')

    await boot(page, 'trading-dark', 'compact')
    await page.getByRole('tab', { name: 'Orders' }).click()
    await page.getByRole('columnheader', { name: 'Price' }).click()
    await page.getByTestId('blotter-grid').getByRole('row').nth(2).click()
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--grid-selected--1440x900')

    await boot(page, 'trading-dark', 'compact', '&empty=1')
    await page.getByRole('tab', { name: 'Positions' }).click()
    await expect(page.getByTestId('positions-grid')).toBeVisible()
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--empty-positions--1440x900')

    await boot(page, 'trading-dark', 'compact')
    await page.getByTestId('watchlist-popover-trigger').click()
    await expect(page.getByTestId('watchlist-popover')).toBeVisible()
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--popover--1440x900')

    await boot(page, 'trading-dark', 'compact')
    await expect(page.getByTestId('stream-toggle')).toHaveText('Pause')
    await page.getByTestId('stream-toggle').click()
    await expect(page.getByTestId('stream-toggle')).toHaveText('Resume')
    await evidence(page, testInfo, 'trading-terminal--trading-dark--compact--paused--1440x900')
    assertDistinctEvidence(testInfo)
  })

  test('captures the company contrast pair', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
    test.setTimeout(120_000)
    await boot(page, 'company', 'comfortable')
    await page.getByTestId('strategy-trigger').click()
    await expect(page.getByTestId('strategy-drawer')).toBeVisible()
    await evidence(page, testInfo, 'trading-terminal--company--comfortable--drawer--1440x900')

    await boot(page, 'company', 'comfortable')
    await page.getByTestId('order-buy').click()
    await expect(page.getByTestId('order-confirm-dialog')).toBeVisible()
    await evidence(page, testInfo, 'trading-terminal--company--comfortable--alert-dialog--1440x900')
    assertDistinctEvidence(testInfo)
  })

  test('captures the domain widget state matrix', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
    test.setTimeout(300_000)

    async function bootWidget(widget: string, state = 'default') {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(`/?static=1&widget=${widget}&state=${state}`)
      await page.getByTestId(`widget-${widget}-probe`).waitFor()
    }

    async function shot(
      prefix: string,
      target?: Locator,
      scrollFirst = true,
      animations: 'allow' | 'disabled' = 'disabled',
      hoverTarget?: Locator,
    ) {
      const name = `trading-terminal--trading-dark--compact--${prefix}--1440x900`
      if (target === undefined) await evidence(page, testInfo, name)
      else await boxEvidence(page, testInfo, name, target, scrollFirst, animations, hoverTarget)
    }

    for (const widget of ['buy-button', 'sell-button'] as const) {
      const testId = `widget-${widget}`
      let defaultBackground = ''
      for (const state of ['default', 'hover', 'focus-visible', 'active', 'disabled', 'loading']) {
        await bootWidget(widget, state)
        const button = page.getByTestId(testId).getByRole('button')
        const background = () => button.evaluate((element) => getComputedStyle(element).backgroundColor)
        if (state === 'default') defaultBackground = await background()
        let hoverBackground = ''
        if (state === 'hover') {
          await button.scrollIntoViewIfNeeded()
          await button.hover()
          await page.waitForTimeout(400)
          hoverBackground = await background()
          expect(hoverBackground, `${widget} hover`).not.toBe(defaultBackground)
          await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          )
        }
        if (state === 'loading') {
          await expect(button.locator('.terminal-button-spinner')).toBeVisible()
        }
        if (state === 'focus-visible') await keyboardFocus(page, button)
        if (state === 'active') {
          const box = await button.boundingBox()
          if (box === null) throw new Error('missing button')
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
          await page.mouse.down()
        }
        if (state === 'hover') {
          await shot(`${testId}--${state}`, page.getByTestId(testId), false, 'allow', button)
        } else {
          await shot(`${testId}--${state}`, page.getByTestId(testId))
        }
        if (state === 'active') await page.mouse.up()
      }
    }

    for (const state of ['default', 'focus-visible', 'invalid', 'disabled']) {
      await bootWidget('price-input', state)
      const container = page.getByTestId('widget-price-input')
      if (state === 'focus-visible') {
        await keyboardFocus(page, page.getByTestId('widget-price-input-control'))
      }
      await shot(`widget-price-input--${state}`, container)
    }

    for (const state of ['positive', 'negative', 'zero', 'muted']) {
      await bootWidget('pnl-cell', state)
      const cell = page.getByTestId('widget-pnl-cell')
      if (state === 'muted') {
        await expect(cell.locator('.terminal-pnl')).toHaveAttribute('data-state', 'muted')
        const mutedColor = await cell
          .locator('.terminal-pnl')
          .evaluate((element) => getComputedStyle(element).color)
        const expected = await page.evaluate(() => {
          const root = document.querySelector('[data-x-theme]')
          if (root === null) return ''
          const probe = document.createElement('span')
          probe.style.color = 'var(--x-muted-foreground)'
          root.append(probe)
          const value = getComputedStyle(probe).color
          probe.remove()
          return value
        })
        expect(mutedColor).toBe(expected)
      }
      await shot(`widget-pnl-cell--${state}`, cell)
    }

    let defaultOrderBookBackground = ''
    for (const state of ['default', 'bid-hover', 'ask-hover', 'live']) {
      await bootWidget('order-book')
      const container = page.getByTestId('widget-order-book')
      const firstRow = page.locator('.terminal-orderbook-row').first()
      if (state === 'default') {
        defaultOrderBookBackground = await firstRow.evaluate(
          (element) => getComputedStyle(element).backgroundColor,
        )
      }
      if (state === 'bid-hover' || state === 'ask-hover') {
        const row = page
          .locator(`.terminal-orderbook-row[data-side="${state === 'bid-hover' ? 'bid' : 'ask'}"]`)
          .first()
        await row.scrollIntoViewIfNeeded()
        await row.hover()
        await page.waitForTimeout(250)
        const hoverBackground = await row.evaluate(
          (element) => getComputedStyle(element).backgroundColor,
        )
        expect(hoverBackground, `${state} row`).not.toBe(defaultOrderBookBackground)
        await page.evaluate(
          () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        )
      }
      if (state === 'live') await page.getByTestId('widget-tick').click()
      await boxEvidence(page, testInfo, `widget-order-book--${state}`, container, !(state === 'bid-hover' || state === 'ask-hover'), state === 'bid-hover' || state === 'ask-hover' ? 'allow' : 'disabled', state === 'bid-hover' || state === 'ask-hover' ? page.locator(`.terminal-orderbook-row[data-side="${state === 'bid-hover' ? 'bid' : 'ask'}"]`).first() : undefined)
    }

    for (const state of ['default', 'invalid', 'submitting', 'success']) {
      await bootWidget('order-entry')
      const container = page.getByTestId('widget-order-entry')
      if (state === 'invalid') {
        await page.getByTestId('order-quantity').fill('0')
        await page.getByTestId('order-buy').click()
        await expect(page.getByText('Quantity must be greater than zero')).toBeVisible()
        await shot('widget-order-entry--invalid', container)
        continue
      }
      if (state === 'submitting' || state === 'success') {
        await page.getByTestId('order-buy').click()
        await page.getByTestId('order-confirm').click()
        if (state === 'submitting') {
          await expect(page.getByTestId('order-confirm')).toHaveAttribute('data-loading', '')
          await shot('widget-order-entry--submitting', container)
          await expect(page.locator('.x-toast')).toBeVisible()
        } else {
          await expect(page.locator('.x-toast')).toContainText('Buy order submitted')
          await shot('widget-order-entry--success')
        }
        continue
      }
      await shot('widget-order-entry--default', container)
    }

    for (const state of ['rows', 'empty', 'selected', 'pnl']) {
      await bootWidget('position-panel', state === 'empty' ? 'empty' : 'default')
      const container = page.getByTestId('widget-position-panel')
      if (state === 'selected') {
        await container.getByRole('row').nth(1).click()
      }
      if (state === 'pnl') {
        await shot('widget-position-panel--pnl', container.locator('.terminal-pnl').first())
      } else {
        await shot(`widget-position-panel--${state}`, container)
      }
    }

    for (const state of ['closed', 'open', 'dirty', 'saved']) {
      await bootWidget('strategy-editor')
      const container = page.getByTestId('widget-strategy-editor')
      if (state === 'closed') {
        await shot('widget-strategy-editor--closed', container)
        continue
      }
      await page.getByTestId('strategy-trigger').click()
      await expect(page.getByTestId('strategy-drawer')).toBeVisible()
      if (state === 'dirty') {
        await page.getByTestId('strategy-name').fill('Momentum v2')
        await shot('widget-strategy-editor--dirty')
      } else if (state === 'saved') {
        await page.getByTestId('strategy-name').fill('Momentum v2')
        await page.getByTestId('strategy-save').click()
        await expect(page.locator('.x-toast')).toContainText('Strategy saved')
        await shot('widget-strategy-editor--saved')
      } else {
        await shot('widget-strategy-editor--open')
      }
    }

    for (const state of ['closed', 'open', 'filter', 'selected', 'empty']) {
      await bootWidget('symbol-picker')
      const input = page.getByTestId('symbol-picker-input')
      const container = page.getByTestId('widget-symbol-picker')
      if (state === 'closed') {
        await shot('widget-symbol-picker--closed', container)
        continue
      }
      await input.click()
      if (state === 'filter' || state === 'empty') await input.fill(state === 'empty' ? 'zzz' : 'nv')
      if (state === 'selected') {
        await input.fill('nv')
        await page.getByRole('option', { name: /NVDA/ }).click()
      }
      await shot(`widget-symbol-picker--${state}`)
    }
    assertDistinctEvidence(testInfo)
  })
})
