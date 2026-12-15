import { describe, expect, it } from 'vitest'
import { readRepoText } from './helpers.ts'

const tokenCss = readRepoText('packages/xui/src/theme/tokens.css')

const expectedMetrics = {
  compact: {
    '--x-nav-row-height': '2rem',
    '--x-chrome-row-height': '2.25rem',
    '--x-table-row-height': '1.75rem',
    '--x-cell-padding-inline': '0.5rem',
    '--x-panel-header-padding-inline': '0.75rem',
    '--x-card-padding': '0.75rem',
  },
  default: {
    '--x-nav-row-height': '2.25rem',
    '--x-chrome-row-height': '2.5rem',
    '--x-table-row-height': '2rem',
    '--x-cell-padding-inline': '0.625rem',
    '--x-panel-header-padding-inline': '0.75rem',
    '--x-card-padding': '1rem',
  },
  comfortable: {
    '--x-nav-row-height': '2.5rem',
    '--x-chrome-row-height': '2.75rem',
    '--x-table-row-height': '2.25rem',
    '--x-cell-padding-inline': '0.75rem',
    '--x-panel-header-padding-inline': '1rem',
    '--x-card-padding': '1.25rem',
  },
} as const

function densityBlock(density: string): string {
  const match = tokenCss.match(
    new RegExp(`\\[data-x-density='${density}'\\]\\s*\\{([^}]*)\\}`, 's'),
  )
  if (match === null) throw new Error(`missing ${density} density block`)
  return match[1]!
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

describe('P3 shared workspace recipe', () => {
  it('defines every layout metric in each density block', () => {
    for (const [density, metrics] of Object.entries(expectedMetrics)) {
      const block = densityBlock(density)
      for (const [name, value] of Object.entries(metrics)) {
        expect(block, `${density} ${name}`).toMatch(
          new RegExp(`${escapeRegExp(name)}:\\s*${escapeRegExp(value)};`),
        )
      }
    }
  })

  it('records the shared recipe, ownership, and divergences', () => {
    const p3 = readRepoText('docs/design/P3-DESKTOP.md')
    for (const token of Object.keys(expectedMetrics.compact)) {
      expect(p3, token).toContain(token)
    }
    for (const owner of ['D1', 'D2', 'fixer']) {
      expect(p3, owner).toContain(owner)
    }
    for (const divergence of ['P3-D1', 'P3-D7', 'P3-D8', 'P3-D10']) {
      expect(p3, divergence).toContain(divergence)
    }
    expect(p3).toContain('neutral/primary/success/warning/danger')
    expect(p3).toContain('20/28/36px')
    expect(p3).toContain('overflow: auto; min-height: 0')
    expect(p3).toContain('docs/architecture.md')

    const adr = readRepoText('docs/adr/DS-007-desktop-layout-refresh.md')
    expect(adr).toContain('DS-007')
    expect(adr).toContain('--x-nav-row-height')
    expect(adr).toContain('No public API change')

    const tokens = readRepoText('docs/design/TOKENS.md')
    expect(tokens).toContain('## P3 workspace layout tokens (additive)')
  })

  it('routes every P3 browser spec to the docs project', () => {
    const config = readRepoText('playwright.config.ts')
    const match = config.match(/const docsSpecPattern =\s*\/(.+?)\/\s*\n/s)
    if (match === null) throw new Error('docsSpecPattern is not declared as a regex literal')
    const pattern = new RegExp(match[1]!)

    for (const file of [
      'docs-p3-navigation.spec.ts',
      'docs-p3-layout.spec.ts',
      'docs-p3-data.spec.ts',
      'docs-p3-display.spec.ts',
      'docs-p3-workbench.spec.ts',
      'docs-p2-overlays.spec.ts',
      'docs-showcase.spec.ts',
      'docs-visual.spec.ts',
    ]) {
      expect(pattern.test(file), file).toBe(true)
    }
    for (const file of ['visual.spec.ts', 'phase-7.spec.ts', 'trading-terminal.spec.ts']) {
      expect(pattern.test(file), file).toBe(false)
    }
    expect(config).toContain('const docsTestIgnore = docsSpecPattern')
    expect(config).toContain('const docsOnly =')
  })

  it('ships a patch changeset for the single published package', () => {
    const changeset = readRepoText('.changeset/pre/xui-2-p3-desktop.md')
    expect(changeset).toContain('"@xunserver/xui": patch')
    expect(changeset).toContain('--x-nav-row-height')
  })
})
