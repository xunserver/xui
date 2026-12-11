import { describe, expect, it } from 'vitest'
import { readRepoJson } from './helpers.ts'
import { readCss } from './css-tokens.ts'

type Pkg = {
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
}

const semanticColors = [
  'background',
  'foreground',
  'surface',
  'surface-raised',
  'surface-sunken',
  'muted',
  'muted-foreground',
  'border',
  'border-strong',
  'primary',
  'primary-foreground',
  'danger',
  'success',
  'warning',
  'info',
  'focus-ring',
]

describe('@xunserver/xui/tailwind bridge', () => {
  const css = readCss('packages/xui/src/tailwind/index.css')

  it('uses a Tailwind v4 @theme inline block', () => {
    expect(css).toContain('@theme inline')
  })

  it('maps the semantic color contract under the xui namespace', () => {
    for (const name of semanticColors) {
      expect(css).toContain(`--color-xui-${name}: var(--xui-${name});`)
    }
  })

  it('maps the semantic radius, shadow, and typography contracts', () => {
    for (const name of ['control', 'surface', 'overlay']) {
      expect(css).toContain(`--radius-xui-${name}: var(--xui-radius-${name});`)
    }
    for (const name of ['floating', 'modal']) {
      expect(css).toContain(`--shadow-xui-${name}: var(--xui-shadow-${name});`)
    }
    expect(css).toContain('--font-xui-sans: var(--xui-font-sans);')
    expect(css).toContain('--font-xui-mono: var(--xui-font-mono);')
  })

  it('does not claim generic Tailwind names or domain tokens', () => {
    expect(css).not.toMatch(/--color-(primary|muted|background|foreground|border)\s*:/)
    expect(css).not.toMatch(
      /--(?:color|radius|shadow|font)-xui-(?:market-up|market-down|profit|loss|buy|sell|bid|ask)\s*:/,
    )
  })

  it('keeps @xunserver/xui/tailwind optional for @xunserver/xui', () => {
    const react = readRepoJson<Pkg>('packages/xui/package.json')
    expect(react.dependencies?.['@xunserver/xui/tailwind']).toBeUndefined()
    expect(react.peerDependencies?.['@xunserver/xui/tailwind']).toBeUndefined()

    const tailwind = readRepoJson<Pkg>('packages/xui/package.json')
    expect(tailwind.peerDependencies?.tailwindcss).toBe('^4.0.0')
    expect(tailwind.peerDependenciesMeta?.tailwindcss?.optional).toBe(true)
  })
})
