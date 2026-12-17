import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { JSDOM } from 'jsdom'
import { parseFragment } from '../../scripts/docs/frontmatter.mjs'
import { docRoutes } from '../../scripts/docs/routes.mjs'
import {
  CJK,
  CJK_PUNCTUATION,
  englishProseSegments,
  markdownProseBlocks,
  normalize,
  punctuationProblems,
  staleEnglishDeclarations,
  undeclaredEnglishBlocks,
} from './language-rules'

const root = process.cwd()
const siteDist = path.join(root, 'site-dist')

const manifest = JSON.parse(
  readFileSync(path.join(root, 'apps/docs/public/components.json'), 'utf8'),
) as { components: Array<{ slug: string; name: string }> }
const componentNames = new Set(manifest.components.map((component) => component.name))
const routes = docRoutes(manifest.components.map((component) => component.slug))

const READABLE_SELECTOR = [
  'p',
  'li',
  'td',
  'th',
  'dt',
  'dd',
  'figcaption',
  'summary',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'a',
  'button',
  'span',
  'strong',
  'em',
  'small',
  'label',
].join(',')

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

function siteRelative(file: string): string {
  return path.relative(siteDist, file).split(path.sep).join('/')
}

function repoRelative(file: string): string {
  return path.relative(root, file)
}

function routeOf(file: string): string {
  return `/${siteRelative(file).replace(/index\.html$/, '')}`
}

function htmlFiles(): string[] {
  return walk(siteDist)
    .filter((file) => file.endsWith('index.html'))
    .filter((file) => !siteRelative(file).startsWith('demo/'))
    .sort()
}

function enHtmlRoutes(): string[] {
  return htmlFiles().filter((file) => siteRelative(file).startsWith('en/'))
}

function zhHtmlRoutes(): string[] {
  return htmlFiles().filter((file) => !siteRelative(file).startsWith('en/'))
}

function enArtifacts(): string[] {
  const componentFragments = readdirSync(path.join(siteDist, 'docs/components/en'))
    .filter((entry) => entry.endsWith('.md'))
    .map((entry) => path.join(siteDist, 'docs/components/en', entry))
  return [...componentFragments, path.join(siteDist, 'llms-en.txt')].sort()
}

function zhMarkdownArtifacts(): string[] {
  const components = readdirSync(path.join(siteDist, 'docs/components'))
    .filter((entry) => entry.endsWith('.md'))
    .map((entry) => path.join(siteDist, 'docs/components', entry))
  return [...components, path.join(siteDist, 'llms.txt')].sort()
}

function declaredEnglishProse(slug: string): string[] {
  const source = path.join(root, 'docs/components', `${slug}.md`)
  if (!existsSync(source)) return []
  const { frontmatter } = parseFragment(readFileSync(source, 'utf8'))
  const declared = frontmatter?.englishProse
  if (declared === undefined) return []
  if (!Array.isArray(declared) || declared.some((entry) => typeof entry !== 'string')) {
    throw new Error(`${repoRelative(source)}: englishProse must be an array of strings`)
  }
  return declared
}

function htmlTextBlocks(file: string): string[] {
  const dom = new JSDOM(readFileSync(file, 'utf8'))
  const document = dom.window.document
  for (const element of document.querySelectorAll(
    'script,style,pre,code,noscript,iframe,svg,[data-testid="docs-examples-section"]',
  )) {
    element.remove()
  }
  const blocks = new Set<string>()
  for (const element of document.querySelectorAll(READABLE_SELECTOR)) {
    const text = normalize(element.textContent ?? '')
    if (text) blocks.add(text)
  }
  return [...blocks]
}

