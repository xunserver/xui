#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
export const repoRoot = path.resolve(scriptDirectory, '../..')
const contractsDirectory = path.join(repoRoot, 'tests/contracts')

const read = (relative) => readFileSync(path.join(repoRoot, relative), 'utf8')
const readJson = (relative) => JSON.parse(read(relative))
const sortObject = (value) =>
  Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
const sortUnique = (values) => [...new Set(values)].sort((a, b) => a.localeCompare(b))

function walk(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

function declarationClosure(entry) {
  const seen = new Set()
  const sources = []
  const visit = (file) => {
    if (!file.endsWith('.d.ts') || seen.has(file) || !existsSync(file)) return
    seen.add(file)
    const source = readFileSync(file, 'utf8')
    sources.push(file)
    for (const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
      const candidate = path.resolve(path.dirname(file), match[1])
      visit(candidate.replace(/\.js$/, '.d.ts'))
    }
  }
  visit(entry)
  return sources
}

function declarationExports(file) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const names = []
  const addBinding = (name) => {
    if (ts.isIdentifier(name)) names.push(name.text)
  }
  for (const statement of source.statements) {
    if (ts.isExportDeclaration(statement) && statement.exportClause !== undefined) {
      if (ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) names.push(element.name.text)
      }
    }
    if (ts.canHaveModifiers(statement)) {
      const exported = ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
      if (exported) {
        if (
          (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement) || ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement) || ts.isEnumDeclaration(statement)) &&
          statement.name !== undefined
        ) {
          names.push(statement.name.text)
        }
        if (ts.isVariableStatement(statement)) {
          for (const declaration of statement.declarationList.declarations) addBinding(declaration.name)
        }
      }
    }
  }
  return sortUnique(names)
}

function packageExports(packageName, packageDirectory) {
  const pkg = readJson(`${packageDirectory}/package.json`)
  if (packageName === '@xui/theme') {
    return {
      subpaths: Object.keys(pkg.exports)
        .filter((key) => key !== './package.json')
        .sort((a, b) => a.localeCompare(b)),
    }
  }
  const fileFor = (key) => {
    if (key === '.') return `${packageDirectory}/dist/index.d.ts`
    const name = key.replace(/^\.\//, '')
    const direct = `${packageDirectory}/dist/${name}/index.d.ts`
    return existsSync(path.join(repoRoot, direct)) ? direct : null
  }
  const entries = {}
  const subpaths = {}
  for (const key of Object.keys(pkg.exports)) {
    if (key === './package.json' || key.endsWith('.css')) continue
    const file = fileFor(key)
    if (file === null) continue
    const names = declarationExports(path.join(repoRoot, file))
    if (key === '.') entries.root = names
    else subpaths[key] = names
  }
  const result = {}
  if (entries.root !== undefined) result.root = entries.root
  if (Object.keys(subpaths).length > 0) result.subpaths = sortObject(subpaths)
  return result
}

function exportedProps(publicNames) {
  const fields = {}
  const aliases = new Map()
  const files = [
    ...declarationClosure(path.join(repoRoot, 'packages/react/dist/index.d.ts')),
    ...declarationClosure(path.join(repoRoot, 'packages/data-grid/dist/index.d.ts')),
  ].filter((file) => !file.includes(`${path.sep}dist${path.sep}internal${path.sep}`))
  for (const file of files) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
    for (const statement of source.statements) {
      if (ts.isTypeAliasDeclaration(statement) && statement.type !== undefined) {
        aliases.set(statement.name.text, statement.type)
      }
    }
  }
  const unionOf = (type) => {
    if (type === undefined) return null
    if (ts.isParenthesizedTypeNode(type)) return unionOf(type.type)
    if (ts.isUnionTypeNode(type)) {
      const parts = type.types.filter(
        (part) => part.kind !== ts.SyntaxKind.UndefinedKeyword && part.kind !== ts.SyntaxKind.NullKeyword,
      )
      const values = parts.map((part) => {
        if (ts.isLiteralTypeNode(part) && ts.isStringLiteral(part.literal)) return part.literal.text
        if (ts.isTypeReferenceNode(part)) {
          const alias = aliases.get(part.typeName.getText())
          return alias === undefined ? null : unionOf(alias)
        }
        return null
      })
      if (values.some((value) => value === null)) return null
      return values.flat()
    }
    if (ts.isTypeReferenceNode(type)) {
      const alias = aliases.get(type.typeName.getText())
      return alias === undefined ? null : unionOf(alias)
    }
    return null
  }
  for (const file of files) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
    for (const statement of source.statements) {
      if (!ts.isInterfaceDeclaration(statement)) continue
      const interfaceName = statement.name.text
      if (!interfaceName.endsWith('Props') || !publicNames.has(interfaceName)) continue
      const keys = []
      const optional = []
      const unions = {}
      for (const member of statement.members) {
        if (!ts.isPropertySignature(member)) continue
        const name = member.name.getText(source)
        keys.push(name)
        if (member.questionToken !== undefined) optional.push(name)
        const union = unionOf(member.type)
        if (union !== null) unions[name] = union
      }
      fields[interfaceName] = {
        keys: sortUnique(keys),
        optional: sortUnique(optional),
        unions: sortObject(unions),
      }
    }
  }
  return sortObject(fields)
}

