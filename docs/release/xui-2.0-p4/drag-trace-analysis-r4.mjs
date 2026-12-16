#!/usr/bin/env node
// Recomputes round-four drag trace statistics from raw per-round JSON + batch manifests.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const evidence = path.join(root, 'after-48d05ed')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const round = (value, digits = 4) => (typeof value === 'number' && Number.isFinite(value) ? Number(value.toFixed(digits)) : null)
const mean = (values) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  return clean.length ? clean.reduce((a, b) => a + b, 0) / clean.length : null
}
const quantile = (values, q) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b)
  if (!clean.length) return null
  const index = (clean.length - 1) * q
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  return lower === upper ? clean[lower] : clean[lower] + (clean[upper] - clean[lower]) * (index - lower)
}
const summary = (values, digits = 4) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  if (!clean.length) return { n: 0, mean: null, median: null, p95: null, min: null, max: null }
  return {
    n: clean.length,
    mean: round(mean(clean), digits),
    median: round(quantile(clean, 0.5), digits),
    p95: round(quantile(clean, 0.95), digits),
    min: round(Math.min(...clean), digits),
    max: round(Math.max(...clean), digits),
  }
}
const deltaPct = (baseline, after) => {
  if (typeof baseline !== 'number' || typeof after !== 'number' || !Number.isFinite(baseline) || !Number.isFinite(after)) return null
  if (baseline === 0) return after === 0 ? 0 : null
  return round(((after - baseline) / Math.abs(baseline)) * 100, 1)
}
const roundFiles = (directory) =>
  readdirSync(directory)
    .filter((name) => name.endsWith('.json') && name !== 'batch-manifest.json')
    .sort()
    .map((name) => ({ name, path: path.join(directory, name) }))

// ---- Historical round-three ten-pair probe (no per-round metadata; preserved as-is) ----
const loadOldPair = (variant, pair) => readJson(path.join(evidence, 'drag-timing', 'main', `pair-${pair}-${variant}.json`))
const oldVariants = { baseline: [], after: [] }
for (let pair = 1; pair <= 10; pair += 1) {
  for (const variant of ['baseline', 'after']) {
    const data = loadOldPair(variant, pair)
    const delays = data.result.moves.map((move) => move.delay).filter((value) => typeof value === 'number')
    oldVariants[variant].push({
      pair,
      p50: quantile(delays, 0.5),
      p95: quantile(delays, 0.95),
      mean: mean(delays),
      delays,
      handlerMean: mean(data.result.handlers.map((item) => item.duration).filter((value) => typeof value === 'number')),
      mutationProxyMedian: quantile(data.result.mutations.map((item) => item.delay).filter((value) => typeof value === 'number'), 0.5),
      mutationProxyP95: quantile(data.result.mutations.map((item) => item.delay).filter((value) => typeof value === 'number'), 0.95),
      timer: data.timer,
      keys: Object.keys(data).sort(),
    })
  }
}
const oldPaired = (metric) =>
  oldVariants.baseline.map((base, index) => {
    const after = oldVariants.after[index]
    const baseValue = base[metric]
    const afterValue = after[metric]
    return {
      pair: base.pair,
      baseline: round(baseValue, 4),
      after: round(afterValue, 4),
      deltaPct: deltaPct(baseValue, afterValue),
      absoluteDelta: round(afterValue - baseValue, 4),
    }
  })
