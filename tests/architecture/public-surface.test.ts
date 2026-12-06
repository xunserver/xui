import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

function publicDeclarationClosure(entry: string): string[] {
  const seen = new Set<string>()
  const sources: string[] = []
  const visit = (file: string) => {
    if (!file.endsWith('.d.ts') || seen.has(file) || !existsSync(file)) return
    seen.add(file)
    const source = readFileSync(file, 'utf8')
    sources.push(source)
    for (const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
      const specifier = match[1]!
      const candidate = path.resolve(path.dirname(file), specifier)
      visit(candidate.replace(/\.js$/, '.d.ts'))
    }
  }
  visit(entry)
  return sources
}

describe('@xui/react public surface', () => {
  it('exports the Phase 3 components and no composition aliases', () => {
    const source = readRepoText('packages/react/src/index.ts')
    expect(source).toContain('VisuallyHidden')
    expect(source).toContain('Button')
    expect(source).toContain('Field')
    expect(source).toContain('Input')
    expect(source).toContain('Popover')
    expect(source).toContain('Dialog')
    expect(source).not.toMatch(/\basChild\b/)
    expect(source).not.toMatch(/\bcomponent\s*:/)
    expect(source).not.toMatch(/\bas\s*:/)
  })

  it('keeps engine types out of the public declaration closure', () => {
    const closure = publicDeclarationClosure(
      path.join(repoRoot(), 'packages/react/dist/index.d.ts'),
    )
    expect(closure.length).toBeGreaterThan(0)
    const text = closure.join('\n')
    for (const forbidden of [
      '@radix-ui',
      'react-remove-scroll',
      '@floating-ui',
      '@ariakit',
      'ariakit',
      'DismissableLayer',
      'FocusScope',
      'PopperContent',
      'asChild',
    ]) {
      expect(text).not.toContain(forbidden)
    }
  })

  it('ships the documented component CSS without engine variables', () => {
    const css = readRepoText('packages/react/src/styles.css')
    expect(css).toContain('.xui-visually-hidden')
    expect(css).toContain('.xui-button')
    expect(css).toContain('.xui-input')
    expect(css).toContain('.xui-field')
    expect(css).toContain('.xui-popover-content')
    expect(css).toContain('.xui-dialog-content')
    expect(css).not.toMatch(/--radix-/)
  })

  it('keeps the public export map free of internal subpaths', () => {
    const pkg = readRepoJson<{ exports: Record<string, unknown> }>('packages/react/package.json')
    expect(Object.keys(pkg.exports)).toEqual(
      expect.arrayContaining([
        '.',
        './button',
        './dialog',
        './field',
        './input',
        './popover',
        './styles.css',
        './package.json',
      ]),
    )
    expect(Object.keys(pkg.exports)).not.toContain('./dist/internal/*')
  })
})
