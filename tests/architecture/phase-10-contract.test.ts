import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

const exampleRoot = path.join(repoRoot(), 'examples/trading-terminal')

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

const DOMAIN_NAMES = [
  'BuyButton',
  'SellButton',
  'PriceInput',
  'PnLCell',
  'OrderBook',
  'OrderEntry',
  'PositionPanel',
  'StrategyEditor',
  'SymbolPicker',
]

describe('Phase 10 trading terminal contract', () => {
  it('is a private example that depends on public packages only', () => {
    const pkg = readRepoJson<{
      private?: boolean
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }>('examples/trading-terminal/package.json')
    expect(pkg.private).toBe(true)
    const dependencies = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
    const allowed = new Set([
      '@xui/react',
      '@xui/theme',
      '@xui/tailwind',
      '@xui/data-grid',
      'react',
      'react-dom',
      'tailwindcss',
      '@tailwindcss/vite',
      '@types/react',
      '@types/react-dom',
      '@vitejs/plugin-react',
      'vite',
    ])
    for (const dependency of dependencies) {
      expect(allowed.has(dependency), dependency).toBe(true)
    }
    for (const [name, version] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
      if (name.startsWith('@xui/')) expect(version, name).toBe('workspace:*')
    }
  })

  it('imports only public XUI paths and no engine or internal modules', () => {
    const sources = walk(path.join(exampleRoot, 'src')).filter(
      (file) => file.endsWith('.ts') || file.endsWith('.tsx'),
    )
    expect(sources.length).toBeGreaterThan(20)
    for (const file of sources) {
      const source = readFileSync(file, 'utf8')
      for (const forbidden of [
        'Workspace',
        'DockManager',
        'FloatingWindow',
        'Popout',
        '@radix-ui',
        'react-resizable-panels',
        '@tanstack',
        'packages/react/src/internal',
        'asChild',
      ]) {
        expect(source, path.relative(exampleRoot, file)).not.toContain(forbidden)
      }
      for (const match of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
        const specifier = match[1] ?? ''
        if (!specifier.startsWith('@xui/')) continue
        expect(specifier, path.relative(exampleRoot, file)).toMatch(
          /^@xui\/(react|theme|tailwind|data-grid)(\/[a-z0-9-]+)?$/,
        )
        expect(specifier).not.toContain('/src/')
        expect(specifier).not.toContain('internal')
      }
    }
  })

  it('keeps the nine domain widgets and tokens out of Core', () => {
    const coreSourceRoot = path.join(repoRoot(), 'packages/react/src')
    const coreDirectories = readdirSync(coreSourceRoot)
    const coreSources = walk(coreSourceRoot).filter(
      (file) => file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.css'),
    )
    const packageJson = readRepoJson<{ exports: Record<string, unknown> }>(
      'packages/react/package.json',
    )
    for (const name of DOMAIN_NAMES) {
      expect(coreDirectories.map((entry) => entry.toLowerCase())).not.toContain(name.toLowerCase())
      expect(Object.keys(packageJson.exports).map((entry) => entry.toLowerCase())).not.toContain(
        `./${name.toLowerCase()}`,
      )
      for (const file of coreSources) {
        expect(readFileSync(file, 'utf8'), path.relative(repoRoot(), file)).not.toContain(name)
      }
    }
    for (const token of ['--xui-market', '--xui-profit', '--xui-loss', '--xui-buy', '--xui-sell', '--xui-bid', '--xui-ask']) {
      expect(readRepoText('packages/react/src/styles.css'), token).not.toContain(token)
    }
  })

  it('persists the layout through public Resizable props', () => {
    const shell = readRepoText('examples/trading-terminal/src/shell/AppShell.tsx')
    expect(shell).toContain('initialLayout')
    expect(shell).toContain('onLayoutCommit')
    expect(readRepoText('examples/trading-terminal/src/shell/layout.ts')).toContain(
      'localStorage',
    )
  })

  it('documents the architecture-validation boundary', () => {
    const readme = readRepoText('examples/trading-terminal/README.md')
    expect(readme).toMatch(/architecture validation/i)
    expect(readme).toMatch(/not a brokerage product/i)
    expect(readme).toMatch(/no Workspace/i)
  })
})
