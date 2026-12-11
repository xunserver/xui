import { createRequire } from 'node:module'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

type ThemePackage = {
  name: string
  version: string
  private?: boolean
  type: string
  sideEffects: string[] | boolean
  exports: Record<string, string>
  files: string[]
}

describe('@xunserver/xui theme subpaths', () => {
  it('exposes explicit theme CSS subpaths from the single package', () => {
    const pkg = readRepoJson<ThemePackage>('packages/xui/package.json')
    expect(pkg.name).toBe('@xunserver/xui')
    expect(pkg.version).toBe('1.0.0-rc.0')
    expect(pkg.private).not.toBe(true)
    expect(pkg.type).toBe('module')
    expect(pkg.sideEffects).toEqual(['**/*.css'])
    expect(pkg.exports['./theme/tokens.css']).toBe('./dist/theme/tokens.css')
    expect(pkg.exports['./theme/trading-dark.css']).toBe('./dist/theme/trading-dark.css')
    expect(pkg.exports['./theme/trading-light.css']).toBe('./dist/theme/trading-light.css')
    expect(pkg.exports['./theme.css']).toBe('./dist/theme.css')
    expect(pkg.files).toEqual(expect.arrayContaining(['dist', 'README.md']))
  })

  it('resolves CSS subpaths from the package name', () => {
    const require = createRequire(import.meta.url)
    const packageRoot = path.dirname(
      require.resolve('@xunserver/xui/package.json', {
        paths: [path.join(repoRoot(), 'fixtures/vite-react')],
      }),
    )
    expect(readRepoText(path.relative(repoRoot(), path.join(packageRoot, 'src/theme/trading-dark.css')))).toContain('trading-dark')
    expect(readRepoText(path.relative(repoRoot(), path.join(packageRoot, 'src/theme/trading-light.css')))).toContain('trading-light')
    expect(readRepoText(path.relative(repoRoot(), path.join(packageRoot, 'src/theme/tokens.css')))).toContain('Reference')
  })
})
