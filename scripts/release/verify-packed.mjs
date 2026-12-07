#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const artifacts = path.join(root, 'artifacts/release')
const consumer = path.join(artifacts, 'consumer')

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

const pack = (directory) => {
  const output = execFileSync('npm', ['pack', '--json', '--pack-destination', artifacts], {
    cwd: path.join(root, directory),
    encoding: 'utf8',
  })
  const parsed = JSON.parse(output)
  const entry = Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0]
  return path.join(artifacts, entry.filename)
}

const reactTarball = pack('packages/react')
const themeTarball = pack('packages/theme')
const tailwindTarball = pack('packages/tailwind')
const packedGrid = pack('packages/data-grid')
const gridTarball = path.join(artifacts, 'xui-data-grid-release.tgz')
const extracted = path.join(artifacts, 'grid-extract')
mkdirSync(extracted, { recursive: true })
run('tar', ['-xzf', packedGrid, '-C', extracted])
const gridPackage = JSON.parse(readFileSync(path.join(extracted, 'package/package.json'), 'utf8'))
gridPackage.dependencies['@xui/react'] = reactPackageVersion()
writeFileSync(path.join(extracted, 'package/package.json'), `${JSON.stringify(gridPackage, null, 2)}\n`)
run('tar', ['-czf', gridTarball, '-C', extracted, 'package'])
rmSync(packedGrid, { force: true })
rmSync(extracted, { recursive: true, force: true })

function reactPackageVersion() {
  return JSON.parse(readFileSync(path.join(root, 'packages/react/package.json'), 'utf8')).version
}

cpSync(path.join(root, 'fixtures/release-consumer'), consumer, { recursive: true })
const packageJson = JSON.parse(readFileSync(path.join(consumer, 'package.json'), 'utf8'))
for (const [name, tarball] of Object.entries({
  '@xui/react': reactTarball,
  '@xui/theme': themeTarball,
  '@xui/tailwind': tailwindTarball,
  '@xui/data-grid': gridTarball,
})) {
  packageJson.dependencies[name] = `file:${path.relative(consumer, tarball)}`
}
for (const name of ['react', 'react-dom']) {
  packageJson.dependencies[name] = `file:${path.join(root, 'node_modules', name)}`
}
packageJson.devDependencies = {
  ...packageJson.devDependencies,
  '@vitejs/plugin-react': '5.1.4',
  '@types/react': '19.2.18',
  '@types/react-dom': '19.2.7',
  typescript: '5.9.2',
  vite: '7.1.12',
}
writeFileSync(path.join(consumer, 'package.json'), `${JSON.stringify(packageJson, null, 2)}\n`)

const reactPackage = JSON.parse(readFileSync(path.join(root, 'packages/react/package.json'), 'utf8'))
const subpaths = Object.keys(reactPackage.exports)
  .filter((key) => key.startsWith('./') && !key.endsWith('.css') && key !== './package.json')
  .map((key) => key.slice(2))
const subpathImports = [
  ...subpaths.map(
    (subpath) => `import * as Subpath_${subpath.replaceAll('-', '_')} from '@xui/react/${subpath}'`,
  ),
  "import * as grid from '@xui/data-grid'",
  '',
  ...subpaths.map((subpath) => `void Subpath_${subpath.replaceAll('-', '_')}`),
  'void grid;',
]
writeFileSync(path.join(consumer, 'src/subpaths.ts'), `${subpathImports.join('\n')}\n`)

run('npm', ['install', '--include=dev', '--no-audit', '--no-fund', '--ignore-scripts'], { cwd: consumer })
run(path.join(consumer, 'node_modules/.bin/tsc'), ['-p', path.join(consumer, 'tsconfig.json'), '--noEmit'])
run(path.join(consumer, 'node_modules/.bin/vite'), ['build', '--config', path.join(consumer, 'vite.config.ts')], {
  cwd: consumer,
})
run('node', [path.join(consumer, 'ssr.mjs')], { cwd: consumer })
run(path.join(root, 'node_modules/.bin/playwright'), ['test', '--config', 'playwright.release.config.ts'])

const installed = path.join(consumer, 'node_modules/@xui')
function declarationClosure(entry) {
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
  visit(entry)
  return { text: text.join('\n'), files: [...seen] }
}
function entries(packageDirectory) {
  const pkg = JSON.parse(readFileSync(path.join(packageDirectory, 'package.json'), 'utf8'))
  const files = [path.join(packageDirectory, 'dist/index.d.ts')]
  for (const key of Object.keys(pkg.exports)) {
    if (key === './package.json' || key.endsWith('.css')) continue
    const name = key.replace(/^\.\//, '')
    files.push(path.join(packageDirectory, 'dist', name, 'index.d.ts'))
  }
  return files
}
const closureFiles = new Set()
const declarationText = []
for (const packageDirectory of [path.join(installed, 'react'), path.join(installed, 'data-grid')]) {
  for (const entry of entries(packageDirectory)) {
    const closure = declarationClosure(entry)
    declarationText.push(closure.text)
    for (const file of closure.files) closureFiles.add(file)
  }
}
const allDeclarations = declarationText.join('\n')
if (/@radix-ui|ariakit|@tanstack|react-resizable-panels/i.test(allDeclarations)) {
  throw new Error('engine package leaked into the public declaration closure')
}
if (!existsSync(path.join(installed, 'react/dist/visually-hidden/index.d.ts'))) {
  throw new Error('visually-hidden subpath missing from the packed artifact')
}
function walkFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(prefix, entry.name)
    const full = path.join(directory, entry.name)
    return entry.isDirectory() ? walkFiles(full, relative) : [relative]
  })
}
for (const packageName of ['react', 'data-grid']) {
  const packageDirectory = path.join(installed, packageName)
  const pkg = JSON.parse(readFileSync(path.join(packageDirectory, 'package.json'), 'utf8'))
  for (const [key, target] of Object.entries(pkg.exports)) {
    if (key.includes('internal') || key.includes('src')) {
      throw new Error(`${packageName} exports a private path: ${key}`)
    }
    for (const value of typeof target === 'string' ? [target] : Object.values(target)) {
      if (typeof value === 'string' && (value.includes('/internal/') || value.includes('/src/'))) {
        throw new Error(`${packageName} export ${key} points at a private path: ${value}`)
      }
    }
  }
  for (const file of walkFiles(packageDirectory)) {
    if (!file.endsWith('.map')) continue
    const map = JSON.parse(readFileSync(path.join(packageDirectory, file), 'utf8'))
    const mapDirectory = path.dirname(path.join(packageDirectory, file))
    for (const source of map.sources ?? []) {
      if (typeof source !== 'string' || source.startsWith('webpack://')) continue
      const resolved = path.resolve(mapDirectory, source.split('?')[0])
      if (!resolved.startsWith(packageDirectory) || !existsSync(resolved)) {
        throw new Error(`${packageName} source map ${file} points outside the tarball: ${source}`)
      }
    }
  }
}
for (const file of [
  'theme/src/tokens.css',
  'theme/src/trading-dark.css',
  'theme/src/trading-light.css',
  'tailwind/src/index.css',
]) {
  if (!existsSync(path.join(consumer, 'node_modules/@xui', file))) {
    throw new Error(`${file} missing from the packed artifacts`)
  }
}
console.log('verify:release passed')
