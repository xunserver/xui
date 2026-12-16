import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'
import {
  CATEGORY_ORDER,
  DENSITIES,
  computeSiteFacts,
  manifest,
  showcaseAnchorForCategory,
  showcaseCategoryPath,
  siteFacts,
  type Manifest,
} from '../../apps/docs/src/docs.ts'

const root = repoRoot()

function component(overrides: {
  slug: string
  category: string
  package: string
  examples?: number
}) {
  const examples = Array.from({ length: overrides.examples ?? 1 }, (_, index) => ({
    id: `example-${index}`,
  }))
  return {
    name: overrides.slug,
    nameZh: overrides.slug,
    slug: overrides.slug,
    category: overrides.category,
    package: overrides.package,
    importPath: `@xunserver/xui/${overrides.slug}`,
    imports: ['@xunserver/xui', `@xunserver/xui/${overrides.slug}`],
    examples,
  }
}

function constructedManifest(overrides: Partial<Manifest> = {}): Manifest {
  return {
    schemaVersion: 1,
    sourceHash: 'sha256:constructed',
    generatedBy: 'tests/docs/facts.test.ts',
    releaseStage: 'pre-1.0',
    defaultLocale: 'zh-CN',
    locales: ['zh-CN', 'en'],
    core: {
      package: '@xunserver/xui',
      version: '9.9.9-constructed.1',
      subpaths: ['button', 'input'],
    },
    dataGrid: {
      package: '@xunserver/xui/data-grid',
      version: '9.9.9-constructed.1',
      stability: 'beta',
    },
    themes: ['trading-dark', 'trading-light', 'company'],
    densities: ['compact', 'default', 'comfortable'],
    tokens: [
      { name: '--x-background', values: {} },
      { name: '--x-foreground', values: {} },
    ],
    components: [
      component({ slug: 'button', category: 'actions', package: '@xunserver/xui', examples: 2 }),
      component({ slug: 'input', category: 'forms', package: '@xunserver/xui', examples: 1 }),
      component({
        slug: 'data-grid',
        category: 'data-grid',
        package: '@xunserver/xui/data-grid',
        examples: 3,
      }),
    ],
    ...overrides,
  } as unknown as Manifest
}

const constructedExports = {
  '.': { import: './dist/index.js' },
  './button': { import: './dist/button/index.js' },
  './input': { import: './dist/input/index.js' },
  './data-grid': { import: './dist/data-grid/index.js' },
  './theme/tokens.css': './dist/theme/tokens.css',
  './theme/trading-dark.css': './dist/theme/trading-dark.css',
  './theme/trading-light.css': './dist/theme/trading-light.css',
  './theme/company.css': './dist/theme/company.css',
  './styles.css': './dist/styles.css',
  './data-grid/styles.css': './dist/data-grid/styles.css',
  './tailwind': './dist/tailwind/index.css',
}

