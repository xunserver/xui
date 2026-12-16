import manifestJson from './generated/manifest.json'
import corePackageJson from '../../../packages/xui/package.json'
import { examples } from './generated/examples'
import { llmsEnText, llmsText } from './generated/llms'
import type { Lang } from './router'

export interface DocProp {
  name: string
  type: string
  optional: boolean
  default?: string
  description: string
  descriptionZh: string
}

export interface DocNativeProp {
  name: string
  note: string
  noteZh: string
}

export interface DocPart {
  name: string
  propsType: string
  element: string
  nativeElement: string | null
  nativeProps: DocNativeProp[]
  props: DocProp[]
}

export interface DocExample {
  id: string
  title: string
  titleZh: string
  description: string
  descriptionZh: string
  path: string
  publishedPath: string
  source: string
}

export interface DocTypeShape {
  name: string
  declaration: string
}

export interface DocKeyboardEntry {
  keys: string
  description: string
  descriptionZh: string
}

export interface DocA11yNote {
  text: string
  textZh: string
}

export interface DocComponent {
  name: string
  nameZh: string
  slug: string
  category: string
  package: string
  importPath: string
  imports: string[]
  stability: 'stable' | 'beta' | 'experimental'
  since: string
  summary: string
  summaryZh: string
  whenToUse: string[]
  whenToUseZh: string[]
  notes: string[]
  notesZh: string[]
  keywords: string[]
  contentLocale: 'zh-CN' | null
  parts: DocPart[]
  props: DocProp[]
  typeShapes: DocTypeShape[]
  variants: string[]
  sizes: string[]
  classes: string[]
  dataAttributes: string[]
  cssVariables: string[]
  a11y: { keyboard: DocKeyboardEntry[]; notes: DocA11yNote[] }
  examples: DocExample[]
  related: string[]
  docs: string
  docsEn: string
}

export interface DocToken {
  name: string
  values: Record<string, string>
}

export interface Manifest {
  schemaVersion: number
  sourceHash: string
  generatedBy: string
  releaseStage: string
  defaultLocale: string
  locales: string[]
  core: { package: string; version: string; subpaths: string[] }
  dataGrid: { package: string; version: string; stability: string }
  themes: string[]
  densities: string[]
  tokens: DocToken[]
  components: DocComponent[]
}

export const manifest = manifestJson as Manifest
export const llms = llmsText
export const llmsEn = llmsEnText

export const DENSITIES = ['compact', 'default', 'comfortable'] as const
export type Density = (typeof DENSITIES)[number]

export interface CategoryFact {
  category: string
  entries: number
  core: number
  examples: number
}

export interface SiteFacts {
  packageName: string
  version: string
  releaseStage: string
  sourceHash: string
  coreComponents: number
  totalEntries: number
  exampleCount: number
  tokenCount: number
  officialThemes: string[]
  densities: Density[]
  dataGrid: {
    package: string
    version: string
    stability: string
    beta: boolean
  }
  categories: CategoryFact[]
}

const corePackageExports = ((corePackageJson as { exports?: Record<string, unknown> }).exports ??
  {}) as Record<string, unknown>

export function computeSiteFacts(
  source: Manifest = manifest,
  packageExports: Record<string, unknown> = corePackageExports,
): SiteFacts {
  const exportedThemes = new Set<string>()
  for (const key of Object.keys(packageExports)) {
    const match = /^\.\/theme\/(trading-[a-z0-9-]+)\.css$/.exec(key)
    if (match?.[1] !== undefined && match[1] !== 'company') exportedThemes.add(match[1])
  }
  const officialThemes = [...new Set(source.themes)].filter(
    (theme) => theme !== 'company' && theme.startsWith('trading-') && exportedThemes.has(theme),
  )

  const isDataGrid = (component: DocComponent) => component.category === 'data-grid'
  const isCore = (component: DocComponent) =>
    !isDataGrid(component) && component.package === source.core.package

  const categories = CATEGORY_ORDER.map((category) => {
    const entries = source.components.filter((component) => component.category === category)
    return {
      category,
      entries: entries.length,
      core: entries.filter(isCore).length,
      examples: entries.reduce((total, component) => total + component.examples.length, 0),
    }
  }).filter((entry) => entry.entries > 0)

  return {
    packageName: source.core.package,
    version: source.core.version,
    releaseStage: source.releaseStage,
    sourceHash: source.sourceHash,
    coreComponents: source.components.filter(isCore).length,
    totalEntries: source.components.length,
    exampleCount: source.components.reduce(
      (total, component) => total + component.examples.length,
      0,
    ),
    tokenCount: source.tokens.length,
    officialThemes,
    densities: [...DENSITIES],
    dataGrid: {
      package: source.dataGrid.package,
      version: source.dataGrid.version,
      stability: source.dataGrid.stability,
      beta: source.dataGrid.stability === 'beta',
    },
    categories,
  }
}

