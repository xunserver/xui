import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

const forbidden = new Set(['window', 'document', 'localStorage', 'ResizeObserver'])

function walk(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) {
      out.push(...walk(full))
    } else if (name.endsWith('.ts') || name.endsWith('.tsx') || name.endsWith('.js')) {
      if (!name.endsWith('.test.ts') && !name.endsWith('.test.tsx')) {
        out.push(full)
      }
    }
  }
  return out
}

function isRuntimeTopLevel(node: ts.Node): boolean {
  let current: ts.Node | undefined = node
  while (current !== undefined) {
    if (ts.isFunctionLike(current) || ts.isClassStaticBlockDeclaration(current)) {
      return false
    }
    if (ts.isTypeNode(current) || ts.isTypeAliasDeclaration(current)) {
      return false
    }
    current = current.parent
  }
  return true
}

function topLevelBrowserGlobals(file: string): string[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const hits: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node) && forbidden.has(node.text) && isRuntimeTopLevel(node)) {
      hits.push(node.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return hits
}

describe('RSC / SSR module top-level', () => {
  it('does not touch browser globals at module top level in published TS/JS', () => {
    const roots = [
      path.join(repoRoot(), 'packages/xui/src'),
      path.join(repoRoot(), 'packages/xui/src/data-grid'),
    ]
    const hits: string[] = []
    for (const root of roots) {
      for (const file of walk(root)) {
        for (const name of topLevelBrowserGlobals(file)) {
          hits.push(`${path.relative(repoRoot(), file)} uses ${name} at module top level`)
        }
      }
    }
    expect(hits).toEqual([])
  })

  it('finds a top-level browser global and allows one inside a function', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'xui-rsc-'))
    const file = path.join(dir, 'probe.ts')

    writeFileSync(file, 'export const width = window.innerWidth\n')
    expect(topLevelBrowserGlobals(file)).toEqual(['window'])

    writeFileSync(file, 'export function read() { return window.innerWidth }\n')
    expect(topLevelBrowserGlobals(file)).toEqual([])
  })
})
