#!/usr/bin/env node
/*
 * Per-frame resize timing probe for the #112 readable submenu.
 *
 * By default this builds the repo-local independent probe
 * (`docs/release/xui-2.0-p2/independent-probe/`) against the packed tarball
 * consumer created by `pnpm verify:release`, serves it from a temporary
 * loopback port, and samples every animation frame while the same menu node
 * is resized 360→320→360→320→360. No host-specific files are needed.
 *
 * Usage:
 *   pnpm verify:release
 *   node docs/release/xui-2.0-p2/resize-timing-probe.mjs \
 *     --out /tmp/trajectory.json --sha <sha>
 *
 * `--base http://127.0.0.1:<port>` can target an already-served copy of the
 * same `probe.html` instead (useful for an independent review host).
 */
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDirectory, '../../..')
const require = createRequire(import.meta.url)

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)

const consumer = resolve(repoRoot, args.consumer ?? 'artifacts/release/consumer')
const packageDist = join(consumer, 'node_modules/@xunserver/xui/dist')
const siteDirectory = resolve(
  repoRoot,
  args.site ?? 'artifacts/release/independent-probe',
)
const entrySource = join(scriptDirectory, 'independent-probe/lifecycle.jsx')
const htmlSource = join(scriptDirectory, 'independent-probe/probe.html')

function prepareSite() {
  if (!existsSync(join(packageDist, 'styles.css'))) {
    throw new Error(
      `packed consumer not found at ${consumer}; run \`pnpm verify:release\` first`,
    )
  }
  if (!existsSync(entrySource) || !existsSync(htmlSource)) {
    throw new Error(`independent probe sources are missing under ${scriptDirectory}`)
  }
  rmSync(siteDirectory, { recursive: true, force: true })
  mkdirSync(siteDirectory, { recursive: true })
  copyFileSync(htmlSource, join(siteDirectory, 'probe.html'))
  for (const [from, to] of [
    [join(packageDist, 'styles.css'), 'styles.css'],
    [join(packageDist, 'theme/tokens.css'), 'tokens.css'],
    [join(packageDist, 'theme/trading-dark.css'), 'trading-dark.css'],
  ]) {
    copyFileSync(from, join(siteDirectory, to))
  }

  // esbuild resolves the package from the consumer it is bundled inside.
  const entry = join(consumer, '.independent-probe-entry.jsx')
  copyFileSync(entrySource, entry)
  const localEsbuild = join(consumer, 'node_modules/.bin/esbuild')
  const esbuild = existsSync(localEsbuild)
    ? localEsbuild
    : require.resolve('esbuild/bin/esbuild')
  try {
    execFileSync(esbuild, [entry, '--bundle', `--outfile=${join(siteDirectory, 'probe.js')}`], {
      stdio: 'inherit',
    })
  } finally {
    rmSync(entry, { force: true })
  }

  const server = createServer((request, response) => {
    const pathname = decodeURIComponent(
      new URL(request.url ?? '/', 'http://127.0.0.1').pathname,
    )
    const relative = pathname === '/' ? 'probe.html' : pathname.replace(/^\/+/, '')
    const file = resolve(siteDirectory, relative)
    if (!file.startsWith(siteDirectory + sep)) {
      response.writeHead(404)
      response.end()
      return
    }
    try {
      const body = readFileSync(file)
      const type = file.endsWith('.html')
        ? 'text/html; charset=utf-8'
        : file.endsWith('.js')
          ? 'text/javascript; charset=utf-8'
          : file.endsWith('.css')
            ? 'text/css; charset=utf-8'
            : 'application/octet-stream'
      response.writeHead(200, { 'content-type': type })
      response.end(body)
    } catch {
      response.writeHead(404)
      response.end()
    }
  })
  return new Promise((resolveReady, rejectReady) => {
    server.once('error', rejectReady)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      if (address === null || typeof address === 'string') {
        rejectReady(new Error('failed to allocate a probe port'))
        return
      }
      resolveReady({
        base: `http://127.0.0.1:${address.port}`,
        close: () => new Promise((done) => server.close(done)),
      })
    })
  })
}

let served = null
let base = args.base
try {
  if (base === undefined) {
    served = await prepareSite()
    base = served.base
  }

  const browser = await chromium.launch()
  const report = { sourceSha: args.sha ?? 'unknown', base, kinds: [] }
  try {
    for (const kind of ['dropdown', 'context']) {
      const page = await browser.newPage({
        viewport: { width: 360, height: 400 },
        reducedMotion: 'reduce',
      })
      await page.goto(
        `${base}/probe.html?${new URLSearchParams({
          kind,
          ...(kind === 'context' ? { tight: '1' } : {}),
          pad: '120',
        })}`,
      )
      const trigger = page.getByText('Launch', { exact: true })
      if (kind === 'context') await trigger.click({ button: 'right' })
      else {
        await trigger.focus()
        await page.keyboard.press('Enter')
      }
      await page.getByRole('menuitem', { name: 'Nested', exact: true }).focus()
      await page.keyboard.press('ArrowRight')
      const sub = page.locator('.x-menu-sub-content')
      await sub.waitFor()
      await page.waitForTimeout(300)

      await page.evaluate(() => {
        window.__frames = []
        window.__sampling = true
        const tick = () => {
          if (!window.__sampling) return
          const element = document.querySelector('.x-menu-sub-content')
          if (element !== null) {
            const rect = element.getBoundingClientRect()
            window.__frames.push({
              t: performance.now(),
              w: innerWidth,
              left: rect.left,
              right: rect.right,
              width: rect.width,
              transform: element.style.transform,
            })
          }
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })

      for (const width of [320, 360, 320, 360]) {
        await page.setViewportSize({ width, height: 400 })
        await page.waitForTimeout(220)
      }
      await page.evaluate(() => {
        window.__sampling = false
      })
      const frames = await page.evaluate(() => window.__frames)
      const relevant = frames.filter((frame) => frame.w === 320 || frame.w === 360)
      const outside = relevant.filter(
        (frame) => frame.left < 120 - 0.5 || frame.right > frame.w - 120 + 0.5,
      )
      const clipped = relevant.filter((frame) => frame.left < 0 || frame.right > frame.w)
      report.kinds.push({
        kind,
        frameCount: relevant.length,
        outsideCount: outside.length,
        clippedCount: clipped.length,
        outsideSamples: outside.slice(0, 8),
        clippedSamples: clipped.slice(0, 8),
      })
      await page.close()
    }
  } finally {
    await browser.close()
  }

  const text = `${JSON.stringify(report, null, 2)}\n`
  if (args.out !== undefined) writeFileSync(resolve(repoRoot, args.out), text)
  process.stdout.write(text)
} finally {
  if (served !== null) await served.close()
}
