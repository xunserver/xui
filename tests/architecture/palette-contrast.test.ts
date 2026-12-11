import { describe, expect, it } from 'vitest'
import { contrastRatio, parseCustomProperties, readCss, resolveToken, themeTokens } from './css-tokens.ts'

const reference = parseCustomProperties(readCss('packages/xui/src/theme/tokens.css'))

const textPairs: Array<[string, string]> = [
  ['--xui-foreground', '--xui-background'],
  ['--xui-foreground', '--xui-surface'],
  ['--xui-foreground', '--xui-surface-raised'],
  ['--xui-muted-foreground', '--xui-background'],
  ['--xui-muted-foreground', '--xui-muted'],
  ['--xui-muted-foreground', '--xui-surface'],
  ['--xui-primary-foreground', '--xui-primary'],
  ['--xui-danger', '--xui-background'],
  ['--xui-danger', '--xui-surface'],
  ['--xui-success', '--xui-background'],
  ['--xui-success', '--xui-surface'],
  ['--xui-warning', '--xui-background'],
  ['--xui-warning', '--xui-surface'],
  ['--xui-info', '--xui-background'],
  ['--xui-info', '--xui-surface'],
]

const uiPairs: Array<[string, string]> = [
  ['--xui-border', '--xui-background'],
  ['--xui-border', '--xui-surface'],
  ['--xui-border-strong', '--xui-background'],
  ['--xui-focus-ring', '--xui-background'],
]

describe.each(['trading-dark', 'trading-light'])('%s palette contrast', (theme) => {
  const tokens = themeTokens(`packages/xui/src/theme/${theme}.css`, `[data-xui-theme='${theme}']`)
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
