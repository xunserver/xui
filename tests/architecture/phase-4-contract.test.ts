import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot, readRepoJson, readRepoText } from './helpers.ts'

const componentSubpaths = [
  './button',
  './button-group',
  './checkbox',
  './combobox',
  './dialog',
  './field',
  './icon-button',
  './input',
  './input-group',
  './native-select',
  './number-field',
  './popover',
  './radio-group',
  './select',
  './switch',
  './textarea',
  './toggle',
  './toggle-group',
]

const publicModules = [
  'icon-button/icon-button.tsx',
  'button-group/button-group.tsx',
  'toggle/toggle.tsx',
  'toggle-group/toggle-group.tsx',
  'input-group/input-group.tsx',
  'textarea/textarea.tsx',
  'number-field/number-field.tsx',
  'checkbox/checkbox.tsx',
  'switch/switch.tsx',
  'radio-group/radio-group.tsx',
  'native-select/native-select.tsx',
  'select/select.tsx',
  'combobox/combobox.tsx',
]

const interactiveLeaves = [
  'icon-button/icon-button.tsx',
  'toggle/toggle.tsx',
  'toggle-group/toggle-group.tsx',
  'textarea/textarea.tsx',
  'number-field/number-field.tsx',
  'checkbox/checkbox.tsx',
  'switch/switch.tsx',
  'radio-group/radio-group.tsx',
  'native-select/native-select.tsx',
  'select/select.tsx',
  'combobox/combobox.tsx',
]

function firstLine(relative: string): string | undefined {
  return readFileSync(path.join(repoRoot(), 'packages/react/src', relative), 'utf8')
    .split('\n')[0]
    ?.trim()
}

function walk(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.(ts|tsx)$/.test(name)) out.push(full)
  }
  return out
}

