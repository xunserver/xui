#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import {
  parseFragment,
  validateFragment,
} from './frontmatter.mjs'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
export const repoRoot = path.resolve(scriptDirectory, '../..')
const docsRoot = path.join(repoRoot, 'docs')
const fragmentsDirectory = path.join(docsRoot, 'components')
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

const read = (relativePath) => readFileSync(path.join(repoRoot, relativePath), 'utf8')
const readJson = (relativePath) => JSON.parse(read(relativePath))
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
    const alias = aliases.get(node.typeName.text)
    if (alias !== undefined) {
      return renderType(alias, source, aliases, depth + 1)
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
        typeAliases.set(node.name.text, { file: relative, typeNode: node.type, sourceFile })
        aliases.set(node.name.text, node.type)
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
          own.push({
            name,
            type,
            optional: member.questionToken !== undefined,
            signature: ts.isMethodSignature(member),
          })
        }
        interfaces.set(node.name.text, { name: node.name.text, file: relative, props: own })
      }
      ts.forEachChild(node, visit)
    }
    visit(sourceFile)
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

function loadFragments() {
  if (!existsSync(fragmentsDirectory)) return []
  const files = readdirSync(fragmentsDirectory)
    .filter((name) => name.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b))
  return files.map((name) => {
    const absolute = path.join(fragmentsDirectory, name)
    const text = readFileSync(absolute, 'utf8')
    const parsed = parseFragment(text)
    return {
      file: posix(path.relative(repoRoot, absolute)),
      text,
      frontmatter: parsed.frontmatter,
      body: parsed.body,
      parseError: parsed.error,
    }
  })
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

