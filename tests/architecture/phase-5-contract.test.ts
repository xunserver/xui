import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

const phase5Directories = [
  'tooltip',
  'dropdown-menu',
  'context-menu',
  'alert-dialog',
  'drawer',
  'tabs',
  'accordion',
  'collapsible',
]

const componentSubpaths = [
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
  'popover',
  'radio-group',
  'select',
  'switch',
  'tabs',
  'textarea',
  'toggle',
  'toggle-group',
  'tooltip',
]

const enginePrivateIdentifiers = [
  'sideOffset',
  'alignOffset',
  'avoidCollisions',
  'collisionPadding',
  'delayDuration',
  'skipDelayDuration',
  'disableHoverableContent',
  'textValue',
  'onSelect',
  'forceMount',
  'asChild',
  'defaultSize',
  'minSize',
  'maxSize',
  'collapsedSize',
  'defaultLayout',
  'onLayoutChanged',
  'collapsible',
  'loop',
  'onEscapeKeyDown',
  'onPointerDownOutside',
  'onFocusOutside',
  'onInteractOutside',
  'onOpenAutoFocus',
  'onCloseAutoFocus',
]

function firstLine(relative: string): string | undefined {
  return readRepoText(relative).split('\n')[0]?.trim()
}

function publicFiles(directory: string): string[] {
  const root = path.join(repoRoot(), 'packages/react/src', directory)
  return readdirSync(root).filter((name) => /\.(ts|tsx)$/.test(name))
}

