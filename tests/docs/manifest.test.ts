import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'
import { computeArtifacts } from '../../scripts/docs/build.mjs'

const root = repoRoot()
const read = (relative: string) => readFileSync(path.join(root, relative), 'utf8')
const manifestText = read('apps/docs/public/components.json')
const manifest = JSON.parse(manifestText) as {
  schemaVersion: number
  sourceHash: string
  generatedBy: string
  releaseStage: string
  core: { package: string; version: string; subpaths: string[] }
  dataGrid: { package: string; version: string; stability: string }
  themes: string[]
  densities: string[]
  tokens: Array<{ name: string; values: Record<string, string> }>
  components: Array<{
    name: string
    slug: string
    package: string
    importPath: string
    imports: string[]
    stability: string
    parts: Array<{ name: string; propsType: string; element: string; nativeElement: string | null; nativeProps: Array<{ name: string; note: string }>; props: Array<{ name: string; type: string; optional: boolean; default?: string }> }>
    props: Array<{ name: string; type: string; optional: boolean; default?: string }>
    typeShapes: Array<{
      name: string
      declaration: string
      fields: Array<{
        kind: 'property' | 'method'
        name: string
        signature: string
        parameters: Array<{ name: string; type: string; optional: boolean; default: string | null }>
        returnType: string
        type: string
        required: boolean
        default: string | null
        description: string
      }>
    }>
    variants: string[]
    sizes: string[]
    classes: string[]
    dataAttributes: string[]
    cssVariables: string[]
    examples: Array<{ id: string; path: string; publishedPath: string; source: string }>
    related: string[]
    docs: string
  }>
}

const ENGINE_PROPS = [
  'modal',
  'collisionPadding',
  'avoidCollisions',
  'sideOffset',
  'alignOffset',
  'onEscapeKeyDown',
  'onPointerDownOutside',
  'onFocusOutside',
  'onInteractOutside',
  'onOpenAutoFocus',
  'onCloseAutoFocus',
  'forceMount',
  'disableOutsidePointerEvents',
  'asChild',
  'searchable',
  'placement',
  'alignment',
  'offset',
]

const css = read('packages/react/dist/styles.css') + '\n' + read('packages/data-grid/dist/styles.css')
const sources = [
  ...readdirSync(path.join(root, 'packages/react/src'), { recursive: true })
    .map((entry) => String(entry))
    .filter((entry) => /\.(ts|tsx)$/.test(entry))
    .map((entry) => read(path.join('packages/react/src', entry))),
  ...readdirSync(path.join(root, 'packages/data-grid/src'), { recursive: true })
    .map((entry) => String(entry))
    .filter((entry) => /\.(ts|tsx)$/.test(entry))
    .map((entry) => read(path.join('packages/data-grid/src', entry))),
].join('\n')

function declarationText(component: { slug: string; package: string }): string {
  if (component.package === '@xui/data-grid') {
    return ['index.d.ts', 'types.d.ts', 'data-grid.d.ts']
      .map((file) => read(`packages/data-grid/dist/${file}`))
      .join('\n')
  }
  const directory = path.join(root, 'packages/react/dist', component.slug)
  if (!existsSync(directory)) return read('packages/react/dist/index.d.ts')
  return readdirSync(directory)
    .filter((file) => file.endsWith('.d.ts'))
    .map((file) => read(`packages/react/dist/${component.slug}/${file}`))
    .join('\n')
}

