#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const siteDist = path.join(root, 'site-dist')
const port = Number(process.env.X_SITE_PORT ?? 4192)
const prefix = '/xui'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.tsx': 'text/plain; charset=utf-8',
  '.ts': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${port}`)
  if (url.pathname === prefix) {
    response.writeHead(301, { location: `${prefix}/` })
    response.end()
    return
  }
  if (!url.pathname.startsWith(`${prefix}/`)) {
    response.writeHead(404, { 'content-type': 'text/plain' })
    response.end('not found')
    return
  }
  let relative
  try {
    relative = decodeURIComponent(url.pathname.slice(prefix.length + 1))
  } catch {
    response.writeHead(400, { 'content-type': 'text/plain' })
    response.end('bad request')
    return
  }
  if (relative === '' || relative.endsWith('/')) relative += 'index.html'
  const file = path.resolve(siteDist, relative)
  if (
    !url.pathname.endsWith('/') &&
    file.startsWith(siteDist + path.sep) &&
    existsSync(file) &&
    statSync(file).isDirectory() &&
    existsSync(path.join(file, 'index.html'))
  ) {
    response.writeHead(301, { location: `${url.pathname}/${url.search}` })
    response.end()
    return
  }
  if (!file.startsWith(siteDist + path.sep) || !existsSync(file) || !statSync(file).isFile()) {
    const fallback = path.join(siteDist, '404.html')
    response.writeHead(404, { 'content-type': types['.html'] })
    response.end(existsSync(fallback) ? readFileSync(fallback) : 'not found')
    return
  }
  response.writeHead(200, {
    'content-type': types[path.extname(file)] ?? 'application/octet-stream',
  })
  response.end(readFileSync(file))
})

server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`site preview http://127.0.0.1:${port}${prefix}/\n`)
})
