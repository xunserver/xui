import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

const THEMES = new Set(['trading-dark', 'trading-light', 'company'])
const screenshotsRoot = path.join(repoRoot(), 'tests/visual/__screenshots__')

interface Baseline {
  project: string
  component: string
  theme: string
  density: string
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

function readBaselines(): Baseline[] {
  return walk(screenshotsRoot)
    .filter((file) => file.endsWith('.png'))
    .flatMap((file) => {
      const project = path.basename(path.dirname(file))
      const name = path.basename(file, '.png')
      const parts = name.split('--')
      if (parts.length < 4 || !THEMES.has(parts[1] ?? '')) return []
      return [
        {
          project,
          component: parts[0] ?? '',
          theme: parts[1] ?? '',
          density: parts[2] ?? '',
          state: parts.slice(3).join('--'),
          path: file,
          hash: createHash('sha256').update(readFileSync(file)).digest('hex'),
        },
      ]
    })
}

describe('committed visual baselines', () => {
  it('has one distinct image per component/theme/density/state', () => {
    const baselines = readBaselines()
    expect(baselines.length).toBeGreaterThan(100)
    const groups = new Map<string, Baseline[]>()
    for (const baseline of baselines) {
      const key = [
        baseline.project,
        baseline.component,
        baseline.theme,
        baseline.density,
      ].join('/')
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

  it('has focus-visible baselines that differ from their default state', () => {
    const baselines = readBaselines()
    const defaultByKey = new Map(
      baselines
        .filter((baseline) => baseline.state === 'default')
        .map((baseline) => [
          [baseline.project, baseline.component, baseline.theme, baseline.density].join('/'),
          baseline,
        ]),
    )
    const focusBaselines = baselines.filter((baseline) => baseline.state.includes('focus-visible'))
    expect(focusBaselines.length).toBeGreaterThan(0)
    for (const focus of focusBaselines) {
      const defaultBaseline = defaultByKey.get(
        [focus.project, focus.component, focus.theme, focus.density].join('/'),
      )
      if (defaultBaseline !== undefined) {
        expect(defaultBaseline.hash, focus.path).not.toBe(focus.hash)
      }
    }
  })
})
