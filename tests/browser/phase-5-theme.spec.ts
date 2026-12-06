import { expect, test, type Locator, type Page } from '@playwright/test'

interface PortaledComponent {
  key: string
  selector: string
  backgroundToken: string
  borderToken: string
  borderProperty: 'borderTopColor' | 'borderLeftColor'
  hasRadius: boolean
}

const THEME_COLORS: Record<string, Record<string, string>> = {
  company: {
    '--xui-surface': 'rgb(255, 255, 255)',
    '--xui-surface-raised': 'rgb(255, 255, 255)',
    '--xui-foreground': 'rgb(4, 47, 46)',
    '--xui-border': 'rgb(15, 118, 110)',
    '--xui-border-strong': 'rgb(19, 78, 74)',
  },
  'trading-light': {
    '--xui-surface': 'rgb(255, 255, 255)',
    '--xui-surface-raised': 'rgb(255, 255, 255)',
    '--xui-foreground': 'rgb(11, 15, 20)',
    '--xui-border': 'rgb(123, 138, 153)',
    '--xui-border-strong': 'rgb(101, 116, 130)',
  },
}

const COMPONENTS: PortaledComponent[] = [
  {
    key: 'tooltip',
    selector: '.xui-tooltip-content',
    backgroundToken: '--xui-foreground',
    borderToken: '--xui-border-strong',
    borderProperty: 'borderTopColor',
    hasRadius: true,
  },
  {
    key: 'dropdown-menu',
    selector: '.xui-menu-content',
    backgroundToken: '--xui-surface-raised',
    borderToken: '--xui-border',
    borderProperty: 'borderTopColor',
    hasRadius: true,
  },
  {
    key: 'context-menu',
    selector: '.xui-menu-content',
    backgroundToken: '--xui-surface-raised',
    borderToken: '--xui-border',
    borderProperty: 'borderTopColor',
    hasRadius: true,
  },
  {
    key: 'alert-dialog',
    selector: '.xui-alert-dialog-content',
    backgroundToken: '--xui-surface-raised',
    borderToken: '--xui-border',
    borderProperty: 'borderTopColor',
    hasRadius: true,
  },
  {
    key: 'drawer',
    selector: '.xui-drawer-content',
    backgroundToken: '--xui-surface',
    borderToken: '--xui-border',
    borderProperty: 'borderLeftColor',
    hasRadius: false,
  },
]

async function openComponent(
  page: Page,
  component: string,
  theme: string,
  density: string,
): Promise<void> {
  const params = new URLSearchParams({ component, theme, density, state: 'open' })
  await page.goto(`/?${params.toString()}`)
  await page.getByTestId('phase5-probe').waitFor()
}

async function readStyle(
  locator: Locator,
  backgroundToken: string,
  borderToken: string,
  borderProperty: 'borderTopColor' | 'borderLeftColor',
) {
  return locator.evaluate(
    (element, tokens) => {
      const themeScope = element.closest('[data-xui-theme]')
      const densityScope = element.closest('[data-xui-density]')
      const style = getComputedStyle(element)
      const probe = document.createElement('div')
      probe.style.position = 'absolute'
      probe.style.width = '0'
      probe.style.height = '0'
      element.appendChild(probe)
      const resolve = (name: string) => {
        probe.style.backgroundColor = `var(${name})`
        return getComputedStyle(probe).backgroundColor
      }
      const expectedBackground = resolve(tokens.backgroundToken)
      const expectedBorder = resolve(tokens.borderToken)
      const borderColor =
        tokens.borderProperty === 'borderTopColor' ? style.borderTopColor : style.borderLeftColor
      const result = {
        theme: themeScope?.getAttribute('data-xui-theme') ?? null,
        density: densityScope?.getAttribute('data-xui-density') ?? null,
        background: style.backgroundColor,
        expectedBackground,
        borderColor,
        expectedBorder,
        radius: Number.parseFloat(style.borderTopLeftRadius),
        shadow: style.boxShadow,
      }
      probe.remove()
      return result
    },
    { backgroundToken, borderToken, borderProperty },
  )
}

for (const scenario of [
  { project: 'company-theme', theme: 'company', density: 'comfortable' },
  { project: 'vite-react', theme: 'trading-light', density: 'comfortable' },
] as const) {
  test(`portaled overlays keep the nearest ${scenario.theme} theme and density`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== scenario.project, `runs on ${scenario.project}`)
    test.setTimeout(120_000)

    for (const component of COMPONENTS) {
      await openComponent(page, component.key, scenario.theme, scenario.density)
      const content = page.locator(component.selector)
      await expect(content).toBeVisible()
      const result = await readStyle(
        content,
        component.backgroundToken,
        component.borderToken,
        component.borderProperty,
      )
      expect(result.theme, component.key).toBe(scenario.theme)
      expect(result.density, component.key).toBe(scenario.density)
      // Anchor to known theme colors first, then to the scope's resolved token.
      expect(result.expectedBackground, `${component.key} ${component.backgroundToken}`).toBe(
        THEME_COLORS[scenario.theme]?.[component.backgroundToken],
      )
      expect(result.expectedBorder, `${component.key} ${component.borderToken}`).toBe(
        THEME_COLORS[scenario.theme]?.[component.borderToken],
      )
      expect(result.background, component.key).toBe(result.expectedBackground)
      expect(result.borderColor, component.key).toBe(result.expectedBorder)
      if (component.hasRadius) {
        expect(result.radius, component.key).toBeGreaterThan(0)
      } else {
        expect(result.radius, component.key).toBe(0)
      }
      expect(result.shadow, component.key).not.toBe('none')
    }
  })
}
