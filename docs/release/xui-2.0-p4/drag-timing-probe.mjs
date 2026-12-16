// Instrumented drag probe: usage: node drag-timing-probe.mjs <url> <out.json> [extraCss] [clear|'' ] [spacingMs]
// Measures performance.now resolution, pointermove capture-to-rAF delay, wrapped DataGrid handler duration, event-to-handler latency and header mutation-to-rAF paint delay.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const require = createRequire(path.join(workspace, 'package.json'))
const { chromium } = require('@playwright/test')
const url = process.argv[2]
const out = process.argv[3]
const extraCss = process.argv[4] ?? ''
const spacing = Number(process.argv[6] ?? 16)
const clearBody = process.argv[5] === 'clear'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await chromium.launch()
const context = await browser.newContext({ viewport:{width:1440,height:900}, deviceScaleFactor:1, reducedMotion:'reduce', locale:'en-US', timezoneId:'UTC' })
const page = await context.newPage()
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(e.message))
await page.goto(url, { waitUntil: 'load' })
await page.getByTestId('perf-grid').waitFor({ state: 'visible', timeout: 15000 })
await page.waitForFunction(() => window.__fixtureTiming?.firstDataVisibleAt !== undefined, null, { timeout: 15000 })
if (extraCss) await page.addStyleTag({ content: extraCss })
await page.evaluate(() => document.fonts.ready)
await sleep(200)
const timer = await page.evaluate(() => {
  const deltas = []
  let last = performance.now()
  for (let i = 0; i < 20000; i += 1) {
    const now = performance.now()
    if (now !== last) { deltas.push(now - last); last = now }
  }
  return { crossOriginIsolated: self.crossOriginIsolated, uniqueDeltas: [...new Set(deltas.map((x) => Number(x.toFixed(6))))].sort((a,b)=>a-b).slice(0,10), samples: deltas.length }
})
const ready = await page.evaluate(() => {
  const state = { active: false, moves: [], mutations: [], handlers: [], widthChanges: [], downAt: null, upAt: null, startWidth: 0, endWidth: null }
  window.__dragProbe2 = state
  const grid = document.querySelector('[data-testid="perf-grid"]')
  if (!grid) throw new Error('missing grid')
  const getHeader = () => grid.querySelector('[role="columnheader"][data-column-id="price"]')
  const origAdd = window.addEventListener.bind(window)
  window.addEventListener = function (type, listener, options) {
    if (type === 'pointermove' && typeof listener === 'function' && !listener.__dragProbeWrapped) {
      const wrapped = function (event) {
        const start = performance.now()
        try { return listener.apply(this, arguments) }
        finally {
          const end = performance.now()
          state.handlers.push({ eventTs: event.timeStamp, start, end, duration: end - start, clientX: event.clientX })
        }
      }
      wrapped.__dragProbeWrapped = true
      return origAdd(type, wrapped, options)
    }
    return origAdd(type, listener, options)
  }
  origAdd('pointerdown', (event) => {
    if (event.target instanceof Element && event.target.closest('.x-data-grid-resize-handle')) {
      state.active = true
      state.downAt = performance.now()
      state.startWidth = getHeader()?.getBoundingClientRect().width ?? 0
    }
  }, true)
  origAdd('pointermove', (event) => {
    if (!state.active) return
    const captureAt = performance.now()
    const entry = { eventTs: event.timeStamp, captureAt, eventToCapture: captureAt - event.timeStamp, clientX: event.clientX, paintAt: null, rafTs: null, delay: null }
    state.moves.push(entry)
    requestAnimationFrame((rafTs) => {
      entry.paintAt = performance.now()
      entry.rafTs = rafTs
      entry.delay = entry.paintAt - captureAt
    })
  }, true)
  origAdd('pointerup', () => {
    if (!state.active) return
    state.active = false
    state.upAt = performance.now()
    state.endWidth = getHeader()?.getBoundingClientRect().width ?? null
  }, true)
  const observer = new MutationObserver((list) => {
    for (const mutation of list) {
      const target = mutation.target
      if (target instanceof HTMLElement && target.matches('[role="columnheader"][data-column-id="price"]')) {
        const entry = { at: performance.now(), width: target.getBoundingClientRect().width, paintAt: null, delay: null }
        state.mutations.push(entry)
        requestAnimationFrame(() => { entry.paintAt = performance.now(); entry.delay = entry.paintAt - entry.at })
      }
    }
  })
  observer.observe(grid, { subtree: true, attributes: true, attributeFilter: ['style'] })
  return true
})
const handleLoc = page.locator('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"] .x-data-grid-resize-handle')
const box = await handleLoc.boundingBox()
if (!box) throw new Error('missing resize handle')
const cx = box.x + box.width / 2
const cy = box.y + box.height / 2
await page.mouse.move(cx, cy)
await page.mouse.down()
if (clearBody) await page.evaluate(() => { document.body.style.cursor = ''; document.body.style.userSelect = '' })
for (let step = 1; step <= 20; step += 1) {
  await page.mouse.move(cx + step * 3, cy)
  await sleep(spacing)
}
await page.mouse.up()
await sleep(150)
const result = await page.evaluate(() => {
  const state = window.__dragProbe2
  return {
    moves: state.moves.map((m) => ({ eventTs: m.eventTs, captureAt: m.captureAt, eventToCapture: m.eventToCapture, delay: m.delay, rafDelta: m.rafTs === null ? null : m.rafTs - m.captureAt, clientX: m.clientX })),
    mutations: state.mutations.map((m) => ({ at: m.at, width: m.width, delay: m.delay })),
    handlers: state.handlers.map((h) => ({ eventTs: h.eventTs, duration: h.duration, clientX: h.clientX })),
    startWidth: state.startWidth, endWidth: state.endWidth,
    finalWidth: document.querySelector('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"]')?.getBoundingClientRect().width ?? null,
  }
})
await context.close(); await browser.close()
writeFileSync(out, JSON.stringify({ url, timer, result, pageErrors, extraCss, spacing, clearBody }, null, 2))
console.log(JSON.stringify({ moves: result.moves.length, mutations: result.mutations.length, handlers: result.handlers.length, startWidth: result.startWidth, endWidth: result.endWidth, pageErrors: pageErrors.length }))
