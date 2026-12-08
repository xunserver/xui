import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

interface PublicInterface {
  file: string
  keys: string[]
}

function declarationClosure(entry: string): string[] {
  const seen = new Set<string>()
  const sources: string[] = []
  const visit = (file: string) => {
    if (!file.endsWith('.d.ts') || seen.has(file) || !existsSync(file)) return
    seen.add(file)
    const source = readFileSync(file, 'utf8')
    sources.push(file)
    for (const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
      const specifier = match[1]!
      const candidate = path.resolve(path.dirname(file), specifier)
      visit(candidate.replace(/\.js$/, '.d.ts'))
    }
  }
  visit(entry)
  return sources
}

function collectPublicInterfaces(files: string[]): Map<string, PublicInterface> {
  const interfaces = new Map<string, PublicInterface>()
  for (const file of files) {
    const relative = path.relative(repoRoot(), file)
    if (relative.includes(`${path.sep}dist${path.sep}internal${path.sep}`)) continue
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.ES2022,
      true,
      ts.ScriptKind.TS,
    )
    const visit = (node: ts.Node) => {
      if (ts.isInterfaceDeclaration(node)) {
        const keys: string[] = []
        for (const member of node.members) {
          if (
            (ts.isPropertySignature(member) || ts.isMethodSignature(member)) &&
            member.name !== undefined
          ) {
            keys.push(member.name.getText(source))
          }
        }
        interfaces.set(node.name.text, { file: relative, keys })
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  return interfaces
}

const publicFiles = declarationClosure(
  path.join(repoRoot(), 'packages/react/dist/index.d.ts'),
)
const interfaces = collectPublicInterfaces(publicFiles)

const expectedInterfaces = [
  'ButtonProps',
  'IconButtonProps',
  'ButtonGroupProps',
  'ToggleProps',
  'ToggleGroupSingleProps',
  'ToggleGroupMultipleProps',
  'ToggleGroupItemProps',
  'InputGroupRootProps',
  'TextareaProps',
  'NumberFieldProps',
  'CheckboxProps',
  'SwitchProps',
  'RadioGroupProps',
  'RadioProps',
  'NativeSelectProps',
  'SelectRootProps',
  'SelectTriggerProps',
  'SelectContentProps',
  'SelectItemProps',
  'TooltipContentProps',
  'DropdownMenuContentProps',
  'DropdownMenuSubContentProps',
  'ContextMenuContentProps',
  'ContextMenuSubContentProps',
  'ComboboxRootProps',
  'ComboboxInputProps',
  'ComboboxContentProps',
  'ComboboxItemProps',
  'PopoverRootProps',
  'PopoverContentProps',
  'DialogRootProps',
  'DialogContentProps',
  'CalendarGridProps',
  'DatePickerClearProps',
  'DatePickerContentProps',
  'DatePickerTriggerProps',
  'DatePickerInputProps',
  'DatePickerRootProps',
  'CalendarNextButtonProps',
  'CalendarPrevButtonProps',
  'CalendarTitleProps',
  'CalendarHeaderProps',
  'CalendarRootProps',
  'LocaleProviderProps',
]

const enginePrivateProps = [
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

function keys(name: string): string[] {
  const entry = interfaces.get(name)
  expect(entry, `${name} must be part of the public declaration closure`).toBeDefined()
  return entry!.keys
}

describe('public component prop keys', () => {
  it('generates prop key sets from the built public declaration closure', () => {
    expect(publicFiles.length).toBeGreaterThan(10)
    expect(interfaces.size).toBeGreaterThan(expectedInterfaces.length)
    for (const name of expectedInterfaces) {
      expect(interfaces.has(name), name).toBe(true)
    }
  })

  it('does not expose engine-private prop names on any public interface', () => {
    const offenders: string[] = []
    for (const [name, entry] of interfaces) {
      for (const key of entry.keys) {
        if (enginePrivateProps.includes(key)) offenders.push(`${name}.${key} (${entry.file})`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('uses one floating vocabulary on every public floating surface', () => {
    for (const name of [
      'TooltipContentProps',
      'DropdownMenuContentProps',
      'PopoverContentProps',
      'SelectContentProps',
    ]) {
      expect(keys(name), name).toEqual(
        expect.arrayContaining(['side', 'distance', 'align', 'alignmentOffset']),
      )
      for (const banned of ['placement', 'alignment', 'offset']) {
        expect(keys(name), `${name}.${banned}`).not.toContain(banned)
      }
    }
    for (const name of ['DropdownMenuSubContentProps', 'ContextMenuSubContentProps']) {
      expect(keys(name), name).toEqual(
        expect.arrayContaining(['align', 'distance', 'alignmentOffset']),
      )
      for (const banned of ['placement', 'alignment', 'offset', 'side']) {
        expect(keys(name), `${name}.${banned}`).not.toContain(banned)
      }
    }
    for (const name of ['PopoverContentProps', 'SelectContentProps']) {
      expect(keys(name), name).toEqual(
        expect.arrayContaining(['keepInView', 'viewportPadding']),
      )
    }
    for (const banned of ['placement', 'alignment', 'offset']) {
      expect(keys('ContextMenuContentProps'), banned).not.toContain(banned)
    }
  })

  it('keeps the §17 state vocabulary distinct', () => {
    expect(keys('ToggleProps')).toEqual(
      expect.arrayContaining(['pressed', 'defaultPressed', 'onPressedChange']),
    )
    expect(keys('ToggleProps')).not.toContain('checked')
    expect(keys('CheckboxProps')).toEqual(
      expect.arrayContaining(['checked', 'defaultChecked', 'onCheckedChange', 'name', 'value']),
    )
    expect(keys('SwitchProps')).toEqual(
      expect.arrayContaining(['checked', 'defaultChecked', 'onCheckedChange', 'name', 'value']),
    )
    expect(keys('SwitchProps')).not.toContain('indeterminate')
    expect(keys('RadioGroupProps')).toEqual(
      expect.arrayContaining(['value', 'defaultValue', 'onValueChange']),
    )
  })

  it('keeps Select and Combobox state shapes separate', () => {
    expect(keys('SelectRootProps')).toEqual(
      expect.arrayContaining(['value', 'defaultValue', 'onValueChange', 'open', 'defaultOpen', 'onOpenChange']),
    )
    expect(keys('SelectRootProps')).not.toContain('inputValue')
    expect(keys('ComboboxRootProps')).toEqual(
      expect.arrayContaining([
        'value',
        'defaultValue',
        'onValueChange',
        'inputValue',
        'defaultInputValue',
        'onInputValueChange',
        'open',
        'defaultOpen',
        'onOpenChange',
        'name',
        'form',
      ]),
    )
  })

  it('does not expose a modal prop on Dialog or a searchable prop on Select', () => {
    expect(keys('DialogRootProps')).not.toContain('modal')
    expect(keys('SelectRootProps')).not.toContain('searchable')
    expect(keys('SelectContentProps')).not.toContain('searchable')
  })

  it('keeps Field explicit presence and group controls in the public contract', () => {
    expect(keys('FieldRootProps')).toEqual(
      expect.arrayContaining(['controlId', 'group', 'hasDescription', 'hasError']),
    )
  })
})
