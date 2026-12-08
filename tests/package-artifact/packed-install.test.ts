import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'

describe('packed artifacts', () => {
  it('installs and exposes the theme, react, tailwind, and data-grid contracts from tarballs', () => {
    const root = repoRoot()

    const packDestination = mkdtempSync(path.join(os.tmpdir(), 'xui-pack-'))
    const gridPackDestination = mkdtempSync(path.join(os.tmpdir(), 'xui-grid-pack-'))
    const consumer = mkdtempSync(path.join(os.tmpdir(), 'xui-artifact-'))

    try {
      const pack = (packageDirectory: string) => {
        const output = execFileSync(
          'npm',
          ['pack', '--json', '--pack-destination', packDestination],
          { cwd: path.join(root, packageDirectory), encoding: 'utf8' },
        )
        const parsed = JSON.parse(output) as
          | { filename: string }[]
          | Record<string, { filename: string }>
        const packed = Array.isArray(parsed) ? parsed : Object.values(parsed)
        const entry = packed[0]
        expect(entry, `${packageDirectory} pack output`).toBeDefined()
        return path.resolve(packDestination, entry!.filename)
      }

      const packGrid = () => {
        execFileSync('pnpm', ['pack', '--pack-destination', gridPackDestination], {
          cwd: path.join(root, 'packages/data-grid'),
          stdio: 'inherit',
        })
        const name = readdirSync(gridPackDestination).find((entry) =>
          entry.endsWith('.tgz'),
        )
        expect(name, 'data-grid pack output').toBeDefined()
        return path.resolve(gridPackDestination, name!)
      }

      const themeTgz = pack('packages/theme')
      const reactTgz = pack('packages/react')
      const tailwindTgz = pack('packages/tailwind')
      const gridTgz = packGrid()

      writeFileSync(
        path.join(consumer, 'package.json'),
        JSON.stringify({
          name: 'xui-artifact-consumer',
          private: true,
          type: 'module',
          dependencies: {
            react: `file:${path.join(root, 'node_modules/react')}`,
            'react-dom': `file:${path.join(root, 'node_modules/react-dom')}`,
          },
        }),
      )

      execFileSync(
        'npm',
        [
          'install',
          '--omit=peer',
          '--no-audit',
          '--no-fund',
          themeTgz,
          reactTgz,
          tailwindTgz,
          gridTgz,
        ],
        { cwd: consumer, stdio: 'inherit' },
      )

      const readInstalled = (relativePath: string) =>
        readFileSync(path.join(consumer, 'node_modules', relativePath), 'utf8')

      const theme = readInstalled('@xui/theme/src/trading-dark.css')
      expect(theme).toContain('@import "./tokens.css";')
      expect(theme).toContain('--xui-background')

      const tokens = readInstalled('@xui/theme/src/tokens.css')
      expect(tokens).toContain('--xui-gray-900')
      expect(tokens).toContain('--xui-control-height-md')

      const themeLight = readInstalled('@xui/theme/src/trading-light.css')
      expect(themeLight).toContain("data-xui-theme='trading-light'")

      const reactStyles = readInstalled('@xui/react/dist/styles.css')
      expect(reactStyles).toContain('@layer theme, base, xui.tokens, xui.base, xui.components;')
      for (const marker of [
        '.xui-button',
        '.xui-input',
        '.xui-field',
        '.xui-popover-content',
        '.xui-dialog-content',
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
        '.xui-select-content',
        '.xui-combobox-content',
        '.xui-tooltip-content',
        '.xui-menu-content',
        '.xui-alert-dialog-content',
        '.xui-drawer-content',
        '.xui-tabs-trigger',
        '.xui-accordion-trigger',
        '.xui-collapsible-trigger',
        '.xui-toolbar',
        '.xui-panel',
        '.xui-resizable-handle',
        '.xui-table',
        '.xui-alert',
        '.xui-toast',
        '.xui-progress',
        '.xui-spinner',
        '.xui-skeleton',
        '.xui-empty-state',
        '.xui-badge',
        '.xui-avatar',
        '.xui-card',
        '.xui-kbd',
        '.xui-separator',
        '.xui-description-list',
        '.xui-breadcrumb',
        '.xui-pagination',
      ]) {
        expect(reactStyles).toContain(marker)
      }

      const tailwind = readInstalled('@xui/tailwind/src/index.css')
      expect(tailwind).toContain('@theme inline')
      expect(tailwind).toContain('--color-xui-background: var(--xui-background);')

      const gridStyles = readInstalled('@xui/data-grid/dist/styles.css')
      expect(gridStyles).toContain('.xui-data-grid')
      expect(gridStyles).toContain('.xui-data-grid-cell')

      const gridTypes = readInstalled('@xui/data-grid/dist/index.d.ts')
      expect(gridTypes).toContain('DataGrid')
      expect(gridTypes).not.toContain('@tanstack')

      const walkFiles = (directory: string): string[] =>
        readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
          const entryPath = path.join(directory, entry.name)
          return entry.isDirectory() ? walkFiles(entryPath) : [entryPath]
        })

      const assertSourcesResolve = (packageRoot: string) => {
        const mapFiles = walkFiles(path.join(packageRoot, 'dist')).filter((file) =>
          file.endsWith('.map'),
        )
        expect(mapFiles.length).toBeGreaterThan(0)
        for (const mapFile of mapFiles) {
          const map = JSON.parse(readFileSync(mapFile, 'utf8')) as {
            sources?: string[]
          }
          expect(map.sources?.length, mapFile).toBeGreaterThan(0)
          for (const source of map.sources ?? []) {
            const resolved = path.resolve(path.dirname(mapFile), source)
            expect(
              resolved.startsWith(`${packageRoot}${path.sep}`),
              `${mapFile} escapes the package: ${source}`,
            ).toBe(true)
            expect(existsSync(resolved), `${mapFile} -> ${source} is missing`).toBe(true)
          }
        }
      }

      assertSourcesResolve(path.join(consumer, 'node_modules', '@xui/react'))
      assertSourcesResolve(path.join(consumer, 'node_modules', '@xui/data-grid'))

      const result = execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '-e',
          "import {} from '@xui/react'; import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); require.resolve('@xui/theme/trading-dark.css'); require.resolve('@xui/theme/tokens.css'); require.resolve('@xui/tailwind'); require.resolve('@xui/data-grid/styles.css'); console.log('ok')",
        ],
        { cwd: consumer, encoding: 'utf8' },
      )
      expect(result).toContain('ok')

      const grid = execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '-e',
          "import { DataGrid } from '@xui/data-grid'; console.log(DataGrid ? 'grid-ok' : 'missing')",
        ],
        { cwd: consumer, encoding: 'utf8' },
      )
      expect(grid).toContain('grid-ok')

      const subpath = execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '-e',
          "import { Button } from '@xui/react/button'; import { Dialog } from '@xui/react/dialog'; import { Field } from '@xui/react/field'; import { Input } from '@xui/react/input'; import { Popover } from '@xui/react/popover'; import { IconButton } from '@xui/react/icon-button'; import { ButtonGroup } from '@xui/react/button-group'; import { Toggle } from '@xui/react/toggle'; import { ToggleGroup } from '@xui/react/toggle-group'; import { InputGroup } from '@xui/react/input-group'; import { Textarea } from '@xui/react/textarea'; import { NumberField } from '@xui/react/number-field'; import { Checkbox } from '@xui/react/checkbox'; import { Switch } from '@xui/react/switch'; import { Radio, RadioGroup } from '@xui/react/radio-group'; import { NativeSelect } from '@xui/react/native-select'; import { Select } from '@xui/react/select'; import { Combobox } from '@xui/react/combobox'; import { Tooltip } from '@xui/react/tooltip'; import { DropdownMenu } from '@xui/react/dropdown-menu'; import { ContextMenu } from '@xui/react/context-menu'; import { AlertDialog } from '@xui/react/alert-dialog'; import { Drawer } from '@xui/react/drawer'; import { Tabs } from '@xui/react/tabs'; import { Accordion } from '@xui/react/accordion'; import { Collapsible } from '@xui/react/collapsible'; import { Toolbar } from '@xui/react/toolbar'; import { Panel } from '@xui/react/panel'; import { Resizable } from '@xui/react/resizable'; import { Table } from '@xui/react/table'; import { Alert } from '@xui/react/alert'; import { Toast } from '@xui/react/toast'; import { Progress } from '@xui/react/progress'; import { Spinner } from '@xui/react/spinner'; import { Skeleton } from '@xui/react/skeleton'; import { EmptyState } from '@xui/react/empty-state'; import { Badge } from '@xui/react/badge'; import { Avatar } from '@xui/react/avatar'; import { Card } from '@xui/react/card'; import { Kbd } from '@xui/react/kbd'; import { Separator } from '@xui/react/separator'; import { DescriptionList } from '@xui/react/description-list'; import { Breadcrumb } from '@xui/react/breadcrumb'; import { Pagination } from '@xui/react/pagination'; import { VisuallyHidden } from '@xui/react/visually-hidden'; import { LocaleProvider } from '@xui/react/locale'; import { Calendar as PackedCalendar } from '@xui/react/calendar'; import { DatePicker as PackedDatePicker } from '@xui/react/date-picker'; from '@xui/react/calendar'; console.log([Button, Dialog.Root, Field.Root, Input, Popover.Root, IconButton, ButtonGroup, Toggle, ToggleGroup.Root, InputGroup.Root, Textarea, NumberField, Checkbox, Switch, RadioGroup, Radio, NativeSelect, Select.Root, Combobox.Root, Tooltip.Provider, DropdownMenu.Root, ContextMenu.Root, AlertDialog.Root, Drawer.Root, Tabs.Root, Accordion.Root, Collapsible.Root, Toolbar.Root, Panel.Root, Resizable.Root, Table.Root, Alert.Root, Toast.Provider, Progress, Spinner, Skeleton, EmptyState.Root, Badge, Avatar, Card.Root, Kbd, Separator, DescriptionList.Root, Breadcrumb.Root, Pagination, VisuallyHidden, LocaleProvider, PackedCalendar, PackedDatePicker].every(Boolean) ? 'subpaths-ok' : 'missing')",
        ],
        { cwd: consumer, encoding: 'utf8' },
      )
      expect(subpath).toContain('subpaths-ok')

      const partModule = readInstalled('@xui/react/dist/button/button.js')
      expect(partModule).toMatch(/^['"]use client['"]/)
      expect(readInstalled('@xui/react/dist/button/index.js')).not.toMatch(/^['"]use client['"]/)
      expect(readInstalled('@xui/react/dist/card/index.js')).not.toMatch(/^['"]use client['"]/)

      let cssDepth = 0
      for (const character of reactStyles) {
        if (character === '{') cssDepth += 1
        if (character === '}') cssDepth -= 1
        expect(cssDepth).toBeGreaterThanOrEqual(0)
      }
      expect(cssDepth).toBe(0)
      expect(reactStyles).not.toMatch(/@import\s+(?:url\()?['"]?[^"')]+\.css/)

      writeFileSync(
        path.join(consumer, 'consumer.tsx'),
        `import { Button, Card, Field, Table, Toast, type ButtonProps } from '@xui/react'
import { CardHeader } from '@xui/react/card'
import { TableRow } from '@xui/react/table'

const button: ButtonProps = { variant: 'primary' }
const provider = Toast.Provider
void provider

export function App() {
  return (
    <Card.Root>
      <CardHeader>Artifact header</CardHeader>
      <Field.Root>
        <Field.Label>Artifact</Field.Label>
        <Button {...button}>Go</Button>
      </Field.Root>
      <Table.Root>
        <Table.Body>
          <TableRow>
            <Table.Cell>Value</Table.Cell>
          </TableRow>
        </Table.Body>
      </Table.Root>
    </Card.Root>
  )
}
`,
      )
      for (const typePackage of ['@types/react', '@types/react-dom', 'csstype']) {
        const target = path.join(consumer, 'node_modules', typePackage)
        if (!existsSync(target)) {
          mkdirSync(path.dirname(target), { recursive: true })
          symlinkSync(path.join(root, 'node_modules', typePackage), target, 'dir')
        }
      }
      writeFileSync(
        path.join(consumer, 'tsconfig.json'),
        JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'NodeNext',
            moduleResolution: 'NodeNext',
            jsx: 'react-jsx',
            strict: true,
            noEmit: true,
            skipLibCheck: true,
            esModuleInterop: true,
            allowSyntheticDefaultImports: true,
            types: ['react', 'react-dom'],
          },
          include: ['consumer.tsx'],
        }),
      )
      execFileSync(path.join(root, 'node_modules/.bin/tsc'), ['-p', path.join(consumer, 'tsconfig.json')], {
        cwd: consumer,
        stdio: 'inherit',
      })

      const ssr = execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '-e',
          "import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import { Button } from '@xui/react/button'; import { Card } from '@xui/react/card'; const html = renderToStaticMarkup(React.createElement(Card.Root, null, React.createElement(Button, null, 'Artifact'))); console.log(html.includes('xui-card') && html.includes('xui-button') ? 'ssr-ok' : html)",
        ],
        { cwd: consumer, encoding: 'utf8' },
      )
      expect(ssr).toContain('ssr-ok')

      const reactPackage = JSON.parse(readInstalled('@xui/react/package.json')) as {
        dependencies?: Record<string, string>
        peerDependencies: Record<string, string>
      }
      expect(reactPackage.dependencies?.['react-resizable-panels']).toBe('4.27.1')
      expect(reactPackage.peerDependencies['react-resizable-panels']).toBeUndefined()
    } finally {
      rmSync(packDestination, { recursive: true, force: true })
      rmSync(gridPackDestination, { recursive: true, force: true })
      rmSync(consumer, { recursive: true, force: true })
    }
  }, 180_000)
})

// packed subpath: @xui/react/locale
