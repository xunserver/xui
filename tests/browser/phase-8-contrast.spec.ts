import { expect, test, type Locator, type Page } from '@playwright/test'

type Rgba = [number, number, number, number]

const THEMES = ['trading-dark', 'trading-light', 'company'] as const

function parseColor(value: string): Rgba {
  const match = /rgba?\(([^)]+)\)/.exec(value)
  if (match === null) return [0, 0, 0, 0]
  const parts = (match[1] ?? '').split(',').map((part) => Number(part.trim()))
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1]
}

function mix(foreground: Rgba, background: Rgba, alpha: number): Rgba {
  return [
    foreground[0] * alpha + background[0] * (1 - alpha),
    foreground[1] * alpha + background[1] * (1 - alpha),
    foreground[2] * alpha + background[2] * (1 - alpha),
    1,
  ]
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

async function readContrast(locator: Locator): Promise<number> {
  const colors = await locator.evaluate((element) => {
    const parse = (value: string) => {
      const match = /rgba?\(([^)]+)\)/.exec(value)
      if (match === null) return [0, 0, 0, 0] as const
      const parts = (match[1] ?? '').split(',').map((part) => Number(part.trim()))
      return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1] as const
    }
    const opaque = (value: string) => (parse(value)[3] ?? 0) > 0.01
    let parentBackground = 'rgb(0, 0, 0)'
    let node: Element | null = element.parentElement
    while (node !== null) {
      const background = getComputedStyle(node).backgroundColor
      if (opaque(background)) {
        parentBackground = background
        break
      }
      node = node.parentElement
    }
    const style = getComputedStyle(element)
    return {
      foreground: style.color,
      elementBackground: style.backgroundColor,
      parentBackground,
      opacity: Number(style.opacity),
    }
  })
  const foreground = parseColor(colors.foreground)
  const parent = parseColor(colors.parentBackground)
  const element = parseColor(colors.elementBackground)
  const background = element[3] > 0.01 ? element : parent
  const effectiveForeground = mix(foreground, parent, colors.opacity)
  const effectiveBackground = mix(background, parent, colors.opacity)
  return contrast(effectiveForeground, effectiveBackground)
}

async function open(page: Page, component: string, theme: string, state = 'default') {
  await page.goto(`/?component=${component}&theme=${theme}&density=comfortable&state=${state}`)
  await page
    .locator('[data-testid="phase6-probe"], [data-testid="phase7-probe"]')
    .first()
    .waitFor()
}

async function keyboardFocus(page: Page, target: Locator): Promise<void> {
  await page.mouse.click(1, 1)
  for (let index = 0; index < 60; index += 1) {
    await page.keyboard.press('Tab')
    if (await target.evaluate((element) => element === document.activeElement)) {
      expect(await target.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      return
    }
  }
  throw new Error('keyboardFocus: target was not reached by Tab')
}

async function pressAndRead(page: Page, target: Locator): Promise<number> {
  const box = await target.boundingBox()
  if (box === null) throw new Error('missing target box')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  try {
    return await readContrast(target)
  } finally {
    await page.mouse.up()
  }
}

test.describe('Phase 8 interactive contrast', () => {
  for (const theme of THEMES) {
    test(`toolbar states meet text contrast (${theme})`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'visual-theme', 'runs on visual-theme')
      await open(page, 'toolbar', theme)
      const toolbar = page.getByTestId('p6-toolbar')
      const item = toolbar.locator('.xui-toolbar-item').first()
      expect(await readContrast(item), `${theme} toolbar default`).toBeGreaterThanOrEqual(4.5)
      await item.hover()
      expect(await readContrast(item), `${theme} toolbar hover`).toBeGreaterThanOrEqual(4.5)
      expect(await pressAndRead(page, item), `${theme} toolbar active`).toBeGreaterThanOrEqual(4.5)
      await keyboardFocus(page, item)
      expect(await readContrast(item), `${theme} toolbar focus-visible`).toBeGreaterThanOrEqual(4.5)
      const disabled = toolbar.locator('.xui-toolbar-item[data-disabled]').first()
      expect(await readContrast(disabled), `${theme} toolbar disabled`).toBeGreaterThanOrEqual(3)
    })

    test(`pagination states meet text contrast (${theme})`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'visual-theme', 'runs on visual-theme')
      await open(page, 'pagination', theme)
      const link = page.locator('.xui-pagination-link').nth(1)
      expect(await readContrast(link), `${theme} pagination default`).toBeGreaterThanOrEqual(4.5)
      await link.hover()
      expect(await readContrast(link), `${theme} pagination hover`).toBeGreaterThanOrEqual(4.5)
      expect(await pressAndRead(page, link), `${theme} pagination active`).toBeGreaterThanOrEqual(4.5)
      await keyboardFocus(page, link)
      expect(await readContrast(link), `${theme} pagination focus-visible`).toBeGreaterThanOrEqual(
        4.5,
      )
      await open(page, 'pagination', theme, 'first')
      const disabled = page.locator('.xui-pagination-link[data-disabled]').first()
      expect(await readContrast(disabled), `${theme} pagination disabled`).toBeGreaterThanOrEqual(3)
    })
  }
})
