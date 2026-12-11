import { describe, expect, it } from 'vitest'
import { parseCustomProperties, readCss, themeTokens } from './css-tokens.ts'

const tokens = parseCustomProperties(readCss('packages/xui/src/theme/tokens.css'))

describe('reference and shared tokens', () => {
  it('ships the reference palette, spacing, radius, and type scales', () => {
    for (const name of [
      '--xui-gray-0',
      '--xui-gray-50',
      '--xui-gray-400',
      '--xui-gray-500',
      '--xui-gray-700',
      '--xui-gray-900',
      '--xui-blue-400',
      '--xui-blue-600',
      '--xui-blue-700',
      '--xui-red-400',
      '--xui-red-700',
      '--xui-green-400',
      '--xui-green-700',
      '--xui-amber-400',
      '--xui-amber-700',
      '--xui-space-1',
      '--xui-space-4',
      '--xui-radius-sm',
      '--xui-radius-lg',
      '--xui-font-size-sm',
      '--xui-font-size-lg',
    ]) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('ships sans and mono typography and a tabular-nums opt-in', () => {
    expect(tokens.get('--xui-font-sans')).toContain('sans-serif')
    expect(tokens.get('--xui-font-mono')).toContain('monospace')
    expect(tokens.get('--xui-font-variant-numeric')).toBe('tabular-nums')
  })

  it('ships motion durations and easings without an animation library', () => {
    for (const name of [
      '--xui-duration-fast',
      '--xui-duration-normal',
      '--xui-duration-slow',
      '--xui-ease-standard',
      '--xui-ease-decelerate',
      '--xui-ease-accelerate',
    ]) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('ships four control heights for compact, default, and comfortable densities', () => {
    const compact = themeTokens('packages/xui/src/theme/tokens.css', "[data-xui-density='compact']")
    const standard = themeTokens('packages/xui/src/theme/tokens.css', "[data-xui-density='default']")
    const comfortable = themeTokens('packages/xui/src/theme/tokens.css', "[data-xui-density='comfortable']")

    for (const map of [compact, standard, comfortable]) {
      for (const size of ['xs', 'sm', 'md', 'lg']) {
        expect(map.has(`--xui-control-height-${size}`), size).toBe(true)
      }
    }

    const md = (map: Map<string, string>) => Number.parseFloat(map.get('--xui-control-height-md')!)
    expect(md(standard)).toBeGreaterThan(md(compact))
    expect(md(comfortable)).toBeGreaterThan(md(standard))
  })

  it('uses compact as the no-attribute density default', () => {
    const css = readCss('packages/xui/src/theme/tokens.css')
    expect(css).toContain(':where(:root:not([data-xui-density]))')
  })
})
