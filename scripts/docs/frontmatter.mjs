import { parse as parseYaml } from 'yaml'

export const CATEGORIES = [
  'actions',
  'forms',
  'overlay',
  'navigation',
  'feedback',
  'display',
  'desktop',
  'data',
  'utility',
  'data-grid',
]

export const STABILITY = ['stable', 'beta', 'experimental']

export const REQUIRED_SECTIONS = [
  'Overview',
  'Usage',
  'Props',
  'Accessibility',
  'Theming',
  'Examples',
  'Related',
]

export const REQUIRED_KEYS = [
  'name',
  'slug',
  'category',
  'package',
  'importPath',
  'stability',
  'since',
  'summary',
  'parts',
  'examples',
  'a11y',
  'theming',
  'related',
]

export const GENERATED_MARKERS = {
  Props: '<!-- generated:props -->',
  Examples: '<!-- generated:examples -->',
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/

export function parseFragment(text) {
  const match = FRONTMATTER.exec(text)
  if (match === null) {
    return { frontmatter: null, body: text, error: 'missing YAML frontmatter' }
  }
  try {
    const frontmatter = parseYaml(match[1])
    if (frontmatter === null || typeof frontmatter !== 'object' || Array.isArray(frontmatter)) {
      return { frontmatter: null, body: match[2], error: 'frontmatter is not a mapping' }
    }
    return { frontmatter, body: match[2] ?? '', error: null }
  } catch (error) {
    return { frontmatter: null, body: match[2] ?? '', error: `invalid YAML: ${error.message}` }
  }
}

export function splitSections(body) {
  const sections = new Map()
  const matches = [...body.matchAll(/^##\s+(.+?)\s*$/gm)]
  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index]
    const start = match.index + match[0].length
    const end = index + 1 < matches.length ? matches[index + 1].index : body.length
    sections.set(match[1].trim(), body.slice(start, end).trim())
  }
  return sections
}

export function sectionOrder(body) {
  return [...body.matchAll(/^##\s+(.+?)\s*$/gm)].map((match) => match[1].trim())
}

/**
 * Validate one parsed fragment. Optional hooks keep this module independent of
 * the manifest generator:
 *   interfaceExists(name) -> boolean
 *   fileExists(relativePath) -> boolean
 *   relatedExists(slug) -> boolean
 */
export function validateFragment(frontmatter, body, options = {}) {
  const errors = []
  const locale = options.locale === 'en' ? 'en' : 'zh'
  if (frontmatter === null) {
    return ['missing frontmatter']
  }

  for (const key of REQUIRED_KEYS) {
    if (!(key in frontmatter)) errors.push(`missing frontmatter key: ${key}`)
  }
  if (locale === 'zh' && typeof frontmatter.nameZh !== 'string') {
    errors.push('missing frontmatter key: nameZh')
  }

  if (typeof frontmatter.slug === 'string' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(frontmatter.slug)) {
    errors.push(`slug must be kebab-case: ${frontmatter.slug}`)
  }
  if (!CATEGORIES.includes(frontmatter.category)) {
    errors.push(`unknown category: ${String(frontmatter.category)}`)
  }
  if (!STABILITY.includes(frontmatter.stability)) {
    errors.push(`unknown stability: ${String(frontmatter.stability)}`)
  }
  if (typeof frontmatter.summary !== 'string' || frontmatter.summary.length < 12) {
    errors.push('summary must be a meaningful sentence')
  }
  if (
    typeof frontmatter.importPath !== 'string' ||
    !frontmatter.importPath.startsWith('@xunserver/xui')
  ) {
    errors.push('importPath must point at the public @xunserver/xui package')
  }
  if (frontmatter.package === '@xunserver/xui/data-grid' && frontmatter.stability !== 'beta') {
    errors.push('@xunserver/xui/data-grid must be documented as beta')
  }
  if (frontmatter.package === '@xunserver/xui' && frontmatter.stability !== 'stable') {
    errors.push('@xunserver/xui components must be documented as stable')
  }

  const parts = Array.isArray(frontmatter.parts) ? frontmatter.parts : []
  if (parts.length === 0) errors.push('parts must list at least one public part')
  for (const part of parts) {
    if (typeof part?.name !== 'string' || part.name.length === 0) {
      errors.push('every part needs a name')
    }
    if (typeof part?.props !== 'string' || part.props.length === 0) {
      errors.push(`part ${String(part?.name)} needs a props type`)
    } else if (typeof options.interfaceExists === 'function' && !options.interfaceExists(part.props)) {
      errors.push(`part ${part.name} references an unknown public props type: ${part.props}`)
    }
    if (typeof part?.element !== 'string' || part.element.length === 0) {
      errors.push(`part ${String(part?.name)} needs an element`)
    }
  }

  const examples = Array.isArray(frontmatter.examples) ? frontmatter.examples : []
  if (examples.length === 0) errors.push('examples must contain at least one example')
  for (const example of examples) {
    if (typeof example?.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(example.id)) {
      errors.push(`example id must be kebab-case: ${String(example?.id)}`)
      continue
    }
    for (const key of ['title', 'titleZh', 'description', 'descriptionZh']) {
      if (example[key] !== undefined && typeof example[key] !== 'string') {
        errors.push(`example ${example.id} ${key} must be a string`)
      }
    }
    const relative = `docs/components/examples/${frontmatter.slug}/${example.id}.tsx`
    if (typeof options.fileExists === 'function' && !options.fileExists(relative)) {
      errors.push(`missing example file: ${relative}`)
    }
  }

  for (const key of ['whenToUse', 'notes', 'keywords']) {
    if (frontmatter[key] === undefined) continue
    if (!Array.isArray(frontmatter[key])) {
      errors.push(`${key} must be an array of strings`)
      continue
    }
    for (const value of frontmatter[key]) {
      if (typeof value !== 'string' || value.trim().length === 0) {
        errors.push(`${key} entries must be non-empty strings`)
      }
    }
  }
  if (
    frontmatter.contentLocale !== undefined &&
    frontmatter.contentLocale !== 'zh-CN'
  ) {
    errors.push('contentLocale must be "zh-CN" when present')
  }

  for (const field of ['propsZh', 'propsEn']) {
    const mapping = frontmatter[field]
    if (mapping === undefined) continue
    if (mapping === null || typeof mapping !== 'object' || Array.isArray(mapping)) {
      errors.push(`${field} must be a mapping of prop names to descriptions`)
      continue
    }
    if (typeof options.propExists === 'function') {
      for (const name of Object.keys(mapping)) {
        if (!options.propExists(frontmatter, name)) {
          errors.push(`${field} references an unknown prop: ${name}`)
        }
        if (typeof mapping[name] !== 'string' || mapping[name].trim().length === 0) {
          errors.push(`${field}.${name} must be a non-empty string`)
        }
      }
    }
  }

  const propDefaults = frontmatter.propDefaults
  if (propDefaults !== undefined) {
    if (propDefaults === null || typeof propDefaults !== 'object' || Array.isArray(propDefaults)) {
      errors.push('propDefaults must be a mapping')
    } else if (typeof options.propExists === 'function') {
      for (const name of Object.keys(propDefaults)) {
        if (!options.propExists(frontmatter, name)) {
          errors.push(`propDefaults references an unknown prop: ${name}`)
        }
      }
    }
  }

  if (frontmatter.typeShapes !== undefined) {
    if (!Array.isArray(frontmatter.typeShapes)) {
      errors.push('typeShapes must be an array of public type names')
    } else {
      for (const name of frontmatter.typeShapes) {
        if (typeof name !== 'string' || name.length === 0) {
          errors.push('typeShapes entries must be non-empty type names')
        } else if (typeof options.typeShapeExists === 'function' && !options.typeShapeExists(name)) {
          errors.push(`type shape is not a public declaration: ${name}`)
        }
      }
    }
  }

  const a11y = frontmatter.a11y
  if (a11y === null || typeof a11y !== 'object' || Array.isArray(a11y)) {
    errors.push('a11y must be a mapping')
  } else {
    if (!Array.isArray(a11y.keyboard)) {
      errors.push('a11y.keyboard must be an array')
    } else {
      for (const entry of a11y.keyboard) {
        if (typeof entry === 'string') continue
        if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
          errors.push('a11y.keyboard entries must be strings or { keys, description } mappings')
          continue
        }
        if (typeof entry.keys !== 'string' || entry.keys.trim().length === 0) {
          errors.push('a11y.keyboard entries need a non-empty keys string')
        }
        if (entry.description !== undefined && typeof entry.description !== 'string') {
          errors.push('a11y.keyboard description must be a string')
        }
        if (entry.descriptionZh !== undefined && typeof entry.descriptionZh !== 'string') {
          errors.push('a11y.keyboard descriptionZh must be a string')
        }
      }
    }
    if (!Array.isArray(a11y.notes)) errors.push('a11y.notes must be an array')
  }

  const theming = frontmatter.theming
  if (theming === null || typeof theming !== 'object' || Array.isArray(theming)) {
    errors.push('theming must be a mapping')
  } else {
    for (const key of ['classes', 'dataAttributes', 'cssVariables']) {
      if (!Array.isArray(theming[key])) errors.push(`theming.${key} must be an array`)
    }
  }

  const related = frontmatter.related
  if (!Array.isArray(related)) {
    errors.push('related must be an array')
  } else if (typeof options.relatedExists === 'function') {
    for (const slug of related) {
      if (!options.relatedExists(slug)) errors.push(`related component does not exist: ${slug}`)
    }
  }

  const order = sectionOrder(body)
  for (const section of REQUIRED_SECTIONS) {
    if (!order.includes(section)) errors.push(`missing section: ## ${section}`)
  }
  const expectedOrder = REQUIRED_SECTIONS.filter((section) => order.includes(section))
  const actualOrder = order.filter((section) => REQUIRED_SECTIONS.includes(section))
  if (expectedOrder.join('|') !== actualOrder.join('|')) {
    errors.push(`sections out of order: expected ${expectedOrder.join(', ')}`)
  }

  const sections = splitSections(body)
  for (const section of ['Props', 'Examples']) {
    if (sections.has(section) && sections.get(section) !== GENERATED_MARKERS[section]) {
      errors.push(`## ${section} must contain only ${GENERATED_MARKERS[section]}`)
    }
  }
  for (const section of ['Overview', 'Usage', 'Accessibility', 'Theming', 'Related']) {
    const content = sections.get(section)
    if (content !== undefined && content.length === 0) {
      errors.push(`## ${section} must not be empty`)
    }
  }

  // A hand-written Markdown table in the prose is the exact failure mode the
  // generated props contract exists to prevent.
  for (const [section, content] of sections) {
    if (section === 'Props' || section === 'Examples') continue
    if (/^\|.+\|\s*$/m.test(content) && /^\|[\s:|-]+\|\s*$/m.test(content)) {
      errors.push(`## ${section} contains a hand-written table; generate it instead`)
    }
  }

  return errors
}