describe('docs manifest', () => {
  it('is generated, hashed, and byte-identical to a fresh run', () => {
    const generated = computeArtifacts()
    expect(generated.errors).toEqual([])
    expect(manifest.schemaVersion).toBe(1)
    expect(manifest.generatedBy).toBe('scripts/docs/build.mjs')
    expect(manifest.releaseStage).toBe('pre-1.0')
    expect(manifest.sourceHash).toMatch(/^sha256:[a-f0-9]{64}$/)
    expect(manifest.sourceHash).toBe(generated.manifest.sourceHash)
    expect(manifestText).toBe(generated.files['apps/docs/public/components.json'])
    expect(read('apps/docs/public/llms.txt')).toBe(generated.files['apps/docs/public/llms.txt'])
    expect(read('apps/docs/src/generated/examples.tsx')).toBe(
      generated.files['apps/docs/src/generated/examples.tsx'],
    )
    for (const [relative, content] of Object.entries(generated.files)) {
      if (!relative.startsWith('apps/docs/public/docs/components/')) continue
      expect(read(relative), relative).toBe(content)
    }
  })

  it('covers every public subpath, VisuallyHidden, and DataGrid', () => {
    const reactPackage = JSON.parse(read('packages/react/package.json')) as {
      exports: Record<string, unknown>
    }
    const subpaths = Object.keys(reactPackage.exports)
      .filter((key) => key.startsWith('./') && !key.endsWith('.css') && key !== './package.json')
      .map((key) => key.slice(2))
      .sort()
    expect(manifest.core.subpaths).toEqual(subpaths)

    const slugs = new Set(manifest.components.map((component) => component.slug))
    for (const subpath of subpaths) expect(slugs.has(subpath), subpath).toBe(true)
    expect(slugs.has('visually-hidden')).toBe(true)
    expect(slugs.has('data-grid')).toBe(true)
    expect(manifest.components).toHaveLength(subpaths.length + 1)
    expect(manifest.components.filter((component) => component.package === '@xui/react')).toHaveLength(
      subpaths.length,
    )
  })

  it('records stable Core and beta DataGrid versions and the theme contract', () => {
    expect(manifest.core.package).toBe('@xui/react')
    expect(manifest.dataGrid.package).toBe('@xui/data-grid')
    expect(manifest.dataGrid.stability).toBe('beta')
    expect(manifest.themes).toEqual(['trading-dark', 'trading-light', 'company'])
    expect(manifest.densities).toEqual(['compact', 'default', 'comfortable'])
    expect(manifest.tokens.length).toBeGreaterThan(10)
    for (const token of manifest.tokens) {
      expect(token.name).toMatch(/^--xui-[a-z0-9-]+$/)
      expect(token.values['trading-dark'], token.name).toBeDefined()
      expect(token.values['trading-light'], token.name).toBeDefined()
    }
    for (const component of manifest.components) {
      expect(component.stability).toBe(component.package === '@xui/data-grid' ? 'beta' : 'stable')
      expect(component.docs).toBe(`/components/${component.slug}/`)
      expect(component.docs.startsWith('#')).toBe(false)
    }
  })

  it('lists every exported public props interface as a part', () => {
    for (const component of manifest.components) {
      const text = declarationText(component)
      const interfaces = [...text.matchAll(/export interface ([A-Za-z0-9_]+Props)\b/g)].map(
        (match) => match[1],
      )
      const partTypes = new Set(component.parts.map((part) => part.propsType))
      for (const interfaceName of interfaces) {
        if (interfaceName.startsWith('ToolbarItem')) continue
        expect(partTypes.has(interfaceName), `${component.slug}: missing part ${interfaceName}`).toBe(
          true,
        )
      }
    }
  })

  it('maps every part to a declared interface and every manifest prop to a source prop', () => {
    for (const component of manifest.components) {
      const text = declarationText(component)
      for (const part of component.parts) {
        expect(
          new RegExp(`(?:interface|type) ${part.propsType}\\b`).test(text),
          `${component.slug}: ${part.propsType}`,
        ).toBe(true)
        for (const prop of part.props) {
          const escaped = prop.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          expect(
            new RegExp(`(?:^|[\\s;{])['"]?${escaped}['"]?\\??\\s*:`).test(text),
            `${component.slug}: ${part.propsType}.${prop.name}`,
          ).toBe(true)
        }
      }
      for (const prop of component.props) {
        expect(component.parts.some((part) => part.props.some((candidate) => candidate.name === prop.name))).toBe(
          true,
        )
      }
    }
  })

  it('contains no engine prop names or hash routes', () => {
    const declared = manifest.components.flatMap((component) => [
      ...component.props.map((prop) => prop.name),
      ...component.parts.flatMap((part) => part.props.map((prop) => prop.name)),
    ])
    for (const engine of ENGINE_PROPS) {
      expect(declared, engine).not.toContain(engine)
    }
    expect(manifestText).not.toContain('asChild')
    expect(manifestText).not.toMatch(/#\/components/)
  })

  it('verifies classes, data attributes, and CSS variables against the built package', () => {
    for (const component of manifest.components) {
      for (const className of component.classes) {
        expect(css.includes(className), `${component.slug}: ${className}`).toBe(true)
      }
      for (const attribute of component.dataAttributes) {
        expect(sources.includes(attribute), `${component.slug}: ${attribute}`).toBe(true)
      }
      for (const variable of component.cssVariables) {
        expect(css.includes(`${variable}:`), `${component.slug}: ${variable}`).toBe(true)
      }
    }
  })

  it('registers at least one real example for every component', () => {
    for (const component of manifest.components) {
      expect(component.examples.length, component.slug).toBeGreaterThan(0)
      for (const example of component.examples) {
        expect(example.path).toBe(`docs/components/examples/${component.slug}/${example.id}.tsx`)
        expect(example.publishedPath).toBe(`docs/examples/${component.slug}/${example.id}.tsx`)
        expect(existsSync(path.join(root, example.path)), example.path).toBe(true)
        const source = read(example.path)
        expect(example.source).toBe(source)
        expect(source).toContain(`data-testid="example-${component.slug}-${example.id}"`)
      }
    }
  })

  it('publishes complete type shapes for generic compound types', () => {
    for (const component of manifest.components) {
      for (const shape of component.typeShapes) {
        expect(shape.declaration, `${component.slug}: ${shape.name}`).toContain(shape.name)
        expect(shape.declaration.length, `${component.slug}: ${shape.name}`).toBeGreaterThan(10)
        expect(declarationText(component), `${component.slug}: ${shape.name}`).toContain(shape.name)
      }
    }
    const dataGrid = manifest.components.find((component) => component.slug === 'data-grid')
    expect(dataGrid?.typeShapes.map((shape) => shape.name)).toEqual([
      'DataGridColumn',
      'DataGridState',
      'DataGridHandle',
      'DataGridRealtimeStore',
      'DataGridRealtimeOptions',
      'DataGridCellContext',
      'DataGridSort',
      'DataGridSelectionMode',
      'DataGridStateUpdater',
      'DataGridScrollOptions',
    ])
    const columnShape = dataGrid?.typeShapes.find((shape) => shape.name === 'DataGridColumn')
    for (const field of ['id', 'header', 'accessor', 'cell', 'sortable', 'width', 'minWidth', 'maxWidth', 'align']) {
      expect(columnShape?.declaration, field).toContain(field)
    }
    for (const shape of dataGrid?.typeShapes ?? []) {
      expect(Array.isArray(shape.fields), shape.name).toBe(true)
      for (const field of shape.fields) {
        expect(Object.keys(field).sort()).toEqual([
          'default',
          'description',
          'kind',
          'name',
          'parameters',
          'required',
          'returnType',
          'signature',
          'type',
        ])
        expect(typeof field.name).toBe('string')
        expect(typeof field.type).toBe('string')
        expect(typeof field.required).toBe('boolean')
      }
    }
    const idField = columnShape?.fields.find((field) => field.name === 'id')
    expect(idField?.required).toBe(true)
    const widthField = columnShape?.fields.find((field) => field.name === 'width')
    expect(widthField?.required).toBe(false)
    const handleShape = dataGrid?.typeShapes.find((shape) => shape.name === 'DataGridHandle')
    const methods = handleShape?.fields.filter((field) => field.kind === 'method') ?? []
    for (const method of [
      'focusCell',
      'scrollToRow',
      'scrollToIndex',
      'getVisibleRange',
      'getState',
      'setState',
      'setSorting',
      'toggleSort',
      'setRowSelection',
      'setColumnVisibility',
      'setColumnPinned',
      'setColumnOrder',
      'setColumnSize',
      'moveColumn',
    ]) {
      expect(methods.map((field) => field.name), method).toContain(method)
    }
    const focusCell = methods.find((method) => method.name === 'focusCell')
    expect(focusCell?.signature).toContain('focusCell(rowId: DataGridRowId, columnId: string): void')
    expect(focusCell?.parameters.map((parameter) => parameter.name)).toEqual(['rowId', 'columnId'])
    expect(focusCell?.returnType).toBe('void')
    expect(focusCell?.description).toBe('Focus the cell at a row id and column id.')
  })

  it('derives every importPath from real package exports', () => {
    const reactExports = Object.keys(
      (JSON.parse(read('packages/react/package.json')) as { exports: Record<string, unknown> }).exports,
    )
    const dataGridExports = Object.keys(
      (JSON.parse(read('packages/data-grid/package.json')) as { exports: Record<string, unknown> }).exports,
    )
    const publicReact = reactExports
      .filter((key) => key.startsWith('./') && !key.endsWith('.css') && key !== './package.json')
      .map((key) => `@xui/react/${key.slice(2)}`)
    const publicDataGrid = dataGridExports
      .filter((key) => key.startsWith('./') && !key.endsWith('.css') && key !== './package.json')
      .map((key) => (key === '.' ? '@xui/data-grid' : `@xui/data-grid/${key.slice(2)}`))
    const manifestPaths = new Set(manifest.components.map((component) => component.importPath))
    for (const importPath of publicReact) expect(manifestPaths, importPath).toContain(importPath)
    for (const importPath of publicDataGrid) expect(manifestPaths, importPath).toContain(importPath)
    for (const component of manifest.components) {
      const valid =
        component.package === '@xui/react'
          ? component.importPath === '@xui/react' || publicReact.includes(component.importPath)
          : component.importPath === '@xui/data-grid' || publicDataGrid.includes(component.importPath)
      expect(valid, `${component.slug} -> ${component.importPath}`).toBe(true)
    }
  })

  it('lists common native props for native-prop components', () => {
    const input = manifest.components.find((component) => component.slug === 'input')
    const inputPart = input?.parts[0]
    expect(inputPart?.nativeElement).toBe('input')
    for (const prop of ['value', 'onChange', 'name', 'placeholder', 'type', 'disabled', 'readOnly', 'required']) {
      expect(inputPart?.nativeProps.map((entry) => entry.name), prop).toContain(prop)
    }
    for (const slug of ['textarea', 'native-select', 'number-field', 'checkbox', 'switch', 'radio-group']) {
      const component = manifest.components.find((candidate) => candidate.slug === slug)
      expect(component?.parts.some((part) => part.nativeProps.length > 0), slug).toBe(true)
    }
  })

  it('publishes unions, imports, and defaults with consistent typing', () => {
    const button = manifest.components.find((component) => component.slug === 'button')
    expect(button?.variants).toEqual(['primary', 'secondary', 'outline', 'ghost', 'danger'])
    expect(button?.sizes).toEqual(['xs', 'sm', 'md', 'lg'])
    expect(button?.props.find((prop) => prop.name === 'variant')?.default).toBe('secondary')
    for (const component of manifest.components) {
      for (const value of [...component.variants, ...component.sizes]) {
        expect(typeof value).toBe('string')
      }
      expect(component.imports).toContain(component.importPath)
      expect(component.imports).toContain(component.package)
    }
  })

  it('writes an llms guide with required sections and every component', () => {
    const llms = read('apps/docs/public/llms.txt')
    for (const section of [
      '## Install',
      '## CSS order',
      '## Theme and density',
      '## Composition (render only)',
      '## State vocabulary',
      '## Server Components and compound namespaces',
      '## DataGrid (separate 0.x package)',
      '## Components',
      '## Common pitfalls',
      '## Machine-readable manifest',
    ]) {
      expect(llms, section).toContain(section)
    }
    for (const component of manifest.components) {
      expect(llms, component.name).toContain(component.name)
      expect(llms).toContain(`/docs/components/${component.slug}.md`)
    }
    expect(llms).not.toContain('asChild')
  })
})


it('renders Calendar date prop types without truncation', () => {
  const manifest = JSON.parse(read('apps/docs/public/components.json')) as {
    components: Array<{ slug: string; props: Array<{ name: string; type: string }> }>
  }
  const calendar = manifest.components.find((component) => component.slug === 'calendar')
  for (const name of ['value', 'month', 'min', 'max', 'today']) {
    expect(calendar?.props.find((prop) => prop.name === name)?.type, name).toContain('XuiDate')
  }
  for (const component of manifest.components) {
    for (const prop of component.props) {
      expect(prop.type, `${component.slug}.${prop.name}`).not.toMatch(/TMLAttributes|type ReactNode \} \| null/)
    }
  }
})
