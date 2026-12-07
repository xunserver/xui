import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'

const root = repoRoot()
const dist = path.join(root, 'apps/docs/dist')
const publicDirectory = path.join(root, 'apps/docs/public')
const buildPresent = existsSync(path.join(dist, 'index.html'))
const manifest = JSON.parse(
  readFileSync(path.join(publicDirectory, 'components.json'), 'utf8'),
) as {
  components: Array<{
    slug: string
    typeShapes: Array<{ name: string; declaration: string }>
    examples: Array<{ id: string; path: string; publishedPath: string; source: string }>
  }>
}
const guideRoutes = ['/guides/installation/', '/guides/theming/', '/guides/ai/', '/guides/data-grid/']
const routes = [
  '/',
  '/components/',
  ...manifest.components.map((component) => `/components/${component.slug}/`),
  ...guideRoutes,
]

function routeFile(route: string): string {
  if (route === '/') return path.join(dist, 'index.html')
  return path.join(dist, route.replace(/^\//, ''), 'index.html')
}

describe.skipIf(!buildPresent)('docs build artifact', () => {
  it('writes a static HTML document for every route', () => {
    for (const route of routes) {
      const file = routeFile(route)
      expect(existsSync(file), route).toBe(true)
      const html = readFileSync(file, 'utf8')
      expect(html, route).toContain('<div id="root">')
      expect(html, route).toMatch(/<h1>/)
      expect(html, route).not.toContain('<div id="root"></div>')
    }
  })

  it('puts the props table and theming hooks in the raw component HTML', () => {
    for (const component of manifest.components) {
      const html = readFileSync(routeFile(`/components/${component.slug}/`), 'utf8')
      expect(html, component.slug).toContain('data-testid="docs-props"')
      expect(html, component.slug).toContain('<table>')
      expect(html, component.slug).toContain('data-testid="docs-theming"')
      expect(html, component.slug).toContain('data-testid="docs-examples-section"')
    }
  })

  it('publishes the manifest and llms guidance at the artifact root', () => {
    for (const name of ['components.json', 'llms.txt']) {
      expect(readFileSync(path.join(dist, name), 'utf8')).toBe(
        readFileSync(path.join(root, 'apps/docs/public', name), 'utf8'),
      )
    }
  })

  it('publishes expanded Markdown fragments with props and example sources', () => {
    for (const component of manifest.components) {
      const published = path.join(dist, 'docs/components', `${component.slug}.md`)
      const generated = path.join(publicDirectory, 'docs/components', `${component.slug}.md`)
      expect(existsSync(published), published).toBe(true)
      expect(readFileSync(published, 'utf8')).toBe(readFileSync(generated, 'utf8'))
      const text = readFileSync(published, 'utf8')
      expect(
        text.includes('| Prop | Type | Optional | Default |') ||
          /Native `<[a-z0-9-]+>` props/.test(text),
        `${component.slug}: props table or native props`,
      ).toBe(true)
      expect(text, `${component.slug}: generated marker`).not.toContain('<!-- generated:')
      for (const example of component.examples) {
        expect(text, `${component.slug}: ${example.id}`).toContain(
          `Published source: [\`docs/examples/${component.slug}/${example.id}.tsx\`]`,
        )
        expect(text, `${component.slug}: ${example.id} source`).toContain(example.source.trim())
      }
      for (const shape of component.typeShapes) {
        expect(text, `${component.slug}: ${shape.name}`).toContain(`#### \`${shape.name}\``)
        expect(text, `${component.slug}: ${shape.name} declaration`).toContain(
          shape.declaration.split('\n')[0] ?? '',
        )
      }
    }
  })

  it('publishes every example source byte-for-byte', () => {
    for (const component of manifest.components) {
      for (const example of component.examples) {
        const published = path.join(dist, 'docs/examples', component.slug, `${example.id}.tsx`)
        expect(existsSync(published), published).toBe(true)
        expect(readFileSync(published, 'utf8')).toBe(
          readFileSync(path.join(root, example.path), 'utf8'),
        )
      }
    }
  })

  it('links the published llms guide to real artifacts', () => {
    const llms = readFileSync(path.join(dist, 'llms.txt'), 'utf8')
    expect(llms).toContain('/components.json')
    for (const match of llms.matchAll(/\/docs\/components\/([a-z0-9-]+)\.md/g)) {
      expect(existsSync(path.join(dist, 'docs/components', `${match[1]}.md`))).toBe(true)
    }
  })

  it('does not ship the SSR bundle or a Node server', () => {
    expect(existsSync(path.join(root, 'apps/docs/dist-ssr'))).toBe(false)
    expect(existsSync(path.join(dist, 'server.js'))).toBe(false)
  })
})
