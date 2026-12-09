import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { repoRoot, readRepoText } from './helpers.ts'

const internalRoot = path.join(repoRoot(), 'packages/react/src/internal')

function walk(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.(ts|tsx|js)$/.test(name)) out.push(full)
  }
  return out
}

const enginePackages = [
  '@radix-ui/',
  'react-remove-scroll',
  '@floating-ui/',
  '@ariakit/',
  'react-resizable-panels',
  '@react-aria/',
  '@react-stately/',
  '@internationalized/',
]
const algorithmPatterns = [
  /document\.activeElement/,
  /getBoundingClientRect/,
  /ResizeObserver/,
  /MutationObserver/,
  /addEventListener\(/,
  /requestAnimationFrame\(/,
  /computePosition/,
  /tabbable/i,
]

describe('internal engine boundary', () => {
  it('imports engine packages only from the adapter', () => {
    const offenders: string[] = []
    for (const file of walk(internalRoot)) {
      const relative = path.relative(repoRoot(), file)
      if (relative.endsWith('internal/engine/adapter.ts')) continue
      const source = readFileSync(file, 'utf8')
      if (enginePackages.some((name) => source.includes(name))) offenders.push(relative)
    }
    expect(offenders).toEqual([])
  })

  it('does not contain XUI-owned interaction algorithm code', () => {
    const offenders: string[] = []
    for (const file of walk(internalRoot)) {
      const relative = path.relative(repoRoot(), file)
      if (relative.endsWith('internal/engine/adapter.ts')) continue
      const source = readFileSync(file, 'utf8')
      for (const pattern of algorithmPatterns) {
        if (pattern.test(source)) offenders.push(`${relative} matches ${pattern}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('marks every interactive internal module as a client module', () => {
    const offenders: string[] = []
    for (const file of walk(internalRoot)) {
      const relative = path.relative(repoRoot(), file)
      if (!/\/(overlay|state|context|controls)\//.test(relative)) continue
      if (relative.endsWith('/index.ts')) continue
      const firstLine = readFileSync(file, 'utf8').split('\n')[0]?.trim()
      if (firstLine !== "'use client'") offenders.push(relative)
    }
    expect(offenders).toEqual([])
  })

  it('does not put visual tokens into context modules', () => {
    const contextDir = path.join(internalRoot, 'context')
    for (const file of walk(contextDir)) {
      const source = readFileSync(file, 'utf8')
      expect(source).not.toMatch(/--xui-/)
      expect(source).not.toMatch(/\btokens?\b/i)
    }
  })

  it('keeps only overlay modules that have a production call site', () => {
    const overlayDir = path.join(internalRoot, 'overlay')
    const modules = readdirSync(overlayDir).filter(
      (name) => /\.(ts|tsx)$/.test(name) && name !== 'index.ts',
    )
    expect(modules.length).toBeGreaterThan(0)
    const publicSources = walk(path.join(repoRoot(), 'packages/react/src'))
      .filter((file) => !file.startsWith(path.join(internalRoot) + path.sep))
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n')
    for (const module of modules) {
      const specifier = `internal/overlay/${module.replace(/\.(ts|tsx)$/, '.js')}`
      expect(publicSources, `${module} has no production call site`).toContain(specifier)
    }
  })

  it('imports every built internal module without browser globals at module top level', async () => {
    const distRoot = path.join(repoRoot(), 'packages/react/dist/internal')
    const modules = walk(distRoot).filter((file) => file.endsWith('.js'))
    expect(modules.length).toBeGreaterThan(0)
    for (const file of modules) {
      await import(pathToFileURL(file).href)
    }
  })
})

describe('public internal documentation', () => {
  it('documents only the accepted engine metadata range', () => {
    for (const relative of ['packages/react/src/styles.css', 'packages/react/README.md']) {
      const source = readRepoText(relative)
      expect(source).not.toMatch(/--radix-/)
      expect(source).not.toMatch(/--floating-ui-/)
      expect(source).not.toMatch(/data-floating-ui-/)
      const radixAttributes = source.match(/data-radix-[a-z-]+/g) ?? []
      expect(radixAttributes.every((name) => name === 'data-radix-collection-item')).toBe(true)
    }
  })
})
