import { readFileSync } from 'node:fs'
import { XuiVirtualizerEngine } from '../dist/engine/adapter.js'
import { resolveColumns } from '../dist/model/columns.js'
import { normalizeState } from '../dist/model/state.js'
import { sortRows } from '../dist/model/sorting.js'
import { GridFrameScheduler } from '../dist/realtime/frame-scheduler.js'

const scenario = JSON.parse(
  readFileSync(new URL('./scenario.json', import.meta.url), 'utf8'),
)
const baselineUrl = new URL('./baseline.json', import.meta.url)
const check = process.argv.includes('--check')
const TIMING_METRICS = ['sortMs', 'columnModelMs', 'virtualizerMs', 'framePublishMs']
const STRUCTURAL_METRICS = [
  'mountedRows',
  'visibleCells',
  'realtimeSubscriptions',
  'frameSubscriptions',
  'updatesCoalescedPerKey',
]

function median(values) {
  const sorted = [...values].sort((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

function measure(operation, runs = scenario.runs, warmup = scenario.warmupRuns) {
  for (let index = 0; index < warmup; index += 1) operation()
  const raw = []
  const normalized = []
  for (let index = 0; index < runs; index += 1) {
    const calibrationStart = performance.now()
    calibrateOnce()
    const calibration = performance.now() - calibrationStart
    const start = performance.now()
    operation()
    const elapsed = performance.now() - start
    raw.push(elapsed)
    normalized.push(elapsed / calibration)
  }
  return { ms: median(raw), normalized: Math.min(...normalized) }
}

function calibrateOnce() {
  let value = 0
  for (let index = 0; index < 5_000_000; index += 1) {
    value = (value + index) % 1_000_003
  }
  if (value === -1) throw new Error('unreachable')
}

function measureCalibration() {
  calibrateOnce()
  const values = []
  for (let index = 0; index < 3; index += 1) {
    const start = performance.now()
    calibrateOnce()
    values.push(performance.now() - start)
  }
  return median(values)
}

const rows = Array.from({ length: scenario.logicalRows }, (_, index) => {
  const row = { id: `row-${index}`, price: (index * 7919) % 100_000 }
  for (let column = 1; column < scenario.columns; column += 1) {
    row[`c${column}`] = `value-${index % 97}-${column}`
  }
  return row
})

const columns = Array.from({ length: scenario.columns }, (_, index) => ({
  id: index === 0 ? 'price' : `c${index}`,
  header: `Column ${index}`,
  width: 120,
}))

const columnModelState = normalizeState({
  columnPinning: { left: ['price'], right: [] },
  columnSizing: { price: 140 },
})
const columnsById = resolveColumns(columns, columnModelState).byId

function measureSort() {
  return measure(() => {
    sortRows(rows, columnsById, [{ id: 'price', desc: false }])
  })
}

function measureColumnModel() {
  return measure(() => {
    for (let index = 0; index < 10_000; index += 1) {
      resolveColumns(columns, columnModelState)
    }
  })
}

function createVirtualizer() {
  return new XuiVirtualizerEngine({
    count: rows.length,
    estimateSize: () => scenario.rowHeight,
    getScrollElement: () => null,
    observeElementRect: () => {},
    observeElementOffset: () => {},
    initialRect: {
      width: scenario.visibleViewport.width,
      height: scenario.visibleViewport.height,
    },
    overscan: scenario.overscan,
  })
}

function measureVirtualizer() {
  return measure(() => {
    for (let index = 0; index < 100; index += 1) {
      const virtualizer = createVirtualizer()
      virtualizer.getVirtualItems()
    }
  })
}

function keyId(key) {
  return `${key.rowId}\u0000${key.columnId}`
}

function createFrameBenchmark() {
  const keys = Array.from({ length: scenario.realtimeKeys }, (_, index) => ({
    rowId: `row-${index}`,
    columnId: 'price',
  }))
  const values = new Map(keys.map((key) => [keyId(key), 0]))
  const listeners = new Map(keys.map((key) => [keyId(key), new Set()]))
  const counts = new Map(keys.map((key) => [keyId(key), 0]))

  const store = {
    subscribe(key, listener) {
      const id = keyId(key)
      listeners.get(id).add(listener)
      return () => listeners.get(id)?.delete(listener)
    },
    getSnapshot(key) {
      return values.get(keyId(key))
    },
  }

  const frames = []
  const scheduler = new GridFrameScheduler(store, {
    requestFrame: (callback) => {
      frames.push(callback)
      return frames.length
    },
    cancelFrame: (id) => {
      frames[id - 1] = () => {}
    },
    active: true,
  })

  for (const key of keys) {
    scheduler.subscribe(key, () => {
      const id = keyId(key)
      counts.set(id, (counts.get(id) ?? 0) + 1)
    })
  }

  const run = () => {
    for (let index = 0; index < scenario.realtimeUpdates; index += 1) {
      const key = keys[index % keys.length]
      const id = keyId(key)
      values.set(id, index)
      for (const listener of [...listeners.get(id)]) listener()
    }
    const start = performance.now()
    for (const callback of frames.splice(0)) callback()
    return performance.now() - start
  }

  return { run, counts }
}

function measureFramePublish() {
  for (let index = 0; index < scenario.warmupRuns; index += 1) {
    createFrameBenchmark().run()
  }
  const raw = []
  const normalized = []
  let coalesced = 0
  for (let index = 0; index < scenario.runs; index += 1) {
    const benchmark = createFrameBenchmark()
    const calibrationStart = performance.now()
    calibrateOnce()
    const calibration = performance.now() - calibrationStart
    const elapsed = benchmark.run()
    raw.push(elapsed)
    normalized.push(elapsed / calibration)
    coalesced = Math.max(coalesced, ...benchmark.counts.values())
  }
  return { ms: median(raw), normalized: Math.min(...normalized), coalesced }
}

const calibrationMs = measureCalibration()
const virtualizerSummary = createVirtualizer()
const virtualItems = virtualizerSummary.getVirtualItems()
const sortResult = measureSort()
const columnModelResult = measureColumnModel()
const virtualizerResult = measureVirtualizer()
const frameResult = measureFramePublish()

const mountedRows = virtualItems.length
const realtimeSubscriptions = mountedRows * 2

const report = {
  scenarioVersion: 1,
  generatedAt: new Date().toISOString(),
  node: process.version,
  platform: `${process.platform}-${process.arch}`,
  scenario,
  calibrationMs,
  sortMs: sortResult.ms,
  columnModelMs: columnModelResult.ms,
  virtualizerMs: virtualizerResult.ms,
  framePublishMs: frameResult.ms,
  mountedRows,
  visibleCells: mountedRows * scenario.columns,
  realtimeSubscriptions,
  frameSubscriptions: scenario.realtimeKeys,
  updatesCoalescedPerKey: frameResult.coalesced,
}

report.normalized = {
  sortMs: sortResult.normalized,
  columnModelMs: columnModelResult.normalized,
  virtualizerMs: virtualizerResult.normalized,
  framePublishMs: frameResult.normalized,
}

if (!check) {
  console.log(JSON.stringify(report, null, 2))
  process.exit(0)
}

const baseline = JSON.parse(readFileSync(baselineUrl, 'utf8'))
const tolerance = scenario.timingTolerance
const failures = []

for (const metric of TIMING_METRICS) {
  const expected = baseline.normalized?.[metric]
  const actual = report.normalized[metric]
  if (typeof expected !== 'number') {
    failures.push(`${metric}: baseline is missing a normalized value`)
    continue
  }
  if (actual > expected * (1 + tolerance)) {
    failures.push(
      `${metric}: ${actual.toFixed(4)} > ${expected.toFixed(4)} × ${1 + tolerance} (tolerance ${Math.round(tolerance * 100)}%)`,
    )
  }
}

for (const metric of STRUCTURAL_METRICS) {
  if (report[metric] !== baseline[metric]) {
    failures.push(`${metric}: ${report[metric]} !== baseline ${baseline[metric]}`)
  }
}

if (failures.length > 0) {
  console.error('DataGrid benchmark check failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

console.log(
  `DataGrid benchmark check passed (tolerance ${Math.round(tolerance * 100)}%, ` +
    `calibration ${calibrationMs.toFixed(1)}ms, mounted rows ${mountedRows})`,
)
