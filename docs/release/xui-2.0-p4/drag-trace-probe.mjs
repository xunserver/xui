#!/usr/bin/env node
// One traced drag round. Usage:
// node drag-trace-probe.mjs --url <url> --out <json> --variant baseline|after --productSha <sha>
//   --fixture <fixture-dist> --fixtureSource <fixture-source> --bodyStyle natural|force-on|force-off
//   --sequence <n> --pair <n> --orderPosition <baseline-first|after-first|...> [--rawTrace <json>]
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { spawnSync } from 'node:child_process'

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
const required = ['url', 'out', 'variant', 'productSha', 'fixture', 'fixtureSource', 'bodyStyle', 'sequence', 'pair', 'orderPosition']
for (const key of required) if (args[key] === undefined) throw new Error(`missing --${key}`)
const bodyStyle = args.bodyStyle
if (!['natural', 'force-on', 'force-off'].includes(bodyStyle)) throw new Error(`unsupported --bodyStyle ${bodyStyle}`)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const readLoadavg = () => {
  const [one, five, fifteen] = readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/).slice(0, 3).map(Number)
  return [one, five, fifteen]
}
const directoryHash = (directory, filter = null) => {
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
const fixtureSourceHash = existsSync(args.fixtureSource) ? directoryHash(args.fixtureSource) : null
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
await sleep(200)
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
const prepared = await page.evaluate(() => {
  const state = {
    active: false,
    moveIndex: 0,
    moves: [],
    mutations: [],
    handlers: [],
    bodyStyleInitial: { cursor: document.body.style.cursor, userSelect: document.body.style.userSelect },
    bodyStyleAfterDown: null,
    startWidth: null,
  }
  window.__dragTrace = state
  const grid = document.querySelector('[data-testid="perf-grid"]')
  if (grid === null) throw new Error('missing perf grid')
  state.startWidth = grid.querySelector('[role="columnheader"][data-column-id="price"]')?.getBoundingClientRect().width ?? null
  const getHeader = () => grid.querySelector('[role="columnheader"][data-column-id="price"]')
  const origAdd = window.addEventListener.bind(window)
  window.addEventListener = function patchedAddEventListener(type, listener, options) {
    if (type === 'pointermove' && typeof listener === 'function' && !listener.__dragTraceWrapped) {
      const wrapped = function wrappedPointerMove(event) {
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
            order: state.handlers.length,
          })
        }
      }
      wrapped.__dragTraceWrapped = true
      return origAdd(type, wrapped, options)
    }
    return origAdd(type, listener, options)
  }
  origAdd('pointerdown', (event) => {
    if (event.target instanceof Element && event.target.closest('.x-data-grid-resize-handle')) {
      state.active = true
      state.moveIndex = 0
      state.downAt = performance.now()
    }
  }, true)
  origAdd('pointermove', (event) => {
    if (!state.active) return
    const index = state.moveIndex
    state.moveIndex += 1
    const captureAt = performance.now()
    const entry = {
      index,
      eventTs: event.timeStamp,
      captureAt,
      clientX: event.clientX,
      rafNow: null,
      rafTs: null,
      delay: null,
      trace: {},
    }
    state.moves.push(entry)
    performance.mark(`probe:move:${index}:capture`)
    requestAnimationFrame((rafTs) => {
      entry.rafNow = performance.now()
      entry.rafTs = rafTs
      entry.delay = entry.rafNow - captureAt
      performance.mark(`probe:move:${index}:raf`)
    })
  }, true)
  origAdd('pointerup', () => {
    if (!state.active) return
    state.active = false
    state.upAt = performance.now()
  }, true)
  origAdd('pointercancel', () => {
    if (!state.active) return
    state.active = false
    state.upAt = performance.now()
  }, true)
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target
      if (target instanceof HTMLElement && target.matches('[role="columnheader"][data-column-id="price"]')) {
        state.mutations.push({
          at: performance.now(),
          width: target.getBoundingClientRect().width,
          moveCount: state.moves.length,
        })
      }
    }
  })
  observer.observe(grid, { subtree: true, attributes: true, attributeFilter: ['style'] })
  return true
})

