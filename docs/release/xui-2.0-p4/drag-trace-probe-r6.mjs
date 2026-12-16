#!/usr/bin/env node
// Round-six traced/untraced multi-drag probe. Usage:
// node drag-trace-probe.mjs --url <url> --out <json> --variant baseline|after --productSha <sha>
//   --fixture <fixture-dist> --fixtureSource <fixture-source> --bodyStyle natural|force-on|force-off
//   --cssMode natural|cv-all|cv-off|handle-baseline|handle-after --scheme <label>
//   --drags <n> --dragGapMs <ms> --trace on|off --warmup none|blank
//   --sequence <n> --pair <n> --orderPosition <text> [--rawTrace <json.br>]
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants as zlibConstants } from 'node:zlib'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(scriptDir, '..', '..', '..')
const require = createRequire(path.join(workspace, 'package.json'))
const { chromium } = require('@playwright/test')
const args = {}
for (let index = 2; index < process.argv.length; index += 1) {
  const token = process.argv[index]
  if (!token.startsWith('--')) continue
  const key = token.slice(2)
  const next = process.argv[index + 1]
  if (next === undefined || next.startsWith('--')) args[key] = 'true'
  else {
    args[key] = next
    index += 1
  }
}
const required = ['url', 'out', 'variant', 'productSha', 'fixture', 'fixtureSource', 'sequence', 'pair', 'orderPosition']
for (const key of required) if (args[key] === undefined) throw new Error(`missing --${key}`)
const bodyStyle = args.bodyStyle ?? 'natural'
if (!['natural', 'force-on', 'force-off'].includes(bodyStyle)) throw new Error(`unsupported --bodyStyle ${bodyStyle}`)
const drags = Number(args.drags ?? 1)
if (!Number.isInteger(drags) || drags < 1) throw new Error(`unsupported --drags ${args.drags}`)
const dragGapMs = Number(args.dragGapMs ?? 150)
const traceEnabled = (args.trace ?? 'on') !== 'off'
const warmupMode = args.warmup ?? 'none'
if (!['none', 'blank'].includes(warmupMode)) throw new Error(`unsupported --warmup ${warmupMode}`)
const cssMode = args.cssMode ?? 'natural'
const cssOverrides = {
  natural: '',
  'cv-all': '.x-data-grid-row { content-visibility: auto !important; contain-intrinsic-size: auto 28px !important; }',
  'cv-off': '.x-data-grid-row { content-visibility: visible !important; contain-intrinsic-size: auto none !important; }',
  'handle-baseline': '.x-data-grid-resize-handle { width: 6px !important; right: -3px !important; inset-inline-end: -3px !important; z-index: 5 !important; }',
  'handle-after': '.x-data-grid-resize-handle { width: 8px !important; right: -4px !important; inset-inline-end: -4px !important; z-index: 3 !important; }',
}
if (cssOverrides[cssMode] === undefined) throw new Error(`unsupported --cssMode ${cssMode}`)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const readLoadavg = () => readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/).slice(0, 3).map(Number)
const directoryHash = (directory, filter = null) => {
  if (!existsSync(directory)) return null
  const entries = []
  const walk = (relative = '') => {
    for (const name of readdirSync(path.join(directory, relative)).sort()) {
      const rel = relative ? `${relative}/${name}` : name
      const full = path.join(directory, rel)
      const stat = statSync(full)
      if (stat.isDirectory()) {
        if (name === 'node_modules') continue
        walk(rel)
      } else if (stat.isFile() && (filter === null || filter(rel))) {
        entries.push(`${sha256(readFileSync(full))}  ${rel}`)
      }
    }
  }
  walk()
  return { files: entries.length, sha256: sha256(entries.join('\n')) }
}
const fixtureFiles = {}
for (const name of ['index.html', 'main.js', 'main.css']) {
  const full = path.join(args.fixture, name)
  if (existsSync(full)) {
    const buffer = readFileSync(full)
    fixtureFiles[name] = { bytes: buffer.length, sha256: sha256(buffer) }
  }
}
const fixtureBuildHash = directoryHash(args.fixture, (rel) => ['index.html', 'main.js', 'main.css'].includes(rel))
const fixtureSourceHash = directoryHash(args.fixtureSource)
const startedAt = new Date().toISOString()
const loadavgBefore = readLoadavg()
const browser = await chromium.launch()
const browserVersion = browser.version()
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
  locale: 'en-US',
  timezoneId: 'UTC',
})
const page = await context.newPage()
const cdp = await context.newCDPSession(page)
const pageErrors = []
const consoleErrors = []
page.on('pageerror', (error) => pageErrors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text())
})
await page.goto(args.url, { waitUntil: 'load' })
await page.getByTestId('perf-grid').waitFor({ state: 'visible', timeout: 15000 })
await page.waitForFunction(() => window.__fixtureTiming?.firstDataVisibleAt !== undefined, null, { timeout: 15000 })
await page.evaluate(() => document.fonts.ready)
if (cssOverrides[cssMode]) await page.addStyleTag({ content: cssOverrides[cssMode] })
await sleep(200)
const warmup = { mode: warmupMode, frames: 0, pointer: null }
if (warmupMode === 'blank') {
  await page.mouse.move(4, 4)
  await page.evaluate(async () => {
    for (let index = 0; index < 20; index += 1) await new Promise((resolve) => requestAnimationFrame(resolve))
  })
  await sleep(50)
  warmup.frames = 20
  warmup.pointer = { x: 4, y: 4 }
}
const timer = await page.evaluate(() => {
  const deltas = []
  let last = performance.now()
  for (let index = 0; index < 20000; index += 1) {
    const now = performance.now()
    if (now !== last) {
      deltas.push(Number((now - last).toFixed(6)))
      last = now
    }
  }
  const unique = [...new Set(deltas)].sort((a, b) => a - b)
  return {
    crossOriginIsolated: self.crossOriginIsolated,
    uniqueNonZeroDeltasMs: unique.slice(0, 12),
    minNonZeroDeltaMs: unique.length ? unique[0] : null,
  }
})
const initial = await page.evaluate(() => {
  const grid = document.querySelector('[data-testid="perf-grid"]')
  if (grid === null) throw new Error('missing perf grid')
  const header = grid.querySelector('[role="columnheader"][data-column-id="price"]')
  const rows = [...grid.querySelectorAll('[role="row"][data-row-id]')]
  const cv = rows.map((row) => getComputedStyle(row).contentVisibility)
  return {
    startWidth: header?.getBoundingClientRect().width ?? null,
    mountedRows: rows.length,
    mountedRowsCvAuto: cv.filter((value) => value === 'auto').length,
    mountedRowsCvVisible: cv.filter((value) => value === 'visible').length,
    overscanAttrRows: rows.filter((row) => row.hasAttribute('data-overscan')).length,
    resizingAttr: grid.getAttribute('data-resizing'),
    bodyStyle: { cursor: document.body.style.cursor, userSelect: document.body.style.userSelect },
    viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
    userAgent: navigator.userAgent,
  }
})
await page.evaluate(({ traceEnabled }) => {
  const state = {
    active: false,
    dragIndex: -1,
    dragCount: 0,
    moveIndex: 0,
    moves: [],
    mutations: [],
    handlers: [],
    drags: [],
    bodyStyleInitial: { cursor: document.body.style.cursor, userSelect: document.body.style.userSelect },
    bodyStyleAfterDownByDrag: [],
    frames: [],
    longTasks: [],
  }
  window.__dragTrace = state
  const grid = document.querySelector('[data-testid="perf-grid"]')
  const origAdd = window.addEventListener.bind(window)
  const origRemove = window.removeEventListener.bind(window)
  const wrappedByListener = new Map()
  window.addEventListener = function patchedAddEventListener(type, listener, options) {
    if (type === 'pointermove' && typeof listener === 'function' && !listener.__dragTraceWrapped) {
      let wrapped = wrappedByListener.get(listener)
      if (wrapped === undefined) {
        wrapped = function wrappedPointerMove(event) {
          if (!state.active) return listener.apply(this, arguments)
          const start = performance.now()
          try {
            return listener.apply(this, arguments)
          } finally {
            const end = performance.now()
            state.handlers.push({
              eventTs: event.timeStamp,
              start,
              end,
              duration: end - start,
              clientX: event.clientX,
              dragIndex: state.dragIndex,
              order: state.handlers.length,
            })
          }
        }
        wrapped.__dragTraceWrapped = true
        wrappedByListener.set(listener, wrapped)
      }
      return origAdd(type, wrapped, options)
    }
    return origAdd(type, listener, options)
  }
  window.removeEventListener = function patchedRemoveEventListener(type, listener, options) {
    if (type === 'pointermove' && typeof listener === 'function') {
      const wrapped = wrappedByListener.get(listener)
      if (wrapped !== undefined) {
        wrappedByListener.delete(listener)
        return origRemove(type, wrapped, options)
      }
    }
    return origRemove(type, listener, options)
  }
  origAdd('pointerdown', (event) => {
    if (event.target instanceof Element && event.target.closest('.x-data-grid-resize-handle')) {
      state.dragIndex += 1
      state.dragCount = state.dragIndex + 1
      state.active = true
      state.moveIndex = 0
      state.downAt = performance.now()
      state.drags.push({ dragIndex: state.dragIndex, downAt: state.downAt, upAt: null })
    }
  }, true)
  origAdd('pointermove', (event) => {
    if (!state.active) return
    const dragIndex = state.dragIndex
    const index = state.moveIndex
    state.moveIndex += 1
    const captureAt = performance.now()
    const entry = {
      index,
      dragIndex,
      moveId: `d${dragIndex}-${index}`,
      eventTs: event.timeStamp,
      captureAt,
      clientX: event.clientX,
      targetElement: event.target instanceof Element ? event.target : null,
      rafNow: null,
      rafTs: null,
      delay: null,
      postRafTaskAt: null,
      postRafTaskDelay: null,
      postRafFromCapture: null,
      trace: {},
    }
    state.moves.push(entry)
    requestAnimationFrame((rafTs) => {
      entry.rafNow = performance.now()
      entry.rafTs = rafTs
      entry.delay = entry.rafNow - captureAt
      if (traceEnabled) performance.mark(`probe:${dragIndex}:${index}:raf`)
      if (!traceEnabled && index === 0) {
        const taskAt = performance.now()
        setTimeout(() => {
          entry.postRafTaskAt = performance.now()
          entry.postRafTaskDelay = entry.postRafTaskAt - taskAt
          entry.postRafFromCapture = entry.postRafTaskAt - captureAt
        }, 0)
      }
    })
  }, true)
  origAdd('pointerup', () => {
    if (!state.active) return
    state.active = false
    state.upAt = performance.now()
    const drag = state.drags[state.drags.length - 1]
    if (drag !== undefined) drag.upAt = state.upAt
  }, true)
  origAdd('pointercancel', () => {
    if (!state.active) return
    state.active = false
    state.upAt = performance.now()
    const drag = state.drags[state.drags.length - 1]
    if (drag !== undefined) drag.upAt = state.upAt
  }, true)
  let frameLoop = true
  const frameLoopFn = () => {
    state.frames.push(performance.now())
    if (frameLoop) requestAnimationFrame(frameLoopFn)
  }
  requestAnimationFrame(frameLoopFn)
  state.stopFrameLoop = () => { frameLoop = false }
  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) state.longTasks.push({ startTime: entry.startTime, duration: entry.duration, name: entry.name })
    })
    observer.observe({ entryTypes: ['longtask'] })
  } catch {}
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target
      if (target instanceof HTMLElement && target.matches('[role="columnheader"][data-column-id="price"]')) {
        state.mutations.push({
          at: performance.now(),
          inlineWidth: target.style.width || null,
          moveCount: state.moves.length,
          dragIndex: state.dragIndex,
          lastMoveIndex: state.moves.length ? state.moves[state.moves.length - 1].index : null,
        })
      }
    }
  })
  observer.observe(grid, { subtree: true, attributes: true, attributeFilter: ['style'] })
}, { traceEnabled })
const handleLocator = page.locator('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"] .x-data-grid-resize-handle')
const firstBox = await handleLocator.boundingBox()
if (firstBox === null) throw new Error('missing resize handle')
const traceCategories = 'devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing,cc,blink,benchmark'
const traceChunks = []
let resolveTrace
const traceDone = new Promise((resolve) => {
  resolveTrace = resolve
})
await page.mouse.move(firstBox.x + firstBox.width / 2, firstBox.y + firstBox.height / 2)
if (traceEnabled) {
  cdp.on('Tracing.dataCollected', (event) => traceChunks.push(...event.value))
  cdp.on('Tracing.tracingComplete', resolveTrace)
  await page.evaluate(() => performance.mark('probe:align:start'))
  await cdp.send('Tracing.start', { categories: traceCategories, transferMode: 'ReportEvents' })
}
for (let dragIndex = 0; dragIndex < drags; dragIndex += 1) {
  const box = dragIndex === 0 ? firstBox : await handleLocator.boundingBox()
  if (box === null) throw new Error(`missing resize handle for drag ${dragIndex}`)
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  if (dragIndex !== 0) await page.mouse.move(cx, cy)
  await page.mouse.down()
  if (bodyStyle === 'natural') {
    await page.evaluate((dragIndex) => {
      const state = window.__dragTrace
      state.bodyStyleAfterDownByDrag[dragIndex] = {
        cursor: document.body.style.cursor,
        userSelect: document.body.style.userSelect,
      }
      state.bodyStyleAfterDown = state.bodyStyleAfterDownByDrag[dragIndex]
    }, dragIndex)
  } else {
    await page.evaluate((mode, dragIndex) => {
      if (mode === 'force-on') {
        document.body.style.cursor = 'col-resize'
        document.body.style.userSelect = 'none'
      } else {
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
      }
      const state = window.__dragTrace
      state.bodyStyleAfterDownByDrag[dragIndex] = {
        cursor: document.body.style.cursor,
        userSelect: document.body.style.userSelect,
      }
      state.bodyStyleAfterDown = state.bodyStyleAfterDownByDrag[dragIndex]
    }, bodyStyle, dragIndex)
  }
  for (let step = 1; step <= 20; step += 1) {
    await page.mouse.move(cx + step * 3, cy)
    await sleep(16)
  }
  await page.mouse.up()
  await sleep(dragGapMs)
}
const endSnapshot = await page.evaluate((traceEnabled) => {
  if (traceEnabled) performance.mark('probe:align:end')
  const state = window.__dragTrace
  state.stopFrameLoop()
  const targetOf = (element) => {
    const target = element instanceof Element ? element : null
    let depth = 0
    let node = target
    while (node !== null) {
      depth += 1
      node = node.parentElement
    }
    return {
      tag: target?.tagName ?? null,
      className: typeof target?.className === 'string' ? target.className : null,
      role: target?.getAttribute?.('role') ?? null,
      dataColumnId: target?.getAttribute?.('data-column-id') ?? null,
      dataRowId: target?.getAttribute?.('data-row-id') ?? null,
      depth,
      isResizeHandle: target?.classList?.contains('x-data-grid-resize-handle') ?? false,
      isHeaderCell: target?.classList?.contains('x-data-grid-header-cell') ?? false,
    }
  }
  for (const move of state.moves) {
    move.target = targetOf(move.targetElement)
    delete move.targetElement
  }
  return {
    now: performance.now(),
    state: {
      moves: state.moves,
      mutations: state.mutations,
      handlers: state.handlers,
      drags: state.drags,
      bodyStyleInitial: state.bodyStyleInitial,
      bodyStyleAfterDown: state.bodyStyleAfterDown ?? null,
      bodyStyleAfterDownByDrag: state.bodyStyleAfterDownByDrag,
      frames: state.frames,
      longTasks: state.longTasks,
    },
  }
}, traceEnabled)
if (traceEnabled) {
  await sleep(50)
  await cdp.send('Tracing.end')
  await Promise.race([traceDone, sleep(5000)])
}
const traceEvents = traceChunks
const finalWidth = await page.evaluate(() => {
  const header = document.querySelector('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"]')
  return header?.getBoundingClientRect().width ?? null
})
const loadavgAfter = readLoadavg()
await context.close()
await browser.close()

