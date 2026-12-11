import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

type ExportEntry = string | { types?: string; import?: string; require?: string }

type ReactPackage = {
  name: string
  version: string
  type: string
  sideEffects: string[] | boolean
  main?: string
  types?: string
  exports: Record<string, ExportEntry>
  peerDependencies: Record<string, string>
  dependencies?: Record<string, string>
  files: string[]
}

describe('@xunserver/xui', () => {
  it('publishes ESM-only React 19 exports without internal wildcards', () => {
    const pkg = readRepoJson<ReactPackage>('packages/xui/package.json')
    expect(pkg.name).toBe('@xunserver/xui')
    expect(pkg.version).toBe('1.0.0-rc.0')
    expect(pkg.type).toBe('module')
    expect(pkg.peerDependencies.react).toBe('^19.0.0')
    expect(pkg.peerDependencies['react-dom']).toBe('^19.0.0')
    expect(pkg.peerDependencies.react).not.toContain('18')
    expect(pkg.dependencies?.['@xunserver/xui/data-grid']).toBeUndefined()
    expect(pkg.dependencies?.['@xunserver/xui/tailwind']).toBeUndefined()
    expect(pkg.exports['.']).toEqual({
      types: './dist/index.d.ts',
      import: './dist/index.js',
    })
    const rootExport = pkg.exports['.']
    expect(typeof rootExport === 'object' && rootExport.require).toBeFalsy()
    expect(pkg.exports['./styles.css']).toBe('./dist/styles.css')
    expect(pkg.exports['./button']).toEqual({
      types: './dist/button/index.d.ts',
      import: './dist/button/index.js',
    })
    expect(pkg.exports['./dialog']).toEqual({
      types: './dist/dialog/index.d.ts',
      import: './dist/dialog/index.js',
    })
    expect(pkg.exports['./field']).toEqual({
      types: './dist/field/index.d.ts',
      import: './dist/field/index.js',
    })
    expect(pkg.exports['./input']).toEqual({
      types: './dist/input/index.d.ts',
      import: './dist/input/index.js',
    })
    expect(pkg.exports['./popover']).toEqual({
      types: './dist/popover/index.d.ts',
      import: './dist/popover/index.js',
    })
    for (const subpath of [
      'button-group',
      'checkbox',
      'combobox',
      'icon-button',
      'input-group',
      'native-select',
      'number-field',
      'radio-group',
      'select',
      'switch',
      'textarea',
      'toggle',
      'toggle-group',
    ]) {
      expect(pkg.exports[`./${subpath}`]).toEqual({
        types: `./dist/${subpath}/index.d.ts`,
        import: `./dist/${subpath}/index.js`,
      })
    }
    expect(pkg.dependencies?.['@radix-ui/react-checkbox']).toBe('1.4.2')
    expect(pkg.dependencies?.['@radix-ui/react-radio-group']).toBe('1.5.2')
    expect(pkg.dependencies?.['@radix-ui/react-select']).toBe('2.4.2')
    expect(pkg.dependencies?.['@radix-ui/react-switch']).toBe('1.4.2')
    expect(pkg.dependencies?.['@radix-ui/react-toggle']).toBe('1.2.2')
    expect(pkg.dependencies?.['@radix-ui/react-toggle-group']).toBe('1.2.2')
    expect(pkg.dependencies?.['@ariakit/react']).toBe('0.4.44')
    for (const removed of [
      '@radix-ui/react-dismissable-layer',
      '@radix-ui/react-focus-scope',
      '@radix-ui/react-popper',
      '@radix-ui/react-portal',
      '@radix-ui/react-presence',
      'react-remove-scroll',
    ]) {
      expect(pkg.dependencies?.[removed], removed).toBeUndefined()
    }
    expect(pkg.exports['./dist/internal/*']).toBeUndefined()
    expect(pkg.files).toEqual(expect.arrayContaining(['dist', 'README.md']))
  })

  it('does not import CSS from the JS entry', () => {
    expect(readRepoText('packages/xui/src/index.ts')).not.toMatch(/\.css['"]/)
  })

  it('emits unbundled ESM, d.ts, source maps, and styles.css', () => {
    const dist = path.join(repoRoot(), 'packages/xui/dist')
    expect(existsSync(path.join(dist, 'index.js'))).toBe(true)
    expect(existsSync(path.join(dist, 'index.d.ts'))).toBe(true)
    expect(existsSync(path.join(dist, 'index.js.map'))).toBe(true)
    expect(existsSync(path.join(dist, 'index.d.ts.map'))).toBe(true)
    expect(existsSync(path.join(dist, 'styles.css'))).toBe(true)
    const js = readFileSync(path.join(dist, 'index.js'), 'utf8')
    expect(js).toMatch(/\bexport\b/)
    expect(js).not.toMatch(/exports\./)
    expect(js).not.toMatch(/\brequire\(/)
  })
})