describe('site facts', () => {
  it('derives counts, themes, versions, and DataGrid beta from supplied data', () => {
    const facts = computeSiteFacts(constructedManifest(), constructedExports)
    expect(facts).toMatchObject({
      packageName: '@xunserver/xui',
      version: '9.9.9-constructed.1',
      releaseStage: 'pre-1.0',
      sourceHash: 'sha256:constructed',
      coreComponents: 2,
      totalEntries: 3,
      exampleCount: 6,
      tokenCount: 2,
      officialThemes: ['trading-dark', 'trading-light'],
      densities: ['compact', 'default', 'comfortable'],
    })
    expect(facts.dataGrid).toEqual({
      package: '@xunserver/xui/data-grid',
      version: '9.9.9-constructed.1',
      stability: 'beta',
      beta: true,
    })
    expect(facts.categories).toEqual([
      { category: 'actions', entries: 1, core: 1, examples: 2 },
      { category: 'forms', entries: 1, core: 1, examples: 1 },
      { category: 'data-grid', entries: 1, core: 0, examples: 3 },
    ])
  })

  it('changes every count with the constructed manifest instead of fixed numbers', () => {
    const base = constructedManifest()
    const larger = constructedManifest({
      releaseStage: 'pre-2.0',
      core: { package: '@xunserver/xui', version: '10.0.0-test', subpaths: ['button', 'input', 'button-group'] },
      dataGrid: { package: '@xunserver/xui/data-grid', version: '10.0.0-test', stability: 'experimental' },
      tokens: [
        { name: '--x-background', values: {} },
        { name: '--x-foreground', values: {} },
        { name: '--x-border', values: {} },
      ],
      components: [
        ...base.components,
        component({
          slug: 'button-group',
          category: 'actions',
          package: '@xunserver/xui',
          examples: 4,
        }),
      ],
    })
    const facts = computeSiteFacts(larger, constructedExports)
    expect(facts.coreComponents).toBe(3)
    expect(facts.totalEntries).toBe(4)
    expect(facts.exampleCount).toBe(10)
    expect(facts.tokenCount).toBe(3)
    expect(facts.version).toBe('10.0.0-test')
    expect(facts.releaseStage).toBe('pre-2.0')
    expect(facts.dataGrid.stability).toBe('experimental')
    expect(facts.dataGrid.beta).toBe(false)
    expect(facts.categories.find((entry) => entry.category === 'actions')).toEqual({
      category: 'actions',
      entries: 2,
      core: 2,
      examples: 6,
    })
  })

  it('excludes company samples and themes not exported by the package', () => {
    const source = constructedManifest({
      themes: ['trading-dark', 'trading-light', 'company', 'trading-ghost'],
    })
    const exportsWithoutLight = { ...constructedExports }
    delete (exportsWithoutLight as Record<string, unknown>)['./theme/trading-light.css']
    expect(computeSiteFacts(source, exportsWithoutLight).officialThemes).toEqual(['trading-dark'])
    const exportsWithCompany = {
      ...constructedExports,
      './theme/trading-ghost.css': './dist/theme/trading-ghost.css',
    }
    expect(computeSiteFacts(source, exportsWithCompany).officialThemes).toEqual([
      'trading-dark',
      'trading-light',
      'trading-ghost',
    ])
    expect(computeSiteFacts(source, exportsWithCompany).officialThemes).not.toContain('company')
  })

  it('matches the committed manifest and package exports', () => {
    const facts = computeSiteFacts()
    const coreCount = manifest.components.filter(
      (entry) => entry.category !== 'data-grid' && entry.package === manifest.core.package,
    ).length
    const exampleCount = manifest.components.reduce(
      (total, entry) => total + entry.examples.length,
      0,
    )
    expect(facts.coreComponents).toBe(coreCount)
    expect(facts.totalEntries).toBe(manifest.components.length)
    expect(facts.exampleCount).toBe(exampleCount)
    expect(facts.tokenCount).toBe(manifest.tokens.length)
    expect(facts.packageName).toBe(manifest.core.package)
    expect(facts.version).toBe(manifest.core.version)
    expect(facts.releaseStage).toBe(manifest.releaseStage)
    expect(facts.sourceHash).toBe(manifest.sourceHash)
    expect(facts.officialThemes).toEqual(['trading-dark', 'trading-light'])
    expect(facts.officialThemes).not.toContain('company')
    expect(facts.dataGrid).toEqual({
      package: manifest.dataGrid.package,
      version: manifest.dataGrid.version,
      stability: manifest.dataGrid.stability,
      beta: manifest.dataGrid.stability === 'beta',
    })
    expect(facts.densities).toEqual([...DENSITIES])
    expect(DENSITIES).toEqual(['compact', 'default', 'comfortable'])
    expect(DENSITIES).toEqual(manifest.densities)
    expect(siteFacts).toEqual(facts)
    expect(facts.categories.map((entry) => entry.category)).toEqual(
      CATEGORY_ORDER.filter((category) =>
        facts.categories.some((entry) => entry.category === category),
      ),
    )
  })
})

describe('showcase category links', () => {
  it('maps every manifest category and showcase family to an existing anchor', () => {
    for (const category of CATEGORY_ORDER) {
      expect(showcaseAnchorForCategory(category), category).toBeTruthy()
    }
    for (const category of [
      'actions',
      'forms',
      'overlays',
      'feedback',
      'navigation',
      'desktop',
      'display',
      'table',
      'data-grid',
    ]) {
      expect(showcaseAnchorForCategory(category), category).toBeTruthy()
    }
    expect(showcaseAnchorForCategory('overlay')).toBe('overlays')
    expect(showcaseAnchorForCategory('data')).toBe('data')
    expect(showcaseAnchorForCategory('table')).toBe('data')
    expect(showcaseAnchorForCategory('utility')).toBe('tools')
    expect(showcaseAnchorForCategory('data-grid')).toBe('grid')

    const sources = [
      'apps/docs/src/pages/DesignSystemPage.tsx',
      ...readdirSync(path.join(root, 'apps/docs/src/showcase'))
        .filter((name) => name.endsWith('.tsx'))
        .map((name) => `apps/docs/src/showcase/${name}`),
    ]
      .map((relative) => readFileSync(path.join(root, relative), 'utf8'))
      .join('\n')
    for (const category of new Set([
      ...CATEGORY_ORDER,
      'overlays',
      'feedback',
      'table',
    ])) {
      const anchor = showcaseAnchorForCategory(category)
      expect(anchor, category).toBeTruthy()
      expect(sources, `${category} -> #${anchor}`).toContain(`id="${anchor}"`)
    }
  })

  it('builds bilingual design-system paths from the shared mapping', () => {
    expect(showcaseCategoryPath('zh', 'actions')).toBe('/design-system/#controls')
    expect(showcaseCategoryPath('en', 'actions')).toBe('/en/design-system/#controls')
    expect(showcaseCategoryPath('zh', 'data-grid')).toBe('/design-system/#grid')
    expect(showcaseCategoryPath('en', 'overlays')).toBe('/en/design-system/#overlays')
    expect(showcaseCategoryPath('zh', 'unknown-category')).toBeUndefined()
  })
})