const oldDelayPooled = {
  baseline: summary(oldVariants.baseline.flatMap((entry) => entry.delays)),
  after: summary(oldVariants.after.flatMap((entry) => entry.delays)),
}
const oldPairedSummary = (rows) => ({
  rows,
  over10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct > 10).length,
  strictlyFasterOver10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < -10).length,
  negativeDeltaPct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < 0).length,
  absoluteDeltaMeanMs: round(mean(rows.map((row) => row.absoluteDelta)), 4),
  absoluteDeltaMedianMs: round(quantile(rows.map((row) => row.absoluteDelta), 0.5), 4),
})
const oldTenPairProbe = {
  source: 'after-48d05ed/drag-timing/main/pair-1..10-{baseline,after}.json (20 JSON bodies; 58 JSON total including historical controls)',
  historicalMetadataGap: {
    roundJsonFiles: 58,
    presentKeys: ['url', 'timer', 'result', 'pageErrors'],
    missingPerRoundFields: ['loadavg', 'startedAt/timestamp', 'sequence/order', 'productSourceSha', 'fixtureBuildHash'],
    consequence: 'Round-three probe sequence, host load and commit/build binding cannot be independently verified from the 58 historical JSON files; they are preserved unchanged and were not backfilled. New round-four drag-trace rounds supply this metadata.',
  },
  interleavedOrderVerifiableFromRaw: false,
  timerResolution: oldVariants.baseline[0].timer,
  perRound: {
    baselineP50Ms: oldVariants.baseline.map((entry) => round(entry.p50, 3)),
    afterP50Ms: oldVariants.after.map((entry) => round(entry.p50, 3)),
    baselineP95Ms: oldVariants.baseline.map((entry) => round(entry.p95, 3)),
    afterP95Ms: oldVariants.after.map((entry) => round(entry.p95, 3)),
  },
  pooledDelay: oldDelayPooled,
  p50Metric: {
    baselineMedianOfRoundsMs: round(quantile(oldVariants.baseline.map((entry) => entry.p50), 0.5), 3),
    afterMedianOfRoundsMs: round(quantile(oldVariants.after.map((entry) => entry.p50), 0.5), 3),
    medianOfRoundsDeltaPct: deltaPct(quantile(oldVariants.baseline.map((entry) => entry.p50), 0.5), quantile(oldVariants.after.map((entry) => entry.p50), 0.5)),
    ...oldPairedSummary(oldPaired('p50')),
  },
  p95Metric: {
    baselineMedianOfRoundsMs: round(quantile(oldVariants.baseline.map((entry) => entry.p95), 0.5), 3),
    afterMedianOfRoundsMs: round(quantile(oldVariants.after.map((entry) => entry.p95), 0.5), 3),
    medianOfRoundsDeltaPct: deltaPct(quantile(oldVariants.baseline.map((entry) => entry.p95), 0.5), quantile(oldVariants.after.map((entry) => entry.p95), 0.5)),
    ...oldPairedSummary(oldPaired('p95')),
  },
  handlerDurationMeanMs: {
    baseline: round(mean(oldVariants.baseline.map((entry) => entry.handlerMean)), 4),
    after: round(mean(oldVariants.after.map((entry) => entry.handlerMean)), 4),
  },
  mutationToNextRafProxyMs: {
    baselineMedianOfRounds: round(quantile(oldVariants.baseline.map((entry) => entry.mutationProxyMedian), 0.5), 3),
    afterMedianOfRounds: round(quantile(oldVariants.after.map((entry) => entry.mutationProxyMedian), 0.5), 3),
    note: 'Scheduling proxy only (MutationObserver callback to next rAF callback); not paint, commit, or presentation.',
  },
  retractedClaims: [
    'mutationToNextRaf / captureToNextRaf were not real paint or presentation measurements; rAF callback is a scheduling proxy.',
    'The earlier "same-frame residual <1 tick" statement was not computed by drag-timing-analysis.mjs and is withdrawn (recomputed residual = delay - rafDelta has p50 0.94->2.735ms on old raw, p95 1.689->7.365ms).',
    'The earlier bilateral body-style claim was based on after-only files (5 pairs all port 14711); new round-four body-style control includes both baseline and after.',
    'The 58 historical drag-timing JSON files do not contain per-round loadavg, timestamps or order and are not claimed to have them.',
  ],
}

