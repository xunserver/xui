#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { parse as parseYaml } from 'yaml'
import {
  GENERATED_MARKERS,
  parseFragment,
  validateFragment,
} from './frontmatter.mjs'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
export const repoRoot = path.resolve(scriptDirectory, '../..')
const docsRoot = path.join(repoRoot, 'docs')
const fragmentsDirectory = path.join(docsRoot, 'components')
const englishFragmentsDirectory = path.join(fragmentsDirectory, 'en')
const examplesDirectory = path.join(fragmentsDirectory, 'examples')
const docsApp = path.join(repoRoot, 'apps/docs')

const CATEGORY_ORDER = [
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

const CASE_INSENSITIVE_ENGINE_NAMES = [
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
]

// Common native props an AI agent needs before it can call a component. These
// are documentation conveniences, not a second props source: every name below
// is a standard React DOM attribute forwarded to the rendered element.
const NATIVE_PROPS = {
  a: ['href', 'target', 'rel', 'download', 'onClick', 'className', 'children'],
  button: [
    'type',
    'name',
    'value',
    'disabled',
    'form',
    'onClick',
    'onFocus',
    'onBlur',
    'className',
    'children',
  ],
  caption: ['className', 'children'],
  dd: ['className', 'children'],
  div: ['id', 'className', 'style', 'role', 'onClick', 'children'],
  dl: ['className', 'children'],
  dt: ['className', 'children'],
  h2: ['id', 'className', 'children'],
  h3: ['id', 'className', 'children'],
  input: [
    'value',
    'defaultValue',
    'onChange',
    'onBlur',
    'onFocus',
    'name',
    'placeholder',
    'type',
    'disabled',
    'readOnly',
    'required',
    'autoComplete',
    'inputMode',
    'pattern',
    'min',
    'max',
    'step',
    'title',
    'form',
  ],
  kbd: ['className', 'children'],
  label: ['htmlFor', 'className', 'children'],
  li: ['className', 'children'],
  nav: ['aria-label', 'className', 'children'],
  ol: ['className', 'children'],
  p: ['id', 'className', 'children'],
  progress: ['value', 'max', 'className', 'children'],
  select: ['value', 'defaultValue', 'onChange', 'name', 'disabled', 'required', 'size', 'form', 'children'],
  span: ['id', 'className', 'style', 'children'],
  table: ['className', 'children'],
  tbody: ['className', 'children'],
  td: ['colSpan', 'rowSpan', 'className', 'children'],
  textarea: [
    'value',
    'defaultValue',
    'onChange',
    'name',
    'placeholder',
    'rows',
    'cols',
    'disabled',
    'readOnly',
    'required',
    'maxLength',
    'wrap',
    'form',
  ],
  tfoot: ['className', 'children'],
  th: ['scope', 'colSpan', 'rowSpan', 'className', 'children'],
  thead: ['className', 'children'],
  tr: ['className', 'children'],
}

const NATIVE_PROP_NOTES = {
  value: 'Current value. Pair with `onChange` (or the component controlled prop).',
  defaultValue: 'Initial value for uncontrolled usage.',
  onChange: 'Native change handler.',
  onBlur: 'Native blur handler.',
  onFocus: 'Native focus handler.',
  name: 'Form field name.',
  placeholder: 'Placeholder text.',
  type: 'Native input type.',
  disabled: 'Disables the control.',
  readOnly: 'Makes the value read-only.',
  required: 'Native required flag; participates in browser form validation.',
  autoComplete: 'Autofill hint.',
  inputMode: 'Virtual-keyboard hint.',
  pattern: 'Native validation pattern.',
  min: 'Minimum value.',
  max: 'Maximum value.',
  step: 'Numeric step.',
  title: 'Native tooltip text.',
  form: 'Associated form id.',
  rows: 'Visible text rows.',
  cols: 'Visible text columns.',
  maxLength: 'Maximum text length.',
  wrap: 'Textarea wrapping mode.',
  size: 'Native select size.',
  href: 'Link target.',
  target: 'Link target frame.',
  rel: 'Link relationship.',
  download: 'Download hint.',
  htmlFor: 'Associated control id.',
  className: 'Additional class names.',
  style: 'Inline styles.',
  id: 'Element id.',
  children: 'Element children.',
  role: 'ARIA role.',
  onClick: 'Click handler.',
  scope: 'Table header scope.',
  colSpan: 'Number of spanned columns.',
  rowSpan: 'Number of spanned rows.',
}

const NATIVE_PROP_NOTES_ZH = {
  value: '当前值。受控时配合 `onChange` 或组件的受控属性使用。',
  defaultValue: '非受控用法下的初始值。',
  onChange: '原生 change 事件处理器。',
  onBlur: '原生 blur 事件处理器。',
  onFocus: '原生 focus 事件处理器。',
  name: '表单字段名。',
  placeholder: '占位提示文本。',
  type: '原生输入类型。',
  disabled: '禁用控件。',
  readOnly: '让值保持只读。',
  required: '原生必填标记，参与浏览器表单校验。',
  autoComplete: '自动填充提示。',
  inputMode: '虚拟键盘类型提示。',
  pattern: '原生校验正则。',
  min: '最小值。',
  max: '最大值。',
  step: '数值步长。',
  title: '原生提示文本。',
  form: '关联的表单 id。',
  rows: '可见文本行数。',
  cols: '可见文本列数。',
  maxLength: '最大文本长度。',
  wrap: '文本换行方式。',
  size: '原生 select 的显示行数。',
  href: '链接目标。',
  target: '链接打开的目标窗口。',
  rel: '链接与目标页面的关系。',
  download: '下载提示。',
  htmlFor: '关联控件的 id。',
  className: '追加的类名。',
  style: '内联样式。',
  id: '元素 id。',
  children: '元素子内容。',
  role: 'ARIA 角色。',
  onClick: '点击事件处理器。',
  scope: '表头作用范围。',
  colSpan: '跨列数。',
  rowSpan: '跨行数。',
}

const read = (relativePath) => readFileSync(path.join(repoRoot, relativePath), 'utf8')
const readJson = (relativePath) => JSON.parse(read(relativePath))

let sharedPropDescriptions = null
function loadSharedPropDescriptions() {
  if (sharedPropDescriptions !== null) return sharedPropDescriptions
  const file = 'docs/components/props-i18n.yml'
  if (!existsSync(path.join(repoRoot, file))) {
    sharedPropDescriptions = new Map()
    return sharedPropDescriptions
  }
  const parsed = parseYaml(read(file))
  const entries = parsed?.props ?? {}
  sharedPropDescriptions = new Map(
    Object.entries(entries).map(([name, value]) => [
      name,
      {
        description: typeof value?.en === 'string' ? value.en : '',
        descriptionZh: typeof value?.zh === 'string' ? value.zh : '',
      },
    ]),
  )
  return sharedPropDescriptions
}

function typeShapeFields(declaration) {
  const source = ts.createSourceFile('shape.d.ts', declaration, ts.ScriptTarget.Latest, true)
  const fields = []
  const addMembers = (members) => {
    for (const member of members) {
      if (!ts.isPropertySignature(member) && !ts.isMethodSignature(member)) continue
      const name = member.name.getText(source)
      const jsdoc = ts.getJSDocCommentsAndTags(member)
      const text = jsdoc
        .map((comment) => ('comment' in comment && typeof comment.comment === 'string' ? comment.comment : ''))
        .join(' ')
        .trim()
      const defaultMatch = /@default\s+(.+)/.exec(text)
      const description = text.replace(/@default\s+.+/, '').trim()
      if (ts.isMethodSignature(member)) {
        const parameters = member.parameters.map((parameter) => ({
          name: parameter.name.getText(source),
          type: parameter.type?.getText(source) ?? 'unknown',
          optional: parameter.questionToken !== undefined,
          default: null,
        }))
        const returnType = member.type?.getText(source) ?? 'void'
        const signature = `${name}(${parameters
          .map((parameter) => `${parameter.name}${parameter.optional ? '?' : ''}: ${parameter.type}`)
          .join(', ')}): ${returnType}`
        fields.push({
          kind: 'method',
          name,
          signature,
          parameters,
          returnType,
          type: signature,
          required: true,
          default: null,
          description,
        })
      } else {
        const type = member.type?.getText(source) ?? 'unknown'
        fields.push({
          kind: 'property',
          name,
          signature: `${name}: ${type}`,
          parameters: [],
          returnType: type,
          type,
          required: member.questionToken === undefined,
          default: defaultMatch?.[1]?.trim() ?? null,
          description,
        })
      }
    }
  }
  source.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node)) addMembers(node.members)
    else if (ts.isTypeAliasDeclaration(node) && node.type !== undefined && ts.isTypeLiteralNode(node.type)) {
      addMembers(node.type.members)
    }
  })
  return fields
}
const posix = (value) => value.split(path.sep).join('/')

