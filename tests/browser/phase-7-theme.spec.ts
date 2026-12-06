import { expect, test, type Locator, type Page } from '@playwright/test'

const PROJECT_THEMES: Record<string, readonly string[]> = {
  'visual-theme': ['trading-dark', 'trading-light', 'company'],
  'vite-react': ['trading-dark', 'trading-light'],
}
const DENSITIES = ['compact', 'default', 'comfortable'] as const

async function open(
  page: Page,
  component: string,
  theme: string,
  density: string,
  state = 'default',
): Promise<void> {
  const params = new URLSearchParams({ component, theme, density, state })
  await page.goto(`/?${params.toString()}`)
  await page.mouse.move(1, 1)
  await page.locator('[data-testid="phase7-probe"]').waitFor()
}

interface ColorResult {
  background: string
  expectedBackground: string
  border: string
  expectedBorder: string
  minHeight: string
  expectedMinHeight: string
}

async function readColor(
  locator: Locator,
  backgroundToken: string,
  borderToken: string,
  heightToken: string,
  borderProperty: 'borderTopColor' | 'borderInlineStartColor' = 'borderTopColor',
  heightProperty: 'minHeight' | 'height' = 'minHeight',
): Promise<ColorResult> {
  return locator.evaluate(
    (element, tokens) => {
      const style = getComputedStyle(element)
      const probe = document.createElement('div')
      probe.style.position = 'absolute'
      probe.style.visibility = 'hidden'
      element.appendChild(probe)
      const color = (name: string) => {
        probe.style.backgroundColor = `var(${name})`
        return getComputedStyle(probe).backgroundColor
      }
      const height = (name: string) => {
        probe.style.height = `var(${name})`
        return getComputedStyle(probe).height
      }
      const result = {
        background: style.backgroundColor,
        expectedBackground: color(tokens.backgroundToken),
        border:
          tokens.borderProperty === 'borderInlineStartColor'
            ? style.borderInlineStartColor
            : style.borderTopColor,
        expectedBorder: color(tokens.borderToken),
        minHeight: tokens.heightProperty === 'height' ? style.height : style.minHeight,
        expectedMinHeight: height(tokens.heightToken),
      }
      probe.remove()
      return result
    },
    { backgroundToken, borderToken, heightToken, borderProperty, heightProperty },
  )
}

test.describe('Phase 7 computed theme and density', () => {
  test('Badge and Pagination follow density and semantic tokens', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'badge', theme, density)
        const badge = await readColor(
          page.locator('.xui-badge').first(),
          '--xui-muted',
          '--xui-border',
          '--xui-control-height-xs',
        )
        expect(badge.background).toBe(badge.expectedBackground)
        expect(badge.border).toBe(badge.expectedBorder)
        expect(badge.minHeight).toBe(badge.expectedMinHeight)

        await open(page, 'pagination', theme, density)
        const link = await readColor(
          page.locator('.xui-pagination-link').nth(1),
          '--xui-surface-raised',
          '--xui-border',
          '--xui-control-height-sm',
          'borderTopColor',
          'height',
        )
        expect(link.background).toBe(link.expectedBackground)
        expect(link.border).toBe(link.expectedBorder)
        expect(link.minHeight).toBe(link.expectedMinHeight)
      }
    }
  })

  test('Alert, Toast, and Card resolve semantic surfaces and tones', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'alert', theme, density)
        const alert = await readColor(
          page.locator('.xui-alert'),
          '--xui-surface',
          '--xui-danger',
          '--xui-control-height-sm',
          'borderInlineStartColor',
        )
        expect(alert.background).toBe(alert.expectedBackground)
        expect(alert.border).toBe(alert.expectedBorder)

        await open(page, 'toast', theme, density, 'open')
        const toast = await readColor(
          page.locator('.xui-toast'),
          '--xui-surface-raised',
          '--xui-success',
          '--xui-control-height-sm',
        )
        expect(toast.background).toBe(toast.expectedBackground)
        expect(toast.border).toBe(toast.expectedBorder)

        await open(page, 'card', theme, density)
        const card = await readColor(
          page.locator('.xui-card'),
          '--xui-surface',
          '--xui-border',
          '--xui-control-height-sm',
        )
        expect(card.background).toBe(card.expectedBackground)
        expect(card.border).toBe(card.expectedBorder)
      }
    }
  })

  test('Spinner density does not apply (fixed geometry)', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'spinner', theme, density)
        const width = await page
          .locator('.xui-spinner-indicator')
          .evaluate((element) => getComputedStyle(element).width)
        expect(width).toBe('16px')
      }
    }
  })
})