// ---- Official final 5-pair controlled retest ----
const officialRoot = path.join(evidence, 'controlled-retest', 'final')
const officialSummaries = {
  baseline: readJson(path.join(officialRoot, 'baseline', 'browser-metrics', 'browser-perf-summary.json')),
  after: readJson(path.join(officialRoot, 'after', 'browser-metrics', 'browser-perf-summary.json')),
}
const officialMetric = (name) => {
  const baselineValues = officialSummaries.baseline.aggregate[name].values
  const afterValues = officialSummaries.after.aggregate[name].values
  const rows = baselineValues.map((base, index) => ({
    pair: index + 1,
    baseline: round(base, 4),
    after: round(afterValues[index], 4),
    deltaPct: deltaPct(base, afterValues[index]),
    absoluteDelta: round(afterValues[index] - base, 4),
  }))
  return {
    baselineValuesMs: baselineValues.map((value) => round(value, 4)),
    afterValuesMs: afterValues.map((value) => round(value, 4)),
    baselineMedianMs: round(officialSummaries.baseline.aggregate[name].median, 4),
    afterMedianMs: round(officialSummaries.after.aggregate[name].median, 4),
    medianDeltaPct: deltaPct(officialSummaries.baseline.aggregate[name].median, officialSummaries.after.aggregate[name].median),
    baselineP95Ms: round(officialSummaries.baseline.aggregate[name].p95, 4),
    afterP95Ms: round(officialSummaries.after.aggregate[name].p95, 4),
    p95DeltaPct: deltaPct(officialSummaries.baseline.aggregate[name].p95, officialSummaries.after.aggregate[name].p95),
    ...oldPairedSummary(rows),
  }
}
const officialControlledRetest = {
  source: 'after-48d05ed/controlled-retest/final/{baseline,after}/browser-metrics/browser-perf-summary.json',
  p50Metric: officialMetric('dragMoveToNextRafP50Ms'),
  p95Metric: officialMetric('dragMoveToNextRafP95Ms'),
  note: 'Official 5-pair alternating retest: per-round p50 exceeds 10% in 4/5 pairs and per-round p95 in 2/5 pairs (0 pairs strictly >10% faster; one p95 pair is -2.4%). Absolute values are 0.05-0.305ms.',
}

