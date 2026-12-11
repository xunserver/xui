import { describe, expect, it } from 'vitest'
import { readCss, stripCssComments, themeTokens } from './css-tokens.ts'

const required = [
  '--xui-background',
  '--xui-foreground',
  '--xui-surface',
  '--xui-surface-raised',
  '--xui-surface-sunken',
  '--xui-muted',
  '--xui-muted-foreground',
  '--xui-border',
  '--xui-border-strong',
  '--xui-primary',
  '--xui-primary-foreground',
  '--xui-danger',
  '--xui-success',
  '--xui-warning',
  '--xui-info',
  '--xui-focus-ring',
  '--xui-shadow-floating',
  '--xui-shadow-modal',
  '--xui-radius-control',
  '--xui-radius-surface',
  '--xui-radius-overlay',
]

describe.each([
  ['trading-dark', 'dark'],
  ['trading-light', 'light'],
])('%s theme', (theme, colorScheme) => {
  const css = readCss(`packages/xui/src/theme/${theme}.css`)
  const tokens = themeTokens(`packages/xui/src/theme/${theme}.css`, `[data-xui-theme='${theme}']`)

  it('defines the complete semantic token contract', () => {
    for (const name of required) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('maps semantic values through reference tokens', () => {
    expect(tokens.get('--xui-background')).toMatch(/^var\(--xui-/)
    expect(tokens.get('--xui-foreground')).toMatch(/^var\(--xui-/)
  })

  it('sets color-scheme and imports shared tokens', () => {
    expect(css).toContain('@import "./tokens.css";')
    expect(stripCssComments(css)).toContain(`color-scheme: ${colorScheme};`)
  })

  it('does not use !important or global element styling', () => {
    const clean = stripCssComments(css)
    expect(clean).not.toContain('!important')
    expect(clean).not.toMatch(/(^|\})\s*(body|button|input|table|\*)\s*\{/m)
  })
})

describe('theme scoping', () => {
  it('applies trading-dark when no theme attribute is present', () => {
    expect(readCss('packages/xui/src/theme/trading-dark.css')).toContain(
      ':where(:root:not([data-xui-theme]))',
    )
  })
})
