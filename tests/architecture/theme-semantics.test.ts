import { describe, expect, it } from 'vitest'
import { readCss, stripCssComments, themeTokens } from './css-tokens.ts'

const required = [
  '--x-background',
  '--x-foreground',
  '--x-surface',
  '--x-surface-raised',
  '--x-surface-sunken',
  '--x-muted',
  '--x-muted-foreground',
  '--x-border',
  '--x-border-strong',
  '--x-divider',
  '--x-primary',
  '--x-primary-foreground',
  '--x-danger',
  '--x-success',
  '--x-warning',
  '--x-info',
  '--x-focus-ring',
  '--x-shadow-floating',
  '--x-shadow-modal',
  '--x-radius-control',
  '--x-radius-surface',
  '--x-radius-overlay',
]

describe.each([
  ['trading-dark', 'dark'],
  ['trading-light', 'light'],
])('%s theme', (theme, colorScheme) => {
  const css = readCss(`packages/xui/src/theme/${theme}.css`)
  const tokens = themeTokens(`packages/xui/src/theme/${theme}.css`, `[data-x-theme='${theme}']`)

  it('defines the complete semantic token contract', () => {
    for (const name of required) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('maps semantic values through reference tokens', () => {
    expect(tokens.get('--x-background')).toMatch(/^var\(--x-/)
    expect(tokens.get('--x-foreground')).toMatch(/^var\(--x-/)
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
      ':where(:root:not([data-x-theme]))',
    )
  })
})