function cssVariables(files) {
  const variables = new Map()
  for (const relative of files) {
    const text = read(relative)
    for (const match of text.matchAll(/(--[A-Za-z0-9-]+)\s*:\s*([^;}]+)/g)) {
      if (!variables.has(match[1])) variables.set(match[1], match[2].trim().replace(/\s+/g, ' '))
    }
  }
  return variables
}

function semanticTokens() {
  const base = cssVariables(['packages/theme/src/tokens.css'])
  const themes = {}
  for (const theme of ['trading-dark', 'trading-light']) {
    const values = new Map(base)
    for (const [name, value] of cssVariables([`packages/theme/src/${theme}.css`])) values.set(name, value)
    themes[theme] = sortObject(
      Object.fromEntries([...values].filter(([name]) => name.startsWith('--xui-'))),
    )
  }
  return themes
}

function cssContract() {
  const files = ['packages/react/dist/styles.css', 'packages/data-grid/dist/styles.css']
  const text = files.map((file) => read(file)).join('\n')
  const themeText = ['packages/theme/src/tokens.css', 'packages/theme/src/trading-dark.css', 'packages/theme/src/trading-light.css']
    .map((file) => read(file))
    .join('\n')
  return {
    classes: sortUnique([...text.matchAll(/\.(xui-[A-Za-z0-9-]+)/g)].map((match) => `.${match[1]}`)),
    dataAttributes: sortUnique([...text.matchAll(/(data-[A-Za-z0-9-]+)/g)].map((match) => match[1])),
    semanticVariables: sortUnique([...`${text}\n${themeText}`.matchAll(/(--xui-[A-Za-z0-9-]+)\s*:/g)].map((match) => match[1])),
    componentVariables: sortUnique([...text.matchAll(/(--(?!xui-)[A-Za-z0-9-]+)\s*:/g)].map((match) => match[1])),
  }
}

function visualContract() {
  const root = path.join(repoRoot, 'tests/visual/__screenshots__')
  if (!existsSync(root)) return { baselines: [] }
  const themes = new Set(['trading-dark', 'trading-light', 'company'])
  const parseName = (name) => {
    const parts = name.split('--')
    if (parts.length < 2) return null
    if (parts.length >= 4 && themes.has(parts[1])) {
      return { key: parts.slice(0, 3).join('--'), state: parts.slice(3).join('--') }
    }
    return { key: parts.slice(0, -1).join('--'), state: parts[parts.length - 1] ?? '' }
  }
  const baselines = walk(root)
    .filter((file) => file.endsWith('.png'))
    .flatMap((file) => {
      const project = path.basename(path.dirname(file))
      const parsed = parseName(path.basename(file, '.png'))
      if (parsed === null) return []
      return [{
        project,
        key: parsed.key,
        state: parsed.state,
        sha256: createHash('sha256').update(readFileSync(file)).digest('hex'),
      }]
    })
    .sort((a, b) => `${a.project}/${a.key}/${a.state}`.localeCompare(`${b.project}/${b.key}/${b.state}`))
  return { count: baselines.length, baselines }
}

function behaviorContract() {
  const manifest = readJson('apps/docs/public/components.json')
  const rows = manifest.components.map((component) => {
    const defaults =
      component.propDefaults === undefined || Object.keys(component.propDefaults).length === 0
        ? '—'
        : Object.entries(component.propDefaults)
            .map(([key, value]) => `${key}=${value}`)
            .join(', ')
    const keyboard =
      component.a11y?.keyboard?.join(' ') ||
      (component.slug === 'data-grid'
        ? 'Arrow keys move one cell; Home/End within a row; Space toggles selection.'
        : 'See the component browser tests.')
    const lock =
      component.slug === 'data-grid'
        ? 'tests/browser/data-grid.spec.ts'
        : ['dialog', 'alert-dialog', 'dropdown-menu', 'context-menu', 'select', 'combobox', 'tabs', 'resizable'].includes(component.slug)
          ? 'tests/browser/phase-8-a11y.spec.ts'
          : 'tests/browser/visual.spec.ts'
    return `| ${component.name} | ${defaults} | ${keyboard.replace(/\|/g, '\\|')} | ${lock}, tests/architecture/phase-11-contract.test.ts |`
  })
  return `# Frozen behavior defaults and keyboard contracts\n\nGenerated by scripts/contracts/snapshot.mjs. Every row names the test that locks it.\n\n| Component | Defaults | Keyboard | Locked by |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n`
}

