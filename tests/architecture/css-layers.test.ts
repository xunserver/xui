import { describe, expect, it } from 'vitest'
import { readCss, stripCssComments } from './css-tokens.ts'

const layerOrder = '@layer theme, base, xui.tokens, xui.base, xui.components;'

describe('CSS layers', () => {
  it('declares Tailwind theme/base before the XUI layers and leaves utilities last', () => {
    for (const file of ['packages/react/src/styles.css', 'packages/theme/src/tokens.css']) {
      const css = readCss(file)
      expect(css).toContain(layerOrder)
      expect(css.indexOf('theme, base')).toBeLessThan(css.indexOf('xui.components'))
      // Tailwind's utilities layer must stay unregistered here so it is
      // appended after the XUI layers and can override XUI defaults. Check
      // only the layer statement so prose in comments cannot match.
      const declaration = stripCssComments(css).match(/@layer[^;{}]+;/)?.[0] ?? ''
      expect(declaration).not.toContain('utilities')
    }
  })

  it('puts the layer probe in the component layer', () => {
    const css = readCss('packages/react/src/styles.css')
    expect(css).toContain('@layer xui.components')
    expect(css).toContain('.xui-layer-probe')
  })

  it('does not use !important or global element styling in XUI CSS', () => {
    const css = [
      readCss('packages/theme/src/tokens.css'),
      readCss('packages/theme/src/trading-dark.css'),
      readCss('packages/theme/src/trading-light.css'),
      readCss('packages/react/src/styles.css'),
      readCss('packages/tailwind/src/index.css'),
    ]
      .map(stripCssComments)
      .join('\n')

    expect(css).not.toContain('!important')
    for (const selector of ['body', 'button', 'input', 'table', '\\*']) {
      expect(css).not.toMatch(new RegExp(`(^|\\})\\s*${selector}\\s*\\{`, 'm'))
    }
  })

  it('imports XUI CSS before Tailwind in the Tailwind fixture', () => {
    const css = readCss('fixtures/vite-react/src/index.css')
    const tailwind = css.indexOf('@import "tailwindcss"')
    expect(tailwind).toBeGreaterThan(-1)
    expect(css.indexOf('@xui/theme/trading-dark.css')).toBeLessThan(tailwind)
    expect(css.indexOf('@xui/react/styles.css')).toBeLessThan(tailwind)
  })
})