let rawTraceMeta = null
if (args.rawTrace) {
  const json = Buffer.from(JSON.stringify({ traceEvents }))
  const compressed = brotliCompressSync(json, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 6 } })
  const target = path.resolve(args.rawTrace)
  if (!existsSync(path.dirname(target))) mkdirSync(path.dirname(target), { recursive: true })
  writeFileSync(target, compressed)
  rawTraceMeta = {
    file: path.basename(target),
    sha256: sha256(compressed),
    compressedBytes: compressed.length,
    uncompressedBytes: json.length,
    eventCount: traceEvents.length,
    format: 'brotli(JSON.stringify({traceEvents}))',
  }
}

// Trace extraction helpers.
const unionIntervals = (events) => {
  const intervals = events
    .filter((event) => typeof event.ts === 'number' && typeof event.dur === 'number' && event.dur > 0)
    .map((event) => ({ start: event.ts, end: event.ts + event.dur }))
    .sort((a, b) => a.start - b.start)
  const merged = []
  for (const interval of intervals) {
    const last = merged[merged.length - 1]
    if (last === undefined || interval.start > last.end) merged.push({ ...interval })
    else last.end = Math.max(last.end, interval.end)
  }
  return merged
}
const intervalsOf = (events) => unionIntervals(events)
const durationOf = (intervals) => intervals.reduce((sum, interval) => sum + (interval.end - interval.start), 0)
const overlapDuration = (left, right) => {
  let total = 0
  let i = 0
  let j = 0
  while (i < left.length && j < right.length) {
    const start = Math.max(left[i].start, right[j].start)
    const end = Math.min(left[i].end, right[j].end)
    if (end > start) total += end - start
    if (left[i].end < right[j].end) i += 1
    else j += 1
  }
  return total
}
const subtractIntervals = (base, cut) => {
  const result = []
  for (const interval of base) {
    let cursor = interval.start
    for (const hole of cut) {
      if (hole.end <= cursor) continue
      if (hole.start >= interval.end) break
      if (hole.start > cursor) result.push({ start: cursor, end: Math.min(hole.start, interval.end) })
      cursor = Math.max(cursor, hole.end)
      if (cursor >= interval.end) break
    }
    if (cursor < interval.end) result.push({ start: cursor, end: interval.end })
  }
  return result
}

