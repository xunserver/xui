import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot, readRepoJson, readRepoText } from './helpers.ts'

const publicModules = [
  'button/button.tsx',
  'input/input.tsx',
  'field/field-context.ts',
  'field/field.tsx',
  'popover/popover.tsx',
  'dialog/dialog.tsx',
]

const componentModules = [
  'button/button.tsx',
  'input/input.tsx',
  'field/field.tsx',
  'popover/popover.tsx',
  'dialog/dialog.tsx',
]

describe('Phase 3 public components', () => {
  it('keeps the five Phase 3 component subpaths after later phases expand the map', () => {
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/react/package.json')
    expect(Object.keys(pkg.exports)).toEqual(
      expect.arrayContaining([
        '.',
        './button',
        './dialog',
        './field',
        './input',
        './popover',
        './styles.css',
        './package.json',
      ]),
    )
  })

  it('re-exports every component from the root barrel', () => {
    const source = readRepoText('packages/react/src/index.ts')
    for (const name of ['Button', 'Dialog', 'Field', 'Input', 'Popover']) {
      expect(source).toContain(name)
    }
  })

  it('does not add forbidden Button props or composition aliases', () => {
    const source = readRepoText('packages/react/src/button/button.tsx')
    for (const forbidden of ['color?', 'block?', 'icon?', 'iconPosition?', 'rounded?', 'elevation?']) {
      expect(source).not.toContain(forbidden)
    }
    for (const relative of componentModules) {
      const moduleSource = readRepoText(`packages/react/src/${relative}`)
      expect(moduleSource).not.toMatch(/\basChild\b/)
      expect(moduleSource).not.toMatch(/\bcomponent\s*:/)
    }
  })

  it('keeps the behavior engine out of public modules', () => {
    for (const relative of publicModules) {
      const source = readRepoText(`packages/react/src/${relative}`)
      expect(source).not.toContain('@radix-ui')
      expect(source).not.toContain('react-remove-scroll')
      expect(source).not.toContain('@floating-ui')
    }
  })

  it('declares client boundaries on interactive leaves', () => {
    const root = path.join(repoRoot(), 'packages/react/src')
    const firstLine = (relative: string) =>
      readFileSync(path.join(root, relative), 'utf8').split('\n')[0]?.trim()
    for (const relative of publicModules) {
      expect(firstLine(relative), relative).toBe("'use client'")
    }
  })

  it('constructs compound namespaces in server-safe index modules', () => {
    const root = path.join(repoRoot(), 'packages/react/src')
    const firstLine = (relative: string) =>
      readFileSync(path.join(root, relative), 'utf8').split('\n')[0]?.trim()
    const namespaces = [
      { name: 'Field', dir: 'field' },
      { name: 'Popover', dir: 'popover' },
      { name: 'Dialog', dir: 'dialog' },
    ]
    for (const entry of namespaces) {
      expect(firstLine(`${entry.dir}/index.ts`), entry.dir).not.toBe("'use client'")
      expect(
        readRepoText(`packages/react/src/${entry.dir}/${entry.dir}.tsx`),
        entry.dir,
      ).not.toContain(`export const ${entry.name} = {`)
    }
  })

  it('documents the structural classes, state attributes, and component-local variables', () => {
    const css = readRepoText('packages/react/src/styles.css')
    for (const marker of [
      '.xui-button',
      '.xui-input',
      '.xui-field',
      '.xui-field-label',
      '.xui-field-description',
      '.xui-field-error',
      '.xui-popover-content',
      '.xui-dialog-content',
      '[data-variant=',
      '[data-size=',
      '[data-loading]',
      '[data-invalid]',
      '--button-bg',
      '--input-border',
      '--popover-bg',
      '--dialog-bg',
    ]) {
      expect(css).toContain(marker)
    }
    expect(css).not.toContain('!important')
    expect(css).not.toContain(':invalid')
    expect(css).not.toMatch(/--radix-/)
    expect(css).not.toMatch(/--floating-ui-/)
    expect(css).toContain(':active')
    expect(css).toContain('font-variant-numeric: tabular-nums')
    expect(css).toContain('--dialog-overlay-bg')
    expect(css).not.toContain('rgb(0 0 0 / 0.5)')
  })
})
