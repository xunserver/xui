import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { JSDOM } from 'jsdom'
import { parseFragment } from '../../scripts/docs/frontmatter.mjs'

const root = process.cwd()
const siteDist = path.join(root, 'site-dist')

const CJK =
  /[　-〿㐀-䶿一-鿿豈-﫿＀-￯\u{20000}-\u{2fa1f}]/u
const CJK_PUNCTUATION = /[、。〈-】〔-〟！-＠［-｀｛-･]/u
const HAN = /[㐀-䶿一-鿿豈-﫿]/u
const ASCII_SENTENCE_PUNCTUATION =
  /[㐀-䶿一-鿿豈-﫿][,;:!?]|[,;:!?][㐀-䶿一-鿿豈-﫿]/u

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

function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function markdownProseBlocks(markdown: string): string[] {
  const body = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
  const withoutFences = body.replace(/```[\s\S]*?```/g, '')
  const blocks: string[] = []
  let current: string[] = []
  const flush = () => {
    const text = normalize(current.join(' '))
    if (text) blocks.push(text)
    current = []
  }
  for (const line of withoutFences.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (
      trimmed === '' ||
      /^#{1,6}\s/.test(trimmed) ||
      /^\|/.test(trimmed) ||
      /^[-*+]\s/.test(trimmed) ||
      /^\d+\.\s/.test(trimmed) ||
      /^>/.test(trimmed) ||
      /^<!--/.test(trimmed)
    ) {
      flush()
      continue
    }
    current.push(trimmed)
  }
  flush()
  return blocks
}

function isProseBlock(block: string): boolean {
  const han = [...block].filter((char) => HAN.test(char)).length
  return han >= 12 || /[。！？]/u.test(block)
}

function englishProseBlocks(markdown: string): string[] {
  return markdownProseBlocks(markdown).filter((block) => {
    const prose = block.replace(/`[^`\n]*`/g, '').trim()
    if (HAN.test(prose)) return false
    return prose.split(/\s+/).filter((word) => /[A-Za-z]/.test(word)).length >= 4
  })
}

function declaredEnglishProse(slug: string): string[] {
  const source = path.join(root, 'docs/components', `${slug}.md`)
  if (!existsSync(source)) return []
  const { frontmatter } = parseFragment(readFileSync(source, 'utf8'))
  const declared = frontmatter?.englishProse
  if (declared === undefined) return []
  if (!Array.isArray(declared) || declared.some((entry) => typeof entry !== 'string')) {
    throw new Error(`${relative(source)}: englishProse must be an array of strings`)
  }
  return declared.map(normalize)
}

function zhMarkdownArtifacts(): string[] {
  const components = readdirSync(path.join(siteDist, 'docs/components'))
    .filter((entry) => entry.endsWith('.md'))
    .map((entry) => path.join(siteDist, 'docs/components', entry))
  return [...components, path.join(siteDist, 'llms.txt')].sort()
}

function zhHtmlRoutes(): string[] {
  return walk(siteDist)
    .filter((file) => file.endsWith('index.html'))
    .filter((file) => {
      const rel = path.relative(siteDist, file)
      return (
        !rel.startsWith('en/') &&
        !rel.startsWith('demo/') &&
        !rel.startsWith('live-demo/')
      )
    })
    .sort()
}

function zhHtmlProseBlocks(file: string): string[] {
  const dom = new JSDOM(readFileSync(file, 'utf8'))
  const document = dom.window.document
  for (const element of document.querySelectorAll(
    'script,style,pre,code,noscript,[data-testid="docs-examples-section"]',
  )) {
    element.remove()
  }
  const blocks: string[] = []
  for (const element of document.querySelectorAll(
    '.docs-section p, .docs-prose p, .docs-section li, .docs-prose li',
  )) {
    const text = normalize(element.textContent ?? '')
    if (text) blocks.push(text)
  }
  return blocks
}

function englishHtmlProseBlocks(file: string): string[] {
  return zhHtmlProseBlocks(file).filter((block) => {
    if (HAN.test(block)) return false
    return block.split(/\s+/).filter((word) => /[A-Za-z]/.test(word)).length >= 4
  })
}

test.describe('Chinese surfaces are fully localized', () => {
  test('Chinese published artifacts and pages contain no untranslated English prose', () => {
    const violations: string[] = []
    for (const file of zhMarkdownArtifacts()) {
      const slug = path.basename(file, '.md')
      const declared = slug === 'llms.txt' ? [] : declaredEnglishProse(slug)
      const found = englishProseBlocks(readFileSync(file, 'utf8'))
      const declaredSet = new Set(declared.map(normalize))
      for (const block of found) {
        if (!declaredSet.has(normalize(block))) {
          violations.push(
            `${relative(file)}: undeclared English prose ${JSON.stringify(block.slice(0, 120))}`,
          )
        }
      }
      for (const declaration of declaredSet) {
        if (!found.some((block) => normalize(block) === declaration)) {
          violations.push(
            `${relative(file)}: stale englishProse declaration ${JSON.stringify(declaration.slice(0, 120))}`,
          )
        }
      }
    }
    for (const file of zhHtmlRoutes()) {
      for (const block of englishHtmlProseBlocks(file)) {
        violations.push(
          `${relative(file)}: undeclared English prose ${JSON.stringify(block.slice(0, 120))}`,
        )
      }
    }
    expect(
      violations,
      'Translate the paragraph or declare it with englishProse in the source fragment',
    ).toEqual([])
  })

  test('Chinese prose avoids ASCII sentence punctuation', () => {
    const violations: string[] = []
    for (const file of zhMarkdownArtifacts()) {
      for (const block of markdownProseBlocks(readFileSync(file, 'utf8'))) {
        if (isProseBlock(block) && ASCII_SENTENCE_PUNCTUATION.test(block)) {
          violations.push(`${relative(file)}: ${JSON.stringify(block.slice(0, 120))}`)
        }
      }
    }
    for (const file of zhHtmlRoutes()) {
      for (const block of zhHtmlProseBlocks(file)) {
        if (isProseBlock(block) && ASCII_SENTENCE_PUNCTUATION.test(block)) {
          violations.push(`${relative(file)}: ${JSON.stringify(block.slice(0, 120))}`)
        }
      }
    }
    expect(violations, 'Chinese prose must use Chinese punctuation').toEqual([])
  })
})