function walk(directory) {
  if (!existsSync(directory)) return []
  const entries = []
  for (const name of readdirSync(directory).sort()) {
    const absolute = path.join(directory, name)
    if (statSync(absolute).isDirectory()) entries.push(...walk(absolute))
    else entries.push(absolute)
  }
  return entries
}

function literalUnionValues(typeText) {
  if (typeof typeText !== 'string') return []
  const values = []
  for (const match of typeText.matchAll(/'([^']+)'|"([^"]+)"/g)) {
    values.push(match[1] ?? match[2])
  }
  return values
}

function sortStrings(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b))
}

function renderType(node, source, aliases, depth = 0) {
  if (node === undefined) return 'unknown'
  if (depth > 8) return node.getText(source).replace(/\s+/g, ' ')
  if (ts.isUnionTypeNode(node)) {
    return node.types.map((member) => renderType(member, source, aliases, depth + 1)).join(' | ')
  }
  if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
    if (['XuiDate', 'XuiTime', 'XuiOption'].includes(node.typeName.text)) {
      return node.typeName.text
    }
    const alias = aliases.get(node.typeName.text)
    if (alias !== undefined) {
      return renderType(alias.typeNode, alias.sourceFile, aliases, depth + 1)
    }
    const args = node.typeArguments
    if (args !== undefined && args.length > 0) {
      return `${node.typeName.text}<${args.map((arg) => renderType(arg, source, aliases, depth + 1)).join(', ')}>`
    }
    return node.typeName.text
  }
  if (ts.isLiteralTypeNode(node)) return node.getText(source)
  return node.getText(source).replace(/\s+/g, ' ')
}

function loadDeclarations() {
  const rootNames = [
    ...walk(path.join(repoRoot, 'packages/react/dist')).filter((file) => file.endsWith('.d.ts')),
    ...walk(path.join(repoRoot, 'packages/data-grid/dist')).filter((file) => file.endsWith('.d.ts')),
  ]
  const program = ts.createProgram(rootNames, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    skipLibCheck: true,
    noEmit: true,
    strict: true,
  })
  const checker = program.getTypeChecker()
  const aliases = new Map()
  const interfaces = new Map()
  const typeAliases = new Map()

  const sourceFiles = program
    .getSourceFiles()
    .filter((sourceFile) => sourceFile.fileName.includes(`${path.sep}packages${path.sep}`))
    .filter((sourceFile) => !posix(path.relative(repoRoot, sourceFile.fileName)).includes('/dist/internal/'))

  for (const sourceFile of sourceFiles) {
    const relative = posix(path.relative(repoRoot, sourceFile.fileName))
    const visit = (node) => {
      if (ts.isTypeAliasDeclaration(node)) {
        typeAliases.set(node.name.text, {
          file: relative,
          typeNode: node.type,
          sourceFile,
          declaration: node.getText(sourceFile),
        })
        aliases.set(node.name.text, { typeNode: node.type, sourceFile })
      }
      ts.forEachChild(node, visit)
    }
    visit(sourceFile)
  }

  for (const sourceFile of sourceFiles) {
    const relative = posix(path.relative(repoRoot, sourceFile.fileName))
    const visit = (node) => {
      if (ts.isInterfaceDeclaration(node)) {
        const own = []
        for (const member of node.members) {
          if (!ts.isPropertySignature(member) && !ts.isMethodSignature(member)) continue
          if (member.name === undefined) continue
          const name =
            ts.isStringLiteral(member.name) || ts.isIdentifier(member.name)
              ? member.name.text
              : member.name.getText(sourceFile)
          let type = renderType(member.type, sourceFile, aliases)
          if (member.questionToken !== undefined) {
            type = type.replace(/\s*\|\s*undefined\s*$/, '')
          }
          const jsdoc = ts.getJSDocCommentsAndTags(member)
          const description = jsdoc
            .map((comment) =>
              'comment' in comment && typeof comment.comment === 'string' ? comment.comment : '',
            )
            .join(' ')
            .replace(/@default\s+.+/g, '')
            .replace(/\s+/g, ' ')
            .trim()
          own.push({
            name,
            type,
            optional: member.questionToken !== undefined,
            signature: ts.isMethodSignature(member),
            description,
          })
        }
        const heritage = (node.heritageClauses ?? [])
          .map((clause) => clause.getText(sourceFile))
          .join(' ')
        const nativeMatch = /ComponentPropsWithoutRef<\s*['"]([a-z0-9-]+)['"]\s*>/i.exec(heritage)
        const heritageNames = (node.heritageClauses ?? []).flatMap((clause) =>
          clause.types.map((type) =>
            ts.isIdentifier(type.expression) ? type.expression.text : '',
          ),
        )
        interfaces.set(node.name.text, {
          name: node.name.text,
          file: relative,
          props: own,
          declaration: node.getText(sourceFile),
          nativeElement: nativeMatch?.[1] ?? null,
          heritageNames: heritageNames.filter((name) => name.length > 0),
        })
      }
      ts.forEachChild(node, visit)
    }
    visit(sourceFile)
  }

  const resolveNativeElement = (name, seen = new Set()) => {
    if (seen.has(name)) return null
    seen.add(name)
    const declaration = interfaces.get(name)
    if (declaration === undefined) return null
    if (declaration.nativeElement !== null) return declaration.nativeElement
    for (const parent of declaration.heritageNames ?? []) {
      const parentElement = resolveNativeElement(parent, seen)
      if (parentElement !== null) return parentElement
    }
    return null
  }
  for (const declaration of interfaces.values()) {
    declaration.nativeElement = resolveNativeElement(declaration.name)
  }

  return { interfaces, typeAliases, aliases, checker, program }
}

function expandAliasText(aliasName, declarations) {
  const alias = declarations.typeAliases.get(aliasName)
  if (alias === undefined) return null
  const text = renderType(alias.typeNode, alias.sourceFile, declarations.aliases)
  const values = literalUnionValues(text)
  return values.length > 0 ? values : null
}

function parseCssVariables(text) {
  const variables = new Set()
  for (const match of text.matchAll(/(--[a-z0-9-]+)\s*:/gi)) variables.add(match[1])
  return variables
}