// ---- Round-four traced batches ----
const mainDir = path.join(evidence, 'drag-trace', 'main')
const bodyDir = path.join(evidence, 'drag-trace', 'body-style')
const mainManifest = readJson(path.join(mainDir, 'batch-manifest.json'))
const bodyManifest = readJson(path.join(bodyDir, 'batch-manifest.json'))
const mainRounds = roundFiles(mainDir).map((file) => ({ file: file.name, ...readJson(file.path) }))
const bodyRounds = roundFiles(bodyDir).map((file) => ({ file: file.name, ...readJson(file.path) }))
const metadataAuditFor = (label, rounds, manifest, expectedRounds) => {
  const requiredFields = ['sequence', 'pair', 'orderPosition', 'bodyStyleMode', 'productSourceSha', 'workspaceHeadSha', 'startedAt', 'endedAt', 'loadavgBefore', 'loadavgAfter', 'fixture', 'moves', 'frames', 'trace', 'bodyStyle']
  const missing = []
  for (const item of rounds) {
    for (const field of requiredFields) {
      if (item[field] === undefined || item[field] === null) missing.push({ file: item.file, field })
    }
    if (!item.fixture?.files || !item.fixture?.buildHash?.sha256 || !item.fixture?.sourceHash?.sha256) missing.push({ file: item.file, field: 'fixture hashes' })
    if (!Array.isArray(item.loadavgBefore) || item.loadavgBefore.length !== 3) missing.push({ file: item.file, field: 'loadavgBefore' })
    if (!Array.isArray(item.loadavgAfter) || item.loadavgAfter.length !== 3) missing.push({ file: item.file, field: 'loadavgAfter' })
    if (!item.trace?.eventCount || !item.trace?.paintFrameCount) missing.push({ file: item.file, field: 'trace summary' })
    if (item.moves.length !== 20 || item.handlers.length !== 20 || item.mutations.length !== 80) missing.push({ file: item.file, field: 'move/handler/mutation counts' })
    if (item.pageErrors.length !== 0 || item.consoleErrors.length !== 0) missing.push({ file: item.file, field: 'page/console errors' })
  }
  const sortedBySequence = [...rounds].sort((a, b) => a.sequence - b.sequence)
  const orderSequential = sortedBySequence.every((item, index) => item.sequence === index + 1)
  const timesMonotonic = sortedBySequence.every((item, index) => index === 0 || Date.parse(item.startedAt) >= Date.parse(sortedBySequence[index - 1].endedAt))
  const manifestMatches = manifest.order?.length === rounds.length && manifest.files?.length === rounds.length
  return {
    label,
    rounds: rounds.length,
    expectedRounds,
    missingFields: missing,
    expectedCountOk: rounds.length === expectedRounds,
    sequenceSequential: orderSequential,
    timestampsMonotonic: timesMonotonic,
    manifestFileCountMatches: manifestMatches,
    manifests: {
      main: { file: 'main/batch-manifest.json', label: mainManifest.label, startedAt: mainManifest.startedAt, endedAt: mainManifest.endedAt, orderLength: mainManifest.order?.length, sourceShas: mainManifest.sourceShas, fixture: mainManifest.fixture },
      bodyStyle: { file: 'body-style/batch-manifest.json', label: bodyManifest.label, startedAt: bodyManifest.startedAt, endedAt: bodyManifest.endedAt, orderLength: bodyManifest.order?.length, sourceShas: bodyManifest.sourceShas, fixture: bodyManifest.fixture },
    },
    loadavgRange: {
      mainBeforeOneMin: [round(Math.min(...mainRounds.map((r) => r.loadavgBefore[0])), 2), round(Math.max(...mainRounds.map((r) => r.loadavgBefore[0])), 2)],
      mainAfterOneMin: [round(Math.min(...mainRounds.map((r) => r.loadavgAfter[0])), 2), round(Math.max(...mainRounds.map((r) => r.loadavgAfter[0])), 2)],
      bodyBeforeOneMin: [round(Math.min(...bodyRounds.map((r) => r.loadavgBefore[0])), 2), round(Math.max(...bodyRounds.map((r) => r.loadavgBefore[0])), 2)],
      bodyAfterOneMin: [round(Math.min(...bodyRounds.map((r) => r.loadavgAfter[0])), 2), round(Math.max(...bodyRounds.map((r) => r.loadavgAfter[0])), 2)],
    },
    mainOrder: [...mainRounds].sort((a, b) => a.sequence - b.sequence).map((r) => ({ sequence: r.sequence, pair: r.pair, variant: r.variant, orderPosition: r.orderPosition, startedAt: r.startedAt, endedAt: r.endedAt, loadavgBefore: r.loadavgBefore })),
    bodyOrder: [...bodyRounds].sort((a, b) => a.sequence - b.sequence).map((r) => ({ sequence: r.sequence, block: r.pair, variant: r.variant, bodyStyle: r.bodyStyleMode, orderPosition: r.orderPosition, startedAt: r.startedAt, endedAt: r.endedAt, loadavgBefore: r.loadavgBefore, observedStyle: r.bodyStyle.afterDown })),
  }
}
const metadataAudit = {
  main: metadataAuditFor('main', mainRounds, mainManifest, 20),
  bodyStyle: metadataAuditFor('body-style', bodyRounds, bodyManifest, 24),
}

const moveValues = (roundData, extractor) =>
  roundData.moves.map((move) => {
    try {
      return extractor(move)
    } catch {
      return null
    }
  }).filter((value) => typeof value === 'number' && Number.isFinite(value))
