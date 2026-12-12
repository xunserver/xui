import { expect, test, type Page } from '@playwright/test'

const PROJECT_THEMES: Record<string, readonly string[]> = {
  'visual-theme': ['trading-dark', 'trading-light', 'company'],
  'vite-react': ['trading-dark', 'trading-light'],
}
const DENSITIES = ['compact', 'default', 'comfortable'] as const

async function open(page: Page, component: string, theme: string, density: string): Promise<void> {
  const params = new URLSearchParams({ component, theme, density })
  await page.goto(`/?${params.toString()}`)
  // The mouse may still sit over the previous page's handle; move it away so
  // the base state is not hovered.
  await page.mouse.move(1, 1)
  await page.locator('[data-testid="phase6-probe"]').waitFor()
}

interface ElementColors {
  background: string
  expectedBackground: string
  border: string
  expectedBorder: string
  minHeight: string
  expectedMinHeight: string
  theme: string | null
  density: string | null
}

async function readColors(
  locator: import('@playwright/test').Locator,
  backgroundToken: string,
  borderToken: string,
  heightToken: string,
): Promise<ElementColors> {
  return locator.evaluate(
    (element, tokens) => {
      const style = getComputedStyle(element)
      const themeScope = element.closest('[data-x-theme]')
      const densityScope = element.closest('[data-x-density]')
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
        border: style.borderTopColor,
        expectedBorder: color(tokens.borderToken),
        minHeight: style.minHeight,
        expectedMinHeight: height(tokens.heightToken),
        theme: themeScope?.getAttribute('data-x-theme') ?? null,
        density: densityScope?.getAttribute('data-x-density') ?? null,
      }
      probe.remove()
      return result
    },
    { backgroundToken, borderToken, heightToken },
  )
}

test.describe('Phase 6 computed theme and density', () => {
  test('Toolbar resolves surface/border and density-scaled min-height', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'toolbar', theme, density)
        const toolbar = page.locator('.x-toolbar')
        await expect(toolbar).toBeVisible()
        const result = await readColors(
          toolbar,
          '--x-surface',
          '--x-border',
          '--x-control-height-lg',
        )
        expect(result.theme).toBe(theme)
        expect(result.density).toBe(density)
        expect(result.background).toBe(result.expectedBackground)
        expect(result.border).toBe(result.expectedBorder)
        expect(result.minHeight).toBe(result.expectedMinHeight)
      }
    }
  })

  test('Panel resolves surface/border/header tokens and density-scaled header', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'panel', theme, density)
        const panel = await readColors(
          page.locator('.x-panel'),
          '--x-surface',
          '--x-border',
          '--x-control-height-lg',
        )
        expect(panel.theme).toBe(theme)
        expect(panel.density).toBe(density)
        expect(panel.background).toBe(panel.expectedBackground)
        expect(panel.border).toBe(panel.expectedBorder)

        const header = await readColors(
          page.locator('.x-panel-header'),
          '--x-surface-raised',
          '--x-border',
          '--x-control-height-lg',
        )
        expect(header.background).toBe(header.expectedBackground)
        expect(header.minHeight).toBe(header.expectedMinHeight)
      }
    }
  })

  test('Table header resolves raised surface and density-scaled height', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'table', theme, density)
        const head = page.locator('.x-table-header .x-table-head').first()
        await expect(head).toBeVisible()
        const style = await head.evaluate((element) => {
          const computed = getComputedStyle(element)
          const probe = document.createElement('div')
          probe.style.position = 'absolute'
          probe.style.visibility = 'hidden'
          element.appendChild(probe)
          probe.style.backgroundColor = 'var(--x-surface-raised)'
          const background = getComputedStyle(probe).backgroundColor
          probe.style.backgroundColor = ''
          probe.style.height = 'var(--x-control-height-sm)'
          const height = getComputedStyle(probe).height
          probe.remove()
          return {
            background: computed.backgroundColor,
            expectedBackground: background,
            height: computed.height,
            expectedHeight: height,
          }
        })
        expect(style.background).toBe(style.expectedBackground)
        expect(style.height).toBe(style.expectedHeight)
      }
    }
  })

  test('Resizable handle uses border/focus tokens and density does not apply', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'resizable', theme, density)
        const handle = page.locator('[data-testid="p6-resizable-handle"]')
        await expect(handle).toBeVisible()
        const base = await handle.evaluate((element) => {
          const computed = getComputedStyle(element)
          const probe = document.createElement('div')
          probe.style.position = 'absolute'
          probe.style.visibility = 'hidden'
          element.appendChild(probe)
          probe.style.backgroundColor = 'var(--x-border)'
          const border = getComputedStyle(probe).backgroundColor
          probe.remove()
          return {
            background: computed.backgroundColor,
            expectedBackground: border,
            width: computed.width,
          }
        })
        expect(base.background).toBe(base.expectedBackground)
        // Density is N/A for Resizable: the handle stays a 1px line.
        expect(base.width).toBe('1px')

        await handle.hover()
        const hover = await handle.evaluate((element) => {
          const computed = getComputedStyle(element)
          const probe = document.createElement('div')
          probe.style.position = 'absolute'
          probe.style.visibility = 'hidden'
          element.appendChild(probe)
          probe.style.backgroundColor = 'var(--x-focus-ring)'
          const focus = getComputedStyle(probe).backgroundColor
          probe.remove()
          return { background: computed.backgroundColor, expected: focus }
        })
        expect(hover.background).toBe(hover.expected)
      }
    }
  })
})
