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
const zhRoutes = [
  '/',
  '/components/',
  ...manifest.components.map((component) => `/components/${component.slug}/`),
  ...guideRoutes,
]
const routes = [...zhRoutes, ...zhRoutes.map((route) => (route === '/' ? '/en/' : `/en${route}`))]

function routeFile(route: string): string {
  if (route === '/') return path.join(dist, 'index.html')
  return path.join(dist, route.replace(/^\//, ''), 'index.html')
}

const FRAGMENT_BOILERPLATE = [
  [
    "Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.",
    '键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。',
  ],
  [
    'Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.',
    '类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。',
  ],
  [
    'Related components are listed on the component page.',
    '相关组件列在组件页面上。',
  ],
] as const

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

  it('puts the props table and theming hooks in the raw component HTML in both languages', () => {
    for (const component of manifest.components) {
      for (const route of [
        `/components/${component.slug}/`,
        `/en/components/${component.slug}/`,
      ]) {
        const html = readFileSync(routeFile(route), 'utf8')
        expect(html, route).toContain('data-testid="docs-props"')
        expect(html, route).toContain('<table>')
        expect(html, route).toContain('data-testid="docs-theming"')
        expect(html, route).toContain('data-testid="docs-examples-section"')
        expect(html, route).toContain('data-testid="docs-toc"')
      }
    }
  })

  it('publishes the manifest and bilingual llms guidance at the artifact root', () => {
    for (const name of ['components.json', 'llms.txt', 'llms-en.txt']) {
      expect(readFileSync(path.join(dist, name), 'utf8')).toBe(
        readFileSync(path.join(root, 'apps/docs/public', name), 'utf8'),
      )
    }
  })

  it('publishes expanded Markdown fragments with props and example sources in both languages', () => {
    for (const component of manifest.components) {
      for (const [publishedDirectory, generatedDirectory, propsHeader] of [
        ['docs/components', 'docs/components', '| 参数 | 说明 | 类型 | 默认值 |'],
        [
          'docs/components/en',
          'docs/components/en',
          '| Prop | Description | Type | Default |',
        ],
      ] as const) {
        const published = path.join(dist, publishedDirectory, `${component.slug}.md`)
        const generated = path.join(publicDirectory, generatedDirectory, `${component.slug}.md`)
        expect(existsSync(published), published).toBe(true)
        expect(readFileSync(published, 'utf8')).toBe(readFileSync(generated, 'utf8'))
        const text = readFileSync(published, 'utf8')
        if (publishedDirectory.endsWith('/en')) {
          expect(text, `${published}: English headings`).toContain('## Overview')
          expect(text, `${published}: English headings`).not.toContain('## 概述')
        } else {
          expect(text, `${published}: Chinese headings`).toContain('## 概述')
          expect(text, `${published}: Chinese headings`).toContain('## 属性')
          expect(text, `${published}: Chinese headings`).not.toContain('## Overview')
          expect(text, `${published}: Chinese server-safe label`).toContain(
            '服务端安全（Server-safe）：',
          )
          const englishText = readFileSync(
            path.join(dist, 'docs/components/en', `${component.slug}.md`),
            'utf8',
          )
          for (const [english, chinese] of FRAGMENT_BOILERPLATE) {
            expect(text, `${published}: English boilerplate`).not.toContain(english)
            if (englishText.includes(english)) {
              expect(text, `${published}: Chinese boilerplate`).toContain(chinese)
            }
          }
        }
        expect(
          text.includes(propsHeader) || /(?:Native|原生) `<[a-z0-9-]+>` (?:props|属性)/.test(text),
          `${published}: props table or native props`,
        ).toBe(true)
        expect(text, `${published}: generated marker`).not.toContain('<!-- generated:')
        for (const example of component.examples) {
          expect(text, `${published}: ${example.id}`).toContain(
            `docs/examples/${component.slug}/${example.id}.tsx`,
          )
          expect(text, `${published}: ${example.id} source`).toContain(example.source.trim())
        }
        for (const shape of component.typeShapes) {
          expect(text, `${published}: ${shape.name}`).toContain(`#### \`${shape.name}\``)
          expect(text, `${published}: ${shape.name} declaration`).toContain(
            shape.declaration.split('\n')[0] ?? '',
          )
        }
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

  it('links the published llms guides to real artifacts', () => {
    for (const name of ['llms.txt', 'llms-en.txt']) {
      const text = readFileSync(path.join(dist, name), 'utf8')
      expect(text).toContain('/components.json')
      for (const match of text.matchAll(/\/docs\/components\/(en\/)?([a-z0-9-]+)\.md/g)) {
        expect(
          existsSync(path.join(dist, 'docs/components', `${match[1] ?? ''}${match[2]}.md`)),
          match[0],
        ).toBe(true)
      }
    }
  })

  it('does not ship the SSR bundle or a Node server', () => {
    expect(existsSync(path.join(root, 'apps/docs/dist-ssr'))).toBe(false)
    expect(existsSync(path.join(dist, 'server.js'))).toBe(false)
  })
})
