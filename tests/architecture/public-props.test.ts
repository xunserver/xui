import { readFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

interface PublicInterface {
  file: string
  name: string
}

const publicInterfaces: PublicInterface[] = [
  { file: 'popover/popover.tsx', name: 'PopoverRootProps' },
  { file: 'popover/popover.tsx', name: 'PopoverTriggerProps' },
  { file: 'popover/popover.tsx', name: 'PopoverContentProps' },
  { file: 'popover/popover.tsx', name: 'PopoverCloseProps' },
  { file: 'dialog/dialog.tsx', name: 'DialogRootProps' },
  { file: 'dialog/dialog.tsx', name: 'DialogTriggerProps' },
  { file: 'dialog/dialog.tsx', name: 'DialogContentProps' },
  { file: 'toggle-group/toggle-group.tsx', name: 'ToggleGroupSingleProps' },
  { file: 'toggle-group/toggle-group.tsx', name: 'ToggleGroupMultipleProps' },
  { file: 'radio-group/radio-group.tsx', name: 'RadioGroupProps' },
  { file: 'select/select.tsx', name: 'SelectRootProps' },
  { file: 'select/select.tsx', name: 'SelectTriggerProps' },
  { file: 'select/select.tsx', name: 'SelectContentProps' },
  { file: 'select/select.tsx', name: 'SelectItemProps' },
  { file: 'combobox/combobox.tsx', name: 'ComboboxRootProps' },
  { file: 'combobox/combobox.tsx', name: 'ComboboxInputProps' },
  { file: 'combobox/combobox.tsx', name: 'ComboboxContentProps' },
  { file: 'combobox/combobox.tsx', name: 'ComboboxItemProps' },
]

const enginePrivateProps = [
  'modal',
  'collisionPadding',
  'avoidCollisions',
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
]

function declaredKeys(file: string, interfaceName: string): string[] {
  const absolute = path.join(repoRoot(), 'packages/react/src', file)
  const source = ts.createSourceFile(
    absolute,
    readFileSync(absolute, 'utf8'),
    ts.ScriptTarget.ES2022,
    true,
    ts.ScriptKind.TSX,
  )
  const keys: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isInterfaceDeclaration(node) && node.name.text === interfaceName) {
      for (const member of node.members) {
        if (ts.isPropertySignature(member) && member.name !== undefined) {
          keys.push(member.name.getText(source))
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return keys
}

describe('public component prop keys', () => {
  it('does not expose engine-private prop names on public overlay types', () => {
    const offenders: string[] = []
    for (const entry of publicInterfaces) {
      const keys = declaredKeys(entry.file, entry.name)
      for (const key of keys) {
        if (enginePrivateProps.includes(key)) {
          offenders.push(`${entry.file} ${entry.name}.${key}`)
        }
      }
    }
    expect(offenders).toEqual([])
  })

  it('keeps the dismiss intent in XUI vocabulary', () => {
    const keys = declaredKeys('popover/popover.tsx', 'PopoverRootProps')
    expect(keys).toContain('onDismiss')
    expect(keys).not.toContain('onOpenAutoFocus')
  })

  it('does not expose a modal prop on Dialog', () => {
    expect(declaredKeys('dialog/dialog.tsx', 'DialogRootProps')).not.toContain('modal')
  })
})
