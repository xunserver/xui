#!/usr/bin/env node
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const evidence = path.join(root, 'after-48d05ed', 'drag-timing')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const quantile = (values, q) => {
  const sorted = [...values].sort((a, b) => a - b)
  if (sorted.length === 0) return null
  const index = (sorted.length - 1) * q
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  if (lower === upper) return sorted[lower]
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower)
}
const round = (value, digits = 3) => (typeof value === 'number' && Number.isFinite(value) ? Number(value.toFixed(digits)) : null)
const mean = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null)
const deltaPct = (base, after) => (base ? round(((after - base) / base) * 100, 1) : null)

function variantSummary(files) {
  const moves = []
  const roundP50 = []
  const roundP95 = []
  const handlers = []
  const mutations = []
  const eventToCapture = []
  let timer = null
  for (const file of files) {
    const data = readJson(file)
    timer ??= data.timer
    const delays = data.result.moves.map((move) => move.delay).filter((value) => typeof value === 'number')
    moves.push(...delays)
    roundP50.push(quantile(delays, 0.5))
    roundP95.push(quantile(delays, 0.95))
    handlers.push(...data.result.handlers.map((item) => item.duration).filter((value) => typeof value === 'number'))
    mutations.push(...data.result.mutations.map((item) => item.delay).filter((value) => typeof value === 'number'))
    eventToCapture.push(...data.result.moves.map((move) => move.eventToCapture).filter((value) => typeof value === 'number'))
  }
  const histogram = {}
  for (const value of moves) {
    const key = value.toFixed(1)
    histogram[key] = (histogram[key] ?? 0) + 1
  }
  return {
    rounds: files.length,
    timer,
    roundP50Ms: roundP50.map((value) => round(value)),
    roundP95Ms: roundP95.map((value) => round(value)),
    moveDelayMs: { mean: round(mean(moves)), median: round(quantile(moves, 0.5)), p95: round(quantile(moves, 0.95)), histogram },
    handlerDurationMs: { mean: round(mean(handlers)), median: round(quantile(handlers, 0.5)), p95: round(quantile(handlers, 0.95)), values: [...new Set(handlers.map((value) => round(value)))].sort((a, b) => a - b) },
    mutationToRafMs: { median: round(quantile(mutations, 0.5)), p95: round(quantile(mutations, 0.95)) },
    eventToCaptureMs: { mean: round(mean(eventToCapture)), median: round(quantile(eventToCapture, 0.5)), p95: round(quantile(eventToCapture, 0.95)) },
  }
}

function loadPairs(directory) {
  const files = readdirSync(directory).filter((entry) => /^pair-\d+-.*\.json$/.test(entry)).sort()
  const pairMap = new Map()
  for (const file of files) {
    const match = /^pair-(\d+)-(.+)\.json$/.exec(file)
    if (!match) continue
    const pair = Number(match[1])
    const variant = match[2]
    const list = pairMap.get(pair) ?? {}
    list[variant] = path.join(directory, file)
    pairMap.set(pair, list)
  }
  return pairMap
}

const officialRoot = path.join(root, 'after-48d05ed', 'controlled-retest', 'final')
const officialSummaries = {
  baseline: readJson(path.join(officialRoot, 'baseline', 'browser-metrics', 'browser-perf-summary.json')),
  after: readJson(path.join(officialRoot, 'after', 'browser-metrics', 'browser-perf-summary.json')),
}
const officialMetric = (name) => {
  const baselineValues = officialSummaries.baseline.aggregate[name].values
  const afterValues = officialSummaries.after.aggregate[name].values
  const paired = baselineValues.map((base, index) => ({
    pair: index + 1,
    baseline: base,
    after: afterValues[index],
    deltaPct: deltaPct(base, afterValues[index]),
  }))
  return {
    baselineValues: baselineValues.map((value) => round(value)),
    afterValues: afterValues.map((value) => round(value)),
    baselineMedian: round(officialSummaries.baseline.aggregate[name].median),
    afterMedian: round(officialSummaries.after.aggregate[name].median),
    baselineP95: round(officialSummaries.baseline.aggregate[name].p95),
    afterP95: round(officialSummaries.after.aggregate[name].p95),
    medianDeltaPct: deltaPct(officialSummaries.baseline.aggregate[name].median, officialSummaries.after.aggregate[name].median),
    p95DeltaPct: deltaPct(officialSummaries.baseline.aggregate[name].p95, officialSummaries.after.aggregate[name].p95),
    paired: paired.map((entry) => ({ ...entry, baseline: round(entry.baseline), after: round(entry.after) })),
    pairsOver10Pct: paired.filter((entry) => (entry.deltaPct ?? 0) > 10).length,
    pairsWorse: paired.filter((entry) => (entry.deltaPct ?? 0) > 0).length,
  }
}

