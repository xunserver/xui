import { describe, expect, it } from 'vitest'
import { parseCustomProperties, readCss, themeTokens } from './css-tokens.ts'

const tokens = parseCustomProperties(readCss('packages/xui/src/theme/tokens.css'))

describe('reference and shared tokens', () => {
  it('ships the reference palette, spacing, radius, and type scales', () => {
    for (const name of [
      '--x-gray-0',
      '--x-gray-50',
      '--x-gray-400',
      '--x-gray-500',
      '--x-gray-700',
      '--x-gray-900',
      '--x-gray-925',
      '--x-gray-950',
      '--x-ink-50',
      '--x-ink-400',
      '--x-ink-600',
      '--x-ink-800',
      '--x-indigo-400',
      '--x-indigo-500',
      '--x-indigo-600',
      '--x-blue-400',
      '--x-blue-600',
      '--x-blue-700',
      '--x-red-400',
      '--x-red-700',
      '--x-green-400',
      '--x-green-700',
      '--x-green-800',
      '--x-amber-400',
      '--x-amber-700',
      '--x-amber-800',
      '--x-space-1',
      '--x-space-4',
      '--x-radius-sm',
      '--x-radius-lg',
      '--x-font-size-sm',
      '--x-font-size-lg',
    ]) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('ships sans and mono typography and a tabular-nums opt-in', () => {
    expect(tokens.get('--x-font-sans')).toContain('sans-serif')
    expect(tokens.get('--x-font-mono')).toContain('monospace')
    expect(tokens.get('--x-font-variant-numeric')).toBe('tabular-nums')
  })

  it('ships motion durations and easings without an animation library', () => {
    for (const name of [
      '--x-duration-fast',
      '--x-duration-normal',
      '--x-duration-slow',
      '--x-ease-standard',
      '--x-ease-decelerate',
      '--x-ease-accelerate',
    ]) {
      expect(tokens.has(name), name).toBe(true)
    }
  })

  it('ships four control heights for compact, default, and comfortable densities', () => {
    const compact = themeTokens('packages/xui/src/theme/tokens.css', "[data-x-density='compact']")
    const standard = themeTokens('packages/xui/src/theme/tokens.css', "[data-x-density='default']")
    const comfortable = themeTokens('packages/xui/src/theme/tokens.css', "[data-x-density='comfortable']")

    for (const map of [compact, standard, comfortable]) {
      for (const size of ['xs', 'sm', 'md', 'lg']) {
        expect(map.has(`--x-control-height-${size}`), size).toBe(true)
      }
    }

    const md = (map: Map<string, string>) => Number.parseFloat(map.get('--x-control-height-md')!)
    expect(md(standard)).toBeGreaterThan(md(compact))
    expect(md(comfortable)).toBeGreaterThan(md(standard))
  })

  it('uses compact as the no-attribute density default', () => {
    const css = readCss('packages/xui/src/theme/tokens.css')
    expect(css).toContain(':where(:root:not([data-x-density]))')
  })
})
