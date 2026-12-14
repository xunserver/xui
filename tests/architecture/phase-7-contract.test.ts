import { readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

const phase7Directories = [
  'alert',
  'toast',
  'progress',
  'spinner',
  'skeleton',
  'empty-state',
  'badge',
  'avatar',
  'card',
  'kbd',
  'separator',
  'description-list',
  'breadcrumb',
  'pagination',
]

const compoundDirectories: Array<[string, string]> = [
  ['Alert', 'alert'],
  ['Toast', 'toast'],
  ['EmptyState', 'empty-state'],
  ['Card', 'card'],
  ['DescriptionList', 'description-list'],
  ['Breadcrumb', 'breadcrumb'],
]

const simpleDirectories = ['progress', 'spinner', 'skeleton', 'badge', 'avatar', 'kbd', 'separator', 'pagination']

const allSubpaths = [
  'accordion','alert','alert-dialog','avatar','badge','breadcrumb','button','button-group','card','checkbox','collapsible','combobox','context-menu','description-list','dialog','drawer','dropdown-menu','empty-state','field','icon-button','input','input-group','kbd','native-select','number-field','pagination','panel','popover','progress','radio-group','resizable','select','separator','skeleton','spinner','switch','table','tabs','textarea','toast','toggle','toggle-group','toolbar','tooltip','visually-hidden','locale','calendar','date-picker',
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

describe('Phase 7 public contract', () => {
  it('exposes the exact sorted subpath map', () => {
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/xui/package.json')
    const expected = [
      '.',
      ...[...allSubpaths].map((name) => `./${name}`),
      './data-grid',
      './styles.css',
      './data-grid/styles.css',
      './theme.css',
      './theme/tokens.css',
      './theme/trading-dark.css',
      './theme/trading-light.css',
      './tailwind',
      './tailwind.css',
      './package.json',
    ]
    expect([...Object.keys(pkg.exports)].sort()).toEqual([...expected].sort())
  })

  it('marks every part module as client and every index as server-safe', () => {
    for (const directory of phase7Directories) {
      const part = `${directory}/${directory}.tsx`
      expect(firstLine(`packages/xui/src/${part}`), part).toBe("'use client'")
      expect(firstLine(`packages/xui/src/${directory}/index.ts`), directory).not.toBe(
        "'use client'",
      )
    }
  })

  it('builds compound namespaces in server-safe indexes and keeps simple parts flat', () => {
    for (const [name, directory] of compoundDirectories) {
      expect(readRepoText(`packages/xui/src/${directory}/index.ts`), directory).toContain(
        `export const ${name} = {`,
      )
    }
    for (const directory of simpleDirectories) {
      const source = readRepoText(`packages/xui/src/${directory}/${directory}.tsx`)
      expect(source, directory).not.toMatch(/export const [A-Z][A-Za-z]+ = \{/)
    }
  })

  it('keeps engine packages and workspace APIs out of public modules', () => {
    for (const directory of phase7Directories) {
      for (const file of publicFiles(directory)) {
        const source = readRepoText(`packages/xui/src/${directory}/${file}`)
        for (const forbidden of [
          '@radix-ui',
          '@ariakit',
          'react-resizable-panels',
          'asChild',
          'component:',
          'Workspace',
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

  it('does not use trading domain semantics or domain tokens', () => {
    for (const directory of phase7Directories) {
      for (const file of publicFiles(directory)) {
        const source = readRepoText(`packages/xui/src/${directory}/${file}`)
        for (const forbidden of ['PnL', 'pnl', '--x-domain', 'profit', 'loss']) {
          expect(source, `${directory}/${file}`).not.toContain(forbidden)
        }
        expect(source, `${directory}/${file}`).not.toMatch(/\bbuy\b|\bsell\b/)
      }
    }
  })

  it('keeps Toast a non-modal live region with one live region per toast', () => {
    const source = readRepoText('packages/xui/src/toast/toast.tsx')
    expect(source).toContain('role="region"')
    expect(source).not.toContain('aria-live')
    expect(source).toContain("role={toast.tone === 'danger' ? 'alert' : 'status'}")
    expect(source).not.toContain('aria-modal')
    expect(source).not.toContain('role="dialog"')
  })

  it('carries portal scope through Toast and scopes Alert roles by tone', () => {
    const toast = readRepoText('packages/xui/src/toast/toast.tsx')
    expect(toast).toContain('PortalScopeProvider')
    expect(toast).toContain('usePortalScopeCapture')
    expect(toast).toContain('ScopedPortalContent')
    const alert = readRepoText('packages/xui/src/alert/alert.tsx')
    expect(alert).toContain("tone === 'danger' ? 'alert' : 'status'")
  })

  it('keeps Separator native-first', () => {
    const source = readRepoText('packages/xui/src/separator/separator.tsx')
    expect(source).toContain('<hr')
    expect(source).toContain("role={decorative ? 'presentation' : 'separator'}")
  })

  it('ships the documented classes, data attributes, and local variables', () => {
    const css = readRepoText('packages/xui/src/styles.css')
    for (const marker of [
      '.x-alert', '.x-alert-title', '.x-alert-description', '.x-alert-action',
      '.x-toast-viewport', '.x-toast', '.x-toast-title', '.x-toast-description', '.x-toast-close',
      '.x-progress', '.x-spinner', '.x-skeleton', '.x-empty-state',
      '.x-badge', '.x-avatar', '.x-card', '.x-card-header', '.x-card-content', '.x-card-footer',
      '.x-kbd', '.x-separator', '.x-description-list', '.x-breadcrumb', '.x-pagination',
      "[data-tone='danger']", "[data-shape='circle']", "[data-state='active']",
      '--alert-bg: var(--x-surface)', '--alert-border: var(--x-border)',
      '--toast-bg: var(--x-surface-raised)', '--toast-border: var(--x-border)',
      '--progress-track: var(--x-muted)', '--progress-bar: var(--x-primary)',
      '--spinner-fg: var(--x-muted-foreground)', '--skeleton-bg: var(--x-muted)',
      '--empty-state-fg: var(--x-muted-foreground)',
      '--badge-bg: var(--x-muted)', '--badge-fg: var(--x-foreground)', '--badge-border: var(--x-border)',
      '--avatar-bg: var(--x-muted)', '--avatar-fg: var(--x-muted-foreground)',
      '--card-bg: var(--x-surface)', '--card-border: var(--x-divider, var(--x-border))',
      '--kbd-bg: var(--x-muted)', '--kbd-border: var(--x-border)',
      '--separator-color: var(--x-divider, var(--x-border))',
      '--description-list-term-fg: var(--x-muted-foreground)',
      '--breadcrumb-fg: var(--x-muted-foreground)', '--breadcrumb-current-fg: var(--x-foreground)',
      '--pagination-bg: transparent', '--pagination-active-bg: var(--x-muted)',
    ]) {
      expect(css, marker).toContain(marker)
    }
    for (const forbidden of ['--radix-', '--floating-ui-', '--x-domain', 'data-radix-', '!important']) {
      expect(css, forbidden).not.toContain(forbidden)
    }
  })

  it('documents the component boundaries', () => {
    const readme = readRepoText('packages/xui/README.md')
    expect(readme).toMatch(/Alert is not an AlertDialog/i)
    expect(readme).toMatch(/Toast never steals focus/i)
    expect(readme).toMatch(/Card is not a layout DSL/i)
    expect(readme).toMatch(/no Workspace APIs/i)
    expect(readme).toMatch(/no trading domain semantics/i)
  })
})
