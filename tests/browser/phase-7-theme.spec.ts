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
  portal = false,
): Promise<void> {
  const params = new URLSearchParams({ component, theme, density, state })
  if (portal) params.set('portal', '1')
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
      ;(element.parentElement ?? element).appendChild(probe)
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

async function readStyle(
  locator: Locator,
  pseudo: string,
  property: string,
  token: string,
): Promise<{ actual: string; expected: string }> {
  return locator.evaluate(
    (element, args) => {
      const probe = document.createElement('div')
      probe.style.position = 'absolute'
      probe.style.visibility = 'hidden'
      ;(element.parentElement ?? element).appendChild(probe)
      probe.style.color = `var(${args.token})`
      probe.style.backgroundColor = `var(${args.token})`
      const probeStyle = getComputedStyle(probe)
      const expected = args.property.includes('background')
        ? probeStyle.backgroundColor
        : probeStyle.color
      const style = getComputedStyle(element, args.pseudo === '' ? undefined : args.pseudo)
      const actual = style.getPropertyValue(args.property)
      probe.remove()
      return { actual, expected }
    },
    { pseudo, property, token },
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
          page.locator('.x-badge').first(),
          '--x-muted',
          '--x-border',
          '--x-control-height-xs',
          'borderTopColor',
          'height',
        )
        expect(badge.background).toBe(badge.expectedBackground)
        expect(badge.border).toBe(badge.expectedBorder)
        // Badge size is fixed at 20px and independent of density.
        expect(badge.minHeight).toBe('20px')

        await open(page, 'pagination', theme, density)
        const link = await readColor(
          page.locator('.x-pagination-link').nth(1),
          '--x-surface',
          '--x-border',
          '--x-control-height-md',
          'borderTopColor',
          'height',
        )
        expect(link.background).toBe('rgba(0, 0, 0, 0)')
        expect(link.border).toBe('rgba(0, 0, 0, 0)')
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
          page.locator('.x-alert'),
          '--x-surface',
          '--x-border',
          '--x-control-height-sm',
        )
        expect(alert.background).toBe(alert.expectedBackground)
        expect(alert.border).toBe(alert.expectedBorder)
        const alertAccent = await readColor(
          page.locator('.x-alert'),
          '--x-surface',
          '--x-danger',
          '--x-control-height-sm',
          'borderInlineStartColor',
        )
        expect(alertAccent.border).toBe(alertAccent.expectedBorder)

        await open(page, 'toast', theme, density, 'open')
        const toast = await readColor(
          page.locator('.x-toast'),
          '--x-surface-raised',
          '--x-border',
          '--x-control-height-sm',
        )
        expect(toast.background).toBe(toast.expectedBackground)
        expect(toast.border).toBe(toast.expectedBorder)
        const toastAccent = await readColor(
          page.locator('.x-toast'),
          '--x-surface-raised',
          '--x-success',
          '--x-control-height-sm',
          'borderInlineStartColor',
        )
        expect(toastAccent.border).toBe(toastAccent.expectedBorder)

        await open(page, 'card', theme, density)
        const card = await readColor(
          page.locator('.x-card'),
          '--x-surface',
          '--x-divider',
          '--x-control-height-sm',
        )
        expect(card.background).toBe(card.expectedBackground)
        expect(card.border).toBe(card.expectedBorder)
      }
    }
  })

  test('Toast portal carries the captured theme/density scope', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'toast', theme, density, 'open', true)
        const toast = page.locator('.x-toast')
        const colors = await readColor(
          toast,
          '--x-surface-raised',
          '--x-border',
          '--x-control-height-sm',
        )
        expect(colors.background).toBe(colors.expectedBackground)
        expect(colors.border).toBe(colors.expectedBorder)
        const accent = await readColor(
          toast,
          '--x-surface-raised',
          '--x-success',
          '--x-control-height-sm',
          'borderInlineStartColor',
        )
        expect(accent.border).toBe(accent.expectedBorder)
        const scope = await toast.evaluate((element) => ({
          theme: element.closest('[data-x-theme]')?.getAttribute('data-x-theme'),
          density: element.closest('[data-x-density]')?.getAttribute('data-x-density'),
        }))
        expect(scope.theme).toBe(theme)
        expect(scope.density).toBe(density)
      }
    }
  })

  test('token-only components resolve their surfaces and text colors', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      await open(page, 'progress', theme, 'compact')
      const track = await readStyle(
        page.locator('progress.x-progress'),
        '::-webkit-progress-bar',
        'background-color',
        '--x-muted',
      )
      expect(track.actual).toBe(track.expected)
      const bar = await page.locator('progress.x-progress').evaluate((element) => {
        const probe = document.createElement('div')
        probe.style.position = 'absolute'
        probe.style.visibility = 'hidden'
        ;(element.parentElement ?? element).appendChild(probe)
        probe.style.color = getComputedStyle(element).getPropertyValue('--progress-bar')
        const actual = getComputedStyle(probe).color
        probe.style.color = 'var(--x-primary)'
        const expected = getComputedStyle(probe).color
        probe.remove()
        return { actual, expected }
      })
      expect(bar.actual).toBe(bar.expected)

      await open(page, 'skeleton', theme, 'compact')
      const skeleton = await readStyle(
        page.locator('.x-skeleton').first(),
        '',
        'background-color',
        '--x-muted',
      )
      expect(skeleton.actual).toBe(skeleton.expected)

      await open(page, 'empty-state', theme, 'compact')
      const empty = await readStyle(
        page.locator('.x-empty-state'),
        '',
        'color',
        '--x-muted-foreground',
      )
      expect(empty.actual).toBe(empty.expected)
      const emptyTitle = await readStyle(
        page.locator('.x-empty-state-title'),
        '',
        'color',
        '--x-foreground',
      )
      expect(emptyTitle.actual).toBe(emptyTitle.expected)

      await open(page, 'avatar', theme, 'compact')
      const avatar = await readStyle(
        page.locator('.x-avatar').first(),
        '',
        'background-color',
        '--x-muted',
      )
      expect(avatar.actual).toBe(avatar.expected)

      await open(page, 'kbd', theme, 'compact')
      const kbd = await readStyle(
        page.locator('.x-kbd').first(),
        '',
        'background-color',
        '--x-muted',
      )
      expect(kbd.actual).toBe(kbd.expected)
      const kbdBorder = await readStyle(
        page.locator('.x-kbd').first(),
        '',
        'border-top-color',
        '--x-border',
      )
      expect(kbdBorder.actual).toBe(kbdBorder.expected)

      await open(page, 'separator', theme, 'compact')
      const separator = await readStyle(
        page.locator('hr.x-separator'),
        '',
        'background-color',
        '--x-divider',
      )
      expect(separator.actual).toBe(separator.expected)

      await open(page, 'description-list', theme, 'compact')
      const term = await readStyle(
        page.locator('.x-description-list-term').first(),
        '',
        'color',
        '--x-muted-foreground',
      )
      expect(term.actual).toBe(term.expected)
      const description = await readStyle(
        page.locator('.x-description-list-description').first(),
        '',
        'color',
        '--x-foreground',
      )
      expect(description.actual).toBe(description.expected)

      await open(page, 'breadcrumb', theme, 'compact')
      const current = await readStyle(
        page.locator('.x-breadcrumb-page'),
        '',
        'color',
        '--x-foreground',
      )
      expect(current.actual).toBe(current.expected)
    }
  })

  test('Spinner density does not apply (fixed geometry)', async ({ page }, testInfo) => {
    const themes = PROJECT_THEMES[testInfo.project.name] ?? []
    test.skip(themes.length === 0, `no theme matrix for ${testInfo.project.name}`)
    for (const theme of themes) {
      for (const density of DENSITIES) {
        await open(page, 'spinner', theme, density)
        const width = await page
          .locator('.x-spinner-indicator')
          .evaluate((element) => getComputedStyle(element).width)
        expect(width).toBe('16px')
      }
    }
  })
})
