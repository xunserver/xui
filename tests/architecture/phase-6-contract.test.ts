import { readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

const phase6Directories = ['toolbar', 'panel', 'resizable', 'table']

const allSubpaths = [
  'accordion',
  'alert-dialog',
  'button',
  'button-group',
  'checkbox',
  'collapsible',
  'combobox',
  'context-menu',
  'dialog',
  'drawer',
  'dropdown-menu',
  'field',
  'icon-button',
  'input',
  'input-group',
  'native-select',
  'number-field',
  'panel',
  'popover',
  'radio-group',
  'resizable',
  'select',
  'switch',
  'table',
  'tabs',
  'textarea',
  'toggle',
  'toggle-group',
  'toolbar',
  'tooltip',
]

const enginePrivateIdentifiers = [
  'defaultLayout',
  'defaultSize',
  'minSize',
  'maxSize',
  'collapsedSize',
  'collapsedThreshold',
  'collapsible',
  'onLayoutChanged',
  'panelRef',
  'groupRef',
  'elementRef',
  'resizePreviewMode',
  'snapBehavior',
  'snapSizes',
  'groupResizeBehavior',
  'loop',
  'asChild',
]

function firstLine(relative: string): string | undefined {
  return readRepoText(relative).split('\n')[0]?.trim()
}

function publicFiles(directory: string): string[] {
  return readdirSync(path.join(repoRoot(), 'packages/xui/src', directory)).filter((name) =>
    /\.(ts|tsx)$/.test(name),
  )
}

function cssBlock(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) return ''
  const end = css.indexOf('}', start)
  return css.slice(start, end)
}

describe('Phase 6 public contract', () => {
  it('keeps the Phase 6 subpaths as later phases expand the map', () => {
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/xui/package.json')
    expect(Object.keys(pkg.exports)).toEqual(
      expect.arrayContaining([
        '.',
        ...[...allSubpaths].map((name) => `./${name}`),
        './styles.css',
        './package.json',
      ]),
    )
    expect(Object.keys(pkg.exports)).not.toContain('./dist/internal/*')
  })

  it('marks every part module as client and every namespace index as server-safe', () => {
    for (const directory of phase6Directories) {
      const part = `${directory}/${directory}.tsx`
      expect(firstLine(`packages/xui/src/${part}`), part).toBe("'use client'")
      expect(firstLine(`packages/xui/src/${directory}/index.ts`), directory).not.toBe(
        "'use client'",
      )
    }
  })

  it('builds every namespace object in the server-safe index', () => {
    const namespaces: Array<[string, string]> = [
      ['Toolbar', 'toolbar'],
      ['Panel', 'panel'],
      ['Resizable', 'resizable'],
      ['Table', 'table'],
    ]
    for (const [name, directory] of namespaces) {
      expect(readRepoText(`packages/xui/src/${directory}/index.ts`), directory).toContain(
        `export const ${name} = {`,
      )
      expect(
        readRepoText(`packages/xui/src/${directory}/${directory}.tsx`),
        directory,
      ).not.toContain(`export const ${name} = {`)
    }
  })

  it('keeps engine packages out of public modules', () => {
    for (const directory of phase6Directories) {
      for (const file of publicFiles(directory)) {
        const source = readRepoText(`packages/xui/src/${directory}/${file}`)
        for (const forbidden of [
          '@radix-ui',
          'react-resizable-panels',
          '@tanstack/react-virtual',
          '@tanstack/virtual',
          '@xunserver/xui/data-grid',
        ]) {
          expect(source, `${directory}/${file}`).not.toContain(forbidden)
        }
      }
    }
  })

  it('does not expose composition aliases, workspace APIs, or DataGrid behavior', () => {
    for (const directory of phase6Directories) {
      for (const file of publicFiles(directory)) {
        const source = readRepoText(`packages/xui/src/${directory}/${file}`)
        for (const forbidden of [
          'asChild',
          'component:',
          'Workspace',
          'WorkspaceTabs',
          'DockManager',
          'FloatingWindow',
          'Popout',
          'DataGrid',
        ]) {
          expect(source, `${directory}/${file}`).not.toContain(forbidden)
        }
      }
    }
  })

  it('declares no engine prop identifiers in public props interfaces', () => {
    const offenders: string[] = []
    for (const directory of phase6Directories) {
      for (const file of publicFiles(directory)) {
        const relative = `packages/xui/src/${directory}/${file}`
        const source = readRepoText(relative)
        for (const identifier of enginePrivateIdentifiers) {
          if (new RegExp(`^\\s*${identifier}\\??\\s*:`, 'm').test(source)) {
            offenders.push(`${relative}: ${identifier}`)
          }
        }
      }
    }
    expect(offenders).toEqual([])
  })

  it('uses only documented classes and data attributes in public CSS', () => {
    const css = readRepoText('packages/xui/src/styles.css')
    for (const marker of [
      '.x-toolbar',
      '.x-toolbar-item',
      '.x-toolbar-link',
      '.x-toolbar-separator',
      '.x-panel',
      '.x-panel-header',
      '.x-panel-body',
      '.x-resizable-root',
      '.x-resizable-panel',
      '.x-resizable-handle',
      '.x-table',
      '.x-table-header',
      '.x-table-body',
      '.x-table-row',
      '.x-table-head',
      '.x-table-cell',
      '.x-table-caption',
      "[data-orientation='vertical']",
      '--toolbar-bg: transparent',
      '--toolbar-border: transparent',
      '--panel-bg: var(--x-surface)',
      '--panel-border: var(--x-divider, var(--x-border))',
      '--panel-header-bg: var(--x-surface)',
      '--resizable-handle-bg: var(--x-divider, var(--x-border))',
      '--resizable-handle-active-bg: var(--x-focus-ring)',
      '--table-header-bg: transparent',
      '--table-row-hover-bg: var(--x-muted)',
    ]) {
      expect(css, marker).toContain(marker)
    }
    for (const forbidden of [
      '--radix-',
      '--floating-ui-',
      'data-radix-',
      'data-panel',
      'data-separator',
      'data-group',
      'data-resizing',
      '!important',
    ]) {
      expect(css, forbidden).not.toContain(forbidden)
    }
    expect(cssBlock(css, '.x-panel-body')).toContain('overflow: auto')
    expect(cssBlock(css, '.x-panel-body')).toContain('min-height: 0')
    expect(cssBlock(css, '.x-table')).not.toContain('overflow')
  })

  it('documents the component boundaries', () => {
    const readme = readRepoText('packages/xui/README.md')
    expect(readme).toMatch(/Panel does not resize, collapse, dock, drag/i)
    expect(readme).toMatch(/Resizable does not dock, detach, or float/i)
    expect(readme).toMatch(/Table is not a DataGrid/i)
    expect(readme).toMatch(/no Workspace APIs/i)
    expect(readme).toMatch(/onLayoutChange[\s\S]*onLayoutCommit/i)
  })

  it('keeps the resize engine out of the public peer contract', () => {
    const pkg = readRepoJson<{
      dependencies?: Record<string, string>
      peerDependencies: Record<string, string>
    }>('packages/xui/package.json')
    expect(pkg.dependencies?.['react-resizable-panels']).toBe('4.27.1')
    expect(pkg.peerDependencies['react-resizable-panels']).toBeUndefined()
  })
})