const frameValue = (move, extractor) => (move.trace.frame ? extractor(move.trace.frame) : null)
const extractors = {
  captureToRafMs: (move) => move.delay,
  handlerDurationMs: (move) => move.handlerDuration,
  eventDispatchDurationMs: (move) => (move.trace.eventDispatchDurationUs === null ? null : move.trace.eventDispatchDurationUs / 1000),
  rafEventDurationMs: (move) => (move.trace.rafEventDurationUs === null ? null : move.trace.rafEventDurationUs / 1000),
  captureToRafMarkMs: (move) => (move.trace.captureToRafMarkUs === null ? null : move.trace.captureToRafMarkUs / 1000),
  paintDurationMs: (move) => frameValue(move, (frame) => frame.paintDurationUs / 1000),
  paintMaxMs: (move) => frameValue(move, (frame) => frame.paintMaxUs / 1000),
  paintCount: (move) => frameValue(move, (frame) => frame.paintCount),
  updateLayoutTreeMs: (move) => frameValue(move, (frame) => frame.lifecycle.updateLayoutTreeUs / 1000),
  layoutMs: (move) => frameValue(move, (frame) => frame.lifecycle.layoutUs / 1000),
  prepaintMs: (move) => frameValue(move, (frame) => frame.lifecycle.prepaintUs / 1000),
  layerizeMs: (move) => frameValue(move, (frame) => frame.lifecycle.layerizeUs / 1000),
  commitDurationMs: (move) => frameValue(move, (frame) => frame.commitDurationUs / 1000),
  captureToCommitStartMs: (move) => frameValue(move, (frame) => frame.captureToCommitStartUs / 1000),
  commitStartToPresentationMs: (move) => frameValue(move, (frame) => (frame.commitStartToPresentationUs === null ? null : frame.commitStartToPresentationUs / 1000)),
  captureToPresentationMs: (move) => frameValue(move, (frame) => (frame.captureToPresentationUs === null ? null : frame.captureToPresentationUs / 1000)),
  eventDispatchStartToPresentationMs: (move) => frameValue(move, (frame) => (frame.eventDispatchStartToPresentationUs === null ? null : frame.eventDispatchStartToPresentationUs / 1000)),
  commitEndToPresentationMs: (move) => frameValue(move, (frame) => (frame.commitEndToPresentationUs === null ? null : frame.commitEndToPresentationUs / 1000)),
}
const perRoundMetric = (roundData, metric) => {
  const values = moveValues(roundData, extractors[metric])
  if (metric === 'captureToRafMs') {
    return { p50: quantile(values, 0.5), p95: quantile(values, 0.95), mean: mean(values), values }
  }
  return { p50: quantile(values, 0.5), p95: quantile(values, 0.95), mean: mean(values), values }
}
const summarizeVariant = (rounds, variant, metric) => {
  const selected = rounds.filter((item) => item.variant === variant)
  const perRound = selected.map((item) => perRoundMetric(item, metric).p50)
  const pooled = selected.flatMap((item) => moveValues(item, extractors[metric]))
  return {
    rounds: selected.length,
    perRoundP50: { values: perRound.map((value) => round(value, 4)), summary: summary(perRound) },
    pooled: summary(pooled),
  }
}
const pairedMetric = (rounds, metric, mode = 'p50') => {
  const baselineByPair = new Map(rounds.filter((item) => item.variant === 'baseline').map((item) => [item.pair, item]))
  const afterByPair = new Map(rounds.filter((item) => item.variant === 'after').map((item) => [item.pair, item]))
  const rows = []
  for (const pair of [...baselineByPair.keys()].sort((a, b) => a - b)) {
    const base = perRoundMetric(baselineByPair.get(pair), metric)[mode]
    const after = perRoundMetric(afterByPair.get(pair), metric)[mode]
    if (typeof base !== 'number' || typeof after !== 'number') continue
    rows.push({
      pair,
      baseline: round(base, 4),
      after: round(after, 4),
      absoluteDelta: round(after - base, 4),
      deltaPct: deltaPct(base, after),
    })
  }
  return {
    mode,
    ...oldPairedSummary(rows),
    baselineMedian: round(quantile(rows.map((row) => row.baseline), 0.5), 4),
    afterMedian: round(quantile(rows.map((row) => row.after), 0.5), 4),
    medianDeltaPct: deltaPct(quantile(rows.map((row) => row.baseline), 0.5), quantile(rows.map((row) => row.after), 0.5)),
  }
}
const metricNames = Object.keys(extractors)
const mainBaseline = Object.fromEntries(metricNames.map((metric) => [metric, summarizeVariant(mainRounds, 'baseline', metric)]))
const mainAfter = Object.fromEntries(metricNames.map((metric) => [metric, summarizeVariant(mainRounds, 'after', metric)]))
const mainPaired = {}
for (const metric of metricNames) {
  mainPaired[metric] = {
    perRoundP50: pairedMetric(mainRounds, metric, 'p50'),
    ...(metric === 'captureToRafMs' ? { perRoundP95: pairedMetric(mainRounds, metric, 'p95') } : {}),
  }
}
const presentationAvailability = (rounds, variant) => {
  const selected = rounds.filter((item) => item.variant === variant)
  let mapped = 0
  let withPresentation = 0
  for (const item of selected) {
    for (const move of item.moves) {
      if (move.trace.frame) {
        mapped += 1
        if (move.trace.frame.presentationUs !== null) withPresentation += 1
      }
    }
  }
  return { rounds: selected.length, mappedMoves: mapped, movesWithPresentationMarker: withPresentation, movesWithoutPresentationMarker: mapped - withPresentation }
}
const newTraceMain = {
  source: 'after-48d05ed/drag-trace/main/main-pair-01..10-{baseline,after}.json + batch-manifest.json',
  protocol: '10 alternating pairs (1 warmup omitted; fresh Chromium per round; even pairs reversed; taskset 0-3; same 20-step +3px drag; trace categories devtools.timeline/disabled-by-default-devtools.timeline/frame/blink.user_timing/cc/gpu/viz/toplevel/blink/benchmark)',
  metadataAudit: metadataAudit.main,
  baseline: mainBaseline,
  after: mainAfter,
  paired: mainPaired,
  presentationAvailability: {
    baseline: presentationAvailability(mainRounds, 'baseline'),
    after: presentationAvailability(mainRounds, 'after'),
    semantics: 'Trace-available AnimationFrame::Presentation marker keyed by Commit frameSeqId; this is a browser trace presentation marker aligned with the swap/presentation pipeline, not a physical display scanout/pixel-latency measurement in headless software rendering.',
  },
  frameStructure: {
    baselinePaintFramesPerRound: mainRounds.filter((r) => r.variant === 'baseline').map((r) => r.trace.paintFrameCount),
    afterPaintFramesPerRound: mainRounds.filter((r) => r.variant === 'after').map((r) => r.trace.paintFrameCount),
    note: 'Baseline rounds also emit 20 small 2-paint commits around the 20 resize frames; after emits zero-paint commits plus 20 resize frames. Move-to-frame association uses MutationObserver event times to select the resize frame.',
  },
  conclusions: {
    offset: 'New traced alternating sampling reproduces a systematic ~0.1ms after-baseline offset in capture-to-rAF and in pointermove EventDispatch duration (absolute difference ~0.095-0.097ms, about one 0.1ms performance.now tick; 10/10 paired rounds >10% relative).',
    traceAttribution: 'Trace decomposition places the offset in pointermove EventDispatch (p50 0.153->0.253ms); wrapped DataGrid handler body differs by only ~0.003ms with mixed paired directions; JS rAF callback duration differs by ~0.005ms; resize-frame Paint total differs by +1.4% (0/10 pairs >10%); presented-frame Commit median is lower after (p50 0.929->0.576ms) with noisy p95; main-thread Layerize is higher after (~0.9->5.5ms) while available capture-to-presentation marker median is not worse (~32.9->31.5ms, phase/marker availability mixed).',
    noRenderingRegression: 'No reproducible regression is established in Paint, Commit or the available presentation marker; rAF callbacks and mutation-to-rAF are scheduling proxies only. The reproducible ~0.1ms EventDispatch overhead remains a documented residual; product runtime was not changed.',
    bodyStyle: 'Bilateral body-style control (baseline natural/force-on; after natural/force-off; 6 blocks each condition, same metadata): forcing body drag styles on baseline does not reproduce the after delay/EventDispatch offset and clearing them on after does not remove it; body drag style is not the cause of the offset.',
    unobservable: [
      'Physical display presentation / scanout and per-pixel latency are not observable in headless software Chromium tracing.',
      'Trace-available AnimationFrame::Presentation markers are missing for some resize frames (e.g., trace end/frame cadence); those moves are excluded from presentation-marker summaries.',
      'The sub-0.1ms internal breakdown of EventDispatch (JS capture listener, React continuous-event dispatch, browser task overhead) was sampled on one raw trace each; it is not a proven causal attribution for every round.',
    ],
    retractions: oldTenPairProbe.retractedClaims,
  },
}

