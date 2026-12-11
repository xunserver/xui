import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from './helpers.ts'

const root = repoRoot()
const read = (relative: string) => readFileSync(path.join(root, relative), 'utf8')

function walk(directory: string): string[] {
  return readdirSync(path.join(root, directory), { recursive: true })
    .map((entry) => String(entry))
    .filter((entry) => /\.(ts|tsx|md|json|txt)$/.test(entry))
}

const fragmentFiles = readdirSync(path.join(root, 'docs/components'))
  .filter((name) => name.endsWith('.md'))
  .sort()
const englishFragmentFiles = readdirSync(path.join(root, 'docs/components/en'))
  .filter((name) => name.endsWith('.md'))
  .sort()
const fragments = [
  ...fragmentFiles.map((name) => ({
    name,
    text: read(`docs/components/${name}`),
  })),
  ...englishFragmentFiles.map((name) => ({
    name: `en/${name}`,
    text: read(`docs/components/en/${name}`),
  })),
]
const exampleFiles = walk('docs/components/examples').filter((entry) => entry.endsWith('.tsx'))
const examples = exampleFiles.map((name) => ({
  name,
  text: read(`docs/components/examples/${name}`),
}))
const docsAppFiles = walk('apps/docs/src')
const docsAppSource = docsAppFiles.map((name) => read(`apps/docs/src/${name}`)).join('\n')
const manifest = JSON.parse(read('apps/docs/public/components.json')) as {
  sourceHash: string
  generatedBy: string
  components: Array<{
    slug: string
    props: Array<{ name: string }>
    parts: Array<{ props: Array<{ name: string }> }>
  }>
}
const llms = read('apps/docs/public/llms.txt')
const llmsEn = read('apps/docs/public/llms-en.txt')

const ENGINE_PROPS = [
  'modal',
  'collisionPadding',
  'avoidCollisions',
  'sideOffset',
  'alignOffset',
  'onEscapeKeyDown',
  'onPointerDownOutside',
  'onFocusOutside',
  'onInteractOutside',
  'onOpenAutoFocus',
  'onCloseAutoFocus',
  'forceMount',
  'disableOutsidePointerEvents',
  'asChild',
  'searchable',
  'placement',
  'alignment',
  'offset',
]

describe('Phase 12 docs contract', () => {
  it('keeps the docs app private with no publish configuration', () => {
    const packageJson = JSON.parse(read('apps/docs/package.json')) as Record<string, unknown>
    expect(packageJson['name']).toBe('@xunserver/xui-docs')
    expect(packageJson['private']).toBe(true)
    expect(packageJson['publishConfig']).toBeUndefined()
    expect(packageJson['files']).toBeUndefined()
  })

  it('uses public imports only in examples', () => {
    const allowedPrefixes = ['@xunserver/xui', '@xunserver/xui/data-grid', '@xunserver/xui/theme.css', '@xunserver/xui/tailwind']
    for (const example of examples) {
      for (const match of example.text.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)) {
        const specifier = match[1] ?? ''
        if (specifier === 'react' || specifier === 'react-dom') continue
        expect(
          allowedPrefixes.some(
            (prefix) => specifier === prefix || specifier.startsWith(`${prefix}/`),
          ),
          `${example.name}: ${specifier}`,
        ).toBe(true)
        expect(specifier).not.toContain('/src/')
        expect(specifier).not.toContain('internal')
      }
    }
  })

  it('keeps engine props and asChild out of fragments, examples, manifest, and llms', () => {
    expect(manifest.sourceHash).toMatch(/^sha256:/)
    const declaredProps = manifest.components.flatMap((component) => [
      ...component.props.map((prop) => prop.name),
      ...component.parts.flatMap((part) => part.props.map((prop) => prop.name)),
    ])
    for (const engine of ENGINE_PROPS) {
      expect(declaredProps, engine).not.toContain(engine)
    }

    for (const fragment of fragments) {
      expect(fragment.text, fragment.name).not.toContain('asChild')
      for (const engine of ENGINE_PROPS) {
        const propUsage = new RegExp(`(?:^|[\\s{,'"])${engine}\\??\\s*[=:]`, 'm')
        const frontmatterProp = new RegExp(`^\\s+${engine}\\s*:`, 'm')
        expect(propUsage.test(fragment.text), `${fragment.name}: ${engine}`).toBe(false)
        expect(frontmatterProp.test(fragment.text), `${fragment.name}: ${engine}`).toBe(false)
      }
    }
    for (const example of examples) {
      expect(example.text, example.name).not.toContain('asChild')
      for (const engine of ENGINE_PROPS) {
        expect(new RegExp(`\\b${engine}\\s*[=:]`).test(example.text), `${example.name}: ${engine}`).toBe(
          false,
        )
      }
    }
    expect(llms).not.toContain('asChild')
    expect(llmsEn).not.toContain('asChild')
  })

  it('documents the server-safe namespace import form in every fragment', () => {
    for (const fragment of fragments) {
      expect(fragment.text, fragment.name).toMatch(/Server-safe:/)
      expect(fragment.text, fragment.name).toMatch(
        /(import the namespace from|导入命名空间)/,
      )
      expect(fragment.text, fragment.name).toMatch(/(client boundary|客户端边界)/)
    }
  })

  it('publishes generated artifacts with a stable header and source hash', () => {
    expect(manifest.generatedBy).toBe('scripts/docs/build.mjs')
    expect(manifest.sourceHash).toMatch(/^sha256:[a-f0-9]{64}$/)
    expect(llms).toContain('由 `scripts/docs/build.mjs` 生成')
    expect(llms).toContain(manifest.sourceHash)
    expect(llmsEn).toContain('Generated by `scripts/docs/build.mjs`')
    expect(llmsEn).toContain(manifest.sourceHash)
  })

  it('does not let the docs app reach into package internals', () => {
    expect(docsAppSource).not.toContain('packages/xui/src')
    expect(docsAppSource).not.toContain('packages/xui/src/data-grid')
    expect(docsAppSource).not.toContain('@xunserver/xui/internal')
    expect(docsAppSource).not.toContain('@xunserver/xui/src')
    expect(docsAppSource).not.toMatch(/from\s+['"][^'"]*\/internal\//)
  })

  it('has no hash-routing links in the site, fragments, or examples', () => {
    expect(docsAppSource).not.toMatch(/href=["']#\//)
    expect(examples.map((example) => example.text).join('\n')).not.toMatch(/href=["']#\//)
    expect(fragments.map((fragment) => fragment.text).join('\n')).not.toMatch(/#\/components/)
    for (const component of manifest.components) {
      expect(component.slug).not.toContain('#')
    }
  })
})
