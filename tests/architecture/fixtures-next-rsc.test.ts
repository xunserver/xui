import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText } from './helpers.ts'

type Pkg = {
  name: string
  private: boolean
  dependencies?: Record<string, string>
  scripts: Record<string, string>
}

describe('next-rsc fixture', () => {
  it('is a server component page that imports XUI CSS and the React package', () => {
    const pkg = readRepoJson<Pkg>('fixtures/next-rsc/package.json')
    expect(pkg.name).toBe('@xui/fixture-next-rsc')
    expect(pkg.private).toBe(true)
    expect(pkg.dependencies?.next).toBe('15.5.25')
    expect(pkg.dependencies?.react).toBe('19.1.0')
    expect(pkg.dependencies?.['@xui/react']).toBe('workspace:*')
    expect(pkg.dependencies?.['@xui/theme']).toBe('workspace:*')
    expect(pkg.scripts.start).toContain('--port 3000')
    const page = readRepoText('fixtures/next-rsc/app/page.tsx')
    expect(page).not.toContain('use client')
    expect(page).toContain("from '@xui/react'")
    expect(page).toContain('VisuallyHidden')
    expect(page).toContain('Server-rendered screen reader text')
    expect(page).toContain('Field.Root')
    expect(page).toContain('Field.Label')
    expect(page).toContain('hasDescription')
    expect(page).toContain('hasError')
    expect(page).toContain('Input')
    expect(page).toContain('server-field-input')
    expect(page).toContain('XUI next-rsc fixture')
    const layout = readRepoText('fixtures/next-rsc/app/layout.tsx')
    expect(layout).toContain('data-xui-theme="trading-dark"')
    expect(layout).toContain('data-xui-density="compact"')
    expect(layout).toContain('data-testid="theme-scope"')
    const css = readRepoText('fixtures/next-rsc/app/globals.css')
    expect(css).toContain('@import "@xui/theme/trading-dark.css"')
    expect(css).toContain('@import "@xui/react/styles.css"')
  })
})