const handle = page.locator('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"] .x-data-grid-resize-handle')
const box = await handle.boundingBox()
if (box === null) throw new Error('missing resize handle')
const cx = box.x + box.width / 2
const cy = box.y + box.height / 2
const traceCategories = 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,blink.user_timing,cc,gpu,viz,toplevel,blink,benchmark'
const traceChunks = []
cdp.on('Tracing.dataCollected', (event) => traceChunks.push(...event.value))
let resolveTrace
const traceDone = new Promise((resolve) => {
  resolveTrace = resolve
})
cdp.on('Tracing.tracingComplete', resolveTrace)
await page.mouse.move(cx, cy)
await page.evaluate(() => performance.mark('probe:align:start'))
await cdp.send('Tracing.start', { categories: traceCategories, transferMode: 'ReportEvents' })
await page.mouse.down()
if (bodyStyle !== 'natural') {
  await page.evaluate((mode) => {
    if (mode === 'force-on') {
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
    } else {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    window.__dragTrace.bodyStyleAfterDown = {
      cursor: document.body.style.cursor,
      userSelect: document.body.style.userSelect,
    }
  }, bodyStyle)
}
if (bodyStyle === 'natural') {
  await page.evaluate(() => {
    window.__dragTrace.bodyStyleAfterDown = {
      cursor: document.body.style.cursor,
      userSelect: document.body.style.userSelect,
    }
  })
}
for (let step = 1; step <= 20; step += 1) {
  await page.mouse.move(cx + step * 3, cy)
  await sleep(16)
}
await page.mouse.up()
await sleep(150)
const endSnapshot = await page.evaluate(() => {
  performance.mark('probe:align:end')
  return {
    now: performance.now(),
    userAgent: navigator.userAgent,
    innerWidth: innerWidth,
    innerHeight: innerHeight,
    devicePixelRatio: devicePixelRatio,
    state: window.__dragTrace,
    headerWidth: document.querySelector('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"]')?.getBoundingClientRect().width ?? null,
  }
})
await sleep(50)
await cdp.send('Tracing.end')
await Promise.race([traceDone, sleep(5000)])
const traceEvents = traceChunks
if (args.rawTrace) writeFileSync(args.rawTrace, JSON.stringify({ traceEvents }))
const loadavgAfter = readLoadavg()
await context.close()
await browser.close()

// Trace extraction.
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
const offsetMs = alignEnd.ts / 1000 - alignEnd.args.data.startTime
const perfToTraceUs = (perfMs) => (perfMs + offsetMs) * 1000
const eventDispatchPointermoves = traceEvents
  .filter((event) => event.name === 'EventDispatch' && event.args?.data?.type === 'pointermove')
  .sort((a, b) => a.ts - b.ts)
const fireAnimationFrames = traceEvents
  .filter((event) => event.name === 'FireAnimationFrame')
  .sort((a, b) => a.ts - b.ts)
const commitEvents = traceEvents
  .filter((event) => event.name === 'Commit' && event.dur !== undefined && event.args?.frameSeqId !== undefined)
  .sort((a, b) => a.ts - b.ts)
const presentationBySequence = new Map()
for (const event of traceEvents) {
  if (event.name !== 'AnimationFrame::Presentation') continue
  const sequence = event.args?.begin_frame_id?.sequence_number
  if (sequence === undefined) continue
  if (!presentationBySequence.has(sequence)) presentationBySequence.set(sequence, [])
  presentationBySequence.get(sequence).push(event.ts)
}
for (const [sequence, values] of presentationBySequence) {
  values.sort((a, b) => a - b)
  presentationBySequence.set(sequence, values)
}
const paintEvents = traceEvents.filter((event) => event.name === 'Paint').sort((a, b) => a.ts - b.ts)
const lifecycleNames = new Set(['UpdateLayoutTree', 'Layout', 'PrePaint', 'Layerize', 'UpdateLayer'])
const lifecycleEvents = traceEvents.filter((event) => lifecycleNames.has(event.name)).sort((a, b) => a.ts - b.ts)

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
const frames = []
for (let index = 0; index < commitEvents.length; index += 1) {
  const commit = commitEvents[index]
  const sequence = commit.args.frameSeqId
  const commitStartUs = commit.ts
  const commitEndUs = commit.ts + (commit.dur ?? 0)
  const previousCommit = index > 0 ? commitEvents[index - 1] : null
  const previousEndUs = previousCommit ? previousCommit.ts + (previousCommit.dur ?? 0) : -Infinity
  const paints = paintEvents.filter((event) => event.ts >= previousEndUs - 1 && event.ts <= commitStartUs + 1)
  const lifecycles = lifecycleEvents.filter((event) => event.ts >= previousEndUs - 1 && event.ts <= commitStartUs + 1)
  const presentationValues = presentationBySequence.get(sequence) ?? []
  const presentationUs = presentationValues.length > 0 ? presentationValues[0] : null
  const lifecycleDur = (name) => lifecycles.filter((event) => event.name === name).reduce((sum, event) => sum + (event.dur ?? 0), 0)
  frames.push({
    frameSeqId: sequence,
    commitStartUs,
    commitEndUs,
    commitDurationUs: commit.dur ?? 0,
    paintCount: paints.length,
    paintDurationUs: paints.reduce((sum, event) => sum + (event.dur ?? 0), 0),
    paintMaxUs: paints.reduce((max, event) => Math.max(max, event.dur ?? 0), 0),
    paintStartUs: paints.length ? Math.min(...paints.map((event) => event.ts)) : null,
    paintEndUs: paints.length ? Math.max(...paints.map((event) => event.ts + (event.dur ?? 0))) : null,
    lifecycle: {
      updateLayoutTreeUs: lifecycleDur('UpdateLayoutTree'),
      layoutUs: lifecycleDur('Layout'),
      prepaintUs: lifecycleDur('PrePaint'),
      layerizeUs: lifecycleDur('Layerize'),
      updateLayerUs: lifecycleDur('UpdateLayer'),
    },
    presentationUs,
    presentationCount: presentationValues.length,
  })
}

const moves = endSnapshot.state.moves
const paintFrames = frames.filter((frame) => frame.paintCount > 0)
const frameSummary = (frame) => ({
  frameSeqId: frame.frameSeqId,
  commitStartUs: frame.commitStartUs,
  commitEndUs: frame.commitEndUs,
  commitDurationUs: frame.commitDurationUs,
  paintCount: frame.paintCount,
  paintDurationUs: frame.paintDurationUs,
  paintMaxUs: frame.paintMaxUs,
  paintStartUs: frame.paintStartUs,
  paintEndUs: frame.paintEndUs,
  lifecycle: frame.lifecycle,
  presentationUs: frame.presentationUs,
  presentationCount: frame.presentationCount,
})
const moveTrace = moves.map((move, movePosition) => {
  const nextMove = moves[movePosition + 1]
  const moveMutations = endSnapshot.state.mutations.filter((mutation) => mutation.at >= move.captureAt - 0.5 && (nextMove ? mutation.at < nextMove.captureAt : true))
  const firstMutationAt = moveMutations.length ? Math.min(...moveMutations.map((mutation) => mutation.at)) : null
  const firstMutationTraceUs = firstMutationAt === null ? null : perfToTraceUs(firstMutationAt)
  const captureMark = (userTiming.get(`probe:move:${move.index}:capture`) ?? [])[0]
  const rafMark = (userTiming.get(`probe:move:${move.index}:raf`) ?? [])[0]
  const captureTraceUs = captureMark?.ts ?? perfToTraceUs(move.captureAt)
  const rafTraceUs = rafMark?.ts ?? (move.rafNow === null ? null : perfToTraceUs(move.rafNow))
  const dispatch = eventDispatchPointermoves.length
    ? findContainingOrNearest(eventDispatchPointermoves, captureTraceUs, 2000)
    : null
  const dispatchContaining = dispatch !== null && dispatch.ts <= captureTraceUs && dispatch.ts + (dispatch.dur ?? 0) >= captureTraceUs ? dispatch : null
  const eventDispatch = dispatchContaining ?? dispatch
  const rafEvent = rafTraceUs === null ? null : findContainingOrNearest(fireAnimationFrames, rafTraceUs, 1500)
  const mutationFrame = firstMutationTraceUs === null ? null : paintFrames.find((candidate) => candidate.commitStartUs > firstMutationTraceUs) ?? null
  const frame = mutationFrame ?? paintFrames.find((candidate) => candidate.commitStartUs > captureTraceUs) ?? null
  const handler = endSnapshot.state.handlers[move.index] ?? null
  return {
    index: move.index,
    eventTs: move.eventTs,
    captureAt: move.captureAt,
    rafNow: move.rafNow,
    rafTs: move.rafTs,
    delay: move.delay,
    handlerDuration: handler?.duration ?? null,
    clientX: move.clientX,
    mutationCount: moveMutations.length,
    firstMutationAt,
    lastMutationAt: moveMutations.length ? Math.max(...moveMutations.map((mutation) => mutation.at)) : null,
    trace: {
      captureMarkUs: captureMark?.ts ?? null,
      rafMarkUs: rafMark?.ts ?? null,
      captureToRafMarkUs: captureMark && rafMark ? rafMark.ts - captureMark.ts : null,
      eventDispatchStartUs: eventDispatch?.ts ?? null,
      eventDispatchDurationUs: eventDispatch?.dur ?? null,
      eventDispatchEndUs: eventDispatch && eventDispatch.dur !== undefined ? eventDispatch.ts + eventDispatch.dur : null,
      eventDispatchType: eventDispatch?.args?.data?.type ?? null,
      rafEventStartUs: rafEvent?.ts ?? null,
      rafEventDurationUs: rafEvent?.dur ?? null,
      rafEventEndUs: rafEvent && rafEvent.dur !== undefined ? rafEvent.ts + rafEvent.dur : null,
      frame: frame === null ? null : {
        frameSeqId: frame.frameSeqId,
        commitStartUs: frame.commitStartUs,
        commitEndUs: frame.commitEndUs,
        commitDurationUs: frame.commitDurationUs,
        paintCount: frame.paintCount,
        paintDurationUs: frame.paintDurationUs,
        paintMaxUs: frame.paintMaxUs,
        paintStartUs: frame.paintStartUs,
        paintEndUs: frame.paintEndUs,
        lifecycle: frame.lifecycle,
        presentationUs: frame.presentationUs,
        presentationCount: frame.presentationCount,
        captureToCommitStartUs: frame.commitStartUs - captureTraceUs,
        commitStartToPresentationUs: frame.presentationUs === null ? null : frame.presentationUs - frame.commitStartUs,
        captureToPresentationUs: frame.presentationUs === null ? null : frame.presentationUs - captureTraceUs,
        eventDispatchStartToPresentationUs: frame.presentationUs === null || eventDispatch === null ? null : frame.presentationUs - eventDispatch.ts,
        commitEndToPresentationUs: frame.presentationUs === null ? null : frame.presentationUs - frame.commitEndUs,
      },
    },
  }
})
const round = {
  schemaVersion: 1,
  runKind: 'drag-trace',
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
  protocol: 'fresh Chromium per round; same fixture drag (price resize handle, 20 x +3px pointermove with 16ms sleep, pointerup); trace categories ' + traceCategories + '; no product code changes',
  sequence: Number(args.sequence),
  pair: Number(args.pair),
  orderPosition: args.orderPosition,
  bodyStyleMode: bodyStyle,
  url: args.url,
  viewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
  browser: { version: browserVersion, userAgent: endSnapshot.userAgent ?? null, innerWidth: endSnapshot.innerWidth, innerHeight: endSnapshot.innerHeight, devicePixelRatio: endSnapshot.devicePixelRatio },
  timerResolution: timer,
  startedAt,
  endedAt: new Date().toISOString(),
  loadavgBefore,
  loadavgAfter,
  bodyStyle: {
    mode: bodyStyle,
    initial: endSnapshot.state.bodyStyleInitial,
    afterDown: endSnapshot.state.bodyStyleAfterDown,
  },
  traceCategories,
  traceAlignment: { offsetMs, marker: 'probe:align:end' },
  trace: {
    eventCount: traceEvents.length,
    pointermoveDispatchCount: eventDispatchPointermoves.length,
    fireAnimationFrameCount: fireAnimationFrames.length,
    paintEventCount: paintEvents.length,
    commitCount: commitEvents.length,
    paintFrameCount: paintFrames.length,
    presentationMarkers: frames.filter((frame) => frame.presentationUs !== null).length,
  },
  frames: frames.map(frameSummary),
  moves: moveTrace,
  mutations: endSnapshot.state.mutations,
  handlers: endSnapshot.state.handlers,
  startWidth: endSnapshot.state.startWidth ?? null,
  endWidth: endSnapshot.headerWidth,
  pageErrors,
  consoleErrors,
}
if (args.rawTrace) round.rawTraceFile = path.basename(args.rawTrace)
if (!existsSync(path.dirname(args.out))) mkdirSync(path.dirname(args.out), { recursive: true })
writeFileSync(args.out, JSON.stringify(round, null, 2))
console.log(JSON.stringify({
  out: args.out,
  variant: args.variant,
  sequence: round.sequence,
  pair: round.pair,
  orderPosition: round.orderPosition,
  bodyStyleMode: round.bodyStyleMode,
  moves: round.moves.length,
  frames: round.trace.paintFrameCount,
  traceEvents: round.trace.eventCount,
  loadavgBefore: round.loadavgBefore,
  loadavgAfter: round.loadavgAfter,
  startedAt: round.startedAt,
  endedAt: round.endedAt,
}))