test.describe('Site routes and English surfaces', () => {
  test('prerenders exactly the routes in the site route table', () => {
    const actualZh = zhHtmlRoutes().map(routeOf).sort()
    const actualEn = enHtmlRoutes().map(routeOf).sort()
    expect(actualZh, 'Chinese routes match the route table').toEqual(
      [...routes.zh, '/404/'].sort(),
    )
    expect(actualEn, 'English routes match the route table').toEqual(
      [...routes.en, '/en/404/'].sort(),
    )
  })

  test('English routes and published artifacts contain no Chinese text', () => {
    const violations: string[] = []
    for (const file of [...enHtmlRoutes(), ...enArtifacts()]) {
      const text = readFileSync(file, 'utf8')
      for (const match of text.matchAll(new RegExp(CJK, 'gu'))) {
        const index = match.index ?? 0
        violations.push(
          `${repoRelative(file)}: ${JSON.stringify(text.slice(Math.max(0, index - 40), index + 40))}`,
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
          `${repoRelative(file)}: ${JSON.stringify(text.slice(Math.max(0, index - 40), index + 40))}`,
        )
      }
    }
    expect(violations, 'English text must not use CJK punctuation').toEqual([])
  })
})

test.describe('Chinese surfaces are fully localized', () => {
  test('Chinese published artifacts and pages contain no untranslated English prose', () => {
    const violations: string[] = []
    for (const file of zhMarkdownArtifacts()) {
      const text = readFileSync(file, 'utf8')
      const slug = path.basename(file, '.md')
      const declared = slug === 'llms.txt' ? [] : declaredEnglishProse(slug)
      for (const block of undeclaredEnglishBlocks(text, declared, componentNames)) {
        violations.push(
          `${repoRelative(file)}: undeclared English prose ${JSON.stringify(block.slice(0, 120))}`,
        )
      }
      for (const entry of staleEnglishDeclarations(text, declared, componentNames)) {
        violations.push(
          `${repoRelative(file)}: stale englishProse declaration ${JSON.stringify(entry.slice(0, 120))}`,
        )
      }
    }
    for (const file of zhHtmlRoutes()) {
      for (const block of htmlTextBlocks(file)) {
        const segments = englishProseSegments(block, componentNames)
        if (segments.length > 0) {
          violations.push(
            `${repoRelative(file)}: undeclared English prose ${JSON.stringify(block.slice(0, 120))}`,
          )
        }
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
        for (const problem of punctuationProblems(block)) {
          violations.push(`${repoRelative(file)}: ${JSON.stringify(problem)}`)
        }
      }
    }
    for (const file of zhHtmlRoutes()) {
      for (const block of htmlTextBlocks(file)) {
        for (const problem of punctuationProblems(block)) {
          violations.push(`${repoRelative(file)}: ${JSON.stringify(problem)}`)
        }
      }
    }
    expect(violations, 'Chinese prose must use Chinese punctuation').toEqual([])
  })

  test('punctuation rules exempt code, versions, abbreviations, files, and domains', () => {
    expect(punctuationProblems('中文,中文')).not.toEqual([])
    expect(punctuationProblems('中文.中文')).not.toEqual([])
    expect(punctuationProblems('版本 1.0.0，使用 `data-testid`。')).toEqual([])
    expect(punctuationProblems('参见 e.g. API 文档与 example.com。')).toEqual([])
    expect(punctuationProblems('文件 components.json 与 llms.txt。')).toEqual([])
  })

  test('flags undeclared English inside a Chinese paragraph (fixture)', () => {
    const fixture = readFileSync(
      path.join(root, 'tests/site/fixtures/zh-mixed-prose.md'),
      'utf8',
    )
    const mixed = markdownProseBlocks(fixture).find((block) =>
      block.includes('This sentence is not translated yet.'),
    )
    expect(mixed, 'fixture contains a mixed paragraph').toBeTruthy()
    expect(englishProseSegments(mixed!, componentNames).length).toBeGreaterThan(0)

    const clean = markdownProseBlocks(fixture).find((block) =>
      block.includes('组件使用'),
    )
    expect(clean, 'fixture contains a localized paragraph').toBeTruthy()
    expect(englishProseSegments(clean!, componentNames)).toEqual([])

    expect(
      undeclaredEnglishBlocks(fixture, [], componentNames),
      'undeclared mixed prose must be reported',
    ).toHaveLength(1)
    expect(
      undeclaredEnglishBlocks(fixture, [mixed!], componentNames),
      'declared mixed prose is skipped',
    ).toHaveLength(0)
  })
})
