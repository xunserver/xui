import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

const dateSurface = ['/calendar/', '/date-picker/', '/time-picker/']
const dateEngines = [
  '@react-aria/',
  '@react-stately/',
  '@internationalized/date',
  'react-day-picker',
]

function rootClosure(entry: string): { files: string[]; violations: string[] } {
  const files: string[] = []
  const violations: string[] = []
  const seen = new Set<string>()
  const visit = (file: string) => {
    if (seen.has(file) || !existsSync(file)) return
    seen.add(file)
    files.push(file)
    const normalized = file.split(path.sep).join('/')
    if (dateSurface.some((segment) => normalized.includes(segment))) {
      violations.push(`date surface imported from the root: ${path.relative(repoRoot(), file)}`)
    }
    const source = readFileSync(file, 'utf8')
    for (const engine of dateEngines) {
      if (source.includes(engine)) {
        violations.push(`date engine imported from the root: ${engine} in ${path.relative(repoRoot(), file)}`)
      }
    }
    for (const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
      const candidate = path.resolve(path.dirname(file), match[1]!)
      visit(candidate)
    }
  }
  visit(entry)
  return { files, violations }
}

describe('root import isolation before date components', () => {
  it('does not pull any calendar/date-engine module into the @xui/react root closure', () => {
    const entry = path.join(repoRoot(), 'packages/react/dist/index.js')
    expect(existsSync(entry), 'run pnpm build before this test').toBe(true)
    const { files, violations } = rootClosure(entry)
    expect(files.length).toBeGreaterThan(0)
    expect(violations).toEqual([])
  })

  it('keeps the public root barrel free of date-engine specifiers', () => {
    const barrel = readFileSync(path.join(repoRoot(), 'packages/react/src/index.ts'), 'utf8')
    for (const engine of dateEngines) expect(barrel).not.toContain(engine)
  })
})