function parseThemeTokens() {
  const reference = new Map()
  for (const match of read('packages/theme/src/tokens.css').matchAll(/(--xui-[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    reference.set(match[1], match[2].trim())
  }
  const resolve = (value, depth = 0) => {
    if (depth > 8) return value
    const match = /^var\((--xui-[a-z0-9-]+)\)$/.exec(value)
    if (match === null) return value
    const next = reference.get(match[1])
    return next === undefined ? value : resolve(next, depth + 1)
  }
  const themes = [
    { name: 'trading-dark', file: 'packages/theme/src/trading-dark.css' },
    { name: 'trading-light', file: 'packages/theme/src/trading-light.css' },
    { name: 'company', file: 'fixtures/company-theme/src/company-theme.css' },
  ]
  const values = new Map()
  for (const theme of themes) {
    const text = read(theme.file)
    for (const match of text.matchAll(/(--xui-[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      const name = match[1]
      const record = values.get(name) ?? {}
      record[theme.name] = resolve(match[2].trim())
      values.set(name, record)
    }
  }
  return [...values.entries()]
    .map(([name, themeValues]) => ({ name, values: themeValues }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

function densities() {
  const text = read('packages/theme/src/tokens.css')
  const found = [...text.matchAll(/\[data-xui-density='([a-z-]+)'\]/g)].map((match) => match[1])
  return [...new Set(['compact', 'default', 'comfortable', ...found])]
}

function classCorpus() {
  return [
    read('packages/react/dist/styles.css'),
    read('packages/data-grid/dist/styles.css'),
  ].join('\n')
}

function sourceCorpus() {
  return [
    classCorpus(),
    ...walk(path.join(repoRoot, 'packages/react/src')).filter((file) => /\.(ts|tsx|css)$/.test(file)).map((file) => readFileSync(file, 'utf8')),
    ...walk(path.join(repoRoot, 'packages/data-grid/src')).filter((file) => /\.(ts|tsx|css)$/.test(file)).map((file) => readFileSync(file, 'utf8')),
  ].join('\n')
}

function componentSlugFromPath(relativePath) {
  return path.basename(path.dirname(relativePath))
}

function exampleFiles() {
  if (!existsSync(examplesDirectory)) return []
  return walk(examplesDirectory)
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => posix(path.relative(repoRoot, file)))
    .sort((a, b) => a.localeCompare(b))
}

function loadFragmentDirectory(directory, locale) {
  if (!existsSync(directory)) return []
  const files = readdirSync(directory)
    .filter((name) => name.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b))
  return files.map((name) => {
    const absolute = path.join(directory, name)
    const text = readFileSync(absolute, 'utf8')
    const parsed = parseFragment(text)
    return {
      file: posix(path.relative(repoRoot, absolute)),
      text,
      locale,
      frontmatter: parsed.frontmatter,
      body: parsed.body,
      parseError: parsed.error,
    }
  })
}

function loadFragments() {
  return {
    zh: loadFragmentDirectory(fragmentsDirectory, 'zh'),
    en: loadFragmentDirectory(englishFragmentsDirectory, 'en'),
  }
}

function sourceHash(inputs) {
  const hash = createHash('sha256')
  for (const [relative, content] of inputs) {
    hash.update(relative)
    hash.update('\0')
    hash.update(content)
    hash.update('\0')
  }
  return `sha256:${hash.digest('hex')}`
}

function nativePropsFor(nativeElement) {
  if (typeof nativeElement !== 'string') return []
  return (NATIVE_PROPS[nativeElement] ?? []).map((name) => ({
    name,
    note: NATIVE_PROP_NOTES[name] ?? 'Forwarded unchanged to the native element.',
    noteZh: NATIVE_PROP_NOTES_ZH[name] ?? '原样转发到原生元素。',
  }))
}

function normalizeKeyboard(entries) {
  if (!Array.isArray(entries)) return []
  return entries
    .map((entry) => {
      if (typeof entry === 'string') return { keys: entry, description: entry, descriptionZh: '' }
      if (entry === null || typeof entry !== 'object') return null
      const keys = typeof entry.keys === 'string' ? entry.keys : ''
      const description = typeof entry.description === 'string' ? entry.description : ''
      const descriptionZh =
        typeof entry.descriptionZh === 'string'
          ? entry.descriptionZh
          : typeof entry.description === 'string' && /[\u4e00-\u9fff]/.test(entry.description)
            ? entry.description
            : ''
      return keys === '' ? null : { keys, description, descriptionZh }
    })
    .filter((entry) => entry !== null)
}

function bilingualPropDescription(name, description, fragment) {
  const shared = loadSharedPropDescriptions().get(name)
  const overrideZh = fragment?.frontmatter?.propsZh?.[name]
  const overrideEn = fragment?.frontmatter?.propsEn?.[name]
  return {
    description:
      overrideEn ??
      (shared?.description || description || ''),
    descriptionZh: overrideZh ?? shared?.descriptionZh ?? '',
  }
}

function escapeTable(value) {
  return String(value).replaceAll('|', '\\|').replaceAll('\n', ' ')
}

function renderPropTable(props, locale) {
  if (props.length === 0) return ''
  const header =
    locale === 'zh'
      ? '| 参数 | 说明 | 类型 | 默认值 |\n| --- | --- | --- | --- |'
      : '| Prop | Description | Type | Default |\n| --- | --- | --- | --- |'
  const rows = props
    .map((prop) => {
      const description = locale === 'zh' ? prop.descriptionZh : prop.description
      return `| \`${escapeTable(prop.name)}\` | ${escapeTable(description || '—')} | \`${escapeTable(
        prop.type,
      )}\` | ${prop.default === undefined ? '—' : `\`${escapeTable(prop.default)}\``} |`
    })
    .join('\n')
  return `${header}\n${rows}\n`
}

function renderPropsMarkdown(component, parts, locale) {
  const zh = locale === 'zh'
  const sections = []
  for (const part of parts) {
    const lines = [`### \`${part.name}\``, '']
    lines.push(
      part.element === ''
        ? (zh ? `属性类型：\`${part.propsType}\`。` : `Props type: \`${part.propsType}\`.`)
        : (zh
            ? `属性类型：\`${part.propsType}\`。渲染为 \`<${part.element}>\`。`
            : `Props type: \`${part.propsType}\`. Renders \`<${part.element}>\`.`),
    )
    lines.push('')
    if (part.props.length === 0) {
      lines.push(
        zh
          ? '没有组件专属属性，只接受下方列出的原生属性。'
          : 'No component-specific props. It accepts the native props listed below.',
      )
      lines.push('')
    } else {
      lines.push(renderPropTable(part.props, locale))
    }
    const native = part.nativeProps
    if (native.length > 0) {
      if (part.props.length === 0) {
        const rows = native
          .map((prop) => `| \`${prop.name}\` | ${zh ? prop.noteZh : prop.note} |`)
          .join('\n')
        lines.push(
          zh
            ? `#### 原生 \`<${part.nativeElement}>\` 属性`
            : `#### Native \`<${part.nativeElement}>\` props`,
          '',
        )
        lines.push(
          zh
            ? `| 参数 | 说明 |\n| --- | --- |\n${rows}\n`
            : `| Prop | Notes |\n| --- | --- |\n${rows}\n`,
        )
      } else {
        lines.push(
          zh
            ? `同时接受原生 \`<${part.nativeElement}>\` 属性：${native
                .map((prop) => `\`${prop.name}\``)
                .join('、')}。`
            : `Also accepts native \`<${part.nativeElement}>\` props: ${native
                .map((prop) => `\`${prop.name}\``)
                .join(', ')}.`,
        )
        lines.push('')
      }
    }
    sections.push(lines.join('\n').trim())
  }

  if ((component.typeShapes ?? []).length > 0) {
    const shapes = component.typeShapes
      .map(
        (shape) =>
          `#### \`${shape.name}\`\n\n\`\`\`ts\n${shape.declaration.trim()}\n\`\`\``,
      )
      .join('\n\n')
    sections.push(zh ? `### 类型结构\n\n${shapes}` : `### Type shapes\n\n${shapes}`)
  }

  return sections.join('\n\n')
}

function renderExamplesMarkdown(component, exampleSources, locale) {
  const zh = locale === 'zh'
  return component.examples
    .map((example) => {
      const source = exampleSources.get(example.path) ?? ''
      const relative = `../examples/${component.slug}/${example.id}.tsx`
      const title = zh ? example.titleZh : example.title
      const description = zh ? example.descriptionZh : example.description
      return [
        `### ${title || `\`${example.id}\``}`,
        '',
        ...(description ? [description, ''] : []),
        zh
          ? `已发布源码：[\`docs/examples/${component.slug}/${example.id}.tsx\`](${relative})。`
          : `Published source: [\`docs/examples/${component.slug}/${example.id}.tsx\`](${relative}).`,
        '',
        '```tsx',
        source.trimEnd(),
        '```',
      ].join('\n')
    })
    .join('\n\n')
}

function renderList(values, formatter = (value) => `- \`${value}\``) {
  return values.length === 0 ? '_None._' : values.map(formatter).join('\n')
}

function renderAccessibilityMarkdown(component, locale) {
  const zh = locale === 'zh'
  const keyboard = component.a11y.keyboard
    .map((entry) =>
      zh
        ? `- **${entry.keys}**：${entry.descriptionZh || '待补充。'}`
        : `- **${entry.keys}**: ${entry.description || 'Not documented.'}`,
    )
  const notes = component.a11y.notes.map((note) =>
    zh ? `- ${note.textZh || '待补充。'}` : `- ${note.text}`,
  )
  return [
    zh ? '**键盘**' : '**Keyboard**',
    '',
    keyboard.length === 0 ? (zh ? '_无。_' : '_None._') : keyboard.join('\n'),
    '',
    zh ? '**语义说明**' : '**Notes**',
    '',
    notes.length === 0 ? (zh ? '_无。_' : '_None._') : notes.join('\n'),
  ].join('\n')
}

function renderThemingMarkdown(component, locale) {
  const zh = locale === 'zh'
  return [
    zh ? '**类名**' : '**Classes**',
    '',
    renderList(component.classes),
    '',
    zh ? '**数据属性**' : '**Data attributes**',
    '',
    renderList(component.dataAttributes),
    '',
    zh ? '**CSS 变量**' : '**CSS variables**',
    '',
    renderList(component.cssVariables),
  ].join('\n')
}

function renderRelatedMarkdown(component, componentsBySlug, locale) {
  if (component.related.length === 0) return locale === 'zh' ? '_无。_' : '_None._'
  return component.related
    .map((slug) => {
      const related = componentsBySlug.get(slug)
      const name =
        related === undefined
          ? slug
          : locale === 'zh'
            ? related.nameZh
            : related.name
      const summary =
        related === undefined
          ? ''
          : locale === 'zh'
            ? related.summaryZh
            : related.summary
      const href = locale === 'zh' ? `./${slug}.md` : `../${slug}.md`
      return `- [${name}](${href})${summary ? ` — ${summary}` : ''}`
    })
    .join('\n')
}

function appendToSection(text, heading, extra) {
  if (extra.trim().length === 0) return text
  const pattern = new RegExp(`(## ${heading}\\r?\\n)([\\s\\S]*?)(?=\\r?\\n## |$)`)
  if (!pattern.test(text)) return text
  return text.replace(pattern, (_match, head, body) => {
    const trimmed = String(body).trimEnd()
    return `${head}${trimmed}${trimmed.length === 0 ? '' : '\n\n'}${extra}\n`
  })
}

function translateChineseFragmentHeadings(text) {
  const headings = [
    ['Overview', '概述'],
    ['Usage', '用法'],
    ['Props', '属性'],
    ['Accessibility', '无障碍'],
    ['Theming', '主题定制'],
    ['Examples', '示例'],
    ['Related', '相关组件'],
  ]
  const boilerplate = [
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
  ]
  let translated = text
  for (const [english, chinese] of headings) {
    translated = translated.replace(
      new RegExp(`^## ${english}\\s*$`, 'gm'),
      `## ${chinese}`,
    )
  }
  for (const [english, chinese] of boilerplate) {
    translated = translated.split(english).join(chinese)
  }
  return translated.replace(/^Server-safe:/gm, '服务端安全（Server-safe）：')
}

function renderExpandedFragment(component, fragment, componentsBySlug, exampleSources, locale) {
  const props = renderPropsMarkdown(component, component.parts, locale)
  const examples = renderExamplesMarkdown(component, exampleSources, locale)
  let text = fragment.text
    .replace(GENERATED_MARKERS.Props, props)
    .replace(GENERATED_MARKERS.Examples, examples)
  text = appendToSection(text, 'Accessibility', renderAccessibilityMarkdown(component, locale))
  text = appendToSection(text, 'Theming', renderThemingMarkdown(component, locale))
  text = appendToSection(text, 'Related', renderRelatedMarkdown(component, componentsBySlug, locale))
  if (locale === 'zh') text = translateChineseFragmentHeadings(text)
  return text.endsWith('\n') ? text : `${text}\n`
}

export function computeArtifacts() {
  const fragments = loadFragments()
  const declarations = loadDeclarations()
  const styles = classCorpus()
  const sources = sourceCorpus()
  const cssVariables = parseCssVariables(styles)
  const examples = exampleFiles()

  const errors = []
  const fragmentSlugs = { zh: new Set(), en: new Set() }
  const usable = { zh: [], en: [] }

  for (const locale of ['zh', 'en']) {
    for (const fragment of fragments[locale]) {
      if (fragment.parseError !== null) {
        errors.push(`${fragment.file}: ${fragment.parseError}`)
        continue
      }
      const frontmatter = fragment.frontmatter
      if (typeof frontmatter.slug === 'string') fragmentSlugs[locale].add(frontmatter.slug)
      usable[locale].push(fragment)
    }
  }

  for (const locale of ['zh', 'en']) {
    for (const fragment of usable[locale]) {
      const frontmatter = fragment.frontmatter
      const slug = frontmatter.slug
      const missingExampleFiles = examples.filter((file) => file.includes(`/examples/${slug}/`))
      const fragmentErrors = validateFragment(frontmatter, fragment.body, {
        locale,
        interfaceExists: (name) => declarations.interfaces.has(name),
        typeShapeExists: (name) =>
          declarations.interfaces.has(name) || declarations.typeAliases.has(name),
        fileExists: (relative) => existsSync(path.join(repoRoot, relative)),
        relatedExists: (related) => fragmentSlugs[locale].has(related),
        propExists: (fm, propName) =>
          (fm.parts ?? []).some((part) => {
            const declaration = declarations.interfaces.get(part.props)
            return declaration?.props.some((prop) => prop.name === propName) ?? false
          }),
      })
      errors.push(...fragmentErrors.map((error) => `${fragment.file}: ${error}`))

      if (missingExampleFiles.length === 0) {
        errors.push(`${fragment.file}: no example files under docs/components/examples/${slug}/`)
      }
      for (const file of missingExampleFiles) {
        const id = path.basename(file, '.tsx')
        if (!(frontmatter.examples ?? []).some((example) => example.id === id)) {
          errors.push(`${file}: example is not listed in ${fragment.file}`)
        }
        const source = readFileSync(path.join(repoRoot, file), 'utf8')
        if (!source.includes(`data-testid="example-${slug}-${id}"`)) {
          errors.push(`${file}: root must carry data-testid="example-${slug}-${id}"`)
        }
      }
      for (const example of frontmatter.examples ?? []) {
        const relative = `docs/components/examples/${slug}/${example.id}.tsx`
        if (!existsSync(path.join(repoRoot, relative))) {
          errors.push(`${fragment.file}: missing example ${relative}`)
        }
      }

      const declaredValidator = (list, label, check) => {
        for (const value of list ?? []) {
          if (!check(value)) errors.push(`${fragment.file}: ${label} ${value} does not exist in the built package`)
        }
      }
      declaredValidator(frontmatter.theming?.classes, 'class', (value) => styles.includes(value))
      declaredValidator(frontmatter.theming?.dataAttributes, 'data attribute', (value) => sources.includes(value))
      declaredValidator(frontmatter.theming?.cssVariables, 'CSS variable', (value) => cssVariables.has(value))
    }
  }

  const enBySlug = new Map(
    usable.en.map((fragment) => [fragment.frontmatter.slug, fragment]),
  )
  const zhBySlug = new Map(
    usable.zh.map((fragment) => [fragment.frontmatter.slug, fragment]),
  )

  for (const slug of fragmentSlugs.zh) {
    if (!fragmentSlugs.en.has(slug)) errors.push(`docs/components/${slug}.md: missing English fragment`)
  }
  for (const slug of fragmentSlugs.en) {
    if (!fragmentSlugs.zh.has(slug)) errors.push(`docs/components/en/${slug}.md: missing Chinese fragment`)
  }

  const components = []
  for (const fragment of usable.zh) {
    const frontmatter = fragment.frontmatter
    const slug = frontmatter.slug
    const english = enBySlug.get(slug)
    if (english === undefined) continue
    const enFrontmatter = english.frontmatter

    if (frontmatter.name !== enFrontmatter.name) {
      errors.push(`${fragment.file}: name ${frontmatter.name} must match English name ${enFrontmatter.name}`)
    }
    for (const key of ['slug', 'category', 'package', 'importPath', 'stability', 'since']) {
      if (frontmatter[key] !== enFrontmatter[key]) {
        errors.push(`${fragment.file}: ${key} must match the English fragment`)
      }
    }
    const zhExampleIds = (frontmatter.examples ?? []).map((example) => example.id)
    const enExampleIds = (enFrontmatter.examples ?? []).map((example) => example.id)
    if (zhExampleIds.join('|') !== enExampleIds.join('|')) {
      errors.push(`${fragment.file}: examples must list the same ids in the same order as the English fragment`)
    }

    const parts = (frontmatter.parts ?? []).map((part) => {
      const declaration = declarations.interfaces.get(part.props)
      const props = (declaration?.props ?? []).map((prop) => {
        const defaultValue = frontmatter.propDefaults?.[prop.name]
        const descriptions = bilingualPropDescription(prop.name, prop.description, fragment)
        return {
          name: prop.name,
          type: prop.type,
          optional: prop.optional,
          ...(defaultValue === undefined ? {} : { default: defaultValue }),
          ...descriptions,
        }
      })
      return {
        name: part.name,
        propsType: part.props,
        element: part.element,
        nativeElement: declaration?.nativeElement ?? null,
        nativeProps: nativePropsFor(declaration?.nativeElement),
        props,
      }
    })

    const typeShapes = []
    for (const name of frontmatter.typeShapes ?? []) {
      const declaration =
        declarations.interfaces.get(name) ?? declarations.typeAliases.get(name)
      if (declaration === undefined) {
        errors.push(`${fragment.file}: type shape ${name} is not a public declaration`)
        continue
      }
      typeShapes.push({
        name,
        declaration: declaration.declaration,
        fields: typeShapeFields(declaration.declaration),
      })
    }

    const merged = new Map()
    for (const part of parts) {
      for (const prop of part.props) {
        if (!merged.has(prop.name)) merged.set(prop.name, prop)
      }
    }
    const props = [...merged.values()]

    let variants = literalUnionValues(props.find((prop) => prop.name === 'variant')?.type ?? '')
    if (variants.length === 0) {
      const aliasName = `${frontmatter.name.replace(/[^A-Za-z0-9]/g, '')}Variant`
      variants = expandAliasText(aliasName, declarations) ?? []
    }
    let sizes = literalUnionValues(props.find((prop) => prop.name === 'size')?.type ?? '')
    if (sizes.length === 0) {
      const aliasName = `${frontmatter.name.replace(/[^A-Za-z0-9]/g, '')}Size`
      sizes = expandAliasText(aliasName, declarations) ?? []
    }

    const packageName = frontmatter.package
    const coreExports = new Set(Object.keys(readJson('packages/react/package.json').exports))
    const dataGridExports = new Set(Object.keys(readJson('packages/data-grid/package.json').exports))
    const derivedImportPath =
      packageName === '@xui/data-grid'
        ? dataGridExports.has(`./${slug}`)
          ? `@xui/data-grid/${slug}`
          : '@xui/data-grid'
        : coreExports.has(`./${slug}`)
          ? `@xui/react/${slug}`
          : coreExports.has('.')
            ? '@xui/react'
            : null
    if (derivedImportPath === null) {
      errors.push(`${fragment.file}: cannot derive importPath from package exports`)
      continue
    }
    if (frontmatter.importPath !== derivedImportPath) {
      errors.push(
        `${fragment.file}: importPath ${frontmatter.importPath} does not match exports (${derivedImportPath})`,
      )
    }
    const imports =
      packageName === '@xui/data-grid'
        ? [derivedImportPath]
        : sortStrings(['@xui/react', derivedImportPath])

    const zhKeyboard = normalizeKeyboard(frontmatter.a11y?.keyboard)
    const enKeyboard = normalizeKeyboard(enFrontmatter.a11y?.keyboard)
    const keyboard = zhKeyboard.map((entry, index) => ({
      keys: enKeyboard[index]?.keys ?? entry.keys,
      description: enKeyboard[index]?.description ?? '',
      descriptionZh: entry.descriptionZh,
    }))
    for (const entry of enKeyboard.slice(zhKeyboard.length)) {
      keyboard.push(entry)
    }
    for (const entry of keyboard) {
      if (/[　-〿㐀-䶿一-鿿豈-﫿＀-￯]/u.test(entry.keys)) {
        errors.push(
          `${english.file}: keyboard keys must be language neutral, found "${entry.keys}"`,
        )
      }
    }

    const zhNotes = (frontmatter.a11y?.notes ?? []).map((note) => String(note))
    const enNotes = (enFrontmatter.a11y?.notes ?? []).map((note) => String(note))
    const a11yNotes = zhNotes.map((noteZh, index) => ({
      text: enNotes[index] ?? '',
      textZh: /[一-鿿]/.test(noteZh) ? noteZh : '',
    }))
    for (const note of enNotes.slice(zhNotes.length)) {
      a11yNotes.push({ text: note, textZh: '' })
    }

    const enExamplesById = new Map(
      (enFrontmatter.examples ?? []).map((example) => [example.id, example]),
    )
    const componentExamples = (frontmatter.examples ?? [])
      .map((example) => {
        const enExample = enExamplesById.get(example.id) ?? {}
        const relative = `docs/components/examples/${slug}/${example.id}.tsx`
        const titleZh = example.titleZh ?? example.title ?? example.id
        const descriptionZh = example.descriptionZh ?? example.description ?? ''
        return {
          id: example.id,
          title: enExample.title ?? example.title ?? example.id,
          titleZh,
          description: enExample.description ?? example.description ?? '',
          descriptionZh,
          path: relative,
          publishedPath: `docs/examples/${slug}/${example.id}.tsx`,
          source: read(relative),
        }
      })

    const contentLocale = frontmatter.contentLocale === 'zh-CN' ? 'zh-CN' : null
    if (contentLocale === 'zh-CN') {
      if (typeof frontmatter.nameZh !== 'string') {
        errors.push(`${fragment.file}: contentLocale zh-CN requires nameZh`)
      }
      if (!/[一-鿿]/.test(String(frontmatter.summary))) {
        errors.push(`${fragment.file}: contentLocale zh-CN requires a Chinese summary`)
      }
      if (!Array.isArray(frontmatter.whenToUse) || frontmatter.whenToUse.length === 0) {
        errors.push(`${fragment.file}: contentLocale zh-CN requires whenToUse`)
      }
      if (!Array.isArray(frontmatter.notes) || frontmatter.notes.length === 0) {
        errors.push(`${fragment.file}: contentLocale zh-CN requires notes`)
      }
      for (const example of componentExamples) {
        if (!/[一-鿿]/.test(example.titleZh) || !/[一-鿿]/.test(example.descriptionZh)) {
          errors.push(`${fragment.file}: example ${example.id} needs a Chinese title and description`)
        }
      }
    }

    const keywords = sortStrings([
      ...(frontmatter.keywords ?? []),
      ...(enFrontmatter.keywords ?? []),
      slug,
      frontmatter.name,
      frontmatter.nameZh ?? '',
    ])

    components.push({
      name: enFrontmatter.name,
      nameZh: frontmatter.nameZh ?? frontmatter.name,
      slug,
      category: frontmatter.category,
      package: packageName,
      importPath: derivedImportPath,
      imports,
      stability: frontmatter.stability,
      since: frontmatter.since,
      summary: enFrontmatter.summary,
      summaryZh: frontmatter.summary,
      whenToUse: enFrontmatter.whenToUse ?? [],
      whenToUseZh: frontmatter.whenToUse ?? [],
      notes: enFrontmatter.notes ?? [],
      notesZh: frontmatter.notes ?? [],
      keywords,
      contentLocale,
      parts,
      props,
      typeShapes,
      variants,
      sizes,
      classes: sortStrings(frontmatter.theming?.classes ?? []),
      dataAttributes: sortStrings(frontmatter.theming?.dataAttributes ?? []),
      cssVariables: sortStrings(frontmatter.theming?.cssVariables ?? []),
      a11y: { keyboard, notes: a11yNotes },
      examples: componentExamples,
      related: sortStrings(frontmatter.related ?? []),
      docs: `/components/${slug}/`,
      docsEn: `/en/components/${slug}/`,
    })
  }

  components.sort((a, b) => {
    const category = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
    return category !== 0 ? category : a.name.localeCompare(b.name)
  })

  const corePackage = readJson('packages/react/package.json')
  const dataGridPackage = readJson('packages/data-grid/package.json')
  const subpaths = Object.keys(corePackage.exports)
    .filter((key) => key.startsWith('./') && !key.endsWith('.css') && key !== './package.json')
    .map((key) => key.slice(2))
    .sort((a, b) => a.localeCompare(b))

  const componentSlugs = new Set(components.map((component) => component.slug))
  for (const subpath of subpaths) {
    if (!componentSlugs.has(subpath)) errors.push(`packages/react exports ./${subpath} but no docs fragment exists`)
  }
  for (const component of components) {
    if (component.package === '@xui/react' && !subpaths.includes(component.slug)) {
      errors.push(`docs fragment ${component.slug} does not map to a public subpath`)
    }
    if (component.package !== '@xui/react' && component.package !== '@xui/data-grid') {
      errors.push(`docs fragment ${component.slug} points at an unknown package ${component.package}`)
    }
  }

  const manifestText = `${JSON.stringify(
    {
      schemaVersion: 1,
      sourceHash: 'sha256:placeholder',
      generatedBy: 'scripts/docs/build.mjs',
      releaseStage: 'pre-1.0',
      defaultLocale: 'zh-CN',
      locales: ['zh-CN', 'en'],
      core: {
        package: corePackage.name,
        version: corePackage.version,
        subpaths,
      },
      dataGrid: {
        package: dataGridPackage.name,
        version: dataGridPackage.version,
        stability: 'beta',
      },
      themes: ['trading-dark', 'trading-light', 'company'],
      densities: densities(),
      tokens: parseThemeTokens(),
      components,
    },
    null,
    2,
  )}\n`

  const inputs = []
  for (const locale of ['zh', 'en']) {
    for (const fragment of fragments[locale]) inputs.push([fragment.file, fragment.text])
  }
  for (const file of examples) inputs.push([file, read(file)])
  for (const file of [
    ...walk(path.join(repoRoot, 'packages/react/dist')).filter((file) => file.endsWith('.d.ts')),
    ...walk(path.join(repoRoot, 'packages/data-grid/dist')).filter((file) => file.endsWith('.d.ts')),
  ]) {
    inputs.push([posix(path.relative(repoRoot, file)), readFileSync(file, 'utf8')])
  }
  for (const file of [
    'packages/react/dist/styles.css',
    'packages/data-grid/dist/styles.css',
    'packages/theme/src/tokens.css',
    'packages/theme/src/trading-dark.css',
    'packages/theme/src/trading-light.css',
    'fixtures/company-theme/src/company-theme.css',
    'packages/react/package.json',
    'packages/data-grid/package.json',
    'docs/components/props-i18n.yml',
  ]) {
    inputs.push([file, read(file)])
  }
  inputs.sort((a, b) => a[0].localeCompare(b[0]))
  const hash = sourceHash(inputs)
  const manifest = JSON.parse(manifestText)
  manifest.sourceHash = hash
  const manifestOutput = `${JSON.stringify(manifest, null, 2)}\n`

  const llms = renderLlms(manifest, 'zh')
  const llmsEn = renderLlms(manifest, 'en')
  const registry = renderRegistry(components, examples)
  const llmsModule = `// Generated by scripts/docs/build.mjs. Do not edit.\nexport const llmsText = ${JSON.stringify(llms)}\nexport const llmsEnText = ${JSON.stringify(llmsEn)}\n`
  const routeModule = `// Generated by scripts/docs/build.mjs. Do not edit.\nexport const routes = ${JSON.stringify(
    renderRoutes(components),
    null,
    2,
  )}\n`

  const engineHits = []
  const declaredPropNames = components
    .flatMap((component) => [
      ...component.props.map((prop) => prop.name),
      ...component.parts.flatMap((part) => part.props.map((prop) => prop.name)),
    ])
    .join('\n')
  for (const name of CASE_INSENSITIVE_ENGINE_NAMES) {
    if (new RegExp(`(^|[^A-Za-z0-9_])${name}([^A-Za-z0-9_]|$)`, 'm').test(declaredPropNames)) {
      engineHits.push(name)
    }
  }
  for (const hit of engineHits) errors.push(`manifest contains an engine prop name: ${hit}`)
  if (manifestOutput.includes('#/components/')) errors.push('manifest uses hash routing')

  const componentsBySlug = new Map(components.map((component) => [component.slug, component]))
  const exampleSources = new Map(examples.map((file) => [file, read(file)]))
  const expandedFiles = {}
  for (const locale of ['zh', 'en']) {
    for (const fragment of usable[locale]) {
      const slug = fragment.frontmatter.slug
      const component = componentsBySlug.get(slug)
      if (component === undefined) continue
      const directory = locale === 'zh' ? 'apps/docs/public/docs/components' : 'apps/docs/public/docs/components/en'
      expandedFiles[`${directory}/${slug}.md`] = renderExpandedFragment(
        component,
        fragment,
        componentsBySlug,
        exampleSources,
        locale,
      )
    }
  }

  return {
    errors: [...new Set(errors)].sort((a, b) => a.localeCompare(b)),
    files: {
      'apps/docs/public/components.json': manifestOutput,
      'apps/docs/public/llms.txt': llms,
      'apps/docs/public/llms-en.txt': llmsEn,
      ...expandedFiles,
      'apps/docs/src/generated/examples.tsx': registry,
      'apps/docs/src/generated/manifest.json': manifestOutput,
      'apps/docs/src/generated/llms.ts': llmsModule,
      'apps/docs/src/generated/routes.ts': routeModule,
    },
    manifest,
  }
}

function renderRoutes(components) {
  const zh = ['/', '/components/']
  for (const component of components) zh.push(`/components/${component.slug}/`)
  zh.push('/guides/installation/', '/guides/theming/', '/guides/ai/', '/guides/data-grid/', '/live-demo/')
  const en = zh.map((route) => (route === '/' ? '/en/' : `/en${route}`))
  return [...zh, ...en]
}

function renderRegistry(components) {
  const imports = []
  const entries = []
  let index = 0
  for (const component of components) {
    for (const example of component.examples) {
      index += 1
      const name = `Example${index}`
      imports.push(`import ${name} from '@xui/docs-examples/${component.slug}/${example.id}'`)
      entries.push(`  '${component.slug}/${example.id}': ${name},`)
    }
  }
  return `// Generated by scripts/docs/build.mjs. Do not edit.
import type { ComponentType } from 'react'
${imports.join('\n')}

export const examples: Readonly<Record<string, ComponentType>> = {
${entries.join('\n')}
}

export function getExample(slug: string, id: string): ComponentType | undefined {
  return examples[\`\${slug}/\${id}\`]
}
`
}

function renderLlms(manifest, locale) {
  const zh = locale === 'zh'
  const core = manifest.core
  const rows = manifest.components
    .map((component) =>
      zh
        ? `| ${component.nameZh} (${component.name}) | \`${component.importPath}\` | ${component.summaryZh} | ${component.docs} |`
        : `| ${component.name} | \`${component.importPath}\` | ${component.summary} | ${component.docsEn} |`,
    )
    .join('\n')
  const examples = manifest.components
    .map((component) => {
      const example = component.examples[0]
      const source = example === undefined ? '' : example.source.trimEnd()
      const title = example === undefined ? component.name : zh ? example.titleZh : example.title
      const fragment = zh
        ? `/docs/components/${component.slug}.md`
        : `/docs/components/en/${component.slug}.md`
      return `### ${title}

\`\`\`tsx
${source}
\`\`\`

${zh ? '完整片段：' : 'Fragment: '}[\`${fragment}\`](${fragment})`
    })
    .join('\n\n')
  const fragments = manifest.components
    .map((component) =>
      zh
        ? `- [${component.nameZh}](/docs/components/${component.slug}.md)`
        : `- [${component.name}](/docs/components/en/${component.slug}.md)`,
    )
    .join('\n')

  if (zh) {
    return `# XUI

> XUI 是面向高密度桌面界面的 React 组件库。本文件由构建产物与组件片段生成，供 AI 代理直接阅读。

由 \`scripts/docs/build.mjs\` 生成。源码哈希：\`${manifest.sourceHash}\`。

发布阶段：\`${manifest.releaseStage}\`。仓库中的 Core 版本为 \`${core.version}\`，DataGrid 版本为 \`${manifest.dataGrid.version}\`；API 仍处于 1.0 之前，请固定版本后再使用。片段中的 \`since\` 描述目标 1.0 版本线，不代表已经发布稳定版。

Core 包：\`${core.package}\` ${core.version}。DataGrid：\`@xui/data-grid\` ${manifest.dataGrid.version}（beta）。

## 安装

\`\`\`bash
pnpm add ${core.package} @xui/theme
\`\`\`

需要虚拟化网格时单独安装 \`@xui/data-grid\`；它是独立的 0.x 包。

## CSS 引入顺序

先引入主题，再引入 Core 样式，然后引入 DataGrid 样式，最后是可选的 Tailwind 桥接层：

\`\`\`css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
@import "@xui/tailwind";
\`\`\`

Tailwind 是可选项，Core 运行时不依赖 Tailwind。

## 主题与密度

把 \`data-xui-theme\` 设为 \`trading-dark\`、\`trading-light\` 或应用自定义主题。把 \`data-xui-density\` 设为 \`compact\`、\`default\` 或 \`comfortable\`。两个属性都会继承，因此可以只作用于某个子树。

## 组合方式（仅 render）

需要替换渲染元素或与路由链接组合时，组件接受 \`render\` 元素。XUI 不提供克隆子节点的组合属性。

## 状态词汇

\`open\`、\`value\`、\`checked\`、\`pressed\`、\`invalid\`、\`disabled\`、\`readOnly\` 和 \`loading\` 在所有组件中含义一致。受控属性分别配合 \`onOpenChange\`、\`onValueChange\`、\`onCheckedChange\`、\`onPressedChange\` 或原生 \`onChange\`。

## 服务端组件与复合命名空间

复合组件族是服务端安全的命名空间。可以从包根导入整个命名空间，也可以从子路径导入具名部件：

\`\`\`tsx
import { Dialog } from '@xui/react'
import { Dialog as DialogPart } from '@xui/react/dialog'
\`\`\`

不要为了修复打包问题而随意添加 client 指令。只有自身持有浏览器状态的组件才是客户端组件。

## DataGrid（独立的 0.x 包）

DataGrid 不是增强版 Table。它拥有自己的滚动视口，必须通过 \`getRowId\` 提供稳定行标识，使用固定行高，并且仍是 beta。Table 是不做虚拟化的语义化 HTML 表格。

## 组件

| 名称 | 导入 | 简介 | 文档 |
| --- | --- | --- | --- |
${rows}

## 快速开始示例

每个代码块是该组件第一个经过测试的示例。展开后的片段还包含全部属性、原生属性、类型结构和所有示例源码：

${examples}

## 常见陷阱

- 没有克隆子节点的组合属性，请使用 \`render\`。
- 公开类型中不出现第三方引擎属性，请使用 \`side\`、\`distance\`、\`align\` 等 XUI 名称。
- Core 不要求 Tailwind。
- 引入顺序是主题、Core 样式、DataGrid 样式，最后是可选 Tailwind 桥接层。
- 复合命名空间是服务端安全的；只有有状态的叶子组件需要客户端边界。
- DataGrid 不是 Table。
- XUI 没有 Workspace 或停靠 API。
- 布局持久化属于应用职责，XUI 不保存布局。
- \`Field.Root required\` 会把原生 \`required\` 传给控件。如果用 \`invalid\` 和 \`Field.Error\` 实现 XUI 校验，请在表单上设置 \`noValidate\`，否则浏览器会在 \`onSubmit\` 之前阻止提交。
- 在 Field 中，\`invalid\` 是你维护的校验状态；\`hasError\` 告诉客户端组合逻辑存在 \`Field.Error\` 子元素；只有 \`invalid\` 为 true 时 \`Field.Error\` 才会渲染。
- 服务端组件向 Field 组合子元素时，请显式传入 \`hasDescription\` 和 \`hasError\`，因为客户端无法检查服务端渲染的子元素。
- DataGrid 的选择模式是 \`none\`、\`single\` 和 \`multiple\`。行标识始终来自 \`getRowId\`；0.x 中 \`rowHeight\` 固定；实时数据由应用自己的 store 提供。
- DataGrid 键盘：方向键移动一个单元格，Home/End 在当前行内移动，启用选择后按 Space 切换行选择。
- 在 Dialog、Drawer 或 AlertDialog 内打开的浮层会自动挂载到该模态内容中，不需要额外的 portal 容器或主题包裹。

## 机器可读清单

- \`/components.json\` 是生成的清单，包含属性、联合类型、类名、数据属性、CSS 变量和示例。
- \`/docs/components/<slug>.md\` 是每个组件发布的中文 Markdown 片段；\`/docs/components/en/<slug>.md\` 是英文片段。

## 组件片段

每个片段都是自包含的：frontmatter、渲染后的属性表、原生属性、类型结构、无障碍说明、主题钩子和围栏代码示例。

${fragments}
`
  }

  return `# XUI

> XUI is a React component library for dense desktop interfaces. This file is generated from the built package and the component fragments.

Generated by \`scripts/docs/build.mjs\`. Source hash: \`${manifest.sourceHash}\`.

Release stage: \`${manifest.releaseStage}\`. The packages in this repository report \`${core.version}\` for Core and \`${manifest.dataGrid.version}\` for DataGrid; treat the API as pre-1.0 and pin versions. The stable-looking \`since\` values in fragments describe the target 1.0 release line, not a published stable version.

Core package: \`${core.package}\` ${core.version}. DataGrid: \`@xui/data-grid\` ${manifest.dataGrid.version} (beta).

## Install

\`\`\`bash
pnpm add ${core.package} @xui/theme
\`\`\`

Add \`@xui/data-grid\` separately when you need the virtualized grid. It is a separate 0.x package.

## CSS order

Import the theme first, then Core styles, then DataGrid styles, then the optional Tailwind bridge:

\`\`\`css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
@import "@xui/tailwind";
\`\`\`

Tailwind is optional. Core has no Tailwind runtime requirement.

## Theme and density

Set \`data-xui-theme\` to \`trading-dark\`, \`trading-light\`, or an application theme. Set \`data-xui-density\` to \`compact\`, \`default\`, or \`comfortable\`. Both attributes are inherited, so they can scope a subtree.

## Composition (render only)

Components accept a \`render\` element when you need to change the rendered element or compose with a router link. There is no child-cloning composition prop.

## State vocabulary

\`open\`, \`value\`, \`checked\`, \`pressed\`, \`invalid\`, \`disabled\`, \`readOnly\`, and \`loading\` mean the same thing across components. Controlled props pair with \`onOpenChange\`, \`onValueChange\`, \`onCheckedChange\`, \`onPressedChange\`, or native \`onChange\`.

## Server Components and compound namespaces

Compound families are server-safe namespaces. Import the namespace from the package root, or a named part from its subpath:

\`\`\`tsx
import { Dialog } from '@xui/react'
import { Dialog as DialogPart } from '@xui/react/dialog'
\`\`\`

Do not add a client directive to repair packaging. Only components that own browser state are Client Components.

## DataGrid (separate 0.x package)

DataGrid is not an advanced Table. It owns its scroll viewport, requires stable row identity through \`getRowId\`, uses a fixed row height, and is beta. Table is the semantic HTML table with no virtualization.

## Components

| name | import | summary | docs |
| --- | --- | --- | --- |
${rows}

## Quick start examples

Each block is the first tested example for that component. The expanded fragment adds every prop, native prop, type shape, and all example sources:

${examples}

## Common pitfalls

- No child-cloning composition prop; use \`render\`.
- No third-party engine props in public types; use XUI names such as \`side\`, \`distance\`, and \`align\`.
- Core does not require Tailwind.
- Import order is theme, Core styles, DataGrid styles, then the optional Tailwind bridge.
- Compound namespaces are server-safe; only stateful leaves need a client boundary.
- DataGrid is not Table.
- There are no Workspace or docking APIs.
- Layout persistence belongs to the application; XUI does not store layouts.
- \`Field.Root required\` propagates the native \`required\` attribute to the control. If you render XUI validation with \`invalid\` and \`Field.Error\`, set \`noValidate\` on the form or the browser will block \`onSubmit\` before your handler runs.
- In Field, \`invalid\` is the validation state you own, \`hasError\` tells the client composition that a \`Field.Error\` child exists, and \`Field.Error\` renders only when \`invalid\` is true.
- When a Server Component composes children into Field, pass \`hasDescription\` and \`hasError\` explicitly; the client cannot inspect server-rendered children.
- DataGrid selection modes are \`none\`, \`single\`, and \`multiple\`. Row identity always comes from \`getRowId\`; \`rowHeight\` is fixed in 0.x; realtime data is an application-owned store.
- DataGrid keyboard: arrow keys move one cell, Home/End move within a row, Space toggles row selection when selection is enabled.
- Floating overlays opened inside Dialog, Drawer, or AlertDialog portal into that modal's content; no extra portal container or theme wrapper is needed.

## Machine-readable manifest

- \`/components.json\` is the generated manifest with props, unions, classes, data attributes, CSS variables, and examples.
- \`/docs/components/en/<slug>.md\` is the published English Markdown fragment for each component.

## Component fragments

Each fragment is self-contained: frontmatter, rendered props tables, native props, type shapes, accessibility notes, theming hooks, and fenced example sources.

${fragments}
`
}

function writeOutputs(files) {
  for (const [relative, content] of Object.entries(files)) {
    const absolute = path.join(repoRoot, relative)
    mkdirSync(path.dirname(absolute), { recursive: true })
    writeFileSync(absolute, content, 'utf8')
  }
}

function checkOutputs(files) {
  const differences = []
  for (const [relative, content] of Object.entries(files)) {
    const absolute = path.join(repoRoot, relative)
    const current = existsSync(absolute) ? readFileSync(absolute, 'utf8') : null
    if (current !== content) differences.push({ relative, current, expected: content })
  }
  if (differences.length === 0) return true
  for (const difference of differences) {
    process.stderr.write(`\n--- ${difference.relative} (committed)\n+++ ${difference.relative} (generated)\n`)
    if (difference.current === null) {
      process.stderr.write('(missing committed artifact)\n')
      continue
    }
    const currentLines = difference.current.split('\n')
    const expectedLines = difference.expected.split('\n')
    const length = Math.max(currentLines.length, expectedLines.length)
    for (let index = 0; index < length; index += 1) {
      if (currentLines[index] !== expectedLines[index]) {
        process.stderr.write(`@@ line ${index + 1} @@\n`)
        process.stderr.write(`- ${currentLines[index] ?? ''}\n`)
        process.stderr.write(`+ ${expectedLines[index] ?? ''}\n`)
        break
      }
    }
  }
  process.stderr.write(
    '\nGenerated docs artifacts are stale. Run `pnpm docs:build` and commit the regenerated files.\n',
  )
  return false
}

const invokedDirectly = process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  const { errors, files } = computeArtifacts()
  if (errors.length > 0) {
    for (const error of errors) process.stderr.write(`docs: ${error}\n`)
    process.exit(1)
  }
  if (process.argv.includes('--check')) {
    if (!checkOutputs(files)) process.exit(1)
    process.stdout.write('docs artifacts are up to date\n')
  } else {
    writeOutputs(files)
    process.stdout.write(`wrote ${Object.keys(files).length} docs artifacts\n`)
  }
}
