import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

function walk(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.(ts|tsx|js)$/.test(name)) out.push(full)
  }
  return out
}

function publicDeclarationClosure(entry: string): string[] {
  const seen = new Set<string>()
  const sources: string[] = []
  const visit = (file: string) => {
    if (!file.endsWith('.d.ts') || seen.has(file) || !existsSync(file)) return
    seen.add(file)
    const source = readFileSync(file, 'utf8')
    sources.push(source)
    for (const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
      const specifier = match[1]!
      const candidate = path.resolve(path.dirname(file), specifier)
      visit(candidate.replace(/\.js$/, '.d.ts'))
    }
  }
  visit(entry)
  return sources
}

describe('Phase 9 package contract', () => {
  it('ships @xui/data-grid as an independent 0.x package with only public subpaths', () => {
    const pkg = readRepoJson<{
      name: string
      version: string
      type: string
      exports: Record<string, unknown>
      dependencies?: Record<string, string>
      peerDependencies?: Record<string, string>
    }>('packages/data-grid/package.json')

    expect(pkg.name).toBe('@xui/data-grid')
    expect(pkg.version).toBe('0.1.0')
    expect(pkg.type).toBe('module')
    expect(Object.keys(pkg.exports)).toEqual(['.', './styles.css', './package.json'])
    expect(pkg.dependencies?.['@xui/react']).toBe('workspace:*')
    expect(pkg.dependencies?.['@tanstack/react-virtual']).toBe('3.14.32')
    expect(pkg.peerDependencies?.react).toBe('^19.0.0')
    expect(pkg.peerDependencies?.['react-dom']).toBe('^19.0.0')
  })

  it('exports only DataGrid and its public types from the source barrel', () => {
    const source = readRepoText('packages/data-grid/src/index.ts')
    expect(source).toContain("export { DataGrid } from './data-grid.js'")
    for (const name of [
      'DataGridColumn',
      'DataGridState',
      'DataGridHandle',
      'DataGridRealtimeStore',
      'DataGridSort',
    ]) {
      expect(source).toContain(name)
    }
    expect(source).not.toMatch(/\bdefault\b/)
    expect(source).not.toMatch(/internal/)
    expect(source).not.toContain('Virtualizer')
    expect(source).not.toContain('ColumnDef')
  })

  it('keeps engine imports behind the data-grid adapter', () => {
    const files = walk(path.join(repoRoot(), 'packages/data-grid/src'))
    const offenders = files
      .filter((file) => !file.endsWith(path.join('engine', 'adapter.ts')))
      .filter((file) => readFileSync(file, 'utf8').includes('@tanstack/'))
    expect(offenders).toEqual([])

    const adapter = readRepoText('packages/data-grid/src/engine/adapter.ts')
    expect(adapter).toContain('@tanstack/react-virtual')
  })

  it('keeps engine types out of the public declaration closure', () => {
    const closure = publicDeclarationClosure(
      path.join(repoRoot(), 'packages/data-grid/dist/index.d.ts'),
    )
    expect(closure.length).toBeGreaterThan(0)
    const text = closure.join('\n')
    for (const forbidden of [
      '@tanstack',
      'ColumnDef',
      'TableState',
      'Virtualizer',
      'VirtualItem',
      'SortingState',
      'VisibilityState',
      'RowSelectionState',
    ]) {
      expect(text).not.toContain(forbidden)
    }
  })

  it('does not let @xui/react depend on the grid or a virtualization engine', () => {
    const reactPkg = readRepoJson<{
      dependencies?: Record<string, string>
      peerDependencies?: Record<string, string>
    }>('packages/react/package.json')
    for (const dependency of [
      reactPkg.dependencies?.['@xui/data-grid'],
      reactPkg.dependencies?.['@tanstack/react-virtual'],
      reactPkg.peerDependencies?.['@xui/data-grid'],
      reactPkg.peerDependencies?.['@tanstack/react-virtual'],
    ]) {
      expect(dependency).toBeUndefined()
    }

    const reactSource = walk(path.join(repoRoot(), 'packages/react/src'))
    for (const file of reactSource) {
      const source = readFileSync(file, 'utf8')
      expect(source).not.toContain('@xui/data-grid')
      expect(source).not.toContain('@tanstack/')
      expect(source).not.toContain('data-grid')
    }
  })

  it('marks interactive modules as client modules', () => {
    const root = path.join(repoRoot(), 'packages/data-grid/src')
    const firstLine = (relative: string) =>
      readFileSync(path.join(root, relative), 'utf8').split('\n')[0]?.trim()

    for (const relative of [
      'data-grid.tsx',
      'engine/adapter.ts',
      'grid/use-grid-state.ts',
      'grid/use-grid-virtualizer.ts',
      'grid/use-raf-throttle.ts',
      'realtime/frame-scheduler.ts',
      'realtime/use-cell-snapshot.ts',
      'realtime/use-document-active.ts',
      'renderer/grid-cell.tsx',
      'renderer/grid-header.tsx',
      'renderer/grid-row.tsx',
    ]) {
      expect(firstLine(relative), relative).toBe("'use client'")
    }
  })

  it('documents only data-grid classes and semantic-token variables', () => {
    const css = readRepoText('packages/data-grid/src/styles.css')
    for (const marker of [
      '.xui-data-grid',
      '.xui-data-grid-viewport',
      '.xui-data-grid-header',
      '.xui-data-grid-header-cell',
      '.xui-data-grid-row',
      '.xui-data-grid-cell',
      '.xui-data-grid-sort',
      '.xui-data-grid-resize-handle',
      '[data-pinned',
      '[data-selected]',
      '[data-focused]',
      '[data-row-parity=',
      ':hover',
      '--data-grid-',
      'var(--xui-',
    ]) {
      expect(css).toContain(marker)
    }
    expect(css).not.toContain('!important')
    expect(css).not.toContain('--radix-')
    expect(css).not.toContain('--tanstack-')
    expect(css).not.toContain('@tanstack')
    expect(css).not.toMatch(/\bcontain\s*:/)
  })
})

