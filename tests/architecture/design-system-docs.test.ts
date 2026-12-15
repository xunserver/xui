import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

const read = (relative: string) => readFileSync(path.join(repoRoot(), relative), 'utf8')

describe('XUI 2.0 P0 design contract', () => {
  it('ships the design documents named by #77', () => {
    for (const file of ['DESIGN.md', 'TOKENS.md', 'COMPONENTS.md', 'MOTION.md', 'MIGRATION.md']) {
      expect(read(`docs/design/${file}`).length, file).toBeGreaterThan(400)
    }
  })

  it('records the new ADR as a supersede of DS-001', () => {
    const adr = read('docs/adr/DS-005-xui-2-visual-language.md')
    expect(adr).toContain('DS-005')
    expect(adr).toContain('DS-001')
    expect(adr).toMatch(/Supersedes/i)
    expect(adr).toContain('--x-divider')
    expect(adr).toMatch(/4\.70:1/)
  })

  it('documents the additive divider token and its fallback', () => {
    const tokens = read('docs/design/TOKENS.md')
    expect(tokens).toContain('--x-divider')
    expect(tokens).toContain('var(--x-divider, var(--x-border))')
    expect(tokens).toContain('Migration from `039f577`')
    expect(tokens).toContain('Custom theme divider fallback')
    for (const token of [
      '--x-font-sans',
      '--x-font-mono',
      '--x-font-variant-numeric',
      '--x-control-height-xs',
      '--x-control-height-sm',
      '--x-control-height-md',
      '--x-control-height-lg',
    ]) {
      expect(tokens).toContain(token)
    }
    expect(tokens).toContain('0 8px 24px rgb(0 0 0 / 0.45)` → `0 8px 24px rgb(0 0 0 / 0.5)')
    expect(tokens).toContain('0 24px 64px rgb(15 23 32 / 0.2)` → `0 24px 64px rgb(10 12 16 / 0.18)')
  })

  it('lists the full 49-entry migration matrix and P1–P6 sequence', () => {
    const migration = read('docs/design/MIGRATION.md')
    const rows = migration.split('\n').filter((line) => /^\| `[a-z0-9-]+` \|/.test(line))
    expect(rows).toHaveLength(49)
    for (const phase of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']) {
      expect(migration).toContain(`| ${phase} |`)
    }
  })

  it('adds a changeset for the single published package', () => {
    const changeset = read('.changeset/pre/xui-2-design-system-p0.md')
    expect(changeset).toContain('"@xunserver/xui": patch')
  })

  it('keeps the architecture reference gap documented instead of recreating the file', () => {
    expect(() => read('docs/architecture.md')).toThrow()
    expect(read('docs/release/xui-2.0-p0-baseline/README.md')).toContain(
      'docs/architecture.md',
    )
  })
})
