import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'
import {
  GENERATED_MARKERS,
  parseFragment,
  REQUIRED_SECTIONS,
  sectionOrder,
  splitSections,
  validateFragment,
} from '../../scripts/docs/frontmatter.mjs'

const componentsDirectory = path.join(repoRoot(), 'docs/components')
const englishDirectory = path.join(componentsDirectory, 'en')
const fragmentFiles = readdirSync(componentsDirectory)
  .filter((name) => name.endsWith('.md'))
  .sort()
const fragments = fragmentFiles.map((name) => {
  const relative = `docs/components/${name}`
  const text = readFileSync(path.join(repoRoot(), relative), 'utf8')
  return { relative, text, ...parseFragment(text) }
})
const englishFragments = readdirSync(englishDirectory)
  .filter((name) => name.endsWith('.md'))
  .sort()
  .map((name) => {
    const relative = `docs/components/en/${name}`
    const text = readFileSync(path.join(repoRoot(), relative), 'utf8')
    return { relative, text, name, ...parseFragment(text) }
  })
const slugs = new Set(
  fragments
    .map((fragment) => fragment.frontmatter?.slug)
    .filter((slug): slug is string => typeof slug === 'string'),
)
const allComponentSlugs = new Set(
  readdirSync(componentsDirectory)
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.replace(/\.md$/, '')),
)

