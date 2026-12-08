import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import * as fontkit from 'fontkit'
import { repoRoot } from '../architecture/helpers.ts'

const root = repoRoot()
const fontFiles = [
  'apps/docs/src/assets/fonts/NotoSansSC-Regular-subset.woff2',
  'apps/docs/src/assets/fonts/NotoSansSC-Bold-subset.woff2',
]

function walk(relative: string): string[] {
  const absolute = path.join(root, relative)
  if (!existsSync(absolute)) return []
  if (statSync(absolute).isFile()) return [relative]
  return readdirSync(absolute, { recursive: true })
    .map((entry) => `${relative}/${String(entry)}`)
    .filter((entry) => statSync(path.join(root, entry)).isFile())
}

function isCjk(char: string): boolean {
  const codepoint = char.codePointAt(0)
  if (codepoint === undefined) return false
  return (
    (codepoint >= 0x3000 && codepoint <= 0x303f) ||
    (codepoint >= 0x3400 && codepoint <= 0x4dbf) ||
    (codepoint >= 0x4e00 && codepoint <= 0x9fff) ||
    (codepoint >= 0xf900 && codepoint <= 0xfaff) ||
    (codepoint >= 0xff00 && codepoint <= 0xffef) ||
    (codepoint >= 0x20000 && codepoint <= 0x2fa1f)
  )
}

function siteCjkCharacters(): Map<string, string[]> {
  const sources = [
    ...walk('docs/components').filter((file) => /\.(md|yml|tsx)$/.test(file)),
    ...walk('apps/docs/src').filter((file) => /\.(ts|tsx|css)$/.test(file)),
    ...walk('apps/docs/public/docs/components').filter((file) => file.endsWith('.md')),
    ...['apps/docs/index.html', 'apps/docs/public/components.json', 'apps/docs/public/llms.txt', 'apps/docs/public/llms-en.txt'].filter(
      (file) => existsSync(path.join(root, file)),
    ),
  ]
  const characters = new Map<string, string[]>()
  for (const file of sources) {
    const text = readFileSync(path.join(root, file), 'utf8')
    for (const char of text) {
      if (!isCjk(char)) continue
      const files = characters.get(char) ?? []
      if (!files.includes(file)) files.push(file)
      characters.set(char, files)
    }
  }
  return characters
}

function collectCjkText(text: string, source: string): Map<string, string[]> {
  const characters = new Map<string, string[]>()
  for (const char of text) {
    if (!isCjk(char)) continue
    const sources = characters.get(char) ?? []
    if (!sources.includes(source)) sources.push(source)
    characters.set(char, sources)
  }
  return characters
}

function collectCjk(files: string[]): Map<string, string[]> {
  const characters = new Map<string, string[]>()
  for (const file of files) {
    for (const [char, sources] of collectCjkText(
      readFileSync(path.join(root, file), 'utf8'),
      file,
    )) {
      const merged = characters.get(char) ?? []
      for (const source of sources) if (!merged.includes(source)) merged.push(source)
      characters.set(char, merged)
    }
  }
  return characters
}

function mergeCjk(...maps: Array<Map<string, string[]>>): Map<string, string[]> {
  const merged = new Map<string, string[]>()
  for (const map of maps) {
    for (const [char, sources] of map) {
      const all = merged.get(char) ?? []
      for (const source of sources) if (!all.includes(source)) all.push(source)
      merged.set(char, all)
    }
  }
  return merged
}

function expectFontsCover(needed: Map<string, string[]>) {
  for (const file of fontFiles) {
    const font = fontkit.openSync(path.join(root, file))
    const covered = new Set(font.characterSet)
    const missing = [...needed.keys()].filter(
      (char) => !covered.has(char.codePointAt(0) ?? -1),
    )
    expect(
      missing.map((char) => `${char} (U+${(char.codePointAt(0) ?? 0).toString(16).toUpperCase()})`),
      `${file} missing glyphs; first sources: ${missing
        .slice(0, 5)
        .map((char) => needed.get(char)?.slice(0, 2).join(', '))
        .join(' | ')}`,
    ).toEqual([])
  }
}

describe('bundled Chinese web font', () => {
  it('ships sub-2MB woff2 subsets with the OFL license', () => {
    for (const file of fontFiles) {
      const absolute = path.join(root, file)
      expect(existsSync(absolute), file).toBe(true)
      expect(statSync(absolute).size, file).toBeLessThan(2 * 1024 * 1024)
    }
    const license = readFileSync(path.join(root, 'apps/docs/public/fonts/OFL.txt'), 'utf8')
    expect(license).toContain('SIL Open Font License')
    expect(license).toContain('Version 1.1')
  })

  it('covers every CJK character used by fragments, chrome, home copy, code examples, and AI artifacts', () => {
    const needed = siteCjkCharacters()
    expect(needed.size).toBeGreaterThan(500)
    expectFontsCover(needed)
  })

  it('covers CJK characters inside example sources and Chinese code blocks', () => {
    const exampleSources = walk('docs/components/examples').filter((file) =>
      file.endsWith('.tsx'),
    )
    const examples = collectCjk(exampleSources)

    const home = readFileSync(path.join(root, 'apps/docs/src/pages/HomePage.tsx'), 'utf8')
    const quickStart = home.match(/zh:\s*`([\s\S]*?)`,\s*en:/)?.[1]
    expect(quickStart, 'Chinese home quick start').toBeTruthy()
    const guide = readFileSync(
      path.join(root, 'apps/docs/src/pages/GuidePage.tsx'),
      'utf8',
    ).replaceAll('\\`', '`')
    const guideCode = [...guide.matchAll(/```[\w-]*\n([\s\S]*?)```/g)]
      .map((match) => match[1] ?? '')
      .join('\n')
    const code = collectCjkText(`${quickStart}\n${guideCode}`, 'Chinese code blocks')

    expect(code.size).toBeGreaterThan(8)
    for (const phrase of ['应用入口', '保存更改', '可选']) {
      for (const char of phrase) {
        expect(code.has(char), `${char} from ${phrase} is present in code blocks`).toBe(true)
      }
    }
    expectFontsCover(mergeCjk(examples, code))
  })
})
