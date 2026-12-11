import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText } from './helpers.ts'

type Pkg = {
  name: string
  private: boolean
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  scripts: Record<string, string>
}

describe('vite fixtures', () => {
  it('vite-react uses the official theme, XUI CSS, Tailwind v4, and the bridge', () => {
    const pkg = readRepoJson<Pkg>('fixtures/vite-react/package.json')
    expect(pkg.name).toBe('@xunserver/xui-fixture-vite-react')
    expect(pkg.private).toBe(true)
    expect(pkg.dependencies?.['@xunserver/xui']).toBe('workspace:*')
    expect(pkg.dependencies?.tailwindcss).toBe('4.3.3')
    expect(pkg.scripts.preview).toContain('--port 4173')

    const css = readRepoText('fixtures/vite-react/src/index.css')
    expect(css).toContain('@import "@xunserver/xui/theme/trading-dark.css"')
    expect(css).toContain('@import "@xunserver/xui/theme/trading-light.css"')
    expect(css).toContain('@import "@xunserver/xui/styles.css"')
    expect(css).toContain('@import "tailwindcss"')
    expect(css).toContain('@import "@xunserver/xui/tailwind"')
    expect(css.indexOf('@xunserver/xui/theme/trading-dark.css')).toBeLessThan(
      css.indexOf('@import "tailwindcss"'),
    )
    expect(css.indexOf('@xunserver/xui/styles.css')).toBeLessThan(
      css.indexOf('@import "tailwindcss"'),
    )

    const app = readRepoText('fixtures/vite-react/src/App.tsx')
    expect(app).toContain('data-xui-theme="trading-dark"')
    expect(app).toContain('data-xui-density="compact"')
    expect(app).toContain('data-testid="theme-scope"')
    expect(app).toContain('data-xui-theme="trading-light"')
    expect(app).toContain('data-xui-density="comfortable"')
    expect(app).toContain('data-testid="nested-scope"')
    expect(app).toContain('xui-layer-probe')
    expect(app).toContain('bg-xui-surface')
    expect(app).toContain('text-xui-foreground')
    expect(app).toContain('XUI vite-react fixture')
  })

  it('no-tailwind works without Tailwind packages', () => {
    const pkg = readRepoJson<Pkg>('fixtures/no-tailwind/package.json')
    expect(pkg.name).toBe('@xunserver/xui-fixture-no-tailwind')
    expect(pkg.private).toBe(true)
    expect(pkg.dependencies?.tailwindcss).toBeUndefined()
    expect(pkg.devDependencies?.tailwindcss).toBeUndefined()
    expect(pkg.dependencies?.['@xunserver/xui/tailwind']).toBeUndefined()
    expect(pkg.devDependencies?.['@xunserver/xui/tailwind']).toBeUndefined()
    expect(pkg.scripts.preview).toContain('--port 4174')

    const css = readRepoText('fixtures/no-tailwind/src/index.css')
    expect(css).not.toContain('tailwindcss')
    expect(css).toContain('@import "@xunserver/xui/theme/trading-dark.css"')
    expect(css).toContain('@import "@xunserver/xui/styles.css"')

    const app = readRepoText('fixtures/no-tailwind/src/App.tsx')
    expect(app).toContain('XUI no-tailwind fixture')
    expect(app).toContain('data-testid="theme-scope"')
    expect(app).toContain('data-testid="no-tailwind-probe"')
    expect(app).toContain('bg-xui-surface')
  })
})
