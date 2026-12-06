import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'
import { themeTokens } from './css-tokens.ts'

const domainTokens = [
  'market-up',
  'market-down',
  'profit',
  'loss',
  'buy',
  'sell',
  'bid',
  'ask',
]

function walk(directory: string): string[] {
  const files: string[] = []
  for (const name of readdirSync(directory)) {
    const full = path.join(directory, name)
    if (statSync(full).isDirectory()) {
      files.push(...walk(full))
    } else if (/\.(?:css|ts|tsx|js)$/.test(name)) {
      files.push(full)
    }
  }
  return files
}

describe('domain token isolation', () => {
  it('defines every optional domain token in both official trading themes', () => {
    for (const theme of ['trading-dark', 'trading-light']) {
      const tokens = themeTokens(`packages/theme/src/${theme}.css`, `[data-xui-theme='${theme}']`)
      for (const name of domainTokens) {
        expect(tokens.has(`--xui-${name}`), `${theme} ${name}`).toBe(true)
      }
    }
  })

  it('never mentions domain tokens in Core CSS or JS', () => {
    const roots = [
      path.join(repoRoot(), 'packages/react/src'),
      path.join(repoRoot(), 'packages/tailwind/src'),
      path.join(repoRoot(), 'packages/theme/src/tokens.css'),
    ]
    const hits: string[] = []
    for (const root of roots) {
      const files = statSync(root).isDirectory() ? walk(root) : [root]
      for (const file of files) {
        const source = readFileSync(file, 'utf8')
        for (const name of domainTokens) {
          if (source.includes(`--xui-${name}`)) {
            hits.push(`${path.relative(repoRoot(), file)} mentions --xui-${name}`)
          }
        }
      }
    }
    expect(hits).toEqual([])
  })
})
