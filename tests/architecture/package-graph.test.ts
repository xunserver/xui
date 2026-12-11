import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

type Pkg = {
  name: string
  version: string
  private?: boolean
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
  exports: Record<string, unknown>
}

const unpublished = [
  'packages/primitives',
  'packages/internal',
  'packages/utils',
  'packages/overlay',
  'packages/collection',
] as const

describe('package graph', () => {
  it('does not publish internal package names', () => {
    for (const rel of unpublished) {
      expect(existsSync(path.join(repoRoot(), rel))).toBe(false)
    }
  })

  it('publishes exactly one non-private package', () => {
    const names = readdirSync(path.join(repoRoot(), 'packages'))
      .map((dir) => path.join(repoRoot(), 'packages', dir, 'package.json'))
      .filter((file) => existsSync(file))
      .map((file) => JSON.parse(readFileSync(file, 'utf8')) as Pkg)
      .filter((pkg) => pkg.private !== true)
      .map((pkg) => pkg.name)
    expect(names).toEqual(['@xunserver/xui'])
  })

  it('keeps the private workspaces under the same scope', () => {
    const workspace = readRepoText('pnpm-workspace.yaml')
    expect(workspace).toContain('packages/*')
    for (const file of [
      'apps/docs/package.json',
      'examples/trading-terminal/package.json',
      'fixtures/vite-react/package.json',
      'fixtures/next-rsc/package.json',
      'fixtures/company-theme/package.json',
      'fixtures/no-tailwind/package.json',
      'fixtures/visual-theme/package.json',
    ]) {
      const pkg = readRepoJson<Pkg>(file)
      expect(pkg.private).toBe(true)
      expect(pkg.name.startsWith('@xunserver/xui-')).toBe(true)
    }
  })

  it('exposes core, data-grid, theme, and tailwind from one package', () => {
    const pkg = readRepoJson<Pkg>('packages/xui/package.json')
    expect(pkg.name).toBe('@xunserver/xui')
    expect(pkg.version).toBe('1.0.0-rc.0')
    expect(pkg.exports['.']).toEqual({
      types: './dist/index.d.ts',
      import: './dist/index.js',
    })
    expect(pkg.exports['./data-grid']).toEqual({
      types: './dist/data-grid/index.d.ts',
      import: './dist/data-grid/index.js',
    })
    expect(pkg.exports['./styles.css']).toBe('./dist/styles.css')
    expect(pkg.exports['./data-grid/styles.css']).toBe('./dist/data-grid/styles.css')
    expect(pkg.exports['./theme.css']).toBe('./dist/theme.css')
    expect(pkg.exports['./theme/tokens.css']).toBe('./dist/theme/tokens.css')
    expect(pkg.exports['./theme/trading-dark.css']).toBe('./dist/theme/trading-dark.css')
    expect(pkg.exports['./theme/trading-light.css']).toBe('./dist/theme/trading-light.css')
    expect(pkg.exports['./tailwind']).toBe('./dist/tailwind/index.css')
    expect(pkg.exports['./tailwind.css']).toBe('./dist/tailwind.css')
    expect(pkg.exports['./workspace']).toBeUndefined()
  })

  it('has no internal workspace dependency in the published manifest', () => {
    const pkg = readRepoJson<Pkg>('packages/xui/package.json')
    for (const [name, range] of Object.entries({
      ...pkg.dependencies,
      ...pkg.peerDependencies,
    })) {
      expect(name.startsWith('@xui/')).toBe(false)
      expect(name === '@xunserver/xui').toBe(false)
      expect(String(range).startsWith('workspace:')).toBe(false)
    }
    expect(pkg.dependencies?.['@tanstack/react-virtual']).toBe('3.14.32')
    expect(pkg.peerDependencies?.tailwindcss).toBe('^4.0.0')
    expect(pkg.peerDependenciesMeta?.tailwindcss?.optional).toBe(true)
  })
})