describe('docs frontmatter', () => {
  it('accepts a valid English fixture', () => {
    const text = readFileSync(path.join(repoRoot(), 'tests/docs/fixtures/valid.md'), 'utf8')
    const { frontmatter, body, error } = parseFragment(text)
    expect(error).toBeNull()
    expect(validateFragment(frontmatter, body, { locale: 'en' })).toEqual([])
  })

  it('rejects an invalid fixture with actionable errors', () => {
    const text = readFileSync(path.join(repoRoot(), 'tests/docs/fixtures/invalid.md'), 'utf8')
    const { frontmatter, body } = parseFragment(text)
    const errors = validateFragment(frontmatter, body, { locale: 'en' })
    expect(errors.join('\n')).toMatch(/unknown category/)
    expect(errors.join('\n')).toMatch(/unknown stability/)
    expect(errors.join('\n')).toMatch(/summary must be a meaningful sentence/)
    expect(errors.join('\n')).toMatch(/parts must list at least one public part/)
    expect(errors.join('\n')).toMatch(/examples must contain at least one example/)
    expect(errors.join('\n')).toMatch(/missing section: ## Usage/)
    expect(errors.join('\n')).toMatch(/missing section: ## Theming/)
    expect(errors.join('\n')).toMatch(/## Props must contain only/)
    expect(errors.join('\n')).toMatch(/## Examples must contain only/)
    expect(errors.join('\n')).toMatch(/hand-written table/)
  })

  it('has one parseable fragment per public component in both languages', () => {
    expect(fragments.length).toBeGreaterThan(0)
    expect(englishFragments.length).toBe(fragments.length)
    expect(new Set(englishFragments.map((fragment) => fragment.name))).toEqual(
      new Set(fragmentFiles),
    )
    for (const fragment of [...fragments, ...englishFragments]) {
      expect(fragment.error, fragment.relative).toBeNull()
      expect(fragment.frontmatter, fragment.relative).not.toBeNull()
    }
  })

  it('validates every committed fragment', () => {
    const errors = []
    for (const fragment of fragments) {
      if (fragment.frontmatter === null) {
        errors.push(`${fragment.relative}: ${fragment.error}`)
        continue
      }
      const fragmentErrors = validateFragment(fragment.frontmatter, fragment.body, {
        locale: 'zh',
        fileExists: (relative) => existsSync(path.join(repoRoot(), relative)),
        relatedExists: (slug) => slugs.has(slug),
      })
      errors.push(...fragmentErrors.map((error) => `${fragment.relative}: ${error}`))
    }
    for (const fragment of englishFragments) {
      if (fragment.frontmatter === null) {
        errors.push(`${fragment.relative}: ${fragment.error}`)
        continue
      }
      const fragmentErrors = validateFragment(fragment.frontmatter, fragment.body, {
        locale: 'en',
        fileExists: (relative) => existsSync(path.join(repoRoot(), relative)),
        relatedExists: (slug) => slugs.has(slug),
      })
      errors.push(...fragmentErrors.map((error) => `${fragment.relative}: ${error}`))
    }
    expect(errors).toEqual([])
  })

  it('keeps the required section order and generated markers only', () => {
    for (const fragment of [...fragments, ...englishFragments]) {
      const order = sectionOrder(fragment.body)
      expect(order, fragment.relative).toEqual(REQUIRED_SECTIONS)
      const sections = splitSections(fragment.body)
      expect(sections.get('Props'), fragment.relative).toBe(GENERATED_MARKERS.Props)
      expect(sections.get('Examples'), fragment.relative).toBe(GENERATED_MARKERS.Examples)
    }
  })

  it('rejects hand-written prop tables in every non-generated section', () => {
    for (const fragment of [...fragments, ...englishFragments]) {
      const sections = splitSections(fragment.body)
      for (const [section, content] of sections) {
        if (section === 'Props' || section === 'Examples') continue
        expect(content, `${fragment.relative} ${section}`).not.toMatch(/^\|.+\|\s*$/m)
      }
    }
  })

  it('documents a server-safe namespace import in every fragment', () => {
    for (const fragment of [...fragments, ...englishFragments]) {
      expect(fragment.body, fragment.relative).toMatch(/Server-safe:/)
      expect(fragment.body, fragment.relative).toMatch(
        /(import the namespace from|导入命名空间)/,
      )
      expect(fragment.body, fragment.relative).toMatch(/(client boundary|客户端边界)/)
    }
  })

  it('keeps Chinese and English example ids aligned', () => {
    const englishBySlug = new Map(
      englishFragments.map((fragment) => [fragment.frontmatter?.slug, fragment]),
    )
    for (const fragment of fragments) {
      const slug = fragment.frontmatter?.slug
      const english = englishBySlug.get(slug)
      expect(english, String(slug)).toBeDefined()
      const ids = (fragment.frontmatter?.examples ?? []).map((example) => example.id)
      const englishIds = (english?.frontmatter?.examples ?? []).map(
        (example) => example.id,
      )
      expect(englishIds, String(slug)).toEqual(ids)
    }
  })

  it('marks translated zh-CN fragments with bilingual guidance', () => {
    const translated = fragments.filter(
      (fragment) => fragment.frontmatter?.contentLocale === 'zh-CN',
    )
    expect(translated).toHaveLength(fragments.length)
    for (const fragment of translated) {
      expect(fragment.frontmatter?.nameZh, fragment.relative).toMatch(/[一-鿿]/)
      expect(fragment.frontmatter?.summary, fragment.relative).toMatch(/[一-鿿]/)
      expect(fragment.frontmatter?.whenToUse, fragment.relative).not.toHaveLength(0)
      expect(fragment.frontmatter?.notes, fragment.relative).not.toHaveLength(0)
      for (const example of fragment.frontmatter?.examples ?? []) {
        expect(example.title, `${fragment.relative} ${example.id}`).toMatch(/[一-鿿]/)
        expect(example.description, `${fragment.relative} ${example.id}`).toMatch(
          /[一-鿿]/,
        )
      }
      for (const entry of fragment.frontmatter?.a11y?.keyboard ?? []) {
        expect(entry.descriptionZh, `${fragment.relative} keyboard`).toMatch(/[一-鿿]/)
      }
    }
  })

  it('gives every component a Chinese name and summary', () => {
    for (const fragment of fragments) {
      expect(fragment.frontmatter?.nameZh, fragment.relative).toMatch(/[一-鿿]/)
      expect(fragment.frontmatter?.summary, fragment.relative).toMatch(/[一-鿿]/)
    }
  })

  it('keeps keyboard keys language-neutral in both locales', () => {
    for (const fragment of [...fragments, ...englishFragments]) {
      for (const entry of fragment.frontmatter?.a11y?.keyboard ?? []) {
        const keys = typeof entry === 'string' ? entry : entry?.keys
        expect(keys, `${fragment.relative} keyboard keys`).not.toMatch(/[一-鿿]/)
      }
    }
  })

  it('keeps Chinese keywords Chinese-only and English keywords English-only', () => {
    for (const fragment of fragments) {
      for (const keyword of fragment.frontmatter?.keywords ?? []) {
        expect(keyword, `${fragment.relative} keyword`).toMatch(/[一-鿿]/)
      }
    }
    for (const fragment of englishFragments) {
      for (const keyword of fragment.frontmatter?.keywords ?? []) {
        expect(keyword, `${fragment.relative} keyword`).not.toMatch(/[一-鿿]/)
      }
    }
  })

  it('resolves every related link to a fragment', () => {
    for (const fragment of fragments) {
      for (const related of fragment.frontmatter?.related ?? []) {
        expect(allComponentSlugs.has(related), `${fragment.relative} -> ${related}`).toBe(true)
      }
    }
  })
})
