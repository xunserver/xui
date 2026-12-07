#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(scriptDirectory, '../..')
const docsApp = path.join(repoRoot, 'apps/docs')
const dist = path.join(docsApp, 'dist')
const ssrDirectory = path.join(docsApp, 'dist-ssr')
const publicDirectory = path.join(docsApp, 'public')

const manifest = JSON.parse(readFileSync(path.join(publicDirectory, 'components.json'), 'utf8'))
const routes = [
  '/',
  '/components/',
  ...manifest.components.map((component) => `/components/${component.slug}/`),
  '/guides/installation/',
  '/guides/theming/',
  '/guides/ai/',
  '/guides/data-grid/',
]

function assetPrefix(route) {
  const segments = route.split('/').filter((segment) => segment.length > 0)
  return segments.map(() => '../').join('')
}

function outputFile(route) {
  if (route === '/') return path.join(dist, 'index.html')
  return path.join(dist, route.replace(/^\//, ''), 'index.html')
}

function inject(template, route, html, title) {
  const prefix = assetPrefix(route)
  let document = template
    .replace('<title>XUI documentation</title>', `<title>${escapeHtml(title)}</title>`)
    .replaceAll('href="./assets/', `href="./${prefix}assets/`)
    .replaceAll('src="./assets/', `src="./${prefix}assets/`)
    .replaceAll('href="/assets/', `href="${prefix}assets/`)
    .replaceAll('src="/assets/', `src="${prefix}assets/`)
  if (!document.includes('<div id="root"></div>')) {
    throw new Error('dist/index.html is missing the #root placeholder')
  }
  document = document.replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
  return document
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function copyArtifacts() {
  mkdirSync(path.join(dist, 'docs/components'), { recursive: true })
  mkdirSync(path.join(dist, 'docs/examples'), { recursive: true })
  cpSync(path.join(publicDirectory, 'components.json'), path.join(dist, 'components.json'))
  cpSync(path.join(publicDirectory, 'llms.txt'), path.join(dist, 'llms.txt'))
  for (const name of readdirSync(path.join(repoRoot, 'docs/components')).sort()) {
    if (!name.endsWith('.md')) continue
    cpSync(path.join(repoRoot, 'docs/components', name), path.join(dist, 'docs/components', name))
  }
  cpSync(path.join(repoRoot, 'docs/components/examples'), path.join(dist, 'docs/examples'), {
    recursive: true,
  })
}

async function main() {
  const ssrEntry = path.join(ssrDirectory, 'entry-server.js')
  if (!existsSync(ssrEntry)) throw new Error(`missing SSR bundle: ${ssrEntry}`)
  if (!existsSync(path.join(dist, 'index.html'))) throw new Error('missing client build: apps/docs/dist/index.html')

  // The client build writes the template; keep a pristine copy before routes
  // overwrite index.html.
  const template = readFileSync(path.join(dist, 'index.html'), 'utf8')
  const { render, titleFor } = await import(pathToFileURL(ssrEntry).href)

  for (const route of routes) {
    const html = render(route)
    if (html.trim().length === 0) throw new Error(`route ${route} rendered an empty shell`)
    const document = inject(template, route, html, titleFor(route))
    const file = outputFile(route)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, document, 'utf8')
  }

  copyArtifacts()
  rmSync(ssrDirectory, { recursive: true, force: true })
  process.stdout.write(`prerendered ${routes.length} routes to apps/docs/dist\n`)
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error.message}\n`)
  process.exit(1)
})
