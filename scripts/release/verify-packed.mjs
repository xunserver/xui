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
const declarationText = readdirSync(path.join(installed, 'react/dist'))
  .filter((entry) => entry.endsWith('.d.ts'))
  .map((entry) => readFileSync(path.join(installed, 'react/dist', entry), 'utf8'))
  .join('\n')
if (/@radix-ui|ariakit/i.test(declarationText)) {
  throw new Error('engine package leaked into @xui/react declarations')
}
if (!existsSync(path.join(installed, 'react/dist/visually-hidden/index.d.ts'))) {
  throw new Error('visually-hidden subpath missing from the packed artifact')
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
