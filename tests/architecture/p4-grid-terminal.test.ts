import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

const root = repoRoot()

const DG_IDS = [
  ...Array.from({ length: 7 }, (_, index) => `DG-A0${index + 1}`),
  ...Array.from({ length: 6 }, (_, index) => `DG-B0${index + 1}`),
  ...Array.from({ length: 7 }, (_, index) => `DG-C0${index + 1}`),
  ...Array.from({ length: 8 }, (_, index) => `DG-D0${index + 1}`),
  ...Array.from({ length: 5 }, (_, index) => `DG-E0${index + 1}`),
  ...Array.from({ length: 6 }, (_, index) => `DG-F0${index + 1}`),
  ...Array.from({ length: 3 }, (_, index) => `DG-G0${index + 1}`),
]
const T_IDS = Array.from({ length: 12 }, (_, index) => `T${String(index + 1).padStart(2, '0')}`)

function sha256(relative: string): string {
  return createHash('sha256').update(readFileSync(path.join(root, relative))).digest('hex')
}

describe('P4 grid and simulation terminal integration', () => {
  it('keeps the single package, 49 JS subpaths, and DataGrid beta contract', () => {
    const frozen = readRepoJson<Record<string, any>>('tests/contracts/frozen-exports.json')
    expect(Object.keys(frozen.packages)).toEqual(['@xunserver/xui'])
    const single = frozen.packages['@xunserver/xui']
    const jsSubpaths = Object.entries(single.subpaths)
      .filter(([, names]) => Array.isArray(names) && names.length > 0)
      .map(([key]) => key)
    expect(jsSubpaths).toHaveLength(49)
    expect(single.subpaths['./data-grid']).toContain('DataGrid')
    expect(single.subpaths['./data-grid']).toContain('DataGridHandle')
    expect(single.subpaths['./data-grid/styles.css']).toEqual([])
    expect(single.subpaths['./theme.css']).toEqual([])

    const grid = readRepoJson<Record<string, any>>('tests/contracts/frozen-data-grid.json')
    expect(grid.beta).toBe(true)
    expect(grid.exports.root).toContain('DataGridHandle')
    expect(grid.props.keys).toEqual(expect.arrayContaining(['getRowId', 'realtime', 'rowHeight']))
  })

  it('keeps Core free of trading semantics and company theme independent', () => {
    const coreStyles = readRepoText('packages/xui/src/data-grid/styles.css')
    const coreTokens = readRepoText('packages/xui/src/theme/tokens.css')
    for (const pattern of [
      /--x-market-/,
      /--x-profit/,
      /--x-loss/,
      /--x-buy/,
      /--x-sell/,
      /--x-bid/,
      /--x-ask/,
    ]) {
      expect(coreStyles, String(pattern)).not.toMatch(pattern)
      expect(coreTokens, String(pattern)).not.toMatch(pattern)
    }
    const company = readRepoText('examples/trading-terminal/src/styles/company.css')
    expect(company).toContain("[data-x-theme='company']")
    expect(company).not.toMatch(/@import[^;]*(trading-dark|trading-light)/)
    expect(company).toContain('--x-market-up:')
    expect(company).not.toContain('data-x-theme="trading-')
  })

  it('routes P4 docs and terminal specs through Playwright projects', () => {
    const config = readRepoText('playwright.config.ts')
    const docsMatch = config.match(/const docsSpecPattern =\s*\/(.+?)\/\s*\n/s)
    if (docsMatch === null) throw new Error('docsSpecPattern is missing')
    const docsPattern = new RegExp(docsMatch[1]!)
    for (const file of ['docs-p4-grid.spec.ts', 'docs-p4-stress.spec.ts']) {
      expect(docsPattern.test(file), file).toBe(true)
    }
    expect(docsPattern.test('trading-terminal-p4.spec.ts')).toBe(false)
    const terminalMatch = config.match(/testMatch: \/([^/]*trading-terminal[^/]*)\//)
    if (terminalMatch === null) throw new Error('trading-terminal testMatch is missing')
    const terminalPattern = new RegExp(terminalMatch[1]!)
    for (const file of [
      'trading-terminal.spec.ts',
      'trading-terminal-visual.spec.ts',
      'trading-terminal-axe.spec.ts',
      'trading-terminal-p4.spec.ts',
    ]) {
      expect(terminalPattern.test(file), file).toBe(true)
    }
  })

  it('wires showcase A/B and its navigation into the design system page', () => {
    const page = readRepoText('apps/docs/src/pages/DesignSystemPage.tsx')
    expect(page).toContain("import { P4GridShowcase } from '../showcase/P4GridShowcase'")
    expect(page).toContain('<P4GridShowcase key={`p4-${resetKey}`} lang={lang} />')
    expect(page).toContain('<PlaygroundControls')
    const controls = readRepoText('apps/docs/src/pages/brand/PlaygroundControls.tsx')
    expect(controls).toContain('showcaseAnchorForCategory(category)')
    expect(controls).toContain("{ id: 'grid-stress', key: 'stress' }")
    expect(controls).toContain('href={`#${anchor}`}')
    expect(controls).toContain('href={`#${entry.id}`}')
    const showcase = readRepoText('apps/docs/src/showcase/P4GridShowcase.tsx')
    expect(showcase).toContain('id="grid"')
    expect(showcase).toContain('id="grid-stress"')
    expect(showcase).toContain('href="#grid"')
    expect(showcase).toContain('href="#grid-stress"')
    expect(showcase).toContain('data-testid="p4-grid-showcase"')
    expect(showcase).toContain('data-testid="p4-grid-stress-showcase"')
  })

  it('records the 58-item mapping and roles in the planning documents', () => {
    const requirements = readRepoText('docs/design/P4-REQUIREMENTS.md')
    for (const id of [...DG_IDS, ...T_IDS]) {
      expect(requirements, id).toContain(`|${id}|`)
    }
    expect(DG_IDS).toHaveLength(42)
    expect(T_IDS).toHaveLength(12)
    for (const demo of ['|A|', '|B|', '|C|', '|D|']) {
      expect(requirements, demo).toContain(demo)
    }
    expect(requirements).toContain('58')
    const architecture = readRepoText('docs/design/P4-ARCHITECTURE-TASKS.md')
    expect(architecture).toContain('42 个 DataGrid 准则')
    expect(architecture).toContain('12 个终端准则')
    expect(architecture).toContain('D1')
    expect(architecture).toContain('D2')
    expect(architecture).toContain('F')
    expect(architecture).toContain('演示 A（55）')
    expect(architecture).toContain('演示 B（56）')
    expect(architecture).toContain('演示 C（57）')
    expect(architecture).toContain('演示 D（58）')
  })

  it('ships the P4 changeset, ADR, and provenance-checked CJK font', () => {
    const changeset = readRepoText('.changeset/xui-2-p4-grid-terminal.md')
    expect(changeset).toContain('"@xunserver/xui": patch')
    expect(changeset).toContain('data-pinned-edge')
    const adr = path.join(root, 'docs/adr/DS-008-p4-data-grid-terminal-refresh.md')
    expect(existsSync(adr)).toBe(true)
    expect(readFileSync(adr, 'utf8')).toContain('data-pinned-edge')

    for (const name of [
      'NotoSansSC-Regular-subset.woff2',
      'NotoSansSC-Bold-subset.woff2',
    ]) {
      const docsFont = `apps/docs/src/assets/fonts/${name}`
      const terminalFont = `examples/trading-terminal/src/assets/fonts/${name}`
      expect(sha256(terminalFont), name).toBe(sha256(docsFont))
    }
    const license = readRepoText('apps/docs/public/fonts/OFL.txt')
    expect(license).toContain('SIL Open Font License')
    expect(license).toContain('Version 1.1')
    expect(sha256('examples/trading-terminal/public/fonts/OFL.txt')).toBe(
      sha256('apps/docs/public/fonts/OFL.txt'),
    )
    expect(readRepoText('scripts/fonts/README.md')).toContain('OFL')
    expect(readRepoText('examples/trading-terminal/README.md')).toContain('SIL')
  })
})
