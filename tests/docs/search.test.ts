import { describe, expect, it } from 'vitest'
import {
  getComponent,
  manifest,
  searchComponents,
  searchText,
  type DocComponent,
} from '../../apps/docs/src/docs.ts'

function constructedComponent(overrides: {
  slug: string
  name?: string
  package?: string
  imports: string[]
  importPath: string
}): DocComponent {
  return {
    name: overrides.name ?? overrides.slug,
    nameZh: overrides.name ?? overrides.slug,
    slug: overrides.slug,
    category: 'actions',
    package: overrides.package ?? '@xunserver/xui',
    importPath: overrides.importPath,
    imports: overrides.imports,
    stability: 'stable',
    since: '1.0.0',
    summary: `${overrides.slug} summary`,
    summaryZh: `${overrides.slug} 摘要`,
    whenToUse: [],
    whenToUseZh: [],
    notes: [],
    notesZh: [],
    keywords: [],
    contentLocale: null,
    parts: [],
    props: [],
    typeShapes: [],
    variants: [],
    sizes: [],
    classes: [],
    dataAttributes: [],
    cssVariables: [],
    a11y: { keyboard: [], notes: [] },
    examples: [],
    related: [],
    docs: `/components/${overrides.slug}/`,
    docsEn: `/en/components/${overrides.slug}/`,
  }
}

describe('component search', () => {
  it('keeps ordinary word matching with trim, case folding, and existing fields', () => {
    const button = searchComponents('Button', 'zh').map((component) => component.slug)
    expect(button).toContain('button')
    expect(button).toContain('button-group')
    expect(button).toContain('icon-button')
    expect(searchComponents('  BUTTON  ', 'zh').map((component) => component.slug)).toEqual(button)
    expect(searchComponents('按钮', 'zh').map((component) => component.slug)).toContain('button')
    expect(searchComponents('DataGrid', 'zh').map((component) => component.slug)).toContain(
      'data-grid',
    )
    expect(searchComponents('表格', 'zh').map((component) => component.slug)).toContain('table')
    expect(searchComponents('TOOLTIP', 'en').map((component) => component.slug)).toEqual(
      searchComponents('tooltip', 'en').map((component) => component.slug),
    )
    expect(searchComponents('tooltip', 'en').map((component) => component.slug)).toContain(
      'tooltip',
    )
    expect(searchComponents('   ', 'zh')).toEqual(manifest.components)
    expect(searchComponents('', 'zh')).toEqual(manifest.components)
    expect(searchComponents('操作', 'zh').map((component) => component.slug)).toContain('button')
    expect(searchComponents('no-such-component-anywhere', 'zh')).toEqual([])
  })

  it('includes public imports and importPath in searchText without dropping original fields', () => {
    const button = getComponent('button')
    expect(button).toBeDefined()
    if (button === undefined) return
    const text = searchText(button)
    expect(text).toContain(button.name.toLowerCase())
    expect(text).toContain(button.nameZh.toLowerCase())
    expect(text).toContain(button.slug.toLowerCase())
    expect(text).toContain(button.summary.toLowerCase())
    expect(text).toContain(button.summaryZh.toLowerCase())
    expect(text).toContain(button.category.toLowerCase())
    expect(text).toContain(button.importPath.toLowerCase())
    for (const specifier of button.imports) expect(text).toContain(specifier.toLowerCase())
    for (const keyword of button.keywords) expect(text).toContain(keyword.toLowerCase())
  })

  it('matches complete package subpaths exactly and rejects truncation or extra suffixes', () => {
    expect(searchComponents('@xunserver/xui/data-grid', 'zh').map((c) => c.slug)).toEqual([
      'data-grid',
    ])
    expect(searchComponents('  @xunserver/xui/data-grid  ', 'zh').map((c) => c.slug)).toEqual([
      'data-grid',
    ])
    expect(searchComponents('@xunserver/xui/data', 'zh')).toEqual([])
    expect(searchComponents('@xunserver/xui/data-grid/extra', 'zh')).toEqual([])
    expect(searchComponents('@xunserver/xui/data-grid-extra', 'zh')).toEqual([])
    expect(searchComponents('@xunserver/xui/data-grid/', 'zh')).toEqual([])
    expect(searchComponents('@xunserver/xui/button', 'zh').map((c) => c.slug)).toEqual(['button'])
    expect(searchComponents('@xunserver/xui/button-group', 'zh').map((c) => c.slug)).toEqual([
      'button-group',
    ])
    expect(searchComponents('@xunserver/xui/butto', 'zh')).toEqual([])
    expect(searchComponents('@xunserver/xui/button/extra', 'zh')).toEqual([])
  })

  it('matches the package root against each component real import set', () => {
    const core = manifest.components.filter((component) =>
      component.imports.includes('@xunserver/xui'),
    )
    const matches = searchComponents('@xunserver/xui', 'zh')
    expect(matches.map((component) => component.slug)).toEqual(
      core.map((component) => component.slug),
    )
    expect(matches.length).toBeGreaterThan(0)
    expect(matches.map((component) => component.slug)).not.toContain('data-grid')
    for (const component of matches) {
      expect(component.imports).toContain('@xunserver/xui')
      expect(component.importPath).not.toBe('@xunserver/xui/data-grid')
    }

    const constructed = [
      constructedComponent({
        slug: 'alpha',
        imports: ['@xunserver/xui', '@xunserver/xui/alpha'],
        importPath: '@xunserver/xui/alpha',
      }),
      constructedComponent({
        slug: 'grid',
        package: '@xunserver/xui/data-grid',
        imports: ['@xunserver/xui/data-grid'],
        importPath: '@xunserver/xui/data-grid',
      }),
    ]
    expect(searchComponents('@xunserver/xui', 'zh', constructed).map((c) => c.slug)).toEqual([
      'alpha',
    ])
    expect(
      searchComponents('@xunserver/xui', 'zh', [
        constructedComponent({
          slug: 'root-path-only',
          imports: ['@xunserver/xui/data-grid'],
          importPath: '@xunserver/xui',
        }),
      ]),
    ).toEqual([])
    expect(searchComponents('@xunserver/xui/grid', 'zh', constructed)).toEqual([])
    expect(
      searchComponents('@xunserver/xui/grid', 'zh', [
        constructedComponent({
          slug: 'grid',
          imports: ['@xunserver/xui/grid'],
          importPath: '@xunserver/xui/grid',
        }),
      ]).map((c) => c.slug),
    ).toEqual(['grid'])
  })

  it('returns each matching component once so result counts are stable', () => {
    for (const query of ['Button', '按钮', '@xunserver/xui', '@xunserver/xui/data-grid']) {
      const matches = searchComponents(query, 'zh')
      expect(new Set(matches.map((component) => component.slug)).size, query).toBe(matches.length)
    }
  })
})
