import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'
import { manifest } from '../../apps/docs/src/docs.ts'
import {
  BUTTON_IMPORT,
  INSTALL_COMMAND,
  PACKAGE_NAME,
  PACKAGE_VERSIONS,
  STYLE_IMPORT_STEPS,
  buttonExampleSnippet,
  quickStartSnippet,
  styleImportSnippet,
} from '../../apps/docs/src/site-facts.ts'

const root = repoRoot()

type ExportTarget =
  | string
  | { import?: string; types?: string; default?: string }
  | Record<string, unknown>

function exportEntry(exportsMap: Record<string, ExportTarget>, specifier: string): ExportTarget | undefined {
  if (specifier === PACKAGE_NAME) return exportsMap['.']
  if (!specifier.startsWith(`${PACKAGE_NAME}/`)) return undefined
  return exportsMap[`.${specifier.slice(PACKAGE_NAME.length)}`]
}

function exportTargets(entry: ExportTarget | undefined): string[] {
  if (entry === undefined) return []
  if (typeof entry === 'string') return [entry]
  const targets: string[] = []
  for (const value of Object.values(entry)) {
    if (typeof value === 'string') targets.push(value)
    else if (value !== null && typeof value === 'object') targets.push(...exportTargets(value as ExportTarget))
  }
  return targets
}

function importSpecifiers(code: string): string[] {
  return [...code.matchAll(/@import\s+"([^"]+)"/g)].map((match) => match[1] ?? '')
}

describe('shared install snippets', () => {
  it('installs only the single package', () => {
    expect(PACKAGE_NAME).toBe('@xunserver/xui')
    expect(INSTALL_COMMAND).toBe('pnpm add @xunserver/xui')
    expect(INSTALL_COMMAND).not.toContain('@xunserver/xui/theme.css')
    expect(INSTALL_COMMAND.split(' ').filter((part) => part.startsWith('@'))).toEqual([
      '@xunserver/xui',
    ])
  })

  it('keeps the required style order and optional steps', () => {
    const steps = STYLE_IMPORT_STEPS.map((step) => ({
      id: step.id,
      specifiers: [...step.specifiers],
      required: step.required,
    }))
    expect(steps).toEqual([
      {
        id: 'theme',
        specifiers: [
          '@xunserver/xui/theme/trading-dark.css',
          '@xunserver/xui/theme/trading-light.css',
        ],
        required: true,
      },
      { id: 'core', specifiers: ['@xunserver/xui/styles.css'], required: true },
      {
        id: 'data-grid',
        specifiers: ['@xunserver/xui/data-grid/styles.css'],
        required: false,
      },
      { id: 'tailwind', specifiers: ['@xunserver/xui/tailwind'], required: false },
    ])
    for (const lang of ['zh', 'en'] as const) {
      expect(importSpecifiers(styleImportSnippet(lang))).toEqual([
        '@xunserver/xui/theme/trading-dark.css',
        '@xunserver/xui/styles.css',
        '@xunserver/xui/data-grid/styles.css',
        '@xunserver/xui/tailwind',
      ])
      expect(importSpecifiers(styleImportSnippet(lang, 'trading-light'))).toEqual([
        '@xunserver/xui/theme/trading-light.css',
        '@xunserver/xui/styles.css',
        '@xunserver/xui/data-grid/styles.css',
        '@xunserver/xui/tailwind',
      ])
    }
  })

  it('imports Button as a named import from the package root', () => {
    expect(BUTTON_IMPORT).toBe("import { Button } from '@xunserver/xui'")
    for (const lang of ['zh', 'en'] as const) {
      const snippet = buttonExampleSnippet(lang)
      expect(snippet).toContain("import { Button } from '@xunserver/xui'")
      expect(snippet).not.toContain('@xunserver/xui/button')
      expect(snippet).toContain('variant="primary"')
    }
  })

  it('shares one quick start across home and guide content', () => {
    for (const lang of ['zh', 'en'] as const) {
      const snippet = quickStartSnippet(lang)
      expect(snippet).toContain('pnpm add @xunserver/xui')
      expect(snippet).not.toContain('@xunserver/xui/theme.css')
      expect(snippet).not.toMatch(/pnpm add .*@xunserver\/xui\/theme/)
      expect(importSpecifiers(snippet)).toEqual([
        '@xunserver/xui/theme/trading-dark.css',
        '@xunserver/xui/styles.css',
        '@xunserver/xui/data-grid/styles.css',
        '@xunserver/xui/tailwind',
      ])
      expect(snippet).toContain("import { Button } from '@xunserver/xui'")
    }
  })

  it('verifies every emitted package path against real package exports and files', () => {
    const packageJson = JSON.parse(
      readFileSync(path.join(root, 'packages/xui/package.json'), 'utf8'),
    ) as { exports: Record<string, ExportTarget> }
    const specifiers = [
      PACKAGE_NAME,
      ...STYLE_IMPORT_STEPS.flatMap((step) => [...step.specifiers]),
    ]
    for (const specifier of specifiers) {
      const entry = exportEntry(packageJson.exports, specifier)
      expect(entry, specifier).toBeDefined()
      const targets = exportTargets(entry)
      expect(targets.length, specifier).toBeGreaterThan(0)
      for (const target of targets) {
        const resolved = path.join(root, 'packages/xui', target)
        expect(existsSync(resolved), `${specifier} -> ${target}`).toBe(true)
      }
    }
    expect(specifiers).not.toContain('@xunserver/xui/theme.css')
  })

  it('lists repository and npm registry versions separately', () => {
    expect(PACKAGE_VERSIONS.repository.name).toBe('@xunserver/xui')
    expect(PACKAGE_VERSIONS.repository.version).toBe(manifest.core.version)
    expect(PACKAGE_VERSIONS.repository.releaseStage).toBe(manifest.releaseStage)
    expect(PACKAGE_VERSIONS.npm.latest).toBe('1.0.0-rc.0')
    expect(PACKAGE_VERSIONS.npm.rc).toBe('1.0.0-rc.0')
    expect(PACKAGE_VERSIONS.npm.versions).toEqual(['0.0.0-stage', '1.0.0-rc.0'])
    expect(PACKAGE_VERSIONS.npm.verifiedAt).toBe('2026-12-16')
    expect(PACKAGE_VERSIONS.npm.command).toContain('npm view @xunserver/xui')
    expect(PACKAGE_VERSIONS.repository.version).not.toBe(PACKAGE_VERSIONS.npm.latest)
    expect(PACKAGE_VERSIONS.npm.versions).not.toContain(PACKAGE_VERSIONS.repository.version)
    expect(PACKAGE_VERSIONS.repositoryVersionPublished).toBe(false)
    expect(PACKAGE_VERSIONS.repositoryVersionPublished).toBe(
      PACKAGE_VERSIONS.npm.versions.includes(PACKAGE_VERSIONS.repository.version),
    )
  })
})
