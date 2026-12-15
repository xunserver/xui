import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'

const root = repoRoot()
const changesetCli = path.join(root, 'node_modules/@changesets/cli/bin.js')

const workspacePackages = [
  'apps/docs/package.json',
  'examples/trading-terminal/package.json',
  'fixtures/vite-react/package.json',
  'fixtures/next-rsc/package.json',
  'fixtures/company-theme/package.json',
  'fixtures/no-tailwind/package.json',
  'fixtures/visual-theme/package.json',
]

function copyWorkspaceFixture(): string {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'x-changesets-flow-'))
  cpSync(path.join(root, 'package.json'), path.join(directory, 'package.json'))
  cpSync(path.join(root, 'pnpm-workspace.yaml'), path.join(directory, 'pnpm-workspace.yaml'))
  cpSync(path.join(root, '.changeset'), path.join(directory, '.changeset'), { recursive: true })
  mkdirSync(path.join(directory, 'packages/xui'), { recursive: true })
  cpSync(
    path.join(root, 'packages/xui/package.json'),
    path.join(directory, 'packages/xui/package.json'),
  )
  cpSync(
    path.join(root, 'packages/xui/CHANGELOG.md'),
    path.join(directory, 'packages/xui/CHANGELOG.md'),
  )
  for (const relative of workspacePackages) {
    const target = path.join(directory, relative)
    mkdirSync(path.dirname(target), { recursive: true })
    cpSync(path.join(root, relative), target)
  }
  return directory
}

function runChangeset(directory: string, args: string[]) {
  try {
    const stdout = execFileSync(process.execPath, [changesetCli, ...args], {
      cwd: directory,
      encoding: 'utf8',
      stdio: 'pipe',
    })
    return { status: 0, output: stdout }
  } catch (error) {
    const failure = error as { status?: number; stdout?: string; stderr?: string }
    return {
      status: failure.status ?? 1,
      output: `${failure.stdout ?? ''}${failure.stderr ?? ''}`,
    }
  }
}

function version(directory: string): string {
  return (
    JSON.parse(readFileSync(path.join(directory, 'packages/xui/package.json'), 'utf8')) as {
      version: string
    }
  ).version
}

function writeJson(file: string, value: unknown) {
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`)
}

describe('changesets RC flow from the committed state', () => {
  it('fails pre enter in pre mode, then advances RC and exits to 1.0.0', () => {
    const directory = copyWorkspaceFixture()
    try {
      expect(version(directory)).toBe('1.0.0-rc.1')
      expect(existsSync(path.join(directory, '.changeset/pre.json'))).toBe(true)

      const enter = runChangeset(directory, ['pre', 'enter', 'rc'])
      expect(enter.status).toBe(1)
      expect(enter.output).toContain('cannot be run when in pre mode')

      writeFileSync(
        path.join(directory, '.changeset/next-rc.md'),
        '---\n"@xunserver/xui": patch\n---\n\nPrepare the next release.\n',
      )
      const nextRc = runChangeset(directory, ['version'])
      expect(nextRc.status).toBe(0)
      expect(version(directory)).toBe('1.0.0-rc.2')

      const exit = runChangeset(directory, ['pre', 'exit'])
      expect(exit.status).toBe(0)
      const final = runChangeset(directory, ['version'])
      expect(final.status).toBe(0)
      expect(version(directory)).toBe('1.0.0')
      expect(existsSync(path.join(directory, '.changeset/pre.json'))).toBe(false)

      const changelog = readFileSync(
        path.join(directory, 'packages/xui/CHANGELOG.md'),
        'utf8',
      )
      const stableEntry = changelog.slice(
        changelog.indexOf('## 1.0.0'),
        changelog.indexOf('## Pre-1.0 history'),
      )
      expect(stableEntry).toContain('beta subpath')
      expect(stableEntry).not.toContain('remains an independent 0.x beta')
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  }, 120_000)

  it('starts a new pre release from a non-pre state', () => {
    const directory = copyWorkspaceFixture()
    try {
      rmSync(path.join(directory, '.changeset/pre.json'), { force: true })
      rmSync(path.join(directory, '.changeset/pre'), { recursive: true, force: true })
      writeJson(path.join(directory, 'packages/xui/package.json'), {
        name: '@xunserver/xui',
        version: '0.1.0',
      })
      writeFileSync(
        path.join(directory, '.changeset/next-rc.md'),
        '---\n"@xunserver/xui": minor\n---\n\nPrepare the next release.\n',
      )

      const enter = runChangeset(directory, ['pre', 'enter', 'rc'])
      expect(enter.status).toBe(0)
      const versionResult = runChangeset(directory, ['version'])
      expect(versionResult.status).toBe(0)
      expect(version(directory)).toMatch(/^0\.2\.0-rc\.0$/)
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  }, 120_000)
})

describe('the committed pre changeset describes DataGrid correctly', () => {
  it('describes DataGrid as a beta subpath of the single package', () => {
    const text = readFileSync(
      path.join(root, '.changeset/pre/core-1-0-rc.md'),
      'utf8',
    )
    expect(text).toContain('@xunserver/xui')
    expect(text).toContain('beta subpath')
    expect(text).not.toContain('remains an independent 0.x beta')
  })
})
