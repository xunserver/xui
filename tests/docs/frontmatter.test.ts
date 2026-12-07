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
const fragmentFiles = readdirSync(componentsDirectory)
  .filter((name) => name.endsWith('.md'))
  .sort()
const fragments = fragmentFiles.map((name) => {
  const relative = `docs/components/${name}`
  const text = readFileSync(path.join(repoRoot(), relative), 'utf8')
  return { relative, text, ...parseFragment(text) }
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
  it('accepts a valid fixture', () => {
    const text = readFileSync(path.join(repoRoot(), 'tests/docs/fixtures/valid.md'), 'utf8')
    const { frontmatter, body, error } = parseFragment(text)
    expect(error).toBeNull()
    expect(validateFragment(frontmatter, body)).toEqual([])
  })

  it('rejects an invalid fixture with actionable errors', () => {
    const text = readFileSync(path.join(repoRoot(), 'tests/docs/fixtures/invalid.md'), 'utf8')
    const { frontmatter, body } = parseFragment(text)
    const errors = validateFragment(frontmatter, body)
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

  it('has one parseable fragment per public component', () => {
    expect(fragments.length).toBeGreaterThan(0)
    for (const fragment of fragments) {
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
        fileExists: (relative) => existsSync(path.join(repoRoot(), relative)),
        relatedExists: (slug) => slugs.has(slug),
      })
      errors.push(...fragmentErrors.map((error) => `${fragment.relative}: ${error}`))
    }
    expect(errors).toEqual([])
  })

  it('keeps the required section order and generated markers only', () => {
    for (const fragment of fragments) {
      const order = sectionOrder(fragment.body)
      expect(order, fragment.relative).toEqual(REQUIRED_SECTIONS)
      const sections = splitSections(fragment.body)
      expect(sections.get('Props'), fragment.relative).toBe(GENERATED_MARKERS.Props)
      expect(sections.get('Examples'), fragment.relative).toBe(GENERATED_MARKERS.Examples)
    }
  })

  it('rejects hand-written prop tables in every non-generated section', () => {
    for (const fragment of fragments) {
      const sections = splitSections(fragment.body)
      for (const [section, content] of sections) {
        if (section === 'Props' || section === 'Examples') continue
        expect(content, `${fragment.relative} ${section}`).not.toMatch(/^\|.+\|\s*$/m)
      }
    }
  })

  it('documents a server-safe namespace import in every fragment', () => {
    for (const fragment of fragments) {
      expect(fragment.body, fragment.relative).toMatch(/Server-safe:/)
      expect(fragment.body, fragment.relative).toMatch(/import the namespace from/)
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
