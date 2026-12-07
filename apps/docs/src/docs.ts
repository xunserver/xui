import manifestJson from './generated/manifest.json'
import { examples } from './generated/examples'
import { llmsText } from './generated/llms'

export interface DocProp {
  name: string
  type: string
  optional: boolean
  default?: string
}

export interface DocNativeProp {
  name: string
  note: string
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
  path: string
  publishedPath: string
  source: string
}

export interface DocTypeShape {
  name: string
  declaration: string
}

export interface DocComponent {
  name: string
  slug: string
  category: string
  package: string
  importPath: string
  imports: string[]
  stability: 'stable' | 'beta' | 'experimental'
  since: string
  summary: string
  parts: DocPart[]
  props: DocProp[]
  typeShapes: DocTypeShape[]
  variants: string[]
  sizes: string[]
  classes: string[]
  dataAttributes: string[]
  cssVariables: string[]
  keyboard: string[]
  a11yNotes: string[]
  examples: DocExample[]
  related: string[]
  docs: string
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
  core: { package: string; version: string; subpaths: string[] }
  dataGrid: { package: string; version: string; stability: string }
  themes: string[]
  densities: string[]
  tokens: DocToken[]
  components: DocComponent[]
}

export const manifest = manifestJson as Manifest
export const llms = llmsText

export const CATEGORY_LABELS: Record<string, string> = {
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
}

export const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS)

const rawFragments = import.meta.glob('../../../docs/components/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const rawExamples = import.meta.glob('../../../docs/components/examples/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const fragmentBySlug = new Map<string, string>()
for (const [path, source] of Object.entries(rawFragments)) {
  const slug = path.split('/').pop()?.replace(/\.md$/, '')
  if (slug !== undefined) fragmentBySlug.set(slug, source)
}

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

export function fragmentSections(slug: string): FragmentSections | null {
  const source = fragmentBySlug.get(slug)
  if (source === undefined) return null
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

export function componentsByCategory(): Array<{ category: string; label: string; components: DocComponent[] }> {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category] ?? category,
    components: manifest.components.filter((component) => component.category === category),
  })).filter((group) => group.components.length > 0)
}

export function exampleComponent(slug: string, id: string) {
  return examples[`${slug}/${id}`]
}

export function exampleSource(slug: string, id: string): string | null {
  return exampleSourceByKey.get(`${slug}/${id}`) ?? null
}

export function componentCount(): number {
  return manifest.components.length
}

export function coreComponentCount(): number {
  return manifest.components.filter((component) => component.package === '@xui/react').length
}