// ---- Bilateral body-style control ----
const bodyGroups = {}
for (const item of bodyRounds) {
  const key = `${item.variant}-${item.bodyStyleMode}`
  if (!bodyGroups[key]) bodyGroups[key] = []
  bodyGroups[key].push(item)
}
const bodyGroupSummary = {}
for (const [key, rounds] of Object.entries(bodyGroups)) {
  bodyGroupSummary[key] = {
    rounds: rounds.length,
    observedBodyStyleAfterDown: rounds.reduce((acc, item) => {
      const styleKey = `${item.bodyStyle.afterDown.cursor || '(empty)'}|${item.bodyStyle.afterDown.userSelect || '(empty)'}`
      acc[styleKey] = (acc[styleKey] || 0) + 1
      return acc
    }, {}),
    metrics: Object.fromEntries(metricNames.map((metric) => [metric, {
      perRoundP50: summary(rounds.map((item) => perRoundMetric(item, metric).p50)),
      pooled: summary(rounds.flatMap((item) => moveValues(item, extractors[metric]))),
    }])),
  }
}
const bodyComparison = (leftKey, rightKey, metric, mode = 'p50') => {
  const left = bodyGroups[leftKey]
  const right = bodyGroups[rightKey]
  const n = Math.min(left?.length ?? 0, right?.length ?? 0)
  if (!n) return null
  const rows = []
  for (let index = 0; index < n; index += 1) {
    const baseValue = perRoundMetric(left[index], metric)[mode]
    const afterValue = perRoundMetric(right[index], metric)[mode]
    if (typeof baseValue !== 'number' || typeof afterValue !== 'number') continue
    rows.push({ block: index + 1, left: round(baseValue, 4), right: round(afterValue, 4), absoluteDelta: round(afterValue - baseValue, 4), deltaPct: deltaPct(baseValue, afterValue) })
  }
  return {
    metric,
    mode,
    left: leftKey,
    right: rightKey,
    leftMedianOfBlocks: summary(left.map((item) => perRoundMetric(item, metric)[mode])).median,
    rightMedianOfBlocks: summary(right.map((item) => perRoundMetric(item, metric)[mode])).median,
    leftPooled: summary(left.flatMap((item) => moveValues(item, extractors[metric]))),
    rightPooled: summary(right.flatMap((item) => moveValues(item, extractors[metric]))),
    ...oldPairedSummary(rows),
  }
}
const newBodyStyle = {
  source: 'after-48d05ed/drag-trace/body-style/body-style-block-01..06-*.json + batch-manifest.json',
  protocol: '6 blocks x 4 conditions (baseline natural, baseline force-on, after natural, after force-off), alternating/reversed block order, fresh Chromium per round, taskset 0-3; force-on/force-off apply/clear document.body.style.cursor/userSelect after pointerdown; block n=6 per condition.',
  metadataAudit: metadataAudit.bodyStyle,
  groups: bodyGroupSummary,
  comparisons: {
    baselineForceOnVsNaturalDelay: bodyComparison('baseline-natural', 'baseline-force-on', 'captureToRafMs'),
    afterForceOffVsNaturalDelay: bodyComparison('after-natural', 'after-force-off', 'captureToRafMs'),
    afterNaturalVsBaselineNaturalDelay: bodyComparison('baseline-natural', 'after-natural', 'captureToRafMs'),
    afterForceOffVsBaselineForceOnDelay: bodyComparison('baseline-force-on', 'after-force-off', 'captureToRafMs'),
    baselineForceOnVsNaturalEventDispatch: bodyComparison('baseline-natural', 'baseline-force-on', 'eventDispatchDurationMs'),
    afterForceOffVsNaturalEventDispatch: bodyComparison('after-natural', 'after-force-off', 'eventDispatchDurationMs'),
    afterNaturalVsBaselineNaturalEventDispatch: bodyComparison('baseline-natural', 'after-natural', 'eventDispatchDurationMs'),
  },
  conclusions: {
    bodyStyleNotCause: 'Body-style forced on baseline stays at baseline median delay/EventDispatch; clearing body style on after stays at after median delay/EventDispatch. Bilateral control excludes body drag style as the cause of the after offset.',
  },
}