const moves = endSnapshot.state.moves
let offsetMs = null
let frames = []
let uniqueFrames = new Set()
let eventDispatchPointermoves = []
let fireAnimationFrames = []
let commitEvents = []
let bmfEvents = []
let animationFrameBegins = []
let allPresentations = []
let moveTrace = []
if (traceEnabled) {
const userTiming = new Map()
for (const event of traceEvents) {
  if (event.cat === 'blink.user_timing' && typeof event.name === 'string') {
    const list = userTiming.get(event.name) ?? []
    list.push(event)
    userTiming.set(event.name, list)
  }
}
const alignEnd = (userTiming.get('probe:align:end') ?? [])[0]
if (!alignEnd || !alignEnd.args?.data?.startTime) throw new Error('missing trace alignment marker')
offsetMs = alignEnd.ts / 1000 - alignEnd.args.data.startTime
const perfToTraceUs = (perfMs) => (perfMs + offsetMs) * 1000
eventDispatchPointermoves = traceEvents
  .filter((event) => event.name === 'EventDispatch' && event.args?.data?.type === 'pointermove')
  .sort((a, b) => a.ts - b.ts)
fireAnimationFrames = traceEvents.filter((event) => event.name === 'FireAnimationFrame').sort((a, b) => a.ts - b.ts)
commitEvents = traceEvents
  .filter((event) => event.name === 'Commit' && event.dur !== undefined && event.args?.frameSeqId !== undefined)
  .sort((a, b) => a.ts - b.ts)
bmfEvents = traceEvents
  .filter((event) => event.name === 'ProxyMain::BeginMainFrame' && event.ph === 'X' && event.dur !== undefined && typeof event.args?.begin_frame_id === 'number')
  .sort((a, b) => a.ts - b.ts)
animationFrameBegins = traceEvents.filter((event) => {
  if (event.name !== 'AnimationFrame' || event.ph !== 'b') return false
  const info = event.args?.animation_frame_timing_info
  return info?.begin_frame_id?.sequence_number !== undefined && typeof event.args?.id === 'string'
})
const animationFrameBeginBySeq = new Map()
for (const event of animationFrameBegins) {
  const seq = event.args.animation_frame_timing_info.begin_frame_id.sequence_number
  const list = animationFrameBeginBySeq.get(seq) ?? []
  list.push(event)
  animationFrameBeginBySeq.set(seq, list)
}
const presentationByFlowId = new Map()
allPresentations = []
for (const event of traceEvents) {
  if (event.name !== 'AnimationFrame::Presentation') continue
  allPresentations.push(event)
  const id = event.args?.id
  if (typeof id !== 'string') continue
  const list = presentationByFlowId.get(id) ?? []
  list.push(event)
  presentationByFlowId.set(id, list)
}
allPresentations.sort((a, b) => a.ts - b.ts)
for (const list of presentationByFlowId.values()) list.sort((a, b) => a.ts - b.ts)

const stageNameSet = new Set(['UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'PaintArtifactCompositor::Update', 'LayerTreeHost::WaitForCommitCompletion', 'FireAnimationFrame'])
const stageEvents = traceEvents.filter((event) => stageNameSet.has(event.name)).sort((a, b) => a.ts - b.ts)
const eventsWithin = (startUs, endUs) => stageEvents.filter((event) => {
  const dur = event.dur ?? 0
  return event.ts >= startUs - 1 && event.ts + dur <= endUs + 1
})

frames = []
for (const commit of commitEvents) {
  const sequence = commit.args.frameSeqId
  const commitStartUs = commit.ts
  const commitEndUs = commit.ts + (commit.dur ?? 0)
  const bmfCandidates = bmfEvents.filter((event) => event.args.begin_frame_id === sequence && event.ts <= commitStartUs && event.ts + event.dur >= commitEndUs - 1)
  const bmf = bmfCandidates.sort((a, b) => a.dur - b.dur)[0] ?? null
  const bmfStartUs = bmf?.ts ?? null
  const bmfEndUs = bmf ? bmf.ts + bmf.dur : null
  const stages = bmf === null ? [] : eventsWithin(bmfStartUs, bmfEndUs)
  const byName = (name) => stages.filter((event) => event.name === name)
  const paintEvents = byName('Paint')
  const paintIntervals = intervalsOf(paintEvents)
  const layerizeIntervals = intervalsOf(byName('Layerize'))
  const pacIntervals = intervalsOf(byName('PaintArtifactCompositor::Update'))
  const prePaintIntervals = intervalsOf(byName('PrePaint'))
  const waitIntervals = intervalsOf(byName('LayerTreeHost::WaitForCommitCompletion'))
  const updateLayoutTreeIntervals = intervalsOf(byName('UpdateLayoutTree'))
  const layoutIntervals = intervalsOf(byName('Layout'))
  const fireAnimationIntervals = intervalsOf(byName('FireAnimationFrame'))
  const stageIntervals = intervalsOf([
    ...byName('UpdateLayoutTree'),
    ...byName('Layout'),
    ...byName('PrePaint'),
    ...paintEvents,
    ...byName('Layerize'),
    commit,
  ])
  const waitInPrePaintUs = overlapDuration(prePaintIntervals, waitIntervals)
  const stageUnionIncludingWaitUs = durationOf(stageIntervals)
  const stageWorkExcludingWaitUs = stageUnionIncludingWaitUs - overlapDuration(stageIntervals, waitIntervals)
  const phaseWithRafRaw = intervalsOf([
    ...byName('UpdateLayoutTree'),
    ...byName('Layout'),
    ...byName('PrePaint'),
    ...paintEvents,
    ...byName('Layerize'),
    commit,
    ...byName('FireAnimationFrame'),
  ])
  const phaseWorkWithRafExcludingWaitUs = durationOf(phaseWithRafRaw) - overlapDuration(phaseWithRafRaw, waitIntervals)
  const afBegins = animationFrameBeginBySeq.get(sequence) ?? []
  const afCandidates = afBegins.filter((event) => event.ts <= commitStartUs)
  const afBegin = afCandidates.length ? afCandidates.sort((a, b) => b.ts - a.ts)[0] : afBegins[0] ?? null
  const flowBeginCandidateCount = afBegins.length
  const flowId = afBegin?.args?.id ?? null
  const flowMarkers = flowId === null ? [] : presentationByFlowId.get(flowId) ?? []
  const flowInvalid = flowMarkers.filter((event) => event.ts < commitEndUs)
  const flowInvalidInCommit = flowInvalid.filter((event) => event.ts >= commitStartUs)
  const flowValid = flowMarkers.filter((event) => event.ts >= commitEndUs)
  let presentationEvent = null
  let presentationAssociation = 'missing'
  if (flowValid.length > 0) {
    presentationEvent = flowValid[0]
    presentationAssociation = 'flow-animationframe-id'
  } else {
    const timeCandidates = allPresentations.filter((event) => event.ts >= commitEndUs && event.ts <= commitEndUs + 200000)
    if (timeCandidates.length > 0) {
      presentationEvent = timeCandidates[0]
      presentationAssociation = 'time-after-commit-proxy'
    } else if (flowInvalid.length > 0) {
      presentationAssociation = 'invalid-flow-rejected'
    }
  }
  const presentationUs = presentationEvent?.ts ?? null
  frames.push({
    frameSeqId: sequence,
    bmfAssociation: bmf === null ? 'missing' : 'begin_frame_id',
    bmfStartUs,
    bmfEndUs,
    bmfDurationUs: bmf?.dur ?? null,
    commitStartUs,
    commitEndUs,
    commitDurationUs: commit.dur ?? 0,
    paintEventCount: paintEvents.length,
    paintTopLevelCount: paintIntervals.length,
    paintEventSumUs: paintEvents.reduce((sum, event) => sum + (event.dur ?? 0), 0),
    paintWallUs: durationOf(paintIntervals),
    paintMaxUs: paintEvents.reduce((max, event) => Math.max(max, event.dur ?? 0), 0),
    paintStartUs: paintEvents.length ? Math.min(...paintEvents.map((event) => event.ts)) : null,
    paintEndUs: paintEvents.length ? Math.max(...paintEvents.map((event) => event.ts + (event.dur ?? 0))) : null,
    updateLayoutTreeUs: durationOf(updateLayoutTreeIntervals),
    layoutUs: durationOf(layoutIntervals),
    prePaintTotalUs: durationOf(prePaintIntervals),
    prePaintWaitUs: waitInPrePaintUs,
    prePaintExclusiveUs: durationOf(prePaintIntervals) - waitInPrePaintUs,
    waitForCommitUs: durationOf(waitIntervals),
    waitEventCount: byName('LayerTreeHost::WaitForCommitCompletion').length,
    layerizeUs: durationOf(layerizeIntervals),
    paintArtifactCompositorUs: durationOf(pacIntervals),
    paintArtifactCompositorOverlapLayerizeUs: overlapDuration(pacIntervals, layerizeIntervals),
    paintArtifactCompositorNestedInLayerize: pacIntervals.length > 0 && overlapDuration(pacIntervals, layerizeIntervals) > 0,
    stageUnionIncludingWaitUs,
    stageWorkExcludingWaitUs,
    rafCallbacksInBmfUs: durationOf(fireAnimationIntervals),
    phaseWorkWithRafExcludingWaitUs,
    stageEventCounts: {
      updateLayoutTree: byName('UpdateLayoutTree').length,
      layout: byName('Layout').length,
      prePaint: byName('PrePaint').length,
      paint: paintEvents.length,
      layerize: byName('Layerize').length,
      paintArtifactCompositor: byName('PaintArtifactCompositor::Update').length,
      waitForCommit: byName('LayerTreeHost::WaitForCommitCompletion').length,
      fireAnimationFrame: byName('FireAnimationFrame').length,
    },
    presentationUs,
    presentationAssociation,
    presentationProxy: presentationAssociation === 'time-after-commit-proxy',
    presentationFlowId: flowId,
    presentationMarkerBeginFrameSeq: presentationEvent?.args?.begin_frame_id?.sequence_number ?? null,
    flowBeginCandidateCount,
    flowMarkerCount: flowMarkers.length,
    flowInvalidBeforeCommitEndCount: flowInvalid.length,
    flowInvalidInCommitCount: flowInvalidInCommit.length,
    flowValidAfterCommitEndCount: flowValid.length,
  })
}

const findContainingOrNearest = (events, tsUs, toleranceUs = 2000) => {
  let best = null
  for (const event of events) {
    if (event.ts > tsUs + toleranceUs) break
    const end = event.ts + (event.dur ?? 0)
    if (event.ts <= tsUs && end >= tsUs) {
      if (best === null || event.ts >= best.ts) best = event
    } else if (best === null && Math.abs(event.ts - tsUs) <= toleranceUs) {
      best = event
    }
  }
  return best
}
  const paintFrames = frames.filter((frame) => frame.paintEventCount >= 5 && frame.paintWallUs > 0)
  moveTrace = moves.map((move) => {
    const dragMoves = moves.filter((candidate) => candidate.dragIndex === move.dragIndex)
    const localPosition = dragMoves.indexOf(move)
    const nextMove = dragMoves[localPosition + 1]
    const dragInfo = endSnapshot.state.drags.find((entry) => entry.dragIndex === move.dragIndex)
    const endLimit = nextMove ? nextMove.captureAt : (dragInfo?.upAt ?? Infinity) + dragGapMs + 100
    const moveMutations = endSnapshot.state.mutations.filter((mutation) => mutation.at >= move.captureAt - 0.5 && mutation.at < (nextMove ? nextMove.captureAt : endLimit) && (mutation.dragIndex === undefined || mutation.dragIndex === move.dragIndex))
    const firstMutationAt = moveMutations.length ? Math.min(...moveMutations.map((mutation) => mutation.at)) : null
    const firstMutationTraceUs = firstMutationAt === null ? null : perfToTraceUs(firstMutationAt)
    const captureTraceUs = perfToTraceUs(move.captureAt)
    const rafMark = (userTiming.get(`probe:${move.dragIndex}:${move.index}:raf`) ?? [])[0]
    const rafTraceUs = rafMark?.ts ?? (move.rafNow === null ? null : perfToTraceUs(move.rafNow))
    const dispatch = eventDispatchPointermoves.length ? findContainingOrNearest(eventDispatchPointermoves, captureTraceUs, 2000) : null
    const dispatchContaining = dispatch !== null && dispatch.ts <= captureTraceUs && dispatch.ts + (dispatch.dur ?? 0) >= captureTraceUs ? dispatch : null
    const eventDispatch = dispatchContaining ?? dispatch
    const rafEvent = rafTraceUs === null ? null : findContainingOrNearest(fireAnimationFrames, rafTraceUs, 1500)
    const mutationFrame = firstMutationTraceUs === null ? null : paintFrames.find((candidate) => candidate.commitStartUs > firstMutationTraceUs) ?? null
    const frame = mutationFrame ?? paintFrames.find((candidate) => candidate.commitStartUs > captureTraceUs) ?? null
    const handler = endSnapshot.state.handlers.find((entry) => entry.dragIndex === move.dragIndex && entry.eventTs === move.eventTs) ?? null
    return {
      index: move.index,
      dragIndex: move.dragIndex,
      moveId: move.moveId,
      eventTs: move.eventTs,
      captureAt: move.captureAt,
      rafNow: move.rafNow,
      rafTs: move.rafTs,
      delay: move.delay,
      handlerDuration: handler?.duration ?? null,
      clientX: move.clientX,
      target: move.target,
      mutationCount: moveMutations.length,
      firstMutationAt,
      lastMutationAt: moveMutations.length ? Math.max(...moveMutations.map((mutation) => mutation.at)) : null,
      postRafTaskAt: move.postRafTaskAt,
      postRafTaskDelay: move.postRafTaskDelay,
      postRafFromCapture: move.postRafFromCapture,
      trace: {
        captureTraceUs,
        rafTraceUs,
        rafMarkUs: rafMark?.ts ?? null,
        eventDispatchStartUs: eventDispatch?.ts ?? null,
        eventDispatchDurationUs: eventDispatch?.dur ?? null,
        eventDispatchEndUs: eventDispatch && eventDispatch.dur !== undefined ? eventDispatch.ts + eventDispatch.dur : null,
        eventDispatchType: eventDispatch?.args?.data?.type ?? null,
        rafEventStartUs: rafEvent?.ts ?? null,
        rafEventDurationUs: rafEvent?.dur ?? null,
        frame: frame === null ? null : {
          ...frame,
          captureToCommitStartUs: frame.commitStartUs - captureTraceUs,
          commitStartToPresentationUs: frame.presentationUs === null ? null : frame.presentationUs - frame.commitStartUs,
          captureToPresentationUs: frame.presentationUs === null ? null : frame.presentationUs - captureTraceUs,
          eventDispatchStartToPresentationUs: frame.presentationUs === null || eventDispatch === null ? null : frame.presentationUs - eventDispatch.ts,
          commitEndToPresentationUs: frame.presentationUs === null ? null : frame.presentationUs - frame.commitEndUs,
        },
      },
    }
  })
  uniqueFrames = new Set(moveTrace.map((move) => move.trace.frame?.frameSeqId).filter((value) => value !== undefined))
} else {
  moveTrace = moves.map((move) => {
    const handler = endSnapshot.state.handlers.find((entry) => entry.dragIndex === move.dragIndex && entry.eventTs === move.eventTs) ?? null
    const dragMoves = moves.filter((candidate) => candidate.dragIndex === move.dragIndex)
    const localPosition = dragMoves.indexOf(move)
    const nextMove = dragMoves[localPosition + 1]
    const dragInfo = endSnapshot.state.drags.find((entry) => entry.dragIndex === move.dragIndex)
    const endLimit = nextMove ? nextMove.captureAt : (dragInfo?.upAt ?? Infinity) + dragGapMs + 100
    const moveMutations = endSnapshot.state.mutations.filter((mutation) => mutation.at >= move.captureAt - 0.5 && mutation.at < (nextMove ? nextMove.captureAt : endLimit) && (mutation.dragIndex === undefined || mutation.dragIndex === move.dragIndex))
    return {
      index: move.index,
      dragIndex: move.dragIndex,
      moveId: move.moveId,
      eventTs: move.eventTs,
      captureAt: move.captureAt,
      rafNow: move.rafNow,
      rafTs: move.rafTs,
      delay: move.delay,
      handlerDuration: handler?.duration ?? null,
      clientX: move.clientX,
      target: move.target,
      mutationCount: moveMutations.length,
      firstMutationAt: moveMutations.length ? Math.min(...moveMutations.map((mutation) => mutation.at)) : null,
      lastMutationAt: moveMutations.length ? Math.max(...moveMutations.map((mutation) => mutation.at)) : null,
      postRafTaskAt: move.postRafTaskAt,
      postRafTaskDelay: move.postRafTaskDelay,
      postRafFromCapture: move.postRafFromCapture,
      trace: { traceEnabled: false, frame: null },
    }
  })
}

const round = {
  schemaVersion: 3,
  runKind: 'drag-trace-v6',
  traceEnabled,
  scheme: args.scheme ?? 'unspecified',
  variant: args.variant,
  productSourceSha: args.productSha,
  workspaceHeadSha: (() => {
    const result = spawnSync('git', ['-C', workspace, 'rev-parse', 'HEAD'], { encoding: 'utf8' })
    return result.status === 0 ? result.stdout.trim() : null
  })(),
  fixture: {
    distPath: path.resolve(args.fixture),
    sourcePath: path.resolve(args.fixtureSource),
    files: fixtureFiles,
    buildHash: fixtureBuildHash,
    sourceHash: fixtureSourceHash,
  },
  protocol: 'fresh Chromium per round; fixture drags (price resize handle, 20 x +3px pointermove with 16ms sleep, pointerup) with configurable drags/dragGapMs; trace mode ' + (traceEnabled ? 'on categories ' + traceCategories : 'off (no CDP tracing; rAF/mutation/post-rAF setTimeout proxy only)') + '; no forced layout in MutationObserver; trace stages BMF-window/flow-id when enabled; raw brotli trace optional.',
  drags,
  dragGapMs,
  warmup,
  sequence: Number(args.sequence),
  pair: Number(args.pair),
  orderPosition: args.orderPosition,
  bodyStyleMode: bodyStyle,
  cssMode,
  injectedCss: cssOverrides[cssMode] || null,
  url: args.url,
  browser: { version: browserVersion, userAgent: initial.userAgent },
  initial: {
    mountedRows: initial.mountedRows,
    mountedRowsCvAuto: initial.mountedRowsCvAuto,
    mountedRowsCvVisible: initial.mountedRowsCvVisible,
    overscanAttrRows: initial.overscanAttrRows,
    resizingAttr: initial.resizingAttr,
    bodyStyle: initial.bodyStyle,
    startWidth: initial.startWidth,
  },
  viewport: initial.viewport,
  timerResolution: timer,
  startedAt,
  endedAt: new Date().toISOString(),
  loadavgBefore,
  loadavgAfter,
  bodyStyle: {
    mode: bodyStyle,
    initial: endSnapshot.state.bodyStyleInitial,
    afterDown: endSnapshot.state.bodyStyleAfterDown,
    afterDownByDrag: endSnapshot.state.bodyStyleAfterDownByDrag,
  },
  traceCategories: traceEnabled ? traceCategories : null,
  traceAlignment: traceEnabled ? { offsetMs, marker: 'probe:align:end' } : null,
  traceEnabled,
  longTasks: endSnapshot.state.longTasks,
  frameTimes: endSnapshot.state.frames,
  trace: traceEnabled ? {
    eventCount: traceEvents.length,
    pointermoveDispatchCount: eventDispatchPointermoves.length,
    fireAnimationFrameCount: fireAnimationFrames.length,
    paintEventCount: traceEvents.filter((event) => event.name === 'Paint').length,
    commitCount: commitEvents.length,
    bmfCount: bmfEvents.length,
    animationFrameBeginCount: animationFrameBegins.length,
    presentationMarkerCount: allPresentations.length,
    mappedUniqueFrames: uniqueFrames.size,
  } : { eventCount: 0, mappedUniqueFrames: 0, enabled: false },
  rawTrace: rawTraceMeta,
  frames: frames.map((frame) => ({
    frameSeqId: frame.frameSeqId,
    bmfAssociation: frame.bmfAssociation,
    bmfStartUs: frame.bmfStartUs,
    bmfEndUs: frame.bmfEndUs,
    bmfDurationUs: frame.bmfDurationUs,
    commitStartUs: frame.commitStartUs,
    commitEndUs: frame.commitEndUs,
    commitDurationUs: frame.commitDurationUs,
    paintEventCount: frame.paintEventCount,
    paintTopLevelCount: frame.paintTopLevelCount,
    paintEventSumUs: frame.paintEventSumUs,
    paintWallUs: frame.paintWallUs,
    paintMaxUs: frame.paintMaxUs,
    updateLayoutTreeUs: frame.updateLayoutTreeUs,
    layoutUs: frame.layoutUs,
    prePaintTotalUs: frame.prePaintTotalUs,
    prePaintWaitUs: frame.prePaintWaitUs,
    prePaintExclusiveUs: frame.prePaintExclusiveUs,
    waitForCommitUs: frame.waitForCommitUs,
    layerizeUs: frame.layerizeUs,
    paintArtifactCompositorUs: frame.paintArtifactCompositorUs,
    paintArtifactCompositorOverlapLayerizeUs: frame.paintArtifactCompositorOverlapLayerizeUs,
    paintArtifactCompositorNestedInLayerize: frame.paintArtifactCompositorNestedInLayerize,
    stageUnionIncludingWaitUs: frame.stageUnionIncludingWaitUs,
    stageWorkExcludingWaitUs: frame.stageWorkExcludingWaitUs,
    rafCallbacksInBmfUs: frame.rafCallbacksInBmfUs,
    phaseWorkWithRafExcludingWaitUs: frame.phaseWorkWithRafExcludingWaitUs,
    stageEventCounts: frame.stageEventCounts,
    presentationUs: frame.presentationUs,
    presentationAssociation: frame.presentationAssociation,
    presentationProxy: frame.presentationProxy,
    presentationFlowId: frame.presentationFlowId,
    flowMarkerCount: frame.flowMarkerCount,
    flowInvalidBeforeCommitEndCount: frame.flowInvalidBeforeCommitEndCount,
    flowInvalidInCommitCount: frame.flowInvalidInCommitCount,
    flowValidAfterCommitEndCount: frame.flowValidAfterCommitEndCount,
  })),
  moves: moveTrace,
  dragsSummary: endSnapshot.state.drags,
  mutations: endSnapshot.state.mutations,
  handlers: endSnapshot.state.handlers,
  startWidth: initial.startWidth,
  endWidth: finalWidth,
  pageErrors,
  consoleErrors,
}
if (!existsSync(path.dirname(args.out))) mkdirSync(path.dirname(args.out), { recursive: true })
writeFileSync(args.out, JSON.stringify(round, null, 2))
console.log(JSON.stringify({
  out: args.out,
  variant: args.variant,
  scheme: round.scheme,
  cssMode,
  sequence: round.sequence,
  pair: round.pair,
  orderPosition: round.orderPosition,
  traceEnabled: round.traceEnabled,
  drags: round.drags,
  moves: round.moves.length,
  uniqueFrames: round.trace.mappedUniqueFrames,
  bmfCount: round.trace.bmfCount,
  rawTrace: round.rawTrace,
  loadavgBefore: round.loadavgBefore,
  loadavgAfter: round.loadavgAfter,
}))
