#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const siteDist = path.join(root, 'site-dist')
const docsDist = path.join(root, 'apps/docs/dist')
const demoDist = path.join(root, 'examples/trading-terminal/dist')
const requestedBase = process.env.X_SITE_BASE ?? '/'
const base = requestedBase.endsWith('/') ? requestedBase : `${requestedBase}/`
const prefix = base === '/' ? '' : base.replace(/\/$/, '')

if (!existsSync(path.join(docsDist, 'index.html'))) throw new Error('docs build is missing')
if (!existsSync(path.join(demoDist, 'index.html'))) throw new Error('demo build is missing')

rmSync(siteDist, { recursive: true, force: true })
mkdirSync(siteDist, { recursive: true })
cpSync(docsDist, siteDist, { recursive: true })
cpSync(demoDist, path.join(siteDist, 'demo'), { recursive: true })

function hasBasePrefix(href) {
  if (prefix === '') return true
  const pathname = href.split(/[?#]/, 1)[0] ?? href
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

function withBase(href) {
  if (prefix === '' || hasBasePrefix(href)) return href
  return `${prefix}${href}`
}

function sitePath(pathname) {
  return `${prefix}${pathname.startsWith('/') ? pathname : `/${pathname}`}`
}

function rewriteLinks(source) {
  if (prefix === '') return source
  return source.replace(/\]\((\/[^)\s]+)\)/g, (match, href) =>
    hasBasePrefix(href) ? match : `](${withBase(href)})`,
  )
}

function rewriteStrings(value) {
  if (typeof value === 'string') {
    if (value.startsWith('/') && !value.startsWith('//')) return withBase(value)
    return value
  }
  if (Array.isArray(value)) return value.map(rewriteStrings)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).map((key) => [key, rewriteStrings(value[key])]))
  }
  return value
}

if (prefix !== '') {
  for (const name of ['llms.txt', 'llms-en.txt']) {
    const llmsPath = path.join(siteDist, name)
    writeFileSync(llmsPath, rewriteLinks(readFileSync(llmsPath, 'utf8')))
  }
  const manifestPath = path.join(siteDist, 'components.json')
  writeFileSync(
    manifestPath,
    `${JSON.stringify(rewriteStrings(JSON.parse(readFileSync(manifestPath, 'utf8'))), null, 2)}\n`,
  )
  function rewriteMarkdown(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name)
      if (entry.isDirectory()) rewriteMarkdown(full)
      else if (entry.name.endsWith('.md')) {
        writeFileSync(full, rewriteLinks(readFileSync(full, 'utf8')))
      }
    }
  }
  rewriteMarkdown(path.join(siteDist, 'docs'))
}

function assetUrl(value) {
  if (/^(https?:)?\/\//.test(value) || value.startsWith('data:')) return value
  if (prefix === '') {
    if (value.startsWith('/')) return value
    return `/${value.replace(/^\.\//, '')}`
  }
  if (value.startsWith(`${prefix}/`)) return value
  if (value.startsWith('/')) return `${prefix}${value}`
  return `${prefix}/${value.replace(/^\.\//, '')}`
}

function normalizeAssetTag(tag) {
  return tag.replace(/\b(src|href)="([^"]*)"/g, (_match, attribute, value) => {
    return `${attribute}="${assetUrl(value)}"`
  })
}

const docsIndexHtml = readFileSync(path.join(docsDist, 'index.html'), 'utf8')
const routeStylesScript =
  docsIndexHtml.match(/<script>window\.__docsRouteStyles=[\s\S]*?<\/script>/)?.[0] ?? ''
const assetTags = [
  ...docsIndexHtml.matchAll(/<link\b[^>]*\brel="(?:stylesheet|modulepreload)"[^>]*>/g),
  ...docsIndexHtml.matchAll(/<script\b[^>]*\btype="module"[^>]*><\/script>/g),
].map((match) => normalizeAssetTag(match[0]))

const languageScript = `(function () {
  try {
    var base = ${JSON.stringify(base)};
    var prefix = base === '/' ? '' : base.replace(/\\/$/, '');
    var pathname = location.pathname;
    if (prefix !== '') {
      if (pathname === prefix) pathname = '/';
      else if (pathname.indexOf(prefix + '/') === 0) pathname = pathname.slice(prefix.length);
    }
    var en = pathname === '/en' || pathname.indexOf('/en/') === 0;
    document.documentElement.lang = en ? 'en' : 'zh-CN';
    document.documentElement.dataset.xLang = en ? 'en' : 'zh';
  } catch (error) {
    // Keep the default document language when the path cannot be read.
  }
})()`

const preferenceScript = `(function () {
  try {
    var storedTheme = window.localStorage.getItem('x-docs-theme');
    if (storedTheme === 'trading-light' || storedTheme === 'trading-dark') {
      document.documentElement.dataset.xTheme = storedTheme;
    }
    var storedDensity = window.localStorage.getItem('x-docs-density');
    if (storedDensity === 'compact' || storedDensity === 'default' || storedDensity === 'comfortable') {
      document.documentElement.dataset.xDensity = storedDensity;
    }
  } catch (error) {
    // Storage can be unavailable in private modes; the default palette stays.
  }
})()`

const notFoundHtml = `<!doctype html>
<html lang="zh-CN" data-x-lang="zh" data-x-home="0" data-x-route="" data-x-not-found="1" data-x-theme="trading-dark" data-x-density="default">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>404 · XUI</title>
    <script>
      ${languageScript}
    </script>
    <script>
      ${preferenceScript}
    </script>
    ${assetTags.join('\n    ')}
    ${routeStylesScript}
  </head>
  <body>
    <div id="root"></div>
    <div id="not-found-fallback" data-testid="not-found-fallback">
      <main class="docs-page">
        <p class="docs-eyebrow">404</p>
        <h1>页面不存在</h1>
        <p class="docs-lede">你访问的页面可能已移动或尚未创建。</p>
        <p>
          <a href="${sitePath('/')}">返回首页</a> ·
          <a href="${sitePath('/components/')}">全部组件</a> ·
          <a href="${sitePath('/en/')}" lang="en">English</a>
        </p>
        <section lang="en">
          <h2>Page not found</h2>
          <p>The page you requested may have moved or does not exist yet.</p>
          <p>
            <a href="${sitePath('/en/')}">Back to home</a> ·
            <a href="${sitePath('/en/components/')}">Browse components</a>
          </p>
        </section>
      </main>
    </div>
  </body>
</html>
`

writeFileSync(path.join(siteDist, '404.html'), notFoundHtml)
process.stdout.write('assembled site-dist (docs + demo + 404.html)\n')
