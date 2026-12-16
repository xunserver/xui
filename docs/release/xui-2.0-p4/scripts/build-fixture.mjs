#!/usr/bin/env node
import { createRequire } from 'node:module'
import { cpSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createHash } from 'node:crypto'

const workspace = resolve(process.argv[2] ?? process.cwd())
const fixtureSource = resolve(process.argv[3] ?? join(workspace, '..', 'fixture-source'))
const outDir = resolve(process.argv[4] ?? join(fixtureSource, '..', 'fixture-dist'))
if (!process.argv[2]) throw new Error('usage: build-fixture.mjs <workspaceRoot> <fixtureSourceDir> <outDir>')
const require = createRequire(join(workspace, 'package.json'))
const esbuild = require('esbuild')
mkdirSync(outDir, { recursive: true })
await esbuild.build({
  entryPoints: [join(fixtureSource, 'src/main.tsx')],
  bundle: true,
  outdir: outDir,
  entryNames: 'main',
  jsx: 'automatic',
  target: 'chrome120',
  format: 'esm',
  minify: false,
  sourcemap: false,
  logLevel: 'info',
  define: { 'process.env.NODE_ENV': '"production"' },
  nodePaths: [join(workspace, 'node_modules')],
  loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' },
  assetNames: 'assets/[name]-[hash]',
})
cpSync(join(fixtureSource, 'index.html'), join(outDir, 'index.html'))
const files = ['index.html', 'main.js', 'main.css']
const manifest = {
  builtAt: new Date().toISOString(),
  workspace,
  fixtureSource,
  outDir,
  imports: ['@xunserver/xui/theme/tokens.css', '@xunserver/xui/theme/trading-dark.css', '@xunserver/xui/theme/trading-light.css', '@xunserver/xui/styles.css', '@xunserver/xui/data-grid/styles.css', '@xunserver/xui/data-grid'],
  files: Object.fromEntries(files.map((file) => {
    const buffer = readFileSync(join(outDir, file))
    return [file, { bytes: buffer.byteLength, sha256: createHash('sha256').update(buffer).digest('hex') }]
  })),
}
writeFileSync(join(outDir, 'build-manifest.json'), JSON.stringify(manifest, null, 2))
console.log(JSON.stringify(manifest, null, 2))
