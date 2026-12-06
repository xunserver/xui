import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'

describe('packed artifacts', () => {
  it('installs and exposes the theme, react, and tailwind contracts from tarballs', () => {
    const root = repoRoot()
    execFileSync('pnpm', ['build'], { cwd: root, stdio: 'inherit' })

    for (const packageName of ['@xui/theme', '@xui/react', '@xui/tailwind']) {
      execFileSync('pnpm', ['--filter', packageName, 'exec', 'npm', 'pack'], {
        cwd: root,
        stdio: 'inherit',
      })
    }

    const tarball = (packageDirectory: string) => {
      const name = readdirSync(path.join(root, packageDirectory)).find((entry) =>
        entry.endsWith('.tgz'),
      )
      expect(name, `${packageDirectory} tarball`).toBeDefined()
      return path.join(root, packageDirectory, name!)
    }

    const themeTgz = tarball('packages/theme')
    const reactTgz = tarball('packages/react')
    const tailwindTgz = tarball('packages/tailwind')

    const tmp = mkdtempSync(path.join(os.tmpdir(), 'xui-artifact-'))
    writeFileSync(
      path.join(tmp, 'package.json'),
      JSON.stringify({
        name: 'xui-artifact-consumer',
        private: true,
        type: 'module',
      }),
    )

    execFileSync(
      'npm',
      ['install', '--omit=dev', themeTgz, reactTgz, tailwindTgz],
      { cwd: tmp, stdio: 'inherit' },
    )

    const readInstalled = (relativePath: string) =>
      readFileSync(path.join(tmp, 'node_modules', relativePath), 'utf8')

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
    ]) {
      expect(reactStyles).toContain(marker)
    }

    const tailwind = readInstalled('@xui/tailwind/src/index.css')
    expect(tailwind).toContain('@theme inline')
    expect(tailwind).toContain('--color-xui-background: var(--xui-background);')

    const result = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import {} from '@xui/react'; import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); require.resolve('@xui/theme/trading-dark.css'); require.resolve('@xui/theme/tokens.css'); require.resolve('@xui/tailwind'); console.log('ok')",
      ],
      { cwd: tmp, encoding: 'utf8' },
    )
    expect(result).toContain('ok')

    const subpath = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import { Button } from '@xui/react/button'; import { Dialog } from '@xui/react/dialog'; import { Field } from '@xui/react/field'; import { Input } from '@xui/react/input'; import { Popover } from '@xui/react/popover'; console.log([Button, Dialog.Root, Field.Root, Input, Popover.Root].every(Boolean) ? 'subpaths-ok' : 'missing')",
      ],
      { cwd: tmp, encoding: 'utf8' },
    )
    expect(subpath).toContain('subpaths-ok')
  }, 120_000)
})