const mainPairs = loadPairs(path.join(evidence, 'main'))
const baseFiles = []
const afterFiles = []
const pairedRows = []
for (const [pair, variants] of [...mainPairs.entries()].sort((a, b) => a[0] - b[0])) {
  if (!variants.baseline || !variants.after) throw new Error(`incomplete drag pair ${pair}`)
  baseFiles.push(variants.baseline)
  afterFiles.push(variants.after)
}
const baseline = variantSummary(baseFiles)
const after = variantSummary(afterFiles)
for (let index = 0; index < baseline.roundP50Ms.length; index += 1) {
  pairedRows.push({
    pair: index + 1,
    baselineP50Ms: baseline.roundP50Ms[index],
    afterP50Ms: after.roundP50Ms[index],
    p50DeltaPct: deltaPct(baseline.roundP50Ms[index], after.roundP50Ms[index]),
    baselineP95Ms: baseline.roundP95Ms[index],
    afterP95Ms: after.roundP95Ms[index],
    p95DeltaPct: deltaPct(baseline.roundP95Ms[index], after.roundP95Ms[index]),
  })
}
const p50Over10 = pairedRows.filter((row) => row.p50DeltaPct !== null && row.p50DeltaPct > 10)
const p95Over10 = pairedRows.filter((row) => row.p95DeltaPct !== null && row.p95DeltaPct > 10)
const cvPairs = loadPairs(path.join(evidence, 'controls-content-visibility'))
const cvSummary = {}
for (const name of ['baseline', 'baseline-cv', 'after', 'after-nocv']) {
  const files = []
  for (const variants of cvPairs.values()) if (variants[name]) files.push(variants[name])
  cvSummary[name] = variantSummary(files)
}
const spacingRoot = path.join(evidence, 'controls-event-spacing')
const spacingSummary = {}
for (const spacing of [15, 16, 17]) {
  for (const variant of ['baseline', 'after']) {
    const files = readdirSync(spacingRoot)
      .filter((entry) => entry.startsWith(`s${spacing}-`) && entry.endsWith(`-${variant}.json`))
      .sort()
      .map((entry) => path.join(spacingRoot, entry))
    spacingSummary[`s${spacing}-${variant}`] = variantSummary(files)
  }
}
const bodyPairs = loadPairs(path.join(evidence, 'controls-body-style'))
const bodySummary = {}
for (const name of ['keep', 'clear']) {
  const files = []
  for (const variants of bodyPairs.values()) if (variants[name]) files.push(variants[name])
  bodySummary[name] = variantSummary(files)
}

