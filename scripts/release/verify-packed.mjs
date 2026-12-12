#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const artifacts = path.join(root, 'artifacts/release')
const consumer = path.join(artifacts, 'consumer')
const packageDirectory = path.join(root, 'packages/xui')
const packageName = '@xunserver/xui'

function run(command, args, options = {}) {
  execFileSync(command, args, {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' },
    ...options,
  })
}

rmSync(artifacts, { recursive: true, force: true })
mkdirSync(artifacts, { recursive: true })

const packed = execFileSync(
  'npm',
  ['pack', '--json', '--pack-destination', artifacts],
  { cwd: packageDirectory, encoding: 'utf8' },
)
const parsed = JSON.parse(packed)
const entry = Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0]
const tarball = path.join(artifacts, entry.filename)

// One tarball, one manifest, no internal package dependencies.
const listing = execFileSync('tar', ['-tzf', tarball], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
const manifests = listing.filter((name) => name.endsWith('package.json'))
if (manifests.length !== 1 || manifests[0] !== 'package/package.json') {
  throw new Error(`expected exactly one package.json in the tarball, found: ${manifests.join(', ')}`)
}
const packedManifest = JSON.parse(
  execFileSync('tar', ['-xOf', tarball, 'package/package.json'], { encoding: 'utf8' }),
)
if (packedManifest.name !== packageName) {
  throw new Error(`packed name is ${packedManifest.name}, expected ${packageName}`)
}
for (const [name, range] of Object.entries(packedManifest.dependencies ?? {})) {
  if (name.startsWith('@xunserver/') || name.startsWith('@xui/') || String(range).startsWith('workspace:')) {
    throw new Error(`packed manifest depends on an internal package: ${name}@${range}`)
  }
}
const workspaceManifest = JSON.parse(readFileSync(path.join(packageDirectory, 'package.json'), 'utf8'))
if (packedManifest.version !== workspaceManifest.version) {
  throw new Error('packed version does not match the workspace manifest')
}

cpSync(path.join(root, 'fixtures/release-consumer'), consumer, { recursive: true })
const packageJson = JSON.parse(readFileSync(path.join(consumer, 'package.json'), 'utf8'))
packageJson.dependencies[packageName] = `file:${path.relative(consumer, tarball)}`
for (const name of ['react', 'react-dom']) {
  packageJson.dependencies[name] = `file:${path.join(root, 'node_modules', name)}`
}
packageJson.devDependencies = {
  ...packageJson.devDependencies,
  '@tailwindcss/vite': '4.3.3',
  '@vitejs/plugin-react': '5.1.4',
  '@types/react': '19.2.18',
  '@types/react-dom': '19.2.7',
  tailwindcss: '4.3.3',
  typescript: '5.9.2',
  vite: '7.1.12',
}
writeFileSync(path.join(consumer, 'package.json'), `${JSON.stringify(packageJson, null, 2)}\n`)

const exportsMap = packedManifest.exports
const subpaths = Object.keys(exportsMap)
  .filter((key) => key.startsWith('./') && typeof exportsMap[key] === 'object' && key !== './package.json')
  .map((key) => key.slice(2))
const subpathImports = [
  `import * as Root from '${packageName}'`,
  ...subpaths.map(
    (subpath) => `import * as Subpath_${subpath.replaceAll('-', '_')} from '${packageName}/${subpath}'`,
  ),
  '',
  'void Root',
  ...subpaths.map((subpath) => `void Subpath_${subpath.replaceAll('-', '_')}`),
]
writeFileSync(path.join(consumer, 'src/subpaths.ts'), `${subpathImports.join('\n')}\n`)

run('npm', ['install', '--include=dev', '--no-audit', '--no-fund', '--ignore-scripts'], { cwd: consumer })
run(path.join(consumer, 'node_modules/.bin/tsc'), ['-p', path.join(consumer, 'tsconfig.json'), '--noEmit'])
run(path.join(consumer, 'node_modules/.bin/vite'), ['build', '--config', path.join(consumer, 'vite.config.ts')], {
  cwd: consumer,
})

// The optional Tailwind bridge must compile in a clean consumer too.
const builtCss = readdirSync(path.join(consumer, 'dist/assets'))
  .filter((name) => name.endsWith('.css'))
  .map((name) => readFileSync(path.join(consumer, 'dist/assets', name), 'utf8'))
  .join('\n')
for (const marker of ['.bg-x-surface', '.text-x-foreground']) {
  if (!builtCss.includes(marker)) {
    throw new Error(`Tailwind bridge utility ${marker} missing from the clean consumer build`)
  }
}

run('node', [path.join(consumer, 'ssr.mjs')], { cwd: consumer })

// Every documented CSS/JS subpath must resolve through the package exports,
// including the optional Tailwind bridge.
run(
  process.execPath,
  [
    '--input-type=module',
    '-e',
    `const specifiers = ${JSON.stringify([
      packageName,
      `${packageName}/data-grid`,
      `${packageName}/styles.css`,
      `${packageName}/data-grid/styles.css`,
      `${packageName}/theme.css`,
      `${packageName}/theme/tokens.css`,
      `${packageName}/theme/trading-dark.css`,
      `${packageName}/theme/trading-light.css`,
      `${packageName}/tailwind`,
      `${packageName}/tailwind.css`,
    ])}
for (const specifier of specifiers) {
  const resolved = import.meta.resolve(specifier)
  if (!resolved.startsWith('file:')) throw new Error('unresolved subpath: ' + specifier)
}
console.log('subpaths resolved')`,
  ],
  { cwd: consumer },
)

run(path.join(root, 'node_modules/.bin/playwright'), ['test', '--config', 'playwright.release.config.ts'])

const installed = path.join(consumer, 'node_modules', packageName)
function declarationClosure(entryFile) {
  const seen = new Set()
  const text = []
  const visit = (file) => {
    if (!file.endsWith('.d.ts') || seen.has(file) || !existsSync(file)) return
    seen.add(file)
    const source = readFileSync(file, 'utf8')
    text.push(source)
    for (const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
      visit(path.resolve(path.dirname(file), match[1]).replace(/\.js$/, '.d.ts'))
    }
  }
  visit(entryFile)
  return { text: text.join('\n'), files: [...seen] }
}
const gridClosure = declarationClosure(path.join(installed, 'dist/data-grid/index.d.ts'))
if (!gridClosure.text.includes('DataGridHandle') || !gridClosure.text.includes('DataGridColumn')) {
  throw new Error('DataGridHandle/DataGridColumn missing from the /data-grid declaration closure')
}
const rootClosure = declarationClosure(path.join(installed, 'dist/index.d.ts'))
if (/@radix-ui|ariakit|@tanstack|react-resizable-panels/i.test(rootClosure.text)) {
  throw new Error('engine package leaked into the public declaration closure')
}
if (!existsSync(path.join(installed, 'dist/visually-hidden/index.d.ts'))) {
  throw new Error('visually-hidden subpath missing from the packed artifact')
}

function walkFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(prefix, entry.name)
    const full = path.join(directory, entry.name)
    return entry.isDirectory() ? walkFiles(full, relative) : [relative]
  })
}
for (const [key, target] of Object.entries(exportsMap)) {
  if (key.includes('internal') || key.includes('src')) {
    throw new Error(`package exports a private path: ${key}`)
  }
  for (const value of typeof target === 'string' ? [target] : Object.values(target)) {
    if (typeof value !== 'string') continue
    if (value.includes('/internal/') || value.includes('/src/')) {
      throw new Error(`export ${key} points at a private path: ${value}`)
    }
    if (!existsSync(path.join(installed, value))) {
      throw new Error(`export ${key} points at a missing file: ${value}`)
    }
  }
}
for (const file of walkFiles(installed)) {
  if (!file.endsWith('.map')) continue
  const map = JSON.parse(readFileSync(path.join(installed, file), 'utf8'))
  const mapDirectory = path.dirname(path.join(installed, file))
  for (const source of map.sources ?? []) {
    if (typeof source !== 'string' || source.startsWith('webpack://')) continue
    const resolved = path.resolve(mapDirectory, source.split('?')[0])
    if (!resolved.startsWith(installed) || !existsSync(resolved)) {
      throw new Error(`source map ${file} points outside the tarball: ${source}`)
    }
  }
}
for (const file of [
  'dist/styles.css',
  'dist/data-grid/styles.css',
  'dist/theme.css',
  'dist/theme/tokens.css',
  'dist/theme/trading-dark.css',
  'dist/theme/trading-light.css',
  'dist/tailwind/index.css',
  'dist/tailwind.css',
]) {
  if (!existsSync(path.join(installed, file))) throw new Error(`${file} missing from the packed artifact`)
}
console.log('verify:release passed')
