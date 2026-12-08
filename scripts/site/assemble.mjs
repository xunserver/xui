#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const siteDist = path.join(root, 'site-dist')
const docsDist = path.join(root, 'apps/docs/dist')
const demoDist = path.join(root, 'examples/trading-terminal/dist')
const base = (process.env.XUI_SITE_BASE ?? '/').endsWith('/')
  ? (process.env.XUI_SITE_BASE ?? '/')
  : `${process.env.XUI_SITE_BASE}/`
const prefix = base === '/' ? '' : base.replace(/\/$/, '')

if (!existsSync(path.join(docsDist, 'index.html'))) throw new Error('docs build is missing')
if (!existsSync(path.join(demoDist, 'index.html'))) throw new Error('demo build is missing')

rmSync(siteDist, { recursive: true, force: true })
mkdirSync(siteDist, { recursive: true })
cpSync(docsDist, siteDist, { recursive: true })
cpSync(demoDist, path.join(siteDist, 'demo'), { recursive: true })

function rewriteLinks(source) {
  if (prefix === '') return source
  return source.replace(/\]\((\/[^)\s]+)\)/g, (match, href) =>
    href.startsWith(prefix) ? match : `](${prefix}${href})`,
  )
}

function rewriteStrings(value) {
  if (typeof value === 'string') {
    return value.startsWith('/') && !value.startsWith(prefix) ? `${prefix}${value}` : value
  }
  if (Array.isArray(value)) return value.map(rewriteStrings)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, rewriteStrings(entry)]))
  }
  return value
}

if (prefix !== '') {
  for (const name of ['llms.txt', 'llms-en.txt']) {
    const llmsPath = path.join(siteDist, name)
    writeFileSync(llmsPath, rewriteLinks(readFileSync(llmsPath, 'utf8')))
  }
  const manifestPath = path.join(siteDist, 'components.json')
  writeFileSync(manifestPath, `${JSON.stringify(rewriteStrings(JSON.parse(readFileSync(manifestPath, 'utf8'))), null, 2)}\n`)
  function rewriteMarkdown(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name)
      if (entry.isDirectory()) rewriteMarkdown(full)
      else if (entry.name.endsWith('.md')) writeFileSync(full, rewriteLinks(readFileSync(full, 'utf8')))
    }
  }
  rewriteMarkdown(path.join(siteDist, 'docs'))
}
const fallback = readFileSync(path.join(siteDist, 'index.html'), 'utf8').replace(
  '</head>',
  "<script>history.replaceState(null, '', '" + base + "' + location.search + location.hash)</script></head>",
)
writeFileSync(path.join(siteDist, '404.html'), fallback)
process.stdout.write('assembled site-dist (docs + demo + 404.html)\n')
