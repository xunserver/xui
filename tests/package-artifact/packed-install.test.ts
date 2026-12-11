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

const packageName = '@xunserver/xui'

describe('packed artifact', () => {
  it('installs one tarball and exposes core, theme, tailwind, and data-grid contracts', () => {
    const root = repoRoot()
    const packDestination = mkdtempSync(path.join(os.tmpdir(), 'xui-pack-'))
    const consumer = mkdtempSync(path.join(os.tmpdir(), 'xui-artifact-'))

    try {
      execFileSync(
        'pnpm',
        ['--filter', packageName, 'pack', '--json', '--pack-destination', packDestination],
        { cwd: root, stdio: 'ignore' },
      )
      const tarball = readdirSync(packDestination).find((entry) => entry.endsWith('.tgz'))
      expect(tarball, 'pack output').toBeDefined()
      const tarballPath = path.resolve(packDestination, tarball!)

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
        ['install', '--omit=peer', '--no-audit', '--no-fund', tarballPath],
        { cwd: consumer, stdio: 'inherit' },
      )

      const installed = path.join(consumer, 'node_modules', packageName)
      const readInstalled = (relativePath: string) =>
        readFileSync(path.join(installed, relativePath), 'utf8')

      const theme = readInstalled('dist/theme/trading-dark.css')
      expect(theme).toContain('@import "./tokens.css";')
      expect(theme).toContain('--xui-background')

      const tokens = readInstalled('dist/theme/tokens.css')
      expect(tokens).toContain('--xui-gray-900')
      expect(tokens).toContain('--xui-control-height-md')

      const themeLight = readInstalled('dist/theme/trading-light.css')
      expect(themeLight).toContain("data-xui-theme='trading-light'")

      const aggregate = readInstalled('dist/theme.css')
      expect(aggregate).toContain('@import "./theme/tokens.css";')
      expect(aggregate).toContain('@import "./theme/trading-dark.css";')
      expect(aggregate).toContain('@import "./theme/trading-light.css";')

      const reactStyles = readInstalled('dist/styles.css')
      expect(reactStyles).toContain('@layer theme, base, xui.tokens, xui.base, xui.components;')
      for (const marker of [
        '.xui-button',
        '.xui-input',
        '.xui-field',
        '.xui-popover-content',
        '.xui-dialog-content',
        '.xui-select-content',
        '.xui-combobox-content',
        '.xui-tooltip-content',
        '.xui-menu-content',
        '.xui-alert-dialog-content',
        '.xui-drawer-content',
        '.xui-tabs-trigger',
        '.xui-accordion-trigger',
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

      const tailwind = readInstalled('dist/tailwind/index.css')
      expect(tailwind).toContain('@theme inline')
      expect(tailwind).toContain('--color-xui-background: var(--xui-background);')
      expect(readInstalled('dist/tailwind.css')).toBe(tailwind)

      const gridStyles = readInstalled('dist/data-grid/styles.css')
      expect(gridStyles).toContain('.xui-data-grid')
      expect(gridStyles).toContain('.xui-data-grid-cell')

      const gridTypes = readInstalled('dist/data-grid/index.d.ts')
      expect(gridTypes).toContain('DataGridHandle')
      expect(gridTypes).not.toContain('@tanstack')

      const walkFiles = (directory: string): string[] =>
        readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
          const entryPath = path.join(directory, entry.name)
          return entry.isDirectory() ? walkFiles(entryPath) : [entryPath]
        })

      const mapFiles = walkFiles(path.join(installed, 'dist')).filter((file) =>
        file.endsWith('.map'),
      )
      expect(mapFiles.length).toBeGreaterThan(0)
      for (const mapFile of mapFiles) {
        const map = JSON.parse(readFileSync(mapFile, 'utf8')) as { sources?: string[] }
        expect(map.sources?.length, mapFile).toBeGreaterThan(0)
        for (const source of map.sources ?? []) {
          const resolved = path.resolve(path.dirname(mapFile), source)
          expect(resolved.startsWith(`${installed}${path.sep}`), `${mapFile}: ${source}`).toBe(true)
          expect(existsSync(resolved), `${mapFile} -> ${source} is missing`).toBe(true)
        }
      }

      const subpath = execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '-e',
          "import { Button } from '@xunserver/xui'; import { Dialog } from '@xunserver/xui/dialog'; import { Field } from '@xunserver/xui/field'; import { Input } from '@xunserver/xui/input'; import { Popover } from '@xunserver/xui/popover'; import { DataGrid } from '@xunserver/xui/data-grid'; import { LocaleProvider } from '@xunserver/xui/locale'; import { Calendar } from '@xunserver/xui/calendar'; import { DatePicker } from '@xunserver/xui/date-picker'; console.log([Button, Dialog.Root, Field.Root, Input, Popover.Root, DataGrid, LocaleProvider, Calendar, DatePicker].every(Boolean) ? 'subpaths-ok' : 'missing')",
        ],
        { cwd: consumer, encoding: 'utf8' },
      )
      expect(subpath).toContain('subpaths-ok')

      const partModule = readInstalled('dist/button/button.js')
      expect(partModule).toMatch(/^['"]use client['"]/)
      expect(readInstalled('dist/button/index.js')).not.toMatch(/^['"]use client['"]/)
      expect(readInstalled('dist/card/index.js')).not.toMatch(/^['"]use client['"]/)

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
        `import { Button, Card, Field, Table, Toast, type ButtonProps, type XuiDate } from '@xunserver/xui'
import { CardHeader } from '@xunserver/xui/card'
import { TableRow } from '@xunserver/xui/table'
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

const button: ButtonProps = { variant: 'primary' }
const provider = Toast.Provider
const date: XuiDate = '2026-03-05'
const columns: DataGridColumn<{ id: string }>[] = [{ id: 'id', header: 'ID' }]
void provider
void date
void columns
void DataGrid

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
          "import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import { Button } from '@xunserver/xui/button'; import { Card } from '@xunserver/xui/card'; const html = renderToStaticMarkup(React.createElement(Card.Root, null, React.createElement(Button, null, 'Artifact'))); console.log(html.includes('xui-card') && html.includes('xui-button') ? 'ssr-ok' : html)",
        ],
        { cwd: consumer, encoding: 'utf8' },
      )
      expect(ssr).toContain('ssr-ok')

      const manifest = JSON.parse(readInstalled('package.json')) as {
        name: string
        dependencies?: Record<string, string>
        peerDependencies: Record<string, string>
      }
      expect(manifest.name).toBe(packageName)
      expect(manifest.dependencies?.['react-resizable-panels']).toBe('4.27.1')
      expect(manifest.dependencies?.['@tanstack/react-virtual']).toBe('3.14.32')
      expect(manifest.peerDependencies['react-resizable-panels']).toBeUndefined()
      expect(manifest.dependencies?.['@xui/react']).toBeUndefined()
      expect(manifest.dependencies?.['@xunserver/xui']).toBeUndefined()
    } finally {
      rmSync(packDestination, { recursive: true, force: true })
      rmSync(consumer, { recursive: true, force: true })
    }
  }, 180_000)
})