export function computeContracts() {
  const manifest = readJson('apps/docs/public/components.json')
  const reactExports = packageExports('@xui/react', 'packages/react')
  const dataGridExports = packageExports('@xui/data-grid', 'packages/data-grid')
  const themeExports = packageExports('@xui/theme', 'packages/theme')
  const tailwindPackage = readJson('packages/tailwind/package.json')
  const tailwindExports = {
    subpaths: Object.keys(tailwindPackage.exports).sort((a, b) => a.localeCompare(b)),
  }
  const errors = []
  const publicNames = new Set()
  for (const pkg of [reactExports, dataGridExports]) {
    for (const name of pkg.root ?? []) publicNames.add(name)
    for (const names of Object.values(pkg.subpaths ?? {})) {
      if (Array.isArray(names)) for (const name of names) publicNames.add(name)
    }
  }
  const publicReact = Object.keys(reactExports.subpaths).map((key) => `@xui/react/${key.slice(2)}`)
  const manifestPaths = new Set(manifest.components.map((component) => component.importPath))
  for (const importPath of publicReact) {
    if (!manifestPaths.has(importPath)) errors.push(`manifest is missing ${importPath}`)
  }
  if (!manifestPaths.has('@xui/data-grid')) errors.push('manifest is missing @xui/data-grid')
  if (manifest.components.length !== 46) errors.push(`manifest has ${manifest.components.length} components, expected 46`)
  for (const component of manifest.components) {
    const ok =
      component.package === '@xui/data-grid'
        ? component.importPath === '@xui/data-grid'
        : publicReact.includes(component.importPath)
    if (!ok) errors.push(`${component.slug}: ${component.importPath} is not a public export`)
  }

  const exportsSnapshot = {
    schemaVersion: 1,
    packages: sortObject({
      '@xui/react': reactExports,
      '@xui/theme': themeExports,
      '@xui/tailwind': tailwindExports,
      '@xui/data-grid': dataGridExports,
    }),
  }
  const css = cssContract()
  const contracts = {
    'frozen-exports.json': `${JSON.stringify(exportsSnapshot, null, 2)}\n`,
    'frozen-props.json': `${JSON.stringify({ schemaVersion: 1, interfaces: exportedProps(publicNames) }, null, 2)}\n`,
    'frozen-tokens.json': `${JSON.stringify({ schemaVersion: 1, themes: semanticTokens() }, null, 2)}\n`,
    'frozen-css.json': `${JSON.stringify({ schemaVersion: 1, ...css }, null, 2)}\n`,
    'frozen-data-grid.json': `${JSON.stringify(
      { schemaVersion: 1, beta: true, exports: dataGridExports, props: exportedProps(publicNames)['DataGridProps'] ?? null },
      null,
      2,
    )}\n`,
    'frozen-visual.json': `${JSON.stringify({ schemaVersion: 1, ...visualContract() }, null, 2)}\n`,
    'frozen-behavior.md': behaviorContract(),
  }
  return { contracts, errors }
}

export function writeContracts(targetDirectory = contractsDirectory) {
  const { contracts, errors } = computeContracts()
  if (errors.length > 0) {
    for (const error of errors) console.error(`contracts: ${error}`)
    process.exitCode = 1
    return errors
  }
  mkdirSync(targetDirectory, { recursive: true })
  for (const [name, content] of Object.entries(contracts)) {
    writeFileSync(path.join(targetDirectory, name), content)
  }
  return []
}

const command = process.argv[2]
if (command === '--check' || command === '--update') {
  if (command === '--update') {
    const errors = writeContracts()
    if (errors.length === 0) console.log('contracts updated')
  } else {
    const { contracts, errors } = computeContracts()
    if (errors.length > 0) {
      for (const error of errors) console.error(`contracts: ${error}`)
      process.exit(1)
    }
    const directory = path.join(tmpdir(), `xui-contracts-${process.pid}`)
    mkdirSync(directory, { recursive: true })
    const drift = []
    for (const [name, content] of Object.entries(contracts)) {
      const current = path.join(contractsDirectory, name)
      if (!existsSync(current) || readFileSync(current, 'utf8') !== content) drift.push(name)
      writeFileSync(path.join(directory, name), content)
    }
    if (drift.length > 0) {
      console.error(`contract drift: ${drift.join(', ')}`)
      console.error('If intentional, add a changeset and an ADR, then run `pnpm contracts:update`.')
      rmSync(directory, { recursive: true, force: true })
      process.exit(1)
    }
    rmSync(directory, { recursive: true, force: true })
    console.log('contracts are up to date')
  }
}
