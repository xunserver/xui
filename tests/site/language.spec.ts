import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const root = process.cwd()
const siteDist = path.join(root, 'site-dist')

const CJK =
  /[　-〿㐀-䶿一-鿿豈-﫿＀-￯\u{20000}-\u{2fa1f}]/u
const CJK_PUNCTUATION = /[、。〈-】〔-〟！-＠［-｀｛-･]/u

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

function relative(file: string): string {
  return path.relative(root, file)
}

function enHtmlRoutes(): string[] {
  return walk(path.join(siteDist, 'en'))
    .filter((file) => file.endsWith('index.html'))
    .sort()
}

function enArtifacts(): string[] {
  const componentFragments = readdirSync(path.join(siteDist, 'docs/components/en'))
    .filter((entry) => entry.endsWith('.md'))
    .map((entry) => path.join(siteDist, 'docs/components/en', entry))
  return [...componentFragments, path.join(siteDist, 'llms-en.txt')].sort()
}

test.describe('English surfaces stay language neutral', () => {
  test('English routes and published artifacts contain no Chinese text', () => {
    expect(enHtmlRoutes().length, 'English routes are prerendered').toBeGreaterThan(50)
    expect(enArtifacts().length, 'English fragments plus llms guide').toBeGreaterThan(40)

    const violations: string[] = []
    for (const file of [...enHtmlRoutes(), ...enArtifacts()]) {
      const text = readFileSync(file, 'utf8')
      for (const match of text.matchAll(new RegExp(CJK, 'gu'))) {
        const index = match.index ?? 0
        violations.push(
          `${relative(file)}: ${JSON.stringify(text.slice(Math.max(0, index - 40), index + 40))}`,
        )
      }
    }
    expect(violations, 'Chinese text must not appear on English surfaces').toEqual([])
  })

  test('English prose uses ASCII punctuation only', () => {
    const violations: string[] = []
    for (const file of [...enHtmlRoutes(), ...enArtifacts()]) {
      const text = readFileSync(file, 'utf8')
      for (const match of text.matchAll(new RegExp(CJK_PUNCTUATION, 'gu'))) {
        const index = match.index ?? 0
        violations.push(
          `${relative(file)}: ${JSON.stringify(text.slice(Math.max(0, index - 40), index + 40))}`,
        )
      }
    }
    expect(violations, 'English text must not use CJK punctuation').toEqual([])
  })
})
