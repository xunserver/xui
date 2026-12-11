import { readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoText, repoRoot } from './helpers.ts'

const publicRoot = path.join(repoRoot(), 'packages/xui/src')

function publicComponentFiles(): string[] {
  return readdirSync(publicRoot)
    .filter((name) => {
      if (name === 'internal' || name === 'engine' || name === 'data-grid') return false
      const full = path.join(publicRoot, name)
      return statSync(full).isDirectory() && !name.startsWith('.')
    })
    .flatMap((directory) =>
      readdirSync(path.join(publicRoot, directory))
        .filter((file) => file.endsWith('.tsx'))
        .map((file) => `${directory}/${file}`),
    )
}

const aliasProps = [
  'isDisabled',
  'isOpen',
  'isChecked',
  'isInvalid',
  'isLoading',
  'isSelected',
  'isPressed',
  'isExpanded',
  'visible',
  'opened',
  'modelValue',
]

const compositionAliases = ['asChild', 'as', 'component']

const forbiddenEvents = ['onPress', 'onSelect', 'onVisibleChange', 'onValueChangeNative']

describe('Phase 8 API consistency', () => {
  it('does not expose boolean or composition aliases on public components', () => {
    for (const file of publicComponentFiles()) {
      const source = readRepoText(`packages/xui/src/${file}`)
      for (const alias of aliasProps) {
        expect(source, `${file} ${alias}`).not.toMatch(
          new RegExp(`\\b${alias}\\??\\s*:`),
        )
      }
      for (const alias of compositionAliases) {
        expect(source, `${file} ${alias}`).not.toMatch(new RegExp(`\\b${alias}\\??\\s*:`))
      }
      for (const event of forbiddenEvents) {
        expect(source, `${file} ${event}`).not.toMatch(new RegExp(`\\b${event}\\??\\s*:`))
      }
    }
  })

  it('keeps public declarations free of engine and internal types', () => {
    const dist = path.join(repoRoot(), 'packages/xui/dist')
    const declarations: string[] = []
    const seen = new Set<string>()
    const visit = (file: string): void => {
      if (!file.endsWith('.d.ts') || seen.has(file)) return
      seen.add(file)
      const source = readFileSyncSafe(file)
      declarations.push(file)
      for (const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
        visit(path.resolve(path.dirname(file), match[1]!).replace(/\.js$/, '.d.ts'))
      }
    }
    visit(path.join(dist, 'index.d.ts'))
    visit(path.join(dist, 'data-grid/index.d.ts'))
    const publicDeclarations = declarations.filter(
      (file) => !path.relative(dist, file).startsWith(`internal${path.sep}`),
    )
    expect(publicDeclarations.length).toBeGreaterThan(10)
    for (const file of publicDeclarations) {
      const source = readFileSyncSafe(file)
      for (const forbidden of [
        '@radix-ui',
        'react-resizable-panels',
        '@tanstack',
        '@ariakit',
        'internal/engine',
      ]) {
        expect(source, path.relative(dist, file)).not.toContain(forbidden)
      }
      expect(source, path.relative(dist, file)).not.toMatch(/\bEngine[A-Z]/)
    }
  })

  it('uses only xui classes and kebab-case data attributes', () => {
    const styles = readRepoText('packages/xui/src/styles.css')
    for (const line of styles.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('.')) continue
      const selector = trimmed.split('{')[0] ?? ''
      for (const part of selector.split(',')) {
        const selectorClass = /^\.[A-Za-z0-9_-]+/.exec(part.trim())?.[0]
        if (selectorClass !== undefined) {
          expect(selectorClass, part.trim()).toMatch(/^\.xui-[a-z0-9-]+$/)
        }
      }
    }
    const dataAttributes = styles.match(/\[data-[A-Za-z-]+/g) ?? []
    for (const attribute of dataAttributes) {
      expect(attribute, attribute).toMatch(/^\[data-[a-z0-9-]+$/)
    }
    expect(styles).not.toMatch(/\bdata-(radix|floating-ui|react-resizable)/)

    for (const file of publicComponentFiles()) {
      const source = readRepoText(`packages/xui/src/${file}`)
      for (const match of source.matchAll(/className=(["'])(.*?)\1/g)) {
        for (const token of (match[2] ?? '').split(/\s+/).filter(Boolean)) {
          expect(token, `${file} ${token}`).toMatch(/^xui-/)
        }
      }
      for (const call of source.matchAll(/joinClassNames\(([^)]*)\)/g)) {
        for (const literal of (call[1] ?? '').matchAll(/(['"])([^'"]+)\1/g)) {
          for (const token of (literal[2] ?? '').split(/\s+/).filter(Boolean)) {
            if (!token.includes('$')) expect(token, `${file} ${token}`).toMatch(/^xui-/)
          }
        }
      }
    }
  })

  it('keeps exact state triples, common states, and presentation props', () => {
    const publicSource = publicComponentFiles()
      .map((file) => readRepoText(`packages/xui/src/${file}`))
      .join('\n')
    for (const triple of [
      ['open', 'defaultOpen', 'onOpenChange'],
      ['value', 'defaultValue', 'onValueChange'],
      ['checked', 'defaultChecked', 'onCheckedChange'],
      ['pressed', 'defaultPressed', 'onPressedChange'],
    ]) {
      for (const name of triple) {
        expect(publicSource, name).toMatch(new RegExp(`\\b${name}\\b`))
      }
    }
    for (const state of ['invalid', 'disabled', 'loading', 'orientation', 'size', 'tone']) {
      expect(publicSource, state).toMatch(new RegExp(`\\b${state}\\??\\s*:`))
    }
    expect(publicSource).not.toMatch(/\bselected\??\s*:/)
    expect(publicSource).not.toMatch(/\bisSelected\b/)
  })
})

function readFileSyncSafe(file: string): string {
  return readRepoText(path.relative(repoRoot(), file))
}

describe('Phase 8 fixture parity', () => {
  it('keeps the visual-theme company scope identical to the official company fixture', () => {
    const official = readRepoText('fixtures/company-theme/src/company-theme.css')
    const visual = readRepoText('fixtures/visual-theme/src/company-theme.css')
    expect(visual).toBe(official)
  })
})
