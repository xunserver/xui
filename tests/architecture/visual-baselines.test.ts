import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

const THEMES = new Set(['trading-dark', 'trading-light', 'company'])
const screenshotsRoot = path.join(repoRoot(), 'tests/visual/__screenshots__')

interface Baseline {
  project: string
  key: string
  state: string
  path: string
  hash: string
}

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

function parseName(name: string): { key: string; state: string } | null {
  const parts = name.split('--')
  if (parts.length < 2) return null
  if (parts.length >= 4 && THEMES.has(parts[1] ?? '')) {
    // component--theme--density--state
    return { key: parts.slice(0, 3).join('--'), state: parts.slice(3).join('--') }
  }
  // Control-state captures: button--primary--default, input--focus-visible, select--open.
  return { key: parts.slice(0, -1).join('--'), state: parts[parts.length - 1] ?? '' }
}

function readBaselines(): Baseline[] {
  return walk(screenshotsRoot)
    .filter((file) => file.endsWith('.png'))
    .flatMap((file) => {
      const project = path.basename(path.dirname(file))
      const parsed = parseName(path.basename(file, '.png'))
      if (parsed === null) return []
      return [
        {
          project,
          key: parsed.key,
          state: parsed.state,
          path: file,
          hash: createHash('sha256').update(readFileSync(file)).digest('hex'),
        },
      ]
    })
}

describe('committed visual baselines', () => {
  it('has one distinct image per project/surface/state', () => {
    const baselines = readBaselines()
    expect(baselines.length).toBeGreaterThan(300)
    const groups = new Map<string, Baseline[]>()
    for (const baseline of baselines) {
      const key = `${baseline.project}/${baseline.key}`
      const group = groups.get(key) ?? []
      group.push(baseline)
      groups.set(key, group)
    }
    const collisions: string[] = []
    for (const [key, group] of groups) {
      const byHash = new Map<string, Baseline[]>()
      for (const baseline of group) {
        const same = byHash.get(baseline.hash) ?? []
        same.push(baseline)
        byHash.set(baseline.hash, same)
      }
      for (const same of byHash.values()) {
        if (same.length > 1) {
          collisions.push(
            `${key}: ${same.map((baseline) => baseline.state).join(', ')} share ${same[0]?.hash.slice(0, 8)}`,
          )
        }
      }
    }
    expect(collisions).toEqual([])
  })

  it('has focus-visible baselines that differ from a non-focus state', () => {
    const baselines = readBaselines()
    const baseByKey = new Map<string, Baseline>()
    for (const baseline of baselines) {
      if (baseline.state.includes('focus-visible')) continue
      const key = `${baseline.project}/${baseline.key}`
      const current = baseByKey.get(key)
      if (current === undefined || baseline.state === 'default') {
        baseByKey.set(key, baseline)
      }
    }
    const focusBaselines = baselines.filter((baseline) => baseline.state.includes('focus-visible'))
    expect(focusBaselines.length).toBeGreaterThan(0)
    for (const focus of focusBaselines) {
      const base = baseByKey.get(`${focus.project}/${focus.key}`)
      if (base !== undefined) {
        expect(base.hash, focus.path).not.toBe(focus.hash)
      }
    }
  })
})