export function computeArtifacts() {
  const fragments = loadFragments()
  const declarations = loadDeclarations()
  const styles = classCorpus()
  const sources = sourceCorpus()
  const cssVariables = parseCssVariables(styles)
  const examples = exampleFiles()

  const errors = []
  const fragmentSlugs = new Set()
  for (const fragment of fragments) {
    if (fragment.parseError !== null) {
      errors.push(`${fragment.file}: ${fragment.parseError}`)
      continue
    }
    const frontmatter = fragment.frontmatter
    if (typeof frontmatter.slug === 'string') fragmentSlugs.add(frontmatter.slug)
  }

  const components = []
  for (const fragment of fragments) {
    if (fragment.parseError !== null) continue
    const frontmatter = fragment.frontmatter
    const slug = frontmatter.slug
    const missingExampleFiles = examples.filter((file) => file.includes(`/examples/${slug}/`))
    const fragmentErrors = validateFragment(frontmatter, fragment.body, {
      interfaceExists: (name) => declarations.interfaces.has(name),
      fileExists: (relative) => existsSync(path.join(repoRoot, relative)),
      relatedExists: (related) => fragmentSlugs.has(related),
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

    const parts = (frontmatter.parts ?? []).map((part) => {
      const declaration = declarations.interfaces.get(part.props)
      const props = (declaration?.props ?? []).map((prop) => {
        const defaultValue = frontmatter.propDefaults?.[prop.name]
        return {
          name: prop.name,
          type: prop.type,
          optional: prop.optional,
          ...(defaultValue === undefined ? {} : { default: defaultValue }),
        }
      })
      return {
        name: part.name,
        propsType: part.props,
        element: part.element,
        props,
      }
    })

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
    const imports =
      packageName === '@xui/data-grid'
        ? ['@xui/data-grid']
        : sortStrings(['@xui/react', frontmatter.importPath])

    components.push({
      name: frontmatter.name,
      slug,
      category: frontmatter.category,
      package: packageName,
      importPath: frontmatter.importPath,
      imports,
      stability: frontmatter.stability,
      since: frontmatter.since,
      summary: frontmatter.summary,
      parts,
      props,
      variants,
      sizes,
      classes: sortStrings(frontmatter.theming?.classes ?? []),
      dataAttributes: sortStrings(frontmatter.theming?.dataAttributes ?? []),
      cssVariables: sortStrings(frontmatter.theming?.cssVariables ?? []),
      keyboard: frontmatter.a11y?.keyboard ?? [],
      a11yNotes: frontmatter.a11y?.notes ?? [],
      examples: (frontmatter.examples ?? [])
        .map((example) => ({
          id: example.id,
          path: `docs/components/examples/${slug}/${example.id}.tsx`,
        }))
        .sort((a, b) => a.id.localeCompare(b.id)),
      related: sortStrings(frontmatter.related ?? []),
      docs: `/components/${slug}/`,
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
    if (component.package === '@xui/react' && component.slug !== 'visually-hidden' && !subpaths.includes(component.slug)) {
      errors.push(`docs fragment ${component.slug} does not map to a public subpath`)
    }
    if (component.package === '@xui/react' && component.slug === 'visually-hidden') continue
    if (component.package !== '@xui/react' && component.package !== '@xui/data-grid') {
      errors.push(`docs fragment ${component.slug} points at an unknown package ${component.package}`)
    }
  }

  const manifestText = `${JSON.stringify(
    {
      schemaVersion: 1,
      sourceHash: 'sha256:placeholder',
      generatedBy: 'scripts/docs/build.mjs',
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
  for (const fragment of fragments) inputs.push([fragment.file, fragment.text])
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
  ]) {
    inputs.push([file, read(file)])
  }
  inputs.sort((a, b) => a[0].localeCompare(b[0]))
  const hash = sourceHash(inputs)
  const manifest = JSON.parse(manifestText)
  manifest.sourceHash = hash
  const manifestOutput = `${JSON.stringify(manifest, null, 2)}\n`

  const llms = renderLlms(manifest)
  const registry = renderRegistry(components, examples)
  const llmsModule = `// Generated by scripts/docs/build.mjs. Do not edit.\nexport const llmsText = ${JSON.stringify(llms)}\n`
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

  return {
    errors: [...new Set(errors)].sort((a, b) => a.localeCompare(b)),
    files: {
      'apps/docs/public/components.json': manifestOutput,
      'apps/docs/public/llms.txt': llms,
      'apps/docs/src/generated/examples.tsx': registry,
      'apps/docs/src/generated/manifest.json': manifestOutput,
      'apps/docs/src/generated/llms.ts': llmsModule,
      'apps/docs/src/generated/routes.ts': routeModule,
    },
    manifest,
  }
}

function renderRoutes(components) {
  const routes = ['/', '/components/']
  for (const component of components) routes.push(`/components/${component.slug}/`)
  routes.push('/guides/installation/', '/guides/theming/', '/guides/ai/', '/guides/data-grid/')
  return routes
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

function renderLlms(manifest) {
  const core = manifest.core
  const rows = manifest.components
    .map(
      (component) =>
        `| ${component.name} | \`${component.importPath}\` | ${component.summary} | ${component.docs} |`,
    )
    .join('\n')
  return `# XUI

> XUI is a React component library for dense desktop interfaces. This file is generated from the built package and the component fragments.

Generated by \`scripts/docs/build.mjs\`. Source hash: \`${manifest.sourceHash}\`.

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

## Common pitfalls

- No child-cloning composition prop; use \`render\`.
- No third-party engine props in public types; use XUI names such as \`side\`, \`distance\`, and \`align\`.
- Core does not require Tailwind.
- Import order is theme, Core styles, DataGrid styles, then the optional Tailwind bridge.
- Compound namespaces are server-safe; only stateful leaves need a client boundary.
- DataGrid is not Table.
- There are no Workspace or docking APIs.
- Layout persistence belongs to the application; XUI does not store layouts.

## Machine-readable manifest

- \`/components.json\` is the generated manifest with props, unions, classes, data attributes, CSS variables, and examples.
- \`/docs/components/<slug>.md\` is the published Markdown fragment for each component.

## Component fragments

${manifest.components
  .map((component) => `- [${component.name}](/docs/components/${component.slug}.md)`)
  .join('\n')}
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
