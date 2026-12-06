import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot, readRepoJson, readRepoText } from './helpers.ts'
import { parseCustomProperties, stripCssComments } from './css-tokens.ts'

const tradingReferences = ['trading-dark', 'trading-light', '@xui/theme/trading']

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(absolute)
    return /\.(css|ts|tsx|js)$/.test(entry.name) ? [absolute] : []
  })
}

type Pkg = {
  name: string
  private: boolean
  dependencies?: Record<string, string>
  scripts: Record<string, string>
}

const required = [
  '--xui-background',
  '--xui-foreground',
  '--xui-surface',
  '--xui-surface-raised',
  '--xui-surface-sunken',
  '--xui-muted',
  '--xui-muted-foreground',
  '--xui-border',
  '--xui-border-strong',
  '--xui-primary',
  '--xui-primary-foreground',
  '--xui-danger',
  '--xui-success',
  '--xui-warning',
  '--xui-info',
  '--xui-focus-ring',
  '--xui-shadow-floating',
  '--xui-shadow-modal',
  '--xui-radius-control',
  '--xui-radius-surface',
  '--xui-radius-overlay',
]

describe('company-theme fixture', () => {
  it('replaces the official trading theme with a complete semantic set', () => {
    const pkg = readRepoJson<Pkg>('fixtures/company-theme/package.json')
    expect(pkg.name).toBe('@xui/fixture-company-theme')
    expect(pkg.private).toBe(true)
    expect(pkg.dependencies?.['@xui/react']).toBe('workspace:*')
    expect(pkg.dependencies?.['@xui/theme']).toBe('workspace:*')
    expect(pkg.scripts.preview).toContain('--port 4175')

    const css = readRepoText('fixtures/company-theme/src/index.css')
    expect(css).toContain('@import "@xui/theme/tokens.css"')
    expect(css).toContain('@import "@xui/react/styles.css"')
    expect(css).toContain('@import "./company-theme.css"')
    expect(css).not.toContain('trading-dark')
    expect(css).not.toContain('trading-light')

    const app = readRepoText('fixtures/company-theme/src/App.tsx')
    expect(app).toContain('data-xui-theme="company"')
    expect(app).toContain('data-testid="theme-scope"')
    expect(app).toContain('XUI company-theme fixture')

    const theme = readRepoText('fixtures/company-theme/src/company-theme.css')
    expect(theme).toContain("[data-xui-theme='company']")
    expect(theme).toContain('color-scheme: light')
    const tokens = parseCustomProperties(theme)
    for (const name of required) {
      expect(tokens.has(name), name).toBe(true)
    }

    const root = repoRoot()
    for (const file of sourceFiles(path.join(root, 'fixtures/company-theme/src'))) {
      const contents = readFileSync(file, 'utf8')
      // Ignore CSS comments: company-theme.css documents which official
      // themes it deliberately does not import. Real references must not
      // appear in the stylesheet itself.
      const scanned = file.endsWith('.css') ? stripCssComments(contents) : contents
      const relative = path.relative(root, file)
      for (const reference of tradingReferences) {
        expect(scanned, `${relative} must not reference ${reference}`).not.toContain(reference)
      }
    }
  })
})