const report = {
  generatedAt: new Date().toISOString(),
  sourceCodeSha: '48d05edcd0c555a7f1faae5fdec7cc28db447580',
  historicalProbe: true,
  supersededBy: 'drag-trace-analysis.json',
  historicalMetadataGap: {
    roundJsonFiles: 58,
    missingPerRoundFields: ['loadavg', 'startedAt/timestamp', 'sequence/order', 'productSourceSha', 'fixtureBuildHash'],
    bodyStyleControl: 'Round-three bodyDragStyleKeepVsClear contained after-side files only (port 14711); new drag-trace-analysis.json body-style batch has baseline and after conditions.',
    action: 'Preserved as historical raw data; not backfilled with loadavg/timestamps/order.',
  },
  fixture: '100000 × 12, rowHeight 28, viewport 1440×900, grid height 640, overscan 8, seed 81, stream 424242, public @xunserver/xui dist',
  protocol: 'Fresh Chromium per round; exact fixture drag sequence (price resize handle, 20 pointermove steps of +3px with 16ms spacing unless noted, pointerup); alternating baseline 5d2ce99 / after 48d05ed; isolated fixture servers 14710/14711; taskset 0-3. Same pointermove capture-to-rAF delay formula as collect-browser-perf.mjs, plus wrapped DataGrid pointermove handler duration, event-to-handler latency and MutationObserver header-style-to-rAF delay.',
  timerResolution: {
    source: 'main probe page measurement: tight performance.now loop, 20000 iterations, unique non-zero deltas',
    crossOriginIsolated: baseline.timer?.crossOriginIsolated,
    uniqueDeltasMs: baseline.timer?.uniqueDeltas,
    note: 'performance.now is coarsened to 0.1ms ticks; all recorded move delays are multiples of 0.1ms.',
  },
  officialControlledRetest: {
    source: 'after-48d05ed/controlled-retest/final/{baseline,after}/browser-metrics/browser-perf-summary.json',
    fiveAlternatingPairs: true,
    p50Metric: officialMetric('dragMoveToNextRafP50Ms'),
    p95Metric: officialMetric('dragMoveToNextRafP95Ms'),
    note: 'Official 5-pair alternating round: per-round p50 exceeds 10% in 4/5 pairs (all worse) and per-round p95 exceeds 10% in 2/5 pairs (0 pairs strictly >10% faster; pair 2 is -2.4%); cross-round median/p95 aggregate deltas are +50%/+100% (p50 metric) and 0%/+48.3% (p95 metric). All absolute values are 0.05–0.305ms.',
  },
  mainAlternatingProbe: {
    pairs: pairedRows.length,
    baseline,
    after,
    paired: {
      rows: pairedRows,
      p50PairsOver10Pct: p50Over10.length,
      p50PairsWorseOrEqual: pairedRows.filter((row) => (row.p50DeltaPct ?? 0) > 0).length,
      p95PairsOver10Pct: p95Over10.length,
      p50CrossRoundDeltaPct: deltaPct(baseline.moveDelayMs.median, after.moveDelayMs.median),
      p95CrossRoundDeltaPct: deltaPct(baseline.moveDelayMs.p95, after.moveDelayMs.p95),
    },
    controlSummary: {
      contentVisibilityToggle: cvSummary,
      eventSpacingMs: spacingSummary,
      bodyDragStyleKeepVsClear: bodySummary,
    },
    conclusion: 'Historical round-three probe only; superseded by drag-trace-analysis.json. rAF callbacks and mutation-to-rAF are scheduling proxies, not paint/commit/presentation measurements. The earlier real-paint, same-frame-residual, and bilateral-body-style claims are withdrawn; the 58 historical JSON files lack per-round loadavg/timestamps/order and are preserved without backfill. The old ten-pair probe shows systematic after offsets (p50 7/10 >10%, p95 8/10 >10%, absolute mean +0.05/+0.1215ms); round-four traced sampling (drag-trace-analysis.json) locates the persistent ~0.1ms offset in pointermove EventDispatch with bilateral metadata-complete body-style controls and measured Paint/Commit/available Presentation markers.',
  },
}
writeFileSync(path.join(root, 'drag-timing-analysis.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify({ p50PairsOver10: p50Over10.length, p95PairsOver10: p95Over10.length, timer: report.timerResolution, baseline: baseline.moveDelayMs, after: after.moveDelayMs, handlerBase: baseline.handlerDurationMs, handlerAfter: after.handlerDurationMs, mutBase: baseline.mutationToRafMs, mutAfter: after.mutationToRafMs }, null, 2))
