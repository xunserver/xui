import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'

const root = repoRoot()
const manifest = JSON.parse(readFileSync(path.join(root, 'apps/docs/public/components.json'), 'utf8')) as {
  components: Array<{ slug: string; docs: string; docsEn: string; related: string[] }>
}
const llms = readFileSync(path.join(root, 'apps/docs/public/llms.txt'), 'utf8')
const llmsEn = readFileSync(path.join(root, 'apps/docs/public/llms-en.txt'), 'utf8')
const routes = readFileSync(path.join(root, 'apps/docs/src/generated/routes.ts'), 'utf8')
const slugs = new Set(manifest.components.map((component) => component.slug))

function walk(directory: string): string[] {
  return readdirSync(directory, { recursive: true })
    .map((entry) => String(entry))
    .filter((entry) => /\.(ts|tsx|md)$/.test(entry))
}

describe('docs links', () => {
  it('resolves every component docs link to a published page route in both languages', () => {
    for (const component of manifest.components) {
      expect(component.docs).toBe(`/components/${component.slug}/`)
      expect(component.docsEn).toBe(`/en/components/${component.slug}/`)
      expect(routes).toContain(`/components/${component.slug}/`)
      expect(routes).toContain(`/en/components/${component.slug}/`)
      expect(existsSync(path.join(root, 'docs/components', `${component.slug}.md`))).toBe(true)
      expect(
        existsSync(path.join(root, 'docs/components/en', `${component.slug}.md`)),
      ).toBe(true)
    }
  })

  it('resolves every related link', () => {
    for (const component of manifest.components) {
      for (const related of component.related) {
        expect(slugs.has(related), `${component.slug} -> ${related}`).toBe(true)
      }
    }
  })

  it('resolves llms links to fragments and manifest in both languages', () => {
    for (const text of [llms, llmsEn]) {
      expect(text).toContain('/components.json')
      for (const match of text.matchAll(/\/docs\/components\/(en\/)?([a-z0-9-]+)\.md/g)) {
        expect(slugs.has(match[2] ?? ''), match[0]).toBe(true)
      }
      for (const match of text.matchAll(/\]\((\/en)?\/components\/([a-z0-9-]+)\/\)/g)) {
        expect(slugs.has(match[2] ?? ''), match[0]).toBe(true)
      }
    }
  })

  it('uses path routes, not hash routes', () => {
    const docsSources = [
      ...walk(path.join(root, 'apps/docs/src')).map((entry) => readFileSync(path.join(root, 'apps/docs/src', entry), 'utf8')),
      ...walk(path.join(root, 'docs/components/examples')).map((entry) =>
        readFileSync(path.join(root, 'docs/components/examples', entry), 'utf8'),
      ),
    ].join('\n')
    expect(docsSources).not.toMatch(/href=["']#\//)
    expect(llms).not.toMatch(/#\/components/)
    expect(llmsEn).not.toMatch(/#\/components/)
    for (const component of manifest.components) {
      expect(component.docs.startsWith('#')).toBe(false)
      expect(component.docsEn.startsWith('#')).toBe(false)
    }
  })

  it('publishes every guide route in both languages', () => {
    for (const route of ['/guides/installation/', '/guides/theming/', '/guides/ai/', '/guides/data-grid/']) {
      expect(routes).toContain(route)
      expect(routes).toContain(`/en${route}`)
    }
  })
})
