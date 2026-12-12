import { describe, expect, it } from 'vitest'
import { contrastRatio, parseCustomProperties, readCss, resolveToken, themeTokens } from './css-tokens.ts'

const reference = parseCustomProperties(readCss('packages/xui/src/theme/tokens.css'))

const textPairs: Array<[string, string]> = [
  ['--x-foreground', '--x-background'],
  ['--x-foreground', '--x-surface'],
  ['--x-foreground', '--x-surface-raised'],
  ['--x-muted-foreground', '--x-background'],
  ['--x-muted-foreground', '--x-muted'],
  ['--x-muted-foreground', '--x-surface'],
  ['--x-primary-foreground', '--x-primary'],
  ['--x-danger', '--x-background'],
  ['--x-danger', '--x-surface'],
  ['--x-success', '--x-background'],
  ['--x-success', '--x-surface'],
  ['--x-warning', '--x-background'],
  ['--x-warning', '--x-surface'],
  ['--x-info', '--x-background'],
  ['--x-info', '--x-surface'],
]

const uiPairs: Array<[string, string]> = [
  ['--x-border', '--x-background'],
  ['--x-border', '--x-surface'],
  ['--x-border-strong', '--x-background'],
  ['--x-focus-ring', '--x-background'],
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
