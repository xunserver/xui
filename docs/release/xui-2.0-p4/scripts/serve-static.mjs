#!/usr/bin/env node
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, extname, join } from 'node:path'

const root = resolve(process.argv[2])
const port = Number(process.argv[3] ?? 4310)
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1')
    let pathname = decodeURIComponent(url.pathname)
    if (pathname === '/') pathname = '/index.html'
    const filePath = resolve(join(root, pathname))
    if (!filePath.startsWith(root)) { res.writeHead(403); res.end('forbidden'); return }
    const info = await stat(filePath)
    if (!info.isFile()) { res.writeHead(404); res.end('not found'); return }
    const data = await readFile(filePath)
    res.writeHead(200, { 'content-type': mime[extname(filePath)] ?? 'application/octet-stream', 'cache-control': 'no-store' })
    res.end(data)
  } catch (error) {
    res.writeHead(404)
    res.end('not found')
  }
})
server.listen(port, '127.0.0.1', () => console.log(`fixture server http://127.0.0.1:${port}/ root=${root}`))
