import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

const root = repoRoot()
const readJson = (relative: string) =>
  JSON.parse(readFileSync(path.join(root, relative), 'utf8')) as Record<string, any>
const read = (relative: string) => readFileSync(path.join(root, relative), 'utf8')

describe('Phase 11 frozen contracts', () => {
  it('freezes every public export of the single package', () => {
    const frozen = readJson('tests/contracts/frozen-exports.json')
    expect(frozen.schemaVersion).toBe(1)
    expect(Object.keys(frozen.packages)).toEqual(['@xunserver/xui'])
    const single = frozen.packages['@xunserver/xui']
    expect(single.root.length).toBeGreaterThan(200)
    const jsSubpaths = Object.entries(single.subpaths)
      .filter(([, names]) => Array.isArray(names) && names.length > 0)
      .map(([key]) => key)
    expect(jsSubpaths).toHaveLength(49)
    expect(single.subpaths['./data-grid']).toContain('DataGrid')
    expect(single.subpaths['./data-grid']).toContain('DataGridHandle')
    expect(single.subpaths['./styles.css']).toEqual([])
    expect(single.subpaths['./data-grid/styles.css']).toEqual([])
    expect(single.subpaths['./theme.css']).toEqual([])
    expect(single.subpaths['./theme/tokens.css']).toEqual([])
    expect(single.subpaths['./theme/trading-dark.css']).toEqual([])
    expect(single.subpaths['./theme/trading-light.css']).toEqual([])
    expect(single.subpaths['./tailwind']).toEqual([])
    expect(single.subpaths['./tailwind.css']).toEqual([])
  })

  it('freezes props, optionality, and literal unions', () => {
    const frozen = readJson('tests/contracts/frozen-props.json')
    const exportsSnapshot = readJson('tests/contracts/frozen-exports.json')
    const publicNames = new Set<string>()
    for (const pkg of Object.values(exportsSnapshot.packages) as Array<Record<string, any>>) {
      for (const name of pkg.root ?? []) publicNames.add(name)
      for (const names of Object.values(pkg.subpaths ?? {})) {
        if (Array.isArray(names)) for (const name of names) publicNames.add(name)
      }
    }
    for (const name of Object.keys(frozen.interfaces)) {
      expect(publicNames, name).toContain(name)
    }
    expect(Object.keys(frozen.interfaces)).not.toContain('GridCellProps')
    expect(Object.keys(frozen.interfaces)).not.toContain('GridHeaderProps')
    expect(Object.keys(frozen.interfaces)).not.toContain('ToggleGroupBaseProps')
    expect(Object.keys(frozen.interfaces)).not.toContain('GridRowProps')
    const single = frozen.interfaces.ToggleGroupSingleProps
    expect(single.keys).toContain('orientation')
    expect(single.keys).toContain('disabled')
    expect(single.extends).toContain('ToggleGroupBaseProps')
    const multiple = frozen.interfaces.ToggleGroupMultipleProps
    expect(multiple.keys).toContain('orientation')
    expect(multiple.keys).toContain('disabled')
    const toolbarItem = frozen.interfaces.ToolbarItemProps
    expect(toolbarItem.extends).toContain('ButtonProps')
    expect(toolbarItem.keys).toEqual(expect.arrayContaining(['variant', 'size', 'loading', 'render']))
    expect(frozen.aliases.AccordionRootProps).toEqual({
      kind: 'union',
      branches: ['AccordionMultipleRootProps', 'AccordionSingleRootProps'],
    })
    expect(frozen.aliases.ToggleGroupProps).toEqual({
      kind: 'union',
      branches: ['ToggleGroupMultipleProps', 'ToggleGroupSingleProps'],
    })
    for (const name of Object.keys(frozen.aliases ?? {})) expect(publicNames, name).toContain(name)
    const button = frozen.interfaces.ButtonProps
    expect(button.keys).toContain('variant')
    expect(button.optional).toContain('variant')
    expect(button.unions.variant).toEqual(['primary', 'secondary', 'outline', 'ghost', 'danger'])
    expect(frozen.interfaces.DataGridProps.keys).toContain('getRowId')
  })

  it('freezes semantic tokens per theme and documented CSS surface', () => {
    const tokens = readJson('tests/contracts/frozen-tokens.json')
    for (const theme of ['trading-dark', 'trading-light']) {
      expect(tokens.themes[theme]['--xui-background']).toBeTruthy()
    }
    const css = readJson('tests/contracts/frozen-css.json')
    expect(css.classes).toContain('.xui-button')
    expect(css.classes).toContain('.xui-data-grid')
    expect(css.dataAttributes).toContain('data-disabled')
    expect(css.dataAttributes).toContain('data-state')
    expect(css.semanticVariables).toContain('--xui-background')
    expect(css.componentVariables).toContain('--button-bg')
  })

  it('freezes DataGrid beta exports and the visual baseline set', () => {
    const grid = readJson('tests/contracts/frozen-data-grid.json')
    expect(grid.beta).toBe(true)
    expect(grid.exports.root).toContain('DataGridHandle')
    const visual = readJson('tests/contracts/frozen-visual.json')
    expect(visual.count).toBe(382)
    expect(visual.baselines).toHaveLength(382)
    for (const baseline of visual.baselines) {
      expect(baseline.key, JSON.stringify(baseline)).toBeTruthy()
      expect(baseline.state, JSON.stringify(baseline)).toBeTruthy()
    }
    expect(visual.baselines.some((baseline) => baseline.key === 'button--primary')).toBe(true)
    expect(visual.baselines.some((baseline) => baseline.key === 'input')).toBe(true)
  })

  it('freezes behavior rows for all 48 components', () => {
    const behavior = read('tests/contracts/frozen-behavior.md')
    const rows = behavior
      .split('\n')
      .filter(
        (line) =>
          line.startsWith('| ') &&
          !line.startsWith('| Component') &&
          !line.startsWith('| ---'),
      )
    expect(rows).toHaveLength(49)
    expect(behavior).toContain('tests/browser/data-grid.spec.ts')
    expect(behavior).toContain('tests/browser/phase-8-a11y.spec.ts')
    expect(behavior).toContain('tests/browser/visual.spec.ts')
    const manifest = readJson('apps/docs/public/components.json')
    expect(manifest.components).toHaveLength(49)
    const exportsSnapshot = readJson('tests/contracts/frozen-exports.json')
    const subpaths = Object.keys(exportsSnapshot.packages['@xunserver/xui'].subpaths)
    for (const component of manifest.components) {
      if (component.package === '@xunserver/xui') {
        expect(subpaths).toContain(`./${component.slug}`)
      }
    }
  })

  it('contains no timestamps', () => {
    for (const file of [
      'frozen-exports.json',
      'frozen-props.json',
      'frozen-tokens.json',
      'frozen-css.json',
      'frozen-data-grid.json',
      'frozen-visual.json',
      'frozen-behavior.md',
    ]) {
      expect(read(`tests/contracts/${file}`)).not.toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:/)
    }
  })
})