const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  sources: {
    baselineCodeSha: '5d2ce999990d53d77396937b6df602fb64682de9',
    testedCodeSha: '48d05edcd0c555a7f1faae5fdec7cc28db447580',
    fixtureSource: mainManifest.fixture.source,
    fixtureFiles: mainManifest.fixture,
    scripts: {
      'drag-trace-probe.mjs': { sha256: mainManifest.probe.sha256 },
      'drag-trace-batch.mjs': { sha256: mainManifest.driver.sha256 },
      'drag-trace-analysis.mjs': { sha256: sha256(readFileSync(fileURLToPath(import.meta.url))) },
    },
  },
  officialControlledRetest,
  oldTenPairProbe,
  newTraceMain,
  newBodyStyle,
}
report.historicalStatus = 'round-four snapshot; sequence-keyed presentation results retracted'
report.handlerPooledMeanCorrectedMs = {
  baseline: Number(newTraceMain.baseline.handlerDurationMs.pooled.mean.toFixed(4)),
  after: Number(newTraceMain.after.handlerDurationMs.pooled.mean.toFixed(4)),
  delta: Number((newTraceMain.after.handlerDurationMs.pooled.mean - newTraceMain.baseline.handlerDurationMs.pooled.mean).toFixed(4)),
  source: 'computed from 20 main round JSON moves[].handlerDuration (200 samples per side)',
}
newTraceMain.presentationStatus = 'retracted-invalid-sequence-keying'
newTraceMain.presentationInvalidation = {
  baselinePresentationMarkers: 186,
  baselineMarkersBeforeCommitStart: 72,
  baselineMarkersInsideCommitInterval: 4,
  baselineValidAfterCommitEnd: 110,
  afterPresentationMarkers: 190,
  afterMarkersBeforeCommitStart: 0,
  afterMarkersInsideCommitInterval: 0,
  afterValidAfterCommitEnd: 190,
  reason: 'Old probe matched Commit frameSeqId to AnimationFrame::Presentation.begin_frame_id.sequence_number directly; these are not the same frame domain. Baseline 72/186 markers precede Commit start. Values under metrics captureToPresentationMs/commitStartToPresentationMs are retained only as raw derived artifacts and must not be used as presentation conclusions.',
  rawTraceArchived: false,
  supersededBy: 'drag-trace-analysis.json (round five flow-id association with compressed raw traces)',
}
newTraceMain.conclusions = {
  handler: 'Wrapped DataGrid pointermove handler body pooled means from raw round-four main JSON: 0.0285ms baseline -> 0.0320ms after (delta +0.0035ms). Per-round medians are 0 on both sides; earlier 0.027->0.035ms values were wrong.',
  presentation: 'Round-four presentation association is retracted as invalid; no faster/slower presentation conclusion is drawn from it. Round-five flow-id association in drag-trace-analysis.json supersedes it.',
  layerize: 'Round-four Layerize cost was reproducible (~0.90->5.52ms median), later localized to content-visibility on all rows and optimized in product 201d4d6; see round-five drag-trace-analysis.json.',
  retractions: [
    'real header mutation-to-rAF paint claims; rAF and mutation-to-rAF are scheduling proxies only',
    'same-frame residual <1 tick claim',
    'old after-only body-style bilateral claim',
    'sequence-keyed presentation paired results and availability counts 186/200+190/200',
  ],
  unobservable: ['Physical display scanout/pixel latency is not observable in headless software tracing.'],
}
newBodyStyle.historicalNote = 'Round-four body-style bilateral delay/EventDispatch results remain valid metadata-complete comparisons; presentation fields are invalid for the same sequence-keying reason and must not be used.'
writeFileSync(path.join(root, 'drag-trace-analysis-r4.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify({
  mainRounds: mainRounds.length,
  bodyRounds: bodyRounds.length,
  metadataIssues: { main: metadataAudit.main.missingFields.length, body: metadataAudit.bodyStyle.missingFields.length },
  delayP50Paired: mainPaired.captureToRafMs.perRoundP50,
  delayP95Paired: mainPaired.captureToRafMs.perRoundP95,
  eventDispatchPaired: mainPaired.eventDispatchDurationMs.perRoundP50,
  paintPaired: mainPaired.paintDurationMs.perRoundP50,
  commitPaired: mainPaired.commitDurationMs.perRoundP50,
  presentationPaired: mainPaired.captureToPresentationMs.perRoundP50,
  bodyStyleComparisons: newBodyStyle.comparisons,
}, null, 2))
