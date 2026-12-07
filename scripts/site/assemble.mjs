#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const siteDist = path.join(root, 'site-dist')
const docsDist = path.join(root, 'apps/docs/dist')
const demoDist = path.join(root, 'examples/trading-terminal/dist')

if (!existsSync(path.join(docsDist, 'index.html'))) throw new Error('docs build is missing')
if (!existsSync(path.join(demoDist, 'index.html'))) throw new Error('demo build is missing')

rmSync(siteDist, { recursive: true, force: true })
mkdirSync(siteDist, { recursive: true })
cpSync(docsDist, siteDist, { recursive: true })
cpSync(demoDist, path.join(siteDist, 'demo'), { recursive: true })
const fallback = readFileSync(path.join(siteDist, 'index.html'), 'utf8').replace(
  '</head>',
  "<script>history.replaceState(null, '', '/xui/' + location.search + location.hash)</script></head>",
)
writeFileSync(path.join(siteDist, '404.html'), fallback)
process.stdout.write('assembled site-dist (docs + demo + 404.html)\n')