export const SHOWCASE_CATEGORY_ANCHORS = {
  actions: 'controls',
  forms: 'p1-components',
  overlays: 'overlays',
  feedback: 'p2-feedback',
  navigation: 'navigation',
  desktop: 'desktop',
  display: 'display',
  table: 'data',
  'data-grid': 'grid',
  overlay: 'overlays',
  data: 'data',
  utility: 'tools',
} as const

export function showcaseAnchorForCategory(category: string): string | undefined {
  return (SHOWCASE_CATEGORY_ANCHORS as Record<string, string>)[category]
}

export function showcaseCategoryPath(lang: Lang, category: string): string | undefined {
  const anchor = showcaseAnchorForCategory(category)
  if (anchor === undefined) return undefined
  return `${lang === 'en' ? '/en' : ''}/design-system/#${anchor}`
}

export const CATEGORY_LABELS: Record<Lang, Record<string, string>> = {
  zh: {
    actions: '操作',
    forms: '表单',
    overlay: '浮层',
    navigation: '导航',
    feedback: '反馈',
    display: '展示',
    desktop: '桌面',
    data: '数据',
    utility: '工具',
    'data-grid': '数据网格（beta）',
  },
  en: {
    actions: 'Actions',
    forms: 'Forms',
    overlay: 'Overlay',
    navigation: 'Navigation',
    feedback: 'Feedback',
    display: 'Display',
    desktop: 'Desktop',
    data: 'Data',
    utility: 'Utility',
    'data-grid': 'DataGrid (beta)',
  },
}

export const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS.en)

export const siteFacts: SiteFacts = computeSiteFacts()

interface RawFragment {
  source: string
  locale: Lang
}

