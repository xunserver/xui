import { createServer } from 'node:http'
for (const port of [4174, 4175, 4176, 5176, 3100]) {
  createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html' }); res.end('<!doctype html><title>placeholder</title>') })
    .listen(port, '127.0.0.1', () => console.log(`placeholder ${port}`))
}
