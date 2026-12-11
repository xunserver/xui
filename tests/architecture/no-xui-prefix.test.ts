import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoText, repoRoot } from './helpers.ts'

const root = repoRoot()

const forbidden = [
  { name: '@xui package scope', pattern: /@xui(?![A-Za-z0-9_/.-])|@xui\// },
  { name: 'CSS variable', pattern: /--xui-/ },
  { name: 'data attribute', pattern: /data-xui-/ },
  { name: 'class selector', pattern: /\.xui-/ },
  { name: 'cascade layer', pattern: /@layer xui\./ },
  { name: 'test global', pattern: /__xui/ },
  { name: 'environment variable', pattern: /\bXUI_[A-Z0-9_]+/ },
  { name: 'keyframes', pattern: /@keyframes xui-|animation:\s*xui-/ },
  { name: 'internal hook', pattern: /\buseXui/ },
  { name: 'public type', pattern: /\bXui[A-Z]/ },
  { name: 'tailwind utility', pattern: /(?:bg|text|border|ring|fill|stroke|from|to|via|outline|divide|accent|caret|decoration|shadow|placeholder|space|gap)-xui-/ },
  { name: 'class string', pattern: /(?<![/\w-])xui-[a-z0-9]/ },
]

const excludedDirectories = new Set([
  '.git',
  'node_modules',
  'dist',
  'dist-ssr',
  'artifacts',
  'site-dist',
  'test-results',
  'playwright-report',
  'coverage',
  '.next',
  '.turbo',
])

const historical = [
  'docs/adr/',
  'docs/reviews/',
  'docs/superpowers/plans/',
  'packages/xui/CHANGELOG.md',
]

const textExtensions = new Set(['.ts', '.tsx', '.mts', '.js', '.mjs', '.css', '.json', '.md', '.yml', '.yaml', '.html'])

function isExcluded(relative) {
  if (historical.some((prefix) => relative === prefix || relative.startsWith(prefix))) return true
  // The release workflow is migrated in the release commit.
  if (relative === '.github/workflows/release.yml') return true
  return false
}

function scan(directory, files = []) {
  for (const entry of readdirSync(directory)) {
    if (excludedDirectories.has(entry)) continue
    const full = path.join(directory, entry)
    const relative = path.relative(root, full).split(path.sep).join('/')
    if (isExcluded(relative)) continue
    const stat = statSync(full)
    if (stat.isDirectory()) scan(full, files)
    else if (textExtensions.has(path.extname(entry)) && entry !== 'pnpm-lock.yaml') files.push(relative)
  }
  return files
}

const allowedFiles = new Set([
  'scripts/codemod/x-prefix.mjs',
  'tests/architecture/no-xui-prefix.test.ts',
])

// Guard code that asserts the old names never come back is allowed to name them.
const allowedLinePatterns = [
  /superpowers@xui/,
  /startsWith\('@xui\/'\)/,
  /\['@xui\/react'\]/,
]

function isAllowed(relative, line) {
  if (allowedFiles.has(relative)) return true
  return allowedLinePatterns.some((pattern) => pattern.test(line))
}

describe('x prefix migration', () => {
  it('has no xui code prefix left in current sources, docs, or tests', () => {
    const hits = []
    for (const relative of scan(root)) {
      const lines = readFileSync(path.join(root, relative), 'utf8').split('\n')
      for (const [index, line] of lines.entries()) {
        if (isAllowed(relative, line)) continue
        for (const rule of forbidden) {
          if (rule.pattern.test(line)) {
            hits.push(`${relative}:${index + 1} ${rule.name}: ${line.trim()}`)
          }
        }
      }
    }
    expect(hits).toEqual([])
  })

  it('keeps the x-prefixed public names', () => {
    const styles = readRepoText('packages/xui/src/styles.css')
    expect(styles).toContain('@layer theme, base, x.tokens, x.base, x.components;')
    expect(styles).toContain('.x-button')
    expect(styles).toContain('@keyframes x-control-spin')

    const tokens = readRepoText('packages/xui/src/theme/tokens.css')
    expect(tokens).toContain('--x-gray-900')

    const tradingDark = readRepoText('packages/xui/src/theme/trading-dark.css')
    expect(tradingDark).toContain('--x-background')

    const tailwind = readRepoText('packages/xui/src/tailwind/index.css')
    expect(tailwind).toContain('--color-x-background: var(--x-background);')

    const index = readRepoText('packages/xui/src/index.ts')
    expect(index).toContain('XDate')
    expect(index).not.toContain('XuiDate')
  })

  it('keeps the brand, repository, site path, and private package names protected', () => {
    expect(readRepoText('package.json')).toContain('@xunserver/xui')
    expect(readRepoText('AGENTS.md')).toContain('superpowers@xui')
    expect(readRepoText('fixtures/vite-react/package.json')).toContain(
      '@xunserver/xui-fixture-vite-react',
    )
    expect(readRepoText('apps/docs/package.json')).toContain('@xunserver/xui-docs')
    expect(readRepoText('README.md')).toContain('https://xunserver.cn/xui/')
  })
})
