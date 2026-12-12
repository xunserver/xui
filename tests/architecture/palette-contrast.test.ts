import { describe, expect, it } from 'vitest'
import { contrastRatio, parseCustomProperties, readCss, resolveToken, themeTokens } from './css-tokens.ts'

const reference = parseCustomProperties(readCss('packages/xui/src/theme/tokens.css'))

const textPairs: Array<[string, string]> = [
  ['--x-foreground', '--x-background'],
  ['--x-foreground', '--x-surface'],
  ['--x-foreground', '--x-surface-raised'],
  ['--x-foreground', '--x-surface-sunken'],
  ['--x-foreground', '--x-muted'],
  ['--x-muted-foreground', '--x-background'],
  ['--x-muted-foreground', '--x-surface'],
  ['--x-muted-foreground', '--x-surface-raised'],
  ['--x-muted-foreground', '--x-surface-sunken'],
  ['--x-muted-foreground', '--x-muted'],
  ['--x-primary-foreground', '--x-primary'],
  ['--x-danger', '--x-background'],
  ['--x-danger', '--x-surface'],
  ['--x-danger', '--x-surface-raised'],
  ['--x-danger', '--x-surface-sunken'],
  ['--x-success', '--x-background'],
  ['--x-success', '--x-surface'],
  ['--x-success', '--x-surface-raised'],
  ['--x-success', '--x-surface-sunken'],
  ['--x-warning', '--x-background'],
  ['--x-warning', '--x-surface'],
  ['--x-warning', '--x-surface-raised'],
  ['--x-warning', '--x-surface-sunken'],
  ['--x-info', '--x-background'],
  ['--x-info', '--x-surface'],
  ['--x-info', '--x-surface-raised'],
  ['--x-info', '--x-surface-sunken'],
]

const uiPairs: Array<[string, string]> = [
  ['--x-border', '--x-background'],
  ['--x-border', '--x-surface'],
  ['--x-border', '--x-surface-raised'],
  ['--x-border', '--x-surface-sunken'],
  ['--x-border', '--x-muted'],
  ['--x-border-strong', '--x-background'],
  ['--x-border-strong', '--x-surface'],
  ['--x-border-strong', '--x-surface-raised'],
  ['--x-focus-ring', '--x-background'],
  ['--x-focus-ring', '--x-surface'],
  ['--x-focus-ring', '--x-surface-raised'],
  ['--x-focus-ring', '--x-surface-sunken'],
  ['--x-focus-ring', '--x-muted'],
]

describe.each(['trading-dark', 'trading-light'])('%s palette contrast', (theme) => {
  const tokens = themeTokens(`packages/xui/src/theme/${theme}.css`, `[data-x-theme='${theme}']`)
  const value = (name: string) => resolveToken(name, tokens, reference)

  it.each(textPairs)('%s on %s meets WCAG AA text contrast', (foreground, background) => {
    expect(contrastRatio(value(foreground), value(background))).toBeGreaterThanOrEqual(4.5)
  })

  it.each(uiPairs)('%s on %s meets WCAG non-text contrast', (foreground, background) => {
    expect(contrastRatio(value(foreground), value(background))).toBeGreaterThanOrEqual(3)
  })
})

describe('palette ADR', () => {
  it('records the normative trading-dark / trading-light decision', () => {
    const adr = readCss('docs/adr/DS-001-trading-palette.md')
    expect(adr).toContain('DS-001')
    expect(adr).toContain('trading-dark')
    expect(adr).toContain('trading-light')
    expect(adr).toMatch(/4\.5:1/)
  })
})
