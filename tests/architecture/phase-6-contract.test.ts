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
  return readdirSync(path.join(repoRoot(), 'packages/react/src', directory)).filter((name) =>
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
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/react/package.json')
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
      expect(firstLine(`packages/react/src/${part}`), part).toBe("'use client'")
      expect(firstLine(`packages/react/src/${directory}/index.ts`), directory).not.toBe(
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
      expect(readRepoText(`packages/react/src/${directory}/index.ts`), directory).toContain(
        `export const ${name} = {`,
      )
      expect(
        readRepoText(`packages/react/src/${directory}/${directory}.tsx`),
        directory,
      ).not.toContain(`export const ${name} = {`)
    }
  })

  it('keeps engine packages out of public modules', () => {
    for (const directory of phase6Directories) {
      for (const file of publicFiles(directory)) {
        const source = readRepoText(`packages/react/src/${directory}/${file}`)
        for (const forbidden of [
          '@radix-ui',
          'react-resizable-panels',
          '@tanstack/react-virtual',
          '@tanstack/virtual',
          '@xui/data-grid',
        ]) {
          expect(source, `${directory}/${file}`).not.toContain(forbidden)
        }
      }
    }
  })

  it('does not expose composition aliases, workspace APIs, or DataGrid behavior', () => {
    for (const directory of phase6Directories) {
      for (const file of publicFiles(directory)) {
        const source = readRepoText(`packages/react/src/${directory}/${file}`)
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
        const relative = `packages/react/src/${directory}/${file}`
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
    const css = readRepoText('packages/react/src/styles.css')
    for (const marker of [
      '.xui-toolbar',
      '.xui-toolbar-item',
      '.xui-toolbar-link',
      '.xui-toolbar-separator',
      '.xui-panel',
      '.xui-panel-header',
      '.xui-panel-body',
      '.xui-resizable-root',
      '.xui-resizable-panel',
      '.xui-resizable-handle',
      '.xui-table',
      '.xui-table-header',
      '.xui-table-body',
      '.xui-table-row',
      '.xui-table-head',
      '.xui-table-cell',
      '.xui-table-caption',
      "[data-orientation='vertical']",
      '--toolbar-bg: var(--xui-surface)',
      '--toolbar-border: var(--xui-border)',
      '--panel-bg: var(--xui-surface)',
      '--panel-border: var(--xui-border)',
      '--panel-header-bg: var(--xui-surface-raised)',
      '--resizable-handle-bg: var(--xui-border)',
      '--resizable-handle-active-bg: var(--xui-focus-ring)',
      '--table-header-bg: var(--xui-surface-raised)',
      '--table-row-hover-bg: var(--xui-muted)',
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
    expect(cssBlock(css, '.xui-panel-body')).not.toContain('overflow')
    expect(cssBlock(css, '.xui-table')).not.toContain('overflow')
  })

  it('documents the component boundaries', () => {
    const readme = readRepoText('packages/react/README.md')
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
    }>('packages/react/package.json')
    expect(pkg.dependencies?.['react-resizable-panels']).toBe('4.27.1')
    expect(pkg.peerDependencies['react-resizable-panels']).toBeUndefined()
  })
})