const rawFragments: Record<string, RawFragment> = {}
for (const [path, source] of Object.entries(
  import.meta.glob('../../../docs/components/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>,
)) {
  const slug = path.split('/').pop()?.replace(/\.md$/, '')
  if (slug !== undefined) rawFragments[`zh/${slug}`] = { source, locale: 'zh' }
}
for (const [path, source] of Object.entries(
  import.meta.glob('../../../docs/components/en/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>,
)) {
  const slug = path.split('/').pop()?.replace(/\.md$/, '')
  if (slug !== undefined) rawFragments[`en/${slug}`] = { source, locale: 'en' }
}

const rawExamples = import.meta.glob('../../../docs/components/examples/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const exampleSourceByKey = new Map<string, string>()
for (const [path, source] of Object.entries(rawExamples)) {
  const parts = path.split('/')
  const name = parts.pop()?.replace(/\.tsx$/, '')
  const slug = parts.pop()
  if (slug !== undefined && name !== undefined) exampleSourceByKey.set(`${slug}/${name}`, source)
}

export interface FragmentSections {
  frontmatter: Record<string, unknown>
  sections: Map<string, string>
}

export function fragmentSections(slug: string, lang: Lang): FragmentSections | null {
  const fragment = rawFragments[`${lang}/${slug}`]
  if (fragment === undefined) return null
  const source = fragment.source
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source)
  const sections = new Map<string, string>()
  if (match === null) return { frontmatter: {}, sections }
  const body = match[2] ?? ''
  const headings = [...body.matchAll(/^##\s+(.+?)\s*$/gm)]
  for (let index = 0; index < headings.length; index += 1) {
    const heading = headings[index]
    if (heading === undefined) continue
    const start = (heading.index ?? 0) + heading[0].length
    const end = headings[index + 1]?.index ?? body.length
    sections.set(heading[1]?.trim() ?? '', body.slice(start, end).trim())
  }
  return { frontmatter: {}, sections }
}

export function getComponent(slug: string): DocComponent | undefined {
  return manifest.components.find((component) => component.slug === slug)
}

export function componentsByCategory(lang: Lang): Array<{
  category: string
  label: string
  components: DocComponent[]
}> {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[lang][category] ?? category,
    components: manifest.components.filter((component) => component.category === category),
  })).filter((group) => group.components.length > 0)
}

export function localizedName(component: DocComponent, lang: Lang): string {
  return lang === 'zh' ? component.nameZh || component.name : component.name
}

export function localizedSummary(component: DocComponent, lang: Lang): string {
  return lang === 'zh' ? component.summaryZh || component.summary : component.summary
}

export function localizedWhenToUse(component: DocComponent, lang: Lang): string[] {
  return lang === 'zh' ? component.whenToUseZh : component.whenToUse
}

export function localizedNotes(component: DocComponent, lang: Lang): string[] {
  return lang === 'zh' ? component.notesZh : component.notes
}

export function localizedExampleTitle(example: DocExample, lang: Lang): string {
  return lang === 'zh' ? example.titleZh || example.id : example.title || example.id
}

export function localizedExampleDescription(example: DocExample, lang: Lang): string {
  return lang === 'zh' ? example.descriptionZh : example.description
}

export function localizedPropDescription(prop: DocProp, lang: Lang): string {
  return lang === 'zh' ? prop.descriptionZh : prop.description
}

export function localizedA11yNotes(component: DocComponent, lang: Lang): string[] {
  return component.a11y.notes
    .map((note) => (lang === 'zh' ? note.textZh : note.text))
    .filter((note) => note.trim().length > 0)
}

export function localizedKeyboard(component: DocComponent, lang: Lang): Array<{
  keys: string
  description: string
}> {
  return component.a11y.keyboard
    .map((entry) => ({
      keys: entry.keys,
      description: lang === 'zh' ? entry.descriptionZh : entry.description,
    }))
    .filter((entry) => entry.description.trim().length > 0)
}

export function componentPath(component: DocComponent, lang: Lang): string {
  return lang === 'zh' ? component.docs : component.docsEn
}

export function exampleComponent(slug: string, id: string) {
  return examples[`${slug}/${id}`]
}

export function exampleSource(slug: string, id: string): string | null {
  return exampleSourceByKey.get(`${slug}/${id}`) ?? null
}

export function componentCount(): number {
  return siteFacts.totalEntries
}

export function coreComponentCount(): number {
  return siteFacts.coreComponents
}

export function searchText(component: DocComponent): string {
  return [
    component.name,
    component.nameZh,
    component.slug,
    component.summary,
    component.summaryZh,
    component.category,
    CATEGORY_LABELS.zh[component.category] ?? '',
    CATEGORY_LABELS.en[component.category] ?? '',
    ...component.keywords,
    component.importPath,
    ...component.imports,
  ]
    .join(' ')
    .toLowerCase()
}

function matchesImportSpecifier(component: DocComponent, specifier: string): boolean {
  const isPackageRoot = specifier.slice(1).split('/').length === 2
  if (isPackageRoot) {
    return component.imports.some((entry) => entry.toLowerCase() === specifier)
  }
  if (component.importPath.toLowerCase() === specifier) return true
  return component.imports.some((entry) => entry.toLowerCase() === specifier)
}

export function searchComponents(
  query: string,
  lang: Lang,
  components: readonly DocComponent[] = manifest.components,
): DocComponent[] {
  const needle = query.trim().toLowerCase()
  if (needle.length === 0) return [...components]
  if (needle.startsWith('@')) {
    return components.filter((component) => matchesImportSpecifier(component, needle))
  }
  return components.filter((component) => searchText(component).includes(needle))
}

export type { Lang }