describe('Phase 4 public components', () => {
  it('keeps the Phase 4 subpaths after later phases expand the map', () => {
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/react/package.json')
    expect(Object.keys(pkg.exports)).toEqual(
      expect.arrayContaining(['.', ...componentSubpaths, './styles.css', './package.json']),
    )
    expect(Object.keys(pkg.exports)).not.toContain('./dist/internal/*')
  })

  it('re-exports every Phase 4 component from the root barrel', () => {
    const source = readRepoText('packages/react/src/index.ts')
    for (const name of [
      'IconButton',
      'ButtonGroup',
      'Toggle',
      'ToggleGroup',
      'InputGroup',
      'Textarea',
      'NumberField',
      'Checkbox',
      'Switch',
      'RadioGroup',
      'Radio',
      'NativeSelect',
      'Select',
      'Combobox',
    ]) {
      expect(source).toContain(name)
    }
  })

  it('keeps engine imports out of public modules', () => {
    for (const relative of publicModules) {
      for (const forbidden of ['@radix-ui', '@ariakit', 'react-remove-scroll', '@floating-ui']) {
        expect(readRepoText(`packages/react/src/${relative}`), relative).not.toContain(forbidden)
      }
    }
  })

  it('marks interactive leaves as client modules', () => {
    for (const relative of interactiveLeaves) {
      expect(firstLine(relative), relative).toBe("'use client'")
    }
  })

  it('keeps presentational groups and namespace builders server-safe', () => {
    for (const relative of ['button-group/button-group.tsx', 'button-group/index.ts']) {
      expect(firstLine(relative), relative).not.toBe("'use client'")
    }
    for (const relative of ['input-group/input-group.tsx', 'input-group/index.ts']) {
      expect(firstLine(relative), relative).not.toBe("'use client'")
    }
    for (const relative of [
      'toggle-group/index.ts',
      'select/index.ts',
      'combobox/index.ts',
    ]) {
      expect(firstLine(relative), relative).not.toBe("'use client'")
    }
  })

  it('builds Phase 4 compound namespaces in server-safe index modules', () => {
    for (const entry of [
      { name: 'ToggleGroup', dir: 'toggle-group' },
      { name: 'Select', dir: 'select' },
      { name: 'Combobox', dir: 'combobox' },
    ]) {
      expect(firstLine(`${entry.dir}/index.ts`), entry.dir).not.toBe("'use client'")
      expect(
        readRepoText(`packages/react/src/${entry.dir}/${entry.dir}.tsx`),
        entry.dir,
      ).not.toContain(`export const ${entry.name} = {`)
    }
  })

  it('keeps the §17 state vocabulary distinct', () => {
    const checkbox = readRepoText('packages/react/src/checkbox/checkbox.tsx')
    expect(checkbox).toContain("'indeterminate'")
    expect(checkbox).toContain('onCheckedChange')

    const switchSource = readRepoText('packages/react/src/switch/switch.tsx')
    expect(switchSource).toContain('onCheckedChange')
    expect(switchSource).not.toContain('indeterminate')

    const toggle = readRepoText('packages/react/src/toggle/toggle.tsx')
    expect(toggle).toContain('pressed')
    expect(toggle).toContain('defaultPressed')
    expect(toggle).toContain('onPressedChange')
    expect(toggle).not.toContain('onCheckedChange')

    const radio = readRepoText('packages/react/src/radio-group/radio-group.tsx')
    expect(radio).toContain('onValueChange')
    expect(radio).toContain('value?: string')
  })

  it('keeps Select and Combobox separate with no searchable flag', () => {
    const select = readRepoText('packages/react/src/select/select.tsx')
    const combobox = readRepoText('packages/react/src/combobox/combobox.tsx')
    for (const source of [select, combobox]) {
      expect(source).not.toContain('searchable')
    }
    expect(select).toContain('onOpenChange')
    expect(select).toContain('onValueChange')
    expect(select).not.toContain('inputValue')
    expect(combobox).toContain('inputValue')
    expect(combobox).toContain('defaultInputValue')
    expect(combobox).toContain('onInputValueChange')
    expect(combobox).not.toContain("from '../select/")
  })

  it('does not add deferred components or domain controls', () => {
    const forbidden = [
      'MultiSelect',
      'TagInput',
      'Creatable',
      'Freeform',
      'VirtualizedCombobox',
      'PriceInput',
      'SymbolPicker',
    ]
    const hits: string[] = []
    for (const file of walk(path.join(repoRoot(), 'packages/react/src'))) {
      const source = readFileSync(file, 'utf8')
      for (const name of forbidden) {
        if (source.includes(name)) hits.push(`${path.relative(repoRoot(), file)}: ${name}`)
      }
    }
    expect(hits).toEqual([])
  })

  it('documents the Phase 4 structural classes and component variables', () => {
    const css = readRepoText('packages/react/src/styles.css')
    for (const marker of [
      '.xui-icon-button',
      '.xui-button-group',
      '.xui-toggle',
      '.xui-toggle-group',
      '.xui-input-group',
      '.xui-textarea',
      '.xui-number-field',
      '.xui-checkbox',
      '.xui-switch',
      '.xui-radio',
      '.xui-native-select',
      '.xui-select-trigger',
      '.xui-select-content',
      '.xui-combobox-input',
      '.xui-combobox-content',
      '--icon-button-bg',
      '--toggle-bg',
      '--input-group-bg',
      '--textarea-bg',
      '--number-field-bg',
      '--checkbox-bg',
      '--switch-bg',
      '--radio-bg',
      '--native-select-bg',
      '--select-content-bg',
      '--combobox-content-bg',
      ':active',
      'font-variant-numeric: tabular-nums',
    ]) {
      expect(css, marker).toContain(marker)
    }
    expect(css).not.toContain('!important')
    expect(css).not.toContain(':invalid')
    expect(css).not.toMatch(/--radix-/)
    expect(css).not.toMatch(/--floating-ui-/)
    expect(css).not.toMatch(/--ariakit-/)
    expect(css).not.toMatch(/data-radix-/)
  })

  it('makes Combobox content the collection scroll owner', () => {
    const css = readRepoText('packages/react/src/styles.css')
    const combobox = /\.xui-combobox-content\s*\{[^}]*\}/.exec(css)?.[0] ?? ''
    expect(combobox).toContain('overflow-y: auto')
    expect(combobox).toContain('max-height')
  })

  it('keeps InputGroup free of value ownership', () => {
    const source = readRepoText('packages/react/src/input-group/input-group.tsx')
    expect(source).not.toContain('value?:')
    expect(source).not.toContain('defaultValue')
    expect(source).not.toContain('onValueChange')
  })
})
