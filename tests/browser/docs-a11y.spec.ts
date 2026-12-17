import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

type Rgba = [number, number, number, number]

const THEMES = ['trading-dark', 'trading-light'] as const
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'components index', path: '/components/' },
  { name: 'button', path: '/components/button/' },
  { name: 'field', path: '/components/field/' },
  { name: 'dialog', path: '/components/dialog/' },
  { name: 'installation guide', path: '/guides/installation/' },
  { name: 'en home', path: '/en/' },
  { name: 'en components index', path: '/en/components/' },
  { name: 'en button', path: '/en/components/button/' },
  { name: 'en field', path: '/en/components/field/' },
  { name: 'en dialog', path: '/en/components/dialog/' },
  { name: 'en installation guide', path: '/en/guides/installation/' },
] as const

async function openTheme(page: Page, path: string, theme: (typeof THEMES)[number]) {
  await page.addInitScript((value) => {
    window.localStorage.setItem('x-docs-theme', value)
  }, theme)
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', theme)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

function parseColor(value: string): Rgba {
  const srgb = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value)
  if (srgb !== null) {
    return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255, 1]
  }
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

for (const theme of THEMES) {
  for (const pageInfo of PAGES) {
    test(`axe: docs ${pageInfo.name} (${theme})`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'docs', 'runs on docs')
      await openTheme(page, pageInfo.path, theme)
      if (pageInfo.name.endsWith('dialog')) {
        await page
          .getByTestId('docs-example-dialog-basic')
          .getByRole('button', { name: 'Edit trade' })
          .click()
        await expect(page.getByRole('dialog')).toBeVisible()
      }
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(
        results.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          targets: violation.nodes.map((node) => node.target),
        })),
      ).toEqual([])
    })
  }

  test(`docs chrome text meets 4.5:1 contrast (${theme})`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'docs', 'runs on docs')
    await openTheme(page, '/', theme)
    for (const selector of ['.docs-brand', '.docs-header-link', '.docs-lede', '.docs-footer a']) {
      const target = page.locator(selector).first()
      await expect(target, selector).toBeVisible()
      expect(await readContrast(target), `${theme} ${selector}`).toBeGreaterThanOrEqual(4.5)
    }

    const code = page.locator('.docs-prose pre code').first()
    await expect(code).toBeVisible()
    expect(await readContrast(code), `${theme} code block`).toBeGreaterThanOrEqual(4.5)

    const demo = page.locator('.docs-home-demo')
    const email = demo.getByRole('textbox')
    const save = demo.getByRole('button', { name: '保存更改' })
    expect(await readContrast(save), `${theme} primary button`).toBeGreaterThanOrEqual(4.5)
    await save.hover()
    await save.evaluate(async (element) => {
      await Promise.all(element.getAnimations().map((animation) => animation.finished))
    })
    expect(await readContrast(save), `${theme} hovered primary button`).toBeGreaterThanOrEqual(4.5)
    await email.press('Enter')
    const error = demo.locator('.x-field-error')
    await expect(error).toBeVisible()
    expect(await readContrast(error), `${theme} error text`).toBeGreaterThanOrEqual(4.5)
    await email.fill('dev@example.com')
    await email.press('Enter')
    const success = demo.getByRole('status')
    await expect(success).toHaveText('已在此示例中保存。')
    expect(await readContrast(success), `${theme} success text`).toBeGreaterThanOrEqual(4.5)

    await openTheme(page, '/components/button/', theme)
    const navLink = page.locator('.docs-nav a').first()
    await expect(navLink).toBeVisible()
    expect(await readContrast(navLink), `${theme} nav link`).toBeGreaterThanOrEqual(4.5)
    const tableHeader = page.locator('thead th').first()
    await expect(tableHeader).toBeVisible()
    expect(await readContrast(tableHeader), `${theme} table header`).toBeGreaterThanOrEqual(4.5)
  })
}

test('docs chrome keyboard focus-visible reaches the skip link and nav links', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'docs', 'runs on docs')
  await openTheme(page, '/components/button/', 'trading-dark')

  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: '跳到正文' })
  await expect(skip).toBeFocused()
  expect(await skip.evaluate((element) => element.matches(':focus-visible'))).toBe(true)

  let navFocused = false
  for (let index = 0; index < 40; index += 1) {
    await page.keyboard.press('Tab')
    const focusedNav = await page.evaluate(() => {
      const active = document.activeElement
      if (active === null) return null
      if (!(active instanceof HTMLAnchorElement)) return null
      return active.closest('.docs-nav') !== null ? active.textContent : null
    })
    if (focusedNav !== null) {
      navFocused = true
      const focused = page.locator('.docs-nav a:focus')
      expect(await focused.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      break
    }
  }
  expect(navFocused, 'Tab reaches a navigation link').toBe(true)
})

test('docs theme toggle exposes exactly two official states', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'docs', 'runs on docs')
  await openTheme(page, '/', 'trading-dark')
  const toggle = page.getByTestId('docs-theme-toggle')
  await expect(toggle).toHaveText('浅色主题')
  await toggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
  await expect(toggle).toHaveText('深色主题')
  await toggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
  await expect(toggle).toHaveText('浅色主题')

  await openTheme(page, '/en/', 'trading-dark')
  await expect(toggle).toHaveText('Light theme')
})