describe('Phase 9 benchmark and release contract', () => {
  it('commits a frozen benchmark scenario with every §58 knob', () => {
    const scenario = readRepoJson<Record<string, unknown>>(
      'packages/data-grid/bench/scenario.json',
    )
    for (const knob of [
      'logicalRows',
      'columns',
      'rowHeight',
      'cellComplexity',
      'visibleViewport',
      'overscan',
      'updateRatePerSecond',
      'updatedCellRatio',
      'realtimeColumns',
      'sortingMode',
      'filteringMode',
      'hardwareBaseline',
      'timingTolerance',
      'runs',
      'warmupRuns',
    ]) {
      expect(scenario[knob], knob).toBeDefined()
    }
  })

  it('commits a regression baseline with timing and structural metrics', () => {
    const baseline = readRepoJson<Record<string, unknown>>(
      'packages/data-grid/bench/baseline.json',
    )
    for (const metric of [
      'sortMs',
      'sortedInteractionMs',
      'columnModelMs',
      'virtualizerMs',
      'framePublishMs',
      'mountedRows',
      'visibleCells',
      'realtimeSubscriptions',
      'frameSubscriptions',
      'updatesPerKeyPerFrame',
    ]) {
      expect(baseline[metric], metric).toBeTypeOf('number')
    }
    expect(
      (baseline.normalized as Record<string, number>)['sortedInteractionMs'],
    ).toBeTypeOf('number')
  })

  it('runs the benchmark check in scripts and CI', () => {
    const root = readRepoJson<{ scripts: Record<string, string> }>('package.json')
    expect(root.scripts['bench:data-grid']).toBe(
      'pnpm build && pnpm --filter @xui/data-grid bench',
    )
    expect(root.scripts['bench:data-grid:check']).toBe(
      'pnpm build && pnpm --filter @xui/data-grid bench:check',
    )

    const grid = readRepoJson<{ scripts: Record<string, string> }>(
      'packages/data-grid/package.json',
    )
    expect(grid.scripts.bench).toBe('node bench/bench.mjs')
    expect(grid.scripts['bench:check']).toBe('node bench/bench.mjs --check')

    expect(readRepoText('.github/workflows/ci.yml')).toContain(
      'pnpm bench:data-grid:check',
    )
    expect(readRepoText('packages/data-grid/bench/README.md')).toContain('50%')
  })

  it('releases only the 0.x grid package through a changeset', () => {
    const grid = readRepoJson<{ version: string }>('packages/data-grid/package.json')
    expect(grid.version).toMatch(/^0\./)

    const changelog = readRepoText('packages/data-grid/CHANGELOG.md')
    expect(changelog).toContain('## 0.1.0')
    expect(changelog).toContain('@xui/data-grid` 0.x beta')
    expect(changelog).not.toContain('"@xui/react"')
    expect(changelog).not.toContain('"@xui/theme"')
    expect(changelog).not.toContain('"@xui/tailwind"')
  })

  it('records the engine decision and links this phase plan', () => {
    expect(readRepoText('docs/adr/GRID-001-data-grid-engine.md')).toContain(
      '@tanstack/react-virtual',
    )
    expect(
      readRepoText('docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md'),
    ).toContain('2026-12-06-phase-9-data-grid-beta-implementation.md')
  })
})