describe('Phase 5 public contract', () => {
  it('keeps the Phase 5 subpaths as later phases expand the map', () => {
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/react/package.json')
    expect(Object.keys(pkg.exports)).toEqual(
      expect.arrayContaining([
        '.',
        ...[...componentSubpaths].map((name) => `./${name}`),
        './styles.css',
        './package.json',
      ]),
    )
    expect(Object.keys(pkg.exports)).not.toContain('./dist/internal/*')
  })

  it('marks every part module as a client module and every namespace index as server-safe', () => {
    for (const directory of phase5Directories) {
      const files = publicFiles(directory)
      const part = `${directory}/${directory}.tsx`
      expect(files, directory).toContain(`${directory}.tsx`)
      expect(firstLine(`packages/react/src/${part}`), part).toBe("'use client'")
      expect(files, directory).toContain('index.ts')
      expect(
        firstLine(`packages/react/src/${directory}/index.ts`),
        directory,
      ).not.toBe("'use client'")
    }
  })

  it('builds each namespace object in the server-safe index', () => {
    const namespaces: Array<[string, string]> = [
      ['Tooltip', 'tooltip'],
      ['DropdownMenu', 'dropdown-menu'],
      ['ContextMenu', 'context-menu'],
      ['AlertDialog', 'alert-dialog'],
      ['Drawer', 'drawer'],
      ['Tabs', 'tabs'],
      ['Accordion', 'accordion'],
      ['Collapsible', 'collapsible'],
    ]
    for (const [name, directory] of namespaces) {
      expect(
        readRepoText(`packages/react/src/${directory}/index.ts`),
        directory,
      ).toContain(`export const ${name} = {`)
      expect(
        readRepoText(`packages/react/src/${directory}/${directory}.tsx`),
        directory,
      ).not.toContain(`export const ${name} = {`)
    }
  })

  it('keeps engine imports and low-level overlay primitives out of public modules', () => {
    for (const directory of phase5Directories) {
      for (const file of publicFiles(directory)) {
        const source = readRepoText(`packages/react/src/${directory}/${file}`)
        for (const forbidden of [
          '@radix-ui',
          'react-remove-scroll',
          '@floating-ui',
          '@ariakit',
          'internal/overlay/position',
          'internal/overlay/dismiss',
          'internal/overlay/focus',
          'internal/overlay/layer',
          'internal/overlay/presence',
          'internal/overlay/scroll-lock',
        ]) {
          expect(source, `${directory}/${file}`).not.toContain(forbidden)
        }
      }
    }
  })

  it('does not expose composition aliases, engine props, routing, or workspace APIs', () => {
    for (const directory of phase5Directories) {
      for (const file of publicFiles(directory)) {
        const source = readRepoText(`packages/react/src/${directory}/${file}`)
        for (const forbidden of [
          'asChild',
          'forceMount',
          'component:',
          'Workspace',
          'DockManager',
          'FloatingWindow',
          'Popout',
          'history.pushState',
          'location.href',
        ]) {
          expect(source, `${directory}/${file}`).not.toContain(forbidden)
        }
      }
    }
  })

  it('declares no unambiguous engine prop identifiers in public props interfaces', () => {
    const offenders: string[] = []
    for (const directory of phase5Directories) {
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

  it('keeps Tabs string-identified with no index props', () => {
    const source = readRepoText('packages/react/src/tabs/tabs.tsx')
    for (const forbidden of ['index?', 'activeIndex', 'selectedIndex', 'tabIndex?']) {
      expect(source).not.toContain(forbidden)
    }
    expect(source).toContain('value: string')
  })

  it('keeps Tooltip non-interactive and Menu separate from Select', () => {
    const tooltip = readRepoText('packages/react/src/tooltip/tooltip.tsx')
    expect(tooltip).not.toContain('interactive?')
    const root = readRepoText('packages/react/src/dropdown-menu/dropdown-menu.tsx')
    expect(root).not.toContain('DropdownMenuRootProps {\n  value')
    const readme = readRepoText('packages/react/README.md')
    expect(readme).toMatch(/Tooltip content is \*\*non-interactive\*\*/)
    expect(readme).toMatch(/menu is \*\*not a select\*\*/i)
  })

  it('documents the Tabs, Accordion, Drawer, and AlertDialog boundaries', () => {
    const readme = readRepoText('packages/react/README.md')
    expect(readme).toMatch(/do \*\*not\*\* implicitly select/i)
    expect(readme).toMatch(/mounted and hidden/i)
    expect(readme).toMatch(/string\s*`value`/i)
    expect(readme).toMatch(/not\*\* a Sidebar, a\s+DockPanel, or a persistent Inspector/i)
    expect(readme).toMatch(/Outside pointer-down does not dismiss/i)
    const alertDialog = readRepoText('packages/react/src/alert-dialog/index.ts')
    expect(alertDialog).not.toContain('Close:')
    const alertDialogPart = readRepoText('packages/react/src/alert-dialog/alert-dialog.tsx')
    expect(alertDialogPart).not.toContain('onPointerDownOutside')
  })

  it('ships the documented classes, data attributes, and local variables without engine tokens', () => {
    const css = readRepoText('packages/react/src/styles.css')
    const readme = readRepoText('packages/react/README.md')
    for (const marker of [
      '.xui-tooltip-content',
      '.xui-menu-content',
      '.xui-menu-sub-content',
      '.xui-menu-item',
      '.xui-menu-checkbox-item',
      '.xui-menu-radio-item',
      '.xui-alert-dialog-overlay',
      '.xui-alert-dialog-content',
      '.xui-drawer-overlay',
      '.xui-drawer-content',
      '.xui-tabs-trigger',
      '.xui-tabs-content',
      '.xui-accordion-trigger',
      '.xui-collapsible-trigger',
      'data-side',
      "[data-state='active']",
      "--tooltip-bg: var(--xui-foreground)",
      "--tooltip-fg: var(--xui-background)",
      "--tooltip-border: var(--xui-border-strong)",
      "--menu-bg: var(--xui-surface-raised)",
      "--menu-border: var(--xui-border)",
      "--menu-item-highlight-bg: var(--xui-muted)",
      "--alert-dialog-bg: var(--xui-surface-raised)",
      "--alert-dialog-border: var(--xui-border)",
      "--drawer-bg: var(--xui-surface)",
      "--drawer-border: var(--xui-border)",
      "--tabs-list-bg: var(--xui-surface-sunken)",
      "--tabs-trigger-fg: var(--xui-muted-foreground)",
      "--tabs-trigger-active-bg: var(--xui-surface-raised)",
      "--accordion-bg: var(--xui-surface)",
      "--accordion-trigger-hover-bg: var(--xui-muted)",
      "--collapsible-trigger-hover-bg: var(--xui-muted)",
    ]) {
      expect(css, marker).toContain(marker)
    }
    expect(readme).toContain('data-align')
    for (const forbidden of ['--radix-', '--floating-ui-', 'data-radix-', '!important']) {
      expect(css).not.toContain(forbidden)
    }
  })
})

describe('Phase 5 source tree', () => {
  it('keeps every Phase 5 directory present with a part module and an index', () => {
    for (const directory of phase5Directories) {
      const root = path.join(repoRoot(), 'packages/react/src', directory)
      expect(statSync(root).isDirectory(), directory).toBe(true)
      const names = readdirSync(root)
      expect(names, directory).toContain(`${directory}.tsx`)
      expect(names, directory).toContain('index.ts')
    }
  })

  it('renders the four fixture probes', () => {
    const probes = [
      'fixtures/vite-react/src/Phase5Probe.tsx',
      'fixtures/no-tailwind/src/Phase5Probe.tsx',
      'fixtures/company-theme/src/Phase5Probe.tsx',
      'fixtures/next-rsc/app/Phase5Probe.tsx',
    ]
    for (const probe of probes) {
      const source = readFileSync(path.join(repoRoot(), probe), 'utf8')
      expect(source).toContain('p5-tooltip-trigger')
      expect(source).toContain('p5-tabs')
    }
  })
})
