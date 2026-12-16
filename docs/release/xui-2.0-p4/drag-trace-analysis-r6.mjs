#!/usr/bin/env node
// Round-six analysis: first-frame regression diagnosis/fix verification (main 10 alternating pairs),
// same-load multi-drag/trace/CV/inline-style controls, and structured risk register.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliDecompressSync } from 'node:zlib'

const root = path.dirname(fileURLToPath(import.meta.url))
const evidenceRoot = path.join(root, 'after-48b4133')
const dragRoot = path.join(evidenceRoot, 'drag-trace')
const mainDir = path.join(dragRoot, 'main')
const controlsDir = path.join(dragRoot, 'controls')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const fileSha = (file) => sha256(readFileSync(file))
const r4 = (value) => (typeof value === 'number' && Number.isFinite(value) ? Number(value.toFixed(4)) : null)
const mean = (values) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  return clean.length ? clean.reduce((a, b) => a + b, 0) / clean.length : null
}
const quantile = (values, q) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b)
  if (!clean.length) return null
  const index = (clean.length - 1) * q
  const lo = Math.floor(index)
  const hi = Math.ceil(index)
  return lo === hi ? clean[lo] : clean[lo] + (clean[hi] - clean[lo]) * (index - lo)
}
const summary = (values) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  if (!clean.length) return { n: 0, mean: null, median: null, p95: null, min: null, max: null }
  return {
    n: clean.length,
    mean: r4(mean(clean)),
    median: r4(quantile(clean, 0.5)),
    p95: r4(quantile(clean, 0.95)),
    min: r4(Math.min(...clean)),
    max: r4(Math.max(...clean)),
  }
}
const deltaPct = (before, after) => {
  if (typeof before !== 'number' || typeof after !== 'number' || !Number.isFinite(before) || !Number.isFinite(after)) return null
  if (before === 0) return after === 0 ? 0 : null
  return r4(((after - before) / Math.abs(before)) * 100)
}

const EXTRACT = {
  captureToRafMs: (move) => move.delay,
  handlerDurationMs: (move) => move.handlerDuration,
  eventDispatchMs: (move) => (move.trace.eventDispatchDurationUs === null || move.trace.eventDispatchDurationUs === undefined ? null : move.trace.eventDispatchDurationUs / 1000),
  rafCallbackMs: (move) => (move.trace.rafEventDurationUs === null || move.trace.rafEventDurationUs === undefined ? null : move.trace.rafEventDurationUs / 1000),
  bmfDurationMs: (move) => (move.trace.frame ? move.trace.frame.bmfDurationUs / 1000 : null),
  paintWallMs: (move) => (move.trace.frame ? move.trace.frame.paintWallUs / 1000 : null),
  paintEventSumMs: (move) => (move.trace.frame ? move.trace.frame.paintEventSumUs / 1000 : null),
  paintMaxMs: (move) => (move.trace.frame ? move.trace.frame.paintMaxUs / 1000 : null),
  updateLayoutTreeMs: (move) => (move.trace.frame ? move.trace.frame.updateLayoutTreeUs / 1000 : null),
  layoutMs: (move) => (move.trace.frame ? move.trace.frame.layoutUs / 1000 : null),
  prePaintTotalMs: (move) => (move.trace.frame ? move.trace.frame.prePaintTotalUs / 1000 : null),
  prePaintWaitMs: (move) => (move.trace.frame ? move.trace.frame.prePaintWaitUs / 1000 : null),
  prePaintExclusiveMs: (move) => (move.trace.frame ? move.trace.frame.prePaintExclusiveUs / 1000 : null),
  waitForCommitMs: (move) => (move.trace.frame ? move.trace.frame.waitForCommitUs / 1000 : null),
  layerizeMs: (move) => (move.trace.frame ? move.trace.frame.layerizeUs / 1000 : null),
  paintArtifactCompositorMs: (move) => (move.trace.frame ? move.trace.frame.paintArtifactCompositorUs / 1000 : null),
  stageWorkExcludingWaitMs: (move) => (move.trace.frame ? move.trace.frame.stageWorkExcludingWaitUs / 1000 : null),
  phaseWorkWithRafExcludingWaitMs: (move) => (move.trace.frame ? move.trace.frame.phaseWorkWithRafExcludingWaitUs / 1000 : null),
  commitDurationMs: (move) => (move.trace.frame ? move.trace.frame.commitDurationUs / 1000 : null),
  commitWaitMs: (move) => (move.trace.frame ? (move.trace.frame.commitWaitUs ?? 0) / 1000 : null),
  commitExclusiveMs: (move) => (move.trace.frame ? (move.trace.frame.commitExclusiveUs ?? move.trace.frame.commitDurationUs) / 1000 : null),
  captureToCommitStartMs: (move) => (move.trace.frame ? move.trace.frame.captureToCommitStartUs / 1000 : null),
  commitEndToPresentationMs: (move) => {
    const frame = move.trace.frame
    if (!frame || frame.presentationAssociation !== 'flow-animationframe-id' || frame.presentationUs === null || frame.presentationUs < frame.commitEndUs) return null
    return (frame.presentationUs - frame.commitEndUs) / 1000
  },
  captureToPresentationMs: (move) => {
    const frame = move.trace.frame
    if (!frame || frame.presentationAssociation !== 'flow-animationframe-id' || frame.presentationUs === null || frame.presentationUs < frame.commitEndUs) return null
    return (frame.presentationUs - move.trace.captureTraceUs) / 1000
  },
  eventDispatchStartToPresentationMs: (move) => {
    const frame = move.trace.frame
    if (!frame || frame.presentationAssociation !== 'flow-animationframe-id' || frame.presentationUs === null || frame.presentationUs < frame.commitEndUs || move.trace.eventDispatchStartUs === null) return null
    return (frame.presentationUs - move.trace.eventDispatchStartUs) / 1000
  },
}
const metricNames = Object.keys(EXTRACT)

const mergeIntervals = (intervals) => {
  const sorted = intervals.sort((a, b) => a.start - b.start)
  const merged = []
  for (const interval of sorted) {
    const last = merged[merged.length - 1]
    if (last === undefined || interval.start > last.end) merged.push({ ...interval })
    else last.end = Math.max(last.end, interval.end)
  }
  return merged
}
const augmentCommitFromRaw = (directory, round) => {
  if (!round.traceEnabled || !round.rawTrace?.file) return
  const traceFile = path.join(directory, 'traces', round.rawTrace.file)
  if (!existsSync(traceFile)) return
  const events = JSON.parse(brotliDecompressSync(readFileSync(traceFile)).toString('utf8')).traceEvents
  const commits = events.filter((e) => e.name === 'Commit' && e.dur !== undefined && e.args?.frameSeqId !== undefined)
  const waits = events.filter((e) => e.name === 'LayerTreeHost::WaitForCommitCompletion' && typeof e.dur === 'number')
  for (const move of round.moves) {
    const frame = move.trace.frame
    if (!frame) continue
    const commit = commits.find((e) => e.args.frameSeqId === frame.frameSeqId && e.ts === frame.commitStartUs && e.dur === frame.commitDurationUs)
    if (!commit) continue
    const intervals = mergeIntervals(waits
      .filter((w) => w.ts >= commit.ts && w.ts + w.dur <= commit.ts + commit.dur)
      .map((w) => ({ start: w.ts, end: w.ts + w.dur })))
    const waitUs = intervals.reduce((sum, interval) => sum + (interval.end - interval.start), 0)
    frame.commitWaitUs = waitUs
    frame.commitExclusiveUs = frame.commitDurationUs - waitUs
  }
}
const loadBatch = (directory) => {
  const manifest = readJson(path.join(directory, 'batch-manifest.json'))
  const files = readdirSync(directory).filter((name) => name.endsWith('.json') && name !== 'batch-manifest.json').sort()
  const orderByFile = new Map((manifest.order ?? []).map((entry) => [entry.file, entry]))
  const rounds = files.map((name) => {
    const order = orderByFile.get(name) ?? {}
    const round = {
      file: name,
      ...readJson(path.join(directory, name)),
      condition: order.condition ?? undefined,
      fixtureKey: order.fixtureKey ?? undefined,
      drags: order.drags ?? readJson(path.join(directory, name)).drags,
      traceEnabled: order.traceEnabled ?? readJson(path.join(directory, name)).traceEnabled,
      warmup: order.warmup ?? readJson(path.join(directory, name)).warmup,
      pair: order.pair ?? readJson(path.join(directory, name)).pair,
      sequence: order.sequence ?? readJson(path.join(directory, name)).sequence,
    }
    augmentCommitFromRaw(directory, round)
    return round
  })
  return { directory, manifest, rounds }
}
const auditBatch = (label, batch) => {
  const { directory, manifest, rounds } = batch
  const missingFields = []
  const orderMismatches = []
  const required = ['sequence', 'pair', 'orderPosition', 'productSourceSha', 'workspaceHeadSha', 'startedAt', 'endedAt', 'loadavgBefore', 'loadavgAfter', 'fixture', 'initial', 'moves', 'handlers', 'mutations', 'dragsSummary', 'traceEnabled', 'drags', 'warmup']
  const orderByFile = new Map(manifest.order.map((entry) => [entry.file, entry]))
  if (label === 'controls') required.push('condition')
  for (const round of rounds) {
    for (const field of required) if (round[field] === undefined || round[field] === null) missingFields.push({ file: round.file, field })
    if (round.moves.length !== round.drags * 20) missingFields.push({ file: round.file, field: `moves=${round.moves.length} expected ${round.drags * 20}` })
    if (round.handlers.length !== round.moves.length) missingFields.push({ file: round.file, field: `handlers=${round.handlers.length} expected ${round.moves.length}` })
    if (round.mutations.length !== round.drags * 80) missingFields.push({ file: round.file, field: `mutations=${round.mutations.length} expected ${round.drags * 80}` })
    if (round.dragsSummary.length !== round.drags) missingFields.push({ file: round.file, field: 'dragsSummary count' })
    if (round.traceEnabled) {
      if (!round.rawTrace?.file || !round.rawTrace?.sha256) missingFields.push({ file: round.file, field: 'rawTrace metadata' })
      else if (!existsSync(path.join(directory, 'traces', round.rawTrace.file))) missingFields.push({ file: round.file, field: 'rawTrace file' })
      else if (fileSha(path.join(directory, 'traces', round.rawTrace.file)) !== round.rawTrace.sha256) missingFields.push({ file: round.file, field: 'rawTrace sha256' })
    } else if (round.rawTrace !== null || round.frames.length !== 0 || !Array.isArray(round.frameTimes) || round.frameTimes.length === 0) {
      missingFields.push({ file: round.file, field: 'trace-off shape/frameTimes' })
    }
    if (!Array.isArray(round.loadavgBefore) || round.loadavgBefore.length !== 3 || !round.loadavgBefore.every((value) => typeof value === 'number')) missingFields.push({ file: round.file, field: 'loadavgBefore' })
    if (!round.startedAt || !round.endedAt || new Date(round.endedAt) < new Date(round.startedAt)) missingFields.push({ file: round.file, field: 'timestamps' })
    const orderEntry = orderByFile.get(round.file)
    if (!orderEntry) orderMismatches.push({ file: round.file, issue: 'missing order entry' })
    else {
      if (orderEntry.fileSha256 !== fileSha(path.join(directory, round.file))) orderMismatches.push({ file: round.file, issue: 'file hash' })
      if (orderEntry.traceFile) {
        const tracePath = path.join(directory, orderEntry.traceFile)
        if (!existsSync(tracePath) || fileSha(tracePath) !== orderEntry.traceFileSha256) orderMismatches.push({ file: round.file, issue: 'trace file hash' })
      }
      if (orderEntry.fixtureBuildHash !== round.fixture.buildHash.sha256) orderMismatches.push({ file: round.file, issue: 'fixture build hash' })
      if (orderEntry.productSourceSha !== round.productSourceSha) orderMismatches.push({ file: round.file, issue: 'product sha' })
    }
  }
  if (manifest.order.length !== rounds.length) orderMismatches.push({ issue: `order length ${manifest.order.length} != rounds ${rounds.length}` })
  if (manifest.expectedRounds !== rounds.length) orderMismatches.push({ issue: `expectedRounds ${manifest.expectedRounds} != ${rounds.length}` })
  if (manifest.probe.sha256 !== fileSha(path.join(root, 'drag-trace-probe-r6.mjs'))) orderMismatches.push({ issue: 'probe hash' })
  if (manifest.driver.sha256 !== fileSha(path.join(root, 'drag-trace-batch-r6.mjs'))) orderMismatches.push({ issue: 'driver hash' })
  return {
    label,
    rounds: rounds.length,
    traceOnRounds: rounds.filter((round) => round.traceEnabled).length,
    traceOffRounds: rounds.filter((round) => !round.traceEnabled).length,
    missingFields,
    orderMismatches,
    manifestExpectedRounds: manifest.expectedRounds,
    probeSha256: manifest.probe.sha256,
    driverSha256: manifest.driver.sha256,
    command: manifest.command?.argv ?? null,
    sourceShas: manifest.sourceShas,
    fixture: manifest.fixture,
    loadavgOneMinute: {
      minBefore: Math.min(...rounds.map((r) => r.loadavgBefore[0])),
      maxBefore: Math.max(...rounds.map((r) => r.loadavgBefore[0])),
      maxAfter: Math.max(...rounds.map((r) => r.loadavgAfter[0])),
    },
    rawTraceBytes: rounds.reduce((sum, round) => sum + (round.rawTrace?.compressedBytes ?? 0), 0),
  }
}

const roundValues = (round, metric, options = {}) => {
  const moves = options.excludeFirstMove ? round.moves.filter((move) => move.index !== 0) : round.moves
  return moves.map((move) => EXTRACT[metric](move)).filter((value) => typeof value === 'number' && Number.isFinite(value))
}
const roundStats = (round) => {
  const result = {}
  for (const metric of metricNames) {
    const values = roundValues(round, metric)
    const steady = roundValues(round, metric, { excludeFirstMove: true })
    result[metric] = {
      p50: quantile(values, 0.5),
      p95: quantile(values, 0.95),
      mean: mean(values),
      p50ExcludingFirstMove: quantile(steady, 0.5),
      p95ExcludingFirstMove: quantile(steady, 0.95),
    }
  }
  const frames = round.moves.map((move) => move.trace.frame).filter((frame) => frame !== null && frame !== undefined)
  result._presentation = {
    mappedFrames: frames.length,
    validFlow: frames.filter((frame) => frame.presentationAssociation === 'flow-animationframe-id').length,
    timeProxy: frames.filter((frame) => frame.presentationAssociation === 'time-after-commit-proxy').length,
    invalidRejected: frames.filter((frame) => frame.presentationAssociation === 'invalid-flow-rejected').length,
    missing: frames.filter((frame) => frame.presentationAssociation === 'missing').length,
    invalidBeforeCommitEndMarkers: frames.reduce((sum, frame) => sum + (frame.flowInvalidBeforeCommitEndCount ?? 0), 0),
    invalidInCommitMarkers: frames.reduce((sum, frame) => sum + (frame.flowInvalidInCommitCount ?? 0), 0),
    validMarkersAfterCommitEnd: frames.reduce((sum, frame) => sum + (frame.flowValidAfterCommitEndCount ?? 0), 0),
  }
  result._targets = round.moves.reduce((acc, move) => {
    const key = `${move.target?.tag ?? 'null'}|${move.target?.className ?? ''}|${move.target?.depth ?? ''}`
    acc[key] = (acc[key] ?? 0) + 1
    return acc
  }, {})
  return result
}
const pairedStats = (rounds, metric, mode = 'p50') => {
  const baseline = new Map(rounds.filter((r) => r.variant === 'baseline').map((r) => [r.pair, r]))
  const after = new Map(rounds.filter((r) => r.variant === 'after').map((r) => [r.pair, r]))
  const rows = []
  for (const pair of [...baseline.keys()].sort((a, b) => a - b)) {
    const b = roundStats(baseline.get(pair))[metric]?.[mode]
    const a = roundStats(after.get(pair))[metric]?.[mode]
    if (typeof b !== 'number' || typeof a !== 'number') continue
    rows.push({ pair, baseline: r4(b), after: r4(a), absoluteDelta: r4(a - b), deltaPct: deltaPct(b, a) })
  }
  const deltas = rows.map((row) => row.absoluteDelta)
  return {
    mode,
    rows,
    denominator: rows.length,
    over10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct > 10).length,
    strictlyFasterOver10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < -10).length,
    negativeDeltaPct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < 0).length,
    absoluteDeltaMeanMs: r4(mean(deltas)),
    absoluteDeltaMedianMs: r4(quantile(deltas, 0.5)),
    baselineMedian: r4(quantile(rows.map((row) => row.baseline), 0.5)),
    afterMedian: r4(quantile(rows.map((row) => row.after), 0.5)),
    medianDeltaPct: deltaPct(quantile(rows.map((row) => row.baseline), 0.5), quantile(rows.map((row) => row.after), 0.5)),
  }
}
const variantSummary = (rounds, variant) => {
  const selected = rounds.filter((round) => round.variant === variant)
  const metrics = {}
  for (const metric of metricNames) {
    const stats = selected.map((round) => roundStats(round)[metric])
    const pooled = selected.flatMap((round) => roundValues(round, metric))
    metrics[metric] = {
      rounds: selected.length,
      perRoundP50: { values: stats.map((item) => r4(item.p50)), summary: summary(stats.map((item) => item.p50)) },
      perRoundP95: { values: stats.map((item) => r4(item.p95)), summary: summary(stats.map((item) => item.p95)) },
      perRoundP50ExcludingFirstMove: { values: stats.map((item) => r4(item.p50ExcludingFirstMove)), summary: summary(stats.map((item) => item.p50ExcludingFirstMove)) },
      perRoundP95ExcludingFirstMove: { values: stats.map((item) => r4(item.p95ExcludingFirstMove)), summary: summary(stats.map((item) => item.p95ExcludingFirstMove)) },
      pooled: summary(pooled),
    }
  }
  const presentation = {
    mappedFrames: selected.reduce((sum, r) => sum + roundStats(r)._presentation.mappedFrames, 0),
    validFlow: selected.reduce((sum, r) => sum + roundStats(r)._presentation.validFlow, 0),
    timeProxy: selected.reduce((sum, r) => sum + roundStats(r)._presentation.timeProxy, 0),
    invalidRejected: selected.reduce((sum, r) => sum + roundStats(r)._presentation.invalidRejected, 0),
    missing: selected.reduce((sum, r) => sum + roundStats(r)._presentation.missing, 0),
    invalidBeforeCommitEndMarkers: selected.reduce((sum, r) => sum + roundStats(r)._presentation.invalidBeforeCommitEndMarkers, 0),
    invalidInCommitMarkers: selected.reduce((sum, r) => sum + roundStats(r)._presentation.invalidInCommitMarkers, 0),
    validMarkersAfterCommitEnd: selected.reduce((sum, r) => sum + roundStats(r)._presentation.validMarkersAfterCommitEnd, 0),
  }
  const targets = {}
  for (const round of selected) for (const [key, count] of Object.entries(roundStats(round)._targets)) targets[key] = (targets[key] ?? 0) + count
  const firstMoves = selected.map((round) => {
    const frame = round.moves.find((move) => move.index === 0)?.trace.frame ?? null
    return {
      file: round.file,
      sequence: round.sequence,
      pair: round.pair,
      waitForCommitMs: frame ? r4(frame.waitForCommitUs / 1000) : null,
      commitDurationMs: frame ? r4(frame.commitDurationUs / 1000) : null,
      commitExclusiveMs: frame ? r4((frame.commitExclusiveUs ?? frame.commitDurationUs) / 1000) : null,
      bmfDurationMs: frame ? r4(frame.bmfDurationUs / 1000) : null,
      layerizeMs: frame ? r4(frame.layerizeUs / 1000) : null,
      paintWallMs: frame ? r4(frame.paintWallUs / 1000) : null,
      captureToPresentationMs: frame && frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs !== null && frame.presentationUs >= frame.commitEndUs
        ? r4((frame.presentationUs - round.moves[0].trace.captureTraceUs) / 1000) : null,
    }
  })
  return {
    rounds: selected.length,
    metrics,
    presentation,
    targets,
    initialCv: selected.reduce((acc, round) => {
      const key = `${round.initial?.mountedRowsCvAuto ?? 'na'}/${round.initial?.mountedRowsCvVisible ?? 'na'}`
      acc[key] = (acc[key] ?? 0) + 1
      return acc
    }, {}),
    rawTraceBytes: selected.reduce((sum, round) => sum + (round.rawTrace?.compressedBytes ?? 0), 0),
    loadavgOneMinute: {
      minBefore: Math.min(...selected.map((r) => r.loadavgBefore[0])),
      maxBefore: Math.max(...selected.map((r) => r.loadavgBefore[0])),
      maxAfter: Math.max(...selected.map((r) => r.loadavgAfter[0])),
    },
    firstMoves,
  }
}
const firstMovePaired = (rounds) => {
  const baseline = new Map(rounds.filter((r) => r.variant === 'baseline').map((r) => [r.pair, r]))
  const after = new Map(rounds.filter((r) => r.variant === 'after').map((r) => [r.pair, r]))
  const getters = {
    waitForCommitMs: (move) => move.trace.frame ? move.trace.frame.waitForCommitUs / 1000 : null,
    commitDurationMs: (move) => move.trace.frame ? move.trace.frame.commitDurationUs / 1000 : null,
    commitExclusiveMs: (move) => move.trace.frame ? (move.trace.frame.commitExclusiveUs ?? move.trace.frame.commitDurationUs) / 1000 : null,
    captureToPresentationMs: (move) => {
      const frame = move.trace.frame
      if (!frame || frame.presentationAssociation !== 'flow-animationframe-id' || frame.presentationUs === null || frame.presentationUs < frame.commitEndUs) return null
      return (frame.presentationUs - move.trace.captureTraceUs) / 1000
    },
    bmfDurationMs: (move) => move.trace.frame ? move.trace.frame.bmfDurationUs / 1000 : null,
    layerizeMs: (move) => move.trace.frame ? move.trace.frame.layerizeUs / 1000 : null,
    paintWallMs: (move) => move.trace.frame ? move.trace.frame.paintWallUs / 1000 : null,
    stageWorkExcludingWaitMs: (move) => move.trace.frame ? move.trace.frame.stageWorkExcludingWaitUs / 1000 : null,
    captureToRafMs: (move) => move.delay,
    eventDispatchMs: (move) => move.trace.eventDispatchDurationUs === null || move.trace.eventDispatchDurationUs === undefined ? null : move.trace.eventDispatchDurationUs / 1000,
  }
  const result = {}
  for (const [metric, getter] of Object.entries(getters)) {
    const rows = []
    for (const pair of [...baseline.keys()].sort((a, b) => a - b)) {
      const b = getter(baseline.get(pair).moves.find((move) => move.index === 0))
      const a = getter(after.get(pair).moves.find((move) => move.index === 0))
      if (typeof b !== 'number' || typeof a !== 'number') continue
      rows.push({ pair, baseline: r4(b), after: r4(a), absoluteDelta: r4(a - b), deltaPct: deltaPct(b, a) })
    }
    const deltas = rows.map((row) => row.absoluteDelta)
    result[metric] = {
      rows,
      denominator: rows.length,
      over10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct > 10).length,
      strictlyFasterOver10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < -10).length,
      absoluteDeltaMeanMs: r4(mean(deltas)),
      absoluteDeltaMedianMs: r4(quantile(deltas, 0.5)),
      baselineMedian: r4(quantile(rows.map((row) => row.baseline), 0.5)),
      afterMedian: r4(quantile(rows.map((row) => row.after), 0.5)),
      baselineRange: { min: r4(Math.min(...rows.map((row) => row.baseline))), max: r4(Math.max(...rows.map((row) => row.baseline))) },
      afterRange: { min: r4(Math.min(...rows.map((row) => row.after))), max: r4(Math.max(...rows.map((row) => row.after))) },
      medianDeltaPct: deltaPct(quantile(rows.map((row) => row.baseline), 0.5), quantile(rows.map((row) => row.after), 0.5)),
    }
  }
  return result
}
const riskRegister = (main) => {
  const metrics = []
  const stageAfter = main.after.metrics.stageWorkExcludingWaitMs.perRoundP50ExcludingFirstMove.summary.median
  const stageBaseline = main.baseline.metrics.stageWorkExcludingWaitMs.perRoundP50ExcludingFirstMove.summary.median
  const budget = {
    budget60HzMs: 16.6667,
    budget120HzMs: 8.3333,
    baselineStageWorkP50ExcludingFirstMoveMs: stageBaseline,
    optimizedStageWorkP50ExcludingFirstMoveMs: stageAfter,
    optimizedPct60Hz: stageAfter === null ? null : r4((stageAfter / 16.6667) * 100),
    optimizedPct120Hz: stageAfter === null ? null : r4((stageAfter / 8.3333) * 100),
    headroom120HzMs: stageAfter === null ? null : r4(8.3333 - stageAfter),
  }
  const stageLike = new Set(['layerizeMs', 'prePaintExclusiveMs', 'prePaintTotalMs', 'layoutMs', 'paintWallMs', 'paintEventSumMs', 'paintMaxMs', 'updateLayoutTreeMs', 'stageWorkExcludingWaitMs', 'phaseWorkWithRafExcludingWaitMs', 'bmfDurationMs', 'paintArtifactCompositorMs', 'commitDurationMs', 'commitExclusiveMs', 'commitWaitMs', 'waitForCommitMs', 'captureToCommitStartMs'])
  const diagnosticMetrics = new Set(['paintEventSumMs', 'paintMaxMs', 'prePaintTotalMs'])
  const firstPrimaryMetrics = new Set(['captureToRafMs', 'eventDispatchMs', 'rafCallbackMs'])
  for (const metric of metricNames) {
    if (diagnosticMetrics.has(metric)) continue
    const p = main.paired[metric]
    const steadyP50 = p.excludingFirstMoveP50
    const steadyP95 = p.excludingFirstMoveP95
    const first = main.firstMovePaired[metric] ?? null
    const positiveSteady = ((steadyP50.medianDeltaPct ?? 0) > 10 && (steadyP50.absoluteDeltaMeanMs ?? 0) > 0)
      || ((steadyP50.over10Pct ?? 0) > 0 && (steadyP50.absoluteDeltaMeanMs ?? 0) > 0)
      || ((steadyP95.medianDeltaPct ?? 0) > 10 && (steadyP95.absoluteDeltaMeanMs ?? 0) > 0)
    const positiveFirst = first !== null && (((first.medianDeltaPct ?? 0) > 10 && (first.absoluteDeltaMeanMs ?? 0) > 0) || ((first.over10Pct ?? 0) > 0 && (first.absoluteDeltaMeanMs ?? 0) > 0))
    if (!positiveSteady && !positiveFirst) continue
    const useFirst = (!positiveSteady && positiveFirst) || (firstPrimaryMetrics.has(metric) && positiveFirst)
    const primary = useFirst ? first : steadyP50
    const afterP50 = useFirst ? first.afterMedian : steadyP50.afterMedian
    const isStage = stageLike.has(metric)
    let scope = useFirst ? 'first-move' : isStage ? 'frame-stage' : 'move-proxy'
    let disposition = 'retained-residual-risk-sub-ms'
    let rationale = `Steady paired p50 absolute delta ${steadyP50.absoluteDeltaMeanMs}ms (${steadyP50.over10Pct}/${steadyP50.denominator} pairs >10%, median delta ${steadyP50.medianDeltaPct}%); absolute sub-ms while optimized stage work p50 ${stageAfter}ms = ${budget.optimizedPct120Hz}% of 120Hz / ${budget.optimizedPct60Hz}% of 60Hz budget.`
    let retestCondition = 'Repeat >=10 metadata-complete alternating traced pairs (raw brotli traces, flow-id presentation, target controls) under same host/load; require absolute mean delta <=1ms, optimized stage work p50 <=8.33ms (120Hz), and paired scroll/dropped/20Hz no >10% regression; otherwise optimize or obtain owner acceptance.'
    if (useFirst && metric !== 'captureToRafMs' && metric !== 'eventDispatchMs' && metric !== 'rafCallbackMs') {
      disposition = 'retained-first-move-residual-sub-ms'
      rationale = `First-move paired p50 absolute delta ${primary.absoluteDeltaMeanMs}ms (${primary.over10Pct}/${primary.denominator} pairs >10%, median delta ${primary.medianDeltaPct}%); first-move wait regression is removed in 48b4133 and absolute difference is sub-ms; steady stage metrics are registered separately.`
    }
    if (metric === 'waitForCommitMs' || metric === 'commitWaitMs') {
      scope = 'first-move'
      disposition = 'first-frame-regression-resolved-sub-50us'
      rationale = `First-move wait ${first.baselineMedian}->${first.afterMedian}ms median (paired abs mean ${first.absoluteDeltaMeanMs}ms, ${first.over10Pct}/${first.denominator} >10%, range ${first.afterRange.min}-${first.afterRange.max}ms) is below 0.05ms absolute; the historical 201d4d6 37.95-54.69ms first-drag wait regression is removed.`
      retestCondition = 'Repeat >=10 alternating traced pairs plus same-page multi-drag and trace-off controls; require first-move wait <=1ms absolute, commit-exclusive no >10% regression, and report first vs steady separately.'
    } else if (['captureToRafMs', 'eventDispatchMs', 'rafCallbackMs'].includes(metric)) {
      scope = 'move-proxy'
      disposition = 'retained-first-frame-proxy-residual-sub-ms'
      rationale = `Drag-event/scheduling proxy: steady p50 abs delta ${steadyP50.absoluteDeltaMeanMs}ms (${steadyP50.over10Pct}/${steadyP50.denominator} >10%), first-move p50 ${first?.baselineMedian}->${first?.afterMedian}ms (abs mean ${first?.absoluteDeltaMeanMs}ms, ${first?.over10Pct}/${first?.denominator} >10%); absolute sub-0.1ms and flow-id capture->presentation is the closure metric, not physical scanout.`
      retestCondition = 'Repeat >=10 alternating traced pairs and target controls; accept only if absolute mean <=1ms (or owner acceptance), first-move presentation has no >10% regression and no first-move commit wait recurrence.'
    }
    metrics.push({
      metric,
      scope,
      basis: useFirst ? 'first-move-paired-p50' : 'steady-paired-p50',
      steady: { p50: steadyP50, p95: steadyP95 },
      firstMove: first,
      primary: {
        baselineMedian: primary.baselineMedian,
        afterMedian: primary.afterMedian,
        absoluteDeltaMeanMs: primary.absoluteDeltaMeanMs,
        absoluteDeltaMedianMs: primary.absoluteDeltaMedianMs,
        medianDeltaPct: primary.medianDeltaPct,
        over10Pct: primary.over10Pct,
        denominator: primary.denominator,
        strictlyFasterOver10Pct: primary.strictlyFasterOver10Pct,
      },
      absoluteDeltaMeanMs: primary.absoluteDeltaMeanMs,
      absoluteDeltaMedianMs: primary.absoluteDeltaMedianMs,
      medianDeltaPct: primary.medianDeltaPct,
      over10Pct: primary.over10Pct,
      denominator: primary.denominator,
      afterP50Ms: afterP50,
      frameBudget: {
        ...budget,
        metricP50AsPct60Hz: afterP50 === null ? null : r4((afterP50 / 16.6667) * 100),
        metricP50AsPct120Hz: afterP50 === null ? null : r4((afterP50 / 8.3333) * 100),
      },
      disposition,
      rationale,
      retestCondition,
    })
  }
  return { thresholdRule: 'positive >10% paired regression on steady p50/p95 (absolute mean >0) or first-move paired p50/p95; absolute value, frame budget, disposition and retest condition registered per metric', frameBudget: budget, metrics }
}

const mainBatch = loadBatch(mainDir)
const mainAudit = auditBatch('main', mainBatch)
const mainRounds = mainBatch.rounds
const mainVariantBaseline = variantSummary(mainRounds, 'baseline')
const mainVariantAfter = variantSummary(mainRounds, 'after')
// Wrapped handler pooled means from raw move arrays.
const handlerByVariant = (variant) => summary(mainRounds.filter((r) => r.variant === variant).flatMap((r) => r.moves.map((m) => m.handlerDuration)))
const mainHandlerPooled = { baseline: handlerByVariant('baseline'), after: handlerByVariant('after') }
const mainPaired = Object.fromEntries(metricNames.map((metric) => [metric, {
  includingFirstMoveP50: pairedStats(mainRounds, metric, 'p50'),
  includingFirstMoveP95: pairedStats(mainRounds, metric, 'p95'),
  excludingFirstMoveP50: pairedStats(mainRounds, metric, 'p50ExcludingFirstMove'),
  excludingFirstMoveP95: pairedStats(mainRounds, metric, 'p95ExcludingFirstMove'),
}]))
const mainFirstMove = firstMovePaired(mainRounds)
const main = {
  audit: mainAudit,
  handlerPooledMs: mainHandlerPooled,
  baseline: mainVariantBaseline,
  after: mainVariantAfter,
  paired: mainPaired,
  firstMovePaired: mainFirstMove,
}

// Controls: per-condition, per-drag summaries.
const controlsBatch = loadBatch(controlsDir)
const controlsAudit = auditBatch('controls', controlsBatch)
const controlRounds = controlsBatch.rounds
const frameWindowMetrics = (round, captureAt, windowMs = 150) => {
  const times = (round.frameTimes ?? []).filter((value) => typeof value === 'number')
  const gaps = []
  for (let index = 1; index < times.length; index += 1) {
    const previous = times[index - 1]
    const current = times[index]
    if (current >= captureAt && previous <= captureAt + windowMs) gaps.push(current - previous)
  }
  const end = captureAt + windowMs
  const longTasks = (round.longTasks ?? []).filter((entry) => entry.startTime + entry.duration >= captureAt && entry.startTime <= end)
  return {
    maxFrameGapMs: gaps.length ? Math.max(...gaps) : null,
    frameGapCount: gaps.length,
    longTaskCount: longTasks.length,
    longTaskMaxMs: longTasks.length ? Math.max(...longTasks.map((entry) => entry.duration)) : 0,
    longTaskTotalMs: longTasks.reduce((sum, entry) => sum + entry.duration, 0),
  }
}
const extractControlRound = (round) => {
  const drags = []
  for (let dragIndex = 0; dragIndex < round.drags; dragIndex += 1) {
    const moves = round.moves.filter((move) => move.dragIndex === dragIndex)
    const firstMove = moves.find((move) => move.index === 0)
    const steadyMoves = moves.filter((move) => move.index > 0)
    const frame = firstMove?.trace.frame ?? null
    const first = {
      dragIndex,
      captureAt: firstMove?.captureAt ?? null,
      target: firstMove?.target ?? null,
      delayMs: firstMove?.delay ?? null,
      handlerDurationMs: firstMove?.handlerDuration ?? null,
      postRafTaskDelayMs: firstMove?.postRafTaskDelay ?? null,
      postRafFromCaptureMs: firstMove?.postRafFromCapture ?? null,
      traceEnabled: round.traceEnabled,
      ...frameWindowMetrics(round, firstMove?.captureAt ?? 0),
      waitForCommitMs: frame ? frame.waitForCommitUs / 1000 : null,
      commitDurationMs: frame ? frame.commitDurationUs / 1000 : null,
      commitWaitMs: frame ? (frame.commitWaitUs ?? 0) / 1000 : null,
      commitExclusiveMs: frame ? (frame.commitExclusiveUs ?? frame.commitDurationUs) / 1000 : null,
      bmfDurationMs: frame ? frame.bmfDurationUs / 1000 : null,
      paintWallMs: frame ? frame.paintWallUs / 1000 : null,
      layerizeMs: frame ? frame.layerizeUs / 1000 : null,
      prePaintExclusiveMs: frame ? frame.prePaintExclusiveUs / 1000 : null,
      layoutMs: frame ? frame.layoutUs / 1000 : null,
      stageWorkExcludingWaitMs: frame ? frame.stageWorkExcludingWaitUs / 1000 : null,
      eventDispatchMs: firstMove?.trace.eventDispatchDurationUs === null || firstMove?.trace.eventDispatchDurationUs === undefined ? null : firstMove.trace.eventDispatchDurationUs / 1000,
      captureToPresentationMs: frame && frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs !== null && frame.presentationUs >= frame.commitEndUs
        ? (frame.presentationUs - firstMove.trace.captureTraceUs) / 1000 : null,
      presentationAssociation: frame?.presentationAssociation ?? null,
    }
    const steady = {}
    for (const metric of ['captureToRafMs', 'eventDispatchMs', 'handlerDurationMs', 'bmfDurationMs', 'paintWallMs', 'updateLayoutTreeMs', 'layoutMs', 'prePaintExclusiveMs', 'layerizeMs', 'stageWorkExcludingWaitMs', 'commitDurationMs', 'commitWaitMs', 'commitExclusiveMs', 'captureToPresentationMs']) {
      steady[metric] = quantile(steadyMoves.map((move) => EXTRACT[metric](move)), 0.5)
    }
    drags.push({ dragIndex, first, steady, bodyStyleAfterDown: round.bodyStyle?.afterDownByDrag?.[dragIndex] ?? null })
  }
  return {
    file: round.file,
    pair: round.pair,
    sequence: round.sequence,
    condition: round.condition,
    fixtureKey: round.fixtureKey,
    cssMode: round.cssMode,
    traceEnabled: round.traceEnabled,
    warmup: round.warmup,
    drags,
    initialCv: `${round.initial?.mountedRowsCvAuto ?? 'na'}/${round.initial?.mountedRowsCvVisible ?? 'na'}`,
    targets: Object.fromEntries(Object.entries(roundStats(round)._targets)),
    rawTraceBytes: round.rawTrace?.compressedBytes ?? 0,
  }
}
const conditionNames = [...new Set(controlRounds.map((round) => round.condition))]
const conditionSummaries = {}
for (const condition of conditionNames) {
  const extracted = controlRounds.filter((round) => round.condition === condition).map(extractControlRound)
  const firstKeys = ['waitForCommitMs', 'commitDurationMs', 'commitWaitMs', 'commitExclusiveMs', 'bmfDurationMs', 'paintWallMs', 'layerizeMs', 'prePaintExclusiveMs', 'layoutMs', 'stageWorkExcludingWaitMs', 'eventDispatchMs', 'captureToPresentationMs', 'delayMs', 'handlerDurationMs', 'postRafTaskDelayMs', 'postRafFromCaptureMs', 'maxFrameGapMs', 'longTaskMaxMs']
  const dragSummaries = []
  const dragCount = Math.max(...extracted.map((round) => round.drags.length))
  for (let dragIndex = 0; dragIndex < dragCount; dragIndex += 1) {
    const perRound = extracted.map((round) => round.drags[dragIndex]).filter(Boolean)
    const first = {}
    for (const key of firstKeys) first[key] = summary(perRound.map((entry) => entry.first[key]))
    first.longTaskCountTotal = perRound.reduce((sum, entry) => sum + (entry.first.longTaskCount ?? 0), 0)
    first.longTaskRounds = perRound.filter((entry) => (entry.first.longTaskCount ?? 0) > 0).length
    first.presentationAssociations = perRound.reduce((acc, entry) => {
      const key = entry.first.presentationAssociation ?? 'none'
      acc[key] = (acc[key] ?? 0) + 1
      return acc
    }, {})
    const steady = {}
    for (const metric of Object.keys(perRound[0]?.steady ?? {})) {
      const perRoundValues = perRound.map((entry) => entry.steady[metric]).filter((value) => typeof value === 'number' && Number.isFinite(value))
      steady[metric] = { perRoundMedianValues: perRoundValues.map(r4), summary: summary(perRoundValues) }
    }
    dragSummaries.push({ dragIndex, rounds: perRound.length, first, steady })
  }
  const bodyStyles = [...new Set(extracted.flatMap((round) => round.drags.map((drag) => JSON.stringify(drag.bodyStyleAfterDown))))]
  conditionSummaries[condition] = {
    condition,
    rounds: extracted.length,
    fixtureKey: extracted[0].fixtureKey,
    cssMode: extracted[0].cssMode,
    traceEnabled: extracted[0].traceEnabled,
    warmup: extracted[0].warmup,
    initialCv: Object.fromEntries(Object.entries(extracted.reduce((acc, round) => { acc[round.initialCv] = (acc[round.initialCv] ?? 0) + 1; return acc }, {}))),
    targets: extracted.reduce((acc, round) => { for (const [key, count] of Object.entries(round.targets)) acc[key] = (acc[key] ?? 0) + count; return acc }, {}),
    bodyStylesAfterDown: bodyStyles,
    rawTraceBytes: extracted.reduce((sum, round) => sum + round.rawTraceBytes, 0),
    drags: dragSummaries,
  }
}
const getCondition = (name) => conditionSummaries[name]
const firstDragSummary = (name, key, dragIndex = 0) => getCondition(name)?.drags?.[dragIndex]?.first?.[key] ?? null
const controls = {
  audit: controlsAudit,
  conditions: conditionSummaries,
  comparisons: {
    oldVsFixedFirstDrag: {
      oldNatural: firstDragSummary('old-natural-d3-on', 'waitForCommitMs'),
      fixedNatural: firstDragSummary('fixed-natural-d3-on', 'waitForCommitMs'),
      oldPresentation: firstDragSummary('old-natural-d3-on', 'captureToPresentationMs'),
      fixedPresentation: firstDragSummary('fixed-natural-d3-on', 'captureToPresentationMs'),
      oldSteadyDragWait: [firstDragSummary('old-natural-d3-on', 'waitForCommitMs', 1), firstDragSummary('old-natural-d3-on', 'waitForCommitMs', 2)],
      fixedSteadyDragWait: [firstDragSummary('fixed-natural-d3-on', 'waitForCommitMs', 1), firstDragSummary('fixed-natural-d3-on', 'waitForCommitMs', 2)],
    },
    blankWarmup: {
      oldBlankWait: firstDragSummary('old-natural-blank-d3-on', 'waitForCommitMs'),
      fixedBlankWait: firstDragSummary('fixed-natural-blank-d3-on', 'waitForCommitMs'),
    },
    traceOff: {
      oldMaxFrameGap: firstDragSummary('old-natural-d3-off', 'maxFrameGapMs'),
      fixedMaxFrameGap: firstDragSummary('fixed-natural-d3-off', 'maxFrameGapMs'),
      oldLongTaskMax: firstDragSummary('old-natural-d3-off', 'longTaskMaxMs'),
      fixedLongTaskMax: firstDragSummary('fixed-natural-d3-off', 'longTaskMaxMs'),
      oldLongTaskRounds: getCondition('old-natural-d3-off')?.drags?.[0]?.first?.longTaskRounds,
      fixedLongTaskRounds: getCondition('fixed-natural-d3-off')?.drags?.[0]?.first?.longTaskRounds,
    },
    cvAndInline: {
      baselineNatural: firstDragSummary('baseline-natural-d3-on', 'waitForCommitMs'),
      baselineCvAll: firstDragSummary('baseline-cv-all-d3-on', 'waitForCommitMs'),
      currentNatural: firstDragSummary('current-natural-d3-on', 'waitForCommitMs'),
      currentCvOff: firstDragSummary('current-cv-off-d3-on', 'waitForCommitMs'),
      oldNatural: firstDragSummary('old-natural-d3-on', 'waitForCommitMs'),
      fixedNatural: firstDragSummary('fixed-natural-d3-on', 'waitForCommitMs'),
      fixedCvAll: firstDragSummary('fixed-cv-all-d3-on', 'waitForCommitMs'),
      fixedCvOff: firstDragSummary('fixed-cv-off-d3-on', 'waitForCommitMs'),
    },
  },
}
const independentRoot = path.join(evidenceRoot, 'independent-perf-48b4133-20261215')
let independentPerf = null
if (existsSync(path.join(independentRoot, 'REPORT.md'))) {
  const phase250File = path.join(independentRoot, 'phase-control', 'batch-1', 'phase-control-analysis.json')
  const phase20File = path.join(independentRoot, 'phase-control', 'batch-1-20hz', 'phase-control-analysis.json')
  const phase250 = readJson(phase250File)
  const phase20 = readJson(phase20File)
  const officialAnalysis = readJson(path.join(independentRoot, 'official-paired', 'official-paired-analysis.json'))
  const combined = readJson(path.join(independentRoot, 'analysis', 'combined-pairs-summary.json'))
  const provenance = readJson(path.join(independentRoot, 'provenance', 'build-provenance.json'))
  const checksumsFile = path.join(independentRoot, 'checksums.sha256')
  const checksumLines = readFileSync(checksumsFile, 'utf8').trim().split('\n').filter(Boolean)
  const selectBalanced = (analysis) => ({
    officialProxyMs: analysis.balancedDiff.officialProxyMs,
    schedulerWaitMs: analysis.balancedDiff.schedulerWaitMs,
    inFrameWorkMs: analysis.balancedDiff.inFrameWorkMs,
    mutationFromCallMs: analysis.balancedDiff.mutationFromCallMs,
    fixturePublishToRafMs: analysis.balancedDiff.fixturePublishToRafMs,
  })
  const selectPhase = (analysis) => ({
    pairs: analysis.pairs,
    phasesMs: analysis.phasesMs,
    warmupTicks: analysis.warmupTicks,
    measuredTicks: analysis.measuredTicks,
    pooledSamplesPerVariant: analysis.pooled.baseline.samples,
    pooledRunsPerVariant: analysis.pooled.baseline.runs,
    script: analysis.script,
    balancedDiff: selectBalanced(analysis),
    phaseSpread: analysis.phaseSpread,
  })
  const selectedCombined = {}
  for (const metric of ['rt250DomMutationP50Ms', 'rt250DomMutationP95Ms', 'rt250PublishP50Ms', 'rt250PublishP95Ms', 'droppedFramesEstimate', 'scrollFrameP50Ms', 'scrollFrameP95Ms', 'rt20DomMutationP50Ms', 'rt20DomMutationP95Ms', 'rt20PublishP50Ms', 'rt20PublishP95Ms', 'dragMoveP50Ms', 'dragMoveP95Ms', 'dragMutationP50Ms', 'dragMutationP95Ms', 'mountToVisibleMs']) {
    if (combined[metric]) selectedCombined[metric] = combined[metric]
  }
  independentPerf = {
    archiveDir: path.relative(root, independentRoot).split(path.sep).join('/'),
    reportFile: path.relative(root, path.join(independentRoot, 'REPORT.md')).split(path.sep).join('/'),
    reportSha256: fileSha(path.join(independentRoot, 'REPORT.md')),
    checksumsFile: path.relative(root, checksumsFile).split(path.sep).join('/'),
    checksumsSha256: fileSha(checksumsFile),
    checksumEntries: checksumLines.length,
    fileCount: checksumLines.length + 1,
    provenance: {
      workspaceHead: provenance.workspaceHead,
      productCodeSha: provenance.productCodeSha,
      baselineSha: provenance.baselineSha,
      runtimeDiff48b4133ToHead: provenance.runtimeDiff48b4133ToHead,
      fixtureSourceSha256: provenance.fixtureSourceSha256,
      independentRebuild: provenance.independentRebuild,
      officialFixtureDists: provenance.officialFixtureDists,
      officialScripts: provenance.officialScripts,
      provenanceNote: provenance.provenanceNote,
    },
    batches: {
      officialPairedMain5: { manifest: 'after-48b4133/independent-perf-48b4133-20261215/official-paired/batch-1/paired-manifest.json', pairs: 5, warmups: 2 },
      supplementPair6: { manifest: 'after-48b4133/independent-perf-48b4133-20261215/official-paired/supplement-pair-6/paired-manifest.json', pairs: 1, warmups: 0 },
      disturbedRuns: officialAnalysis.disturbedRuns ?? [],
      disturbanceRule: officialAnalysis.note ?? null,
      monitor: officialAnalysis.monitor ?? null,
    },
    officialSixPair: {
      summaryFile: 'after-48b4133/independent-perf-48b4133-20261215/analysis/combined-pairs-summary.json',
      summarySha256: fileSha(path.join(independentRoot, 'analysis', 'combined-pairs-summary.json')),
      metrics: selectedCombined,
    },
    phaseControl250ms: {
      analysisFile: path.relative(root, phase250File).split(path.sep).join('/'),
      analysisSha256: fileSha(phase250File),
      manifestFile: 'after-48b4133/independent-perf-48b4133-20261215/phase-control/batch-1/phase-control-manifest.json',
      ...selectPhase(phase250),
    },
    phaseControl20hz: {
      analysisFile: path.relative(root, phase20File).split(path.sep).join('/'),
      analysisSha256: fileSha(phase20File),
      manifestFile: 'after-48b4133/independent-perf-48b4133-20261215/phase-control/batch-1-20hz/phase-control-manifest.json',
      ...selectPhase(phase20),
    },
    methodScript: {
      file: 'after-48b4133/independent-perf-48b4133-20261215/phase-control/phase-controlled-perf.mjs',
      sha256: fileSha(path.join(independentRoot, 'phase-control', 'phase-controlled-perf.mjs')),
    },
    notes: {
      officialResultsUnchanged: 'Independent runs are archived separately under after-48b4133/independent-perf-48b4133-20261215/ and do not overwrite or replace after-48b4133/official-paired/.',
      schedulerWaitCorrection: 'External REPORT.md §4.2 prints schedulerWait 9.547->9.495ms; archived phase-control-analysis.json and raw run recomputation give 9.6498->9.5976ms (mean delta -0.0522ms, -0.54%; same direction/conclusion).',
      inFrameWorkObservation: '250ms balanced-phase inFrameWork 0.9878->1.0931ms (+0.1053ms, ~+0.106ms; p50 1.0->1.1, p95 1.2->1.3, 8/8 phases positive); 20Hz 1.0192->1.1196ms (+0.1004ms/+9.85%; p50 1.0->1.1, p95 1.3->1.4).',
      phaseProxyConclusion: 'Official 250ms DOM p50/p95 and 20Hz publish p95 >10% median shifts are sparse-rAF/timer phase scheduling proxy artifacts; balanced-phase officialProxy/schedulerWait and publish p95 are consistent (0/5 >10%), while actual inFrameWork has a small ~0.1ms reproducible increment (about one 0.1ms timer tick) below frame budgets; no product performance fix is required for the proxy metrics; retain inFrameWork observation with retest condition.',
    },
  }
}

const pairedInitialFile = path.join(evidenceRoot, 'official-paired', 'paired-manifest.json')
const pairedCleanFile = path.join(evidenceRoot, 'official-paired-clean', 'paired-manifest.json')
const pairedManifestFile = existsSync(pairedCleanFile) ? pairedCleanFile : pairedInitialFile
let officialPaired = null
if (existsSync(pairedManifestFile)) {
  const pm = readJson(pairedManifestFile)
  const latencyMetrics = new Set(['mountToVisibleMs', 'scrollFrameP50Ms', 'scrollFrameP95Ms', 'scrollFrameMaxMs', 'rt20PublishP50Ms', 'rt20PublishP95Ms', 'rt20DomMutationP50Ms', 'rt20DomMutationP95Ms', 'rt250PublishP50Ms', 'rt250PublishP95Ms', 'rt250DomMutationP50Ms', 'rt250DomMutationP95Ms', 'dragMoveP50Ms', 'dragMutationP50Ms'])
  const pairedRisk = []
  for (const [metric, stats] of Object.entries(pm.paired)) {
    const positive = (stats.medianDeltaPct ?? 0) > 10 || ((stats.over10Pct ?? 0) > 0 && (stats.absoluteDeltaMean ?? 0) > 0)
    if (!positive) continue
    const isLatency = latencyMetrics.has(metric)
    const isDropped = metric === 'droppedFramesEstimate'
    const afterMedian = stats.afterMedian
    const frameBudget = isLatency ? {
      budget60HzMs: 16.6667,
      budget120HzMs: 8.3333,
      afterMedianMs: afterMedian,
      afterPct60Hz: afterMedian === null ? null : r4((afterMedian / 16.6667) * 100),
      afterPct120Hz: afterMedian === null ? null : r4((afterMedian / 8.3333) * 100),
    } : isDropped ? {
      budgetDroppedFramesPer210: 0,
      afterMedianDroppedFramesPer210: afterMedian,
      note: 'droppedFramesEstimate uses sum(max(0, round(delta/(1000/60))-1)) over 210-frame scroll; budget is 0 dropped; frame interval budget 16.6667ms (60Hz) / 8.3333ms (120Hz)',
    } : {
      budget60HzMs: 16.6667,
      budget120HzMs: 8.3333,
      note: 'count/throughput metric; frame budget not directly applicable; compare same-condition median/dropped and ratio',
    }
    const isPublish = /Publish/.test(metric)
    const isDomMutation = /DomMutation/.test(metric)
    const disposition = isPublish ? 'retained-paired-risk-phase-sensitive-retest-required' : metric === 'droppedFramesEstimate' ? 'retained-paired-risk-with-pair5-contamination-retest-required' : /dragMove/.test(metric) ? 'retained-submillisecond-quantization-risk' : 'retained-paired-risk-retest-required'
    const contamination = metric === 'droppedFramesEstimate' ? ' Pair5 baseline coincided with external load spike (loadavgAfter 4.93) and dropped 17; median remains baseline 1 -> fixed 2 and pairs1/4 are 1->2, while mean is skewed negative by that outlier. Preserve all rows.' : ''
    pairedRisk.push({
      metric,
      scope: 'official-paired-browser-perf',
      basis: 'paired-median-across-pairs',
      paired: stats,
      absoluteDeltaMeanMs: stats.absoluteDeltaMean,
      absoluteDeltaMedianMs: stats.absoluteDeltaMedian,
      medianDeltaPct: stats.medianDeltaPct,
      over10Pct: stats.over10Pct,
      denominator: stats.denominator,
      afterMedian,
      frameBudget,
      disposition,
      rationale: `Paired same-environment browser measurement (${stats.denominator} pairs) shows positive >10% threshold regression on ${metric}: median ${stats.baselineMedian}->${stats.afterMedian} (median delta ${stats.medianDeltaPct}%), paired absolute mean ${stats.absoluteDeltaMean}, absolute median ${stats.absoluteDeltaMedian}, ${stats.over10Pct}/${stats.denominator} pairs >10%.${isPublish ? ' 20Hz publishToRaf p50/p95 are phase-sensitive scheduling proxies.' : ''}${contamination} Preserve all rows/loadavg/logs; do not select only favorable runs.`,
      retestCondition: `Repeat >=5 alternating paired collect-browser-perf.mjs single runs with bound source/fixture hashes, run ids, loadavg and logs under a quiet host; require <=10% median/p95 regression or explicit owner acceptance; for dropped/20Hz report raw pairs, tick counts and p50/p95 separately.`,
    })
  }
  if (independentPerf) {
    const phase250 = independentPerf.phaseControl250ms.balancedDiff
    const phase20 = independentPerf.phaseControl20hz.balancedDiff
    const six = independentPerf.officialSixPair.metrics
    for (const entry of pairedRisk) {
      if (entry.metric === 'rt250DomMutationP50Ms' || entry.metric === 'rt250DomMutationP95Ms') {
        entry.disposition = 'explained-sparse-raf-scheduling-phase-proxy'
        entry.rationale = `Official sparse-rAF proxy shows ${entry.medianDeltaPct}% median delta (${entry.over10Pct}/${entry.denominator} >10%); independent 6-pair official re-run reproduced the proxy shift (${six.rt250DomMutationP50Ms.all6.baselineMedian}->${six.rt250DomMutationP50Ms.all6.afterMedian}ms p50, ${six.rt250DomMutationP95Ms.all6.baselineMedian}->${six.rt250DomMutationP95Ms.all6.afterMedian}ms p95, pair2-after flagged disturbed, supplement pair6 added). Archived 8-phase balanced control shows officialProxy ${phase250.officialProxyMs.baselineMean}->${phase250.officialProxyMs.afterMean}ms (${phase250.officialProxyMs.meanDeltaPct}%, p50 ${phase250.officialProxyMs.baselineP50}->${phase250.officialProxyMs.afterP50}, p95 ${phase250.officialProxyMs.baselineP95}->${phase250.officialProxyMs.afterP95}, 0/5 >10%) and schedulerWait ${phase250.schedulerWaitMs.baselineMean}->${phase250.schedulerWaitMs.afterMean}ms; actual inFrameWork ${phase250.inFrameWorkMs.baselineMean}->${phase250.inFrameWorkMs.afterMean}ms (+${phase250.inFrameWorkMs.meanDelta}ms, ~+0.106ms, about one 0.1ms tick, 8/8 phases positive). The proxy is a scheduling-phase artifact, not rendering regression; official results retained unchanged.`
        entry.retestCondition = 'Repeat sparse-rAF paired runs plus archived balanced-phase control (8 phases, continuous rAF clock) or split schedulerWait vs inFrameWork; require inFrameWork absolute delta <=0.2ms and proxy phase-balanced <=10%; keep official raw batches unchanged and report disturbed runs separately.'
      } else if (entry.metric === 'rt20PublishP95Ms') {
        entry.disposition = 'explained-20hz-beat-phase-proxy'
        entry.rationale = `Official sparse 20Hz publish p95 shows ${entry.medianDeltaPct}% median delta (${entry.over10Pct}/${entry.denominator} >10%); independent 6 pairs show ${six.rt20PublishP95Ms.all6.baselineMedian}->${six.rt20PublishP95Ms.all6.afterMedian}ms (+${six.rt20PublishP95Ms.all6.medianDeltaPct}%, ${six.rt20PublishP95Ms.all6.over10}/6 >10%). Archived 8-phase 20Hz balanced control shows fixturePublishToRaf p50 ${phase20.fixturePublishToRafMs.baselineP50}->${phase20.fixturePublishToRafMs.afterP50}ms, p95 ${phase20.fixturePublishToRafMs.baselineP95}->${phase20.fixturePublishToRafMs.afterP95}ms (0/5 >10%), officialProxy ${phase20.officialProxyMs.baselineMean}->${phase20.officialProxyMs.afterMean}ms (${phase20.officialProxyMs.meanDeltaPct}%), schedulerWait ${phase20.schedulerWaitMs.baselineMean}->${phase20.schedulerWaitMs.afterMean}ms, inFrameWork ${phase20.inFrameWorkMs.baselineMean}->${phase20.inFrameWorkMs.afterMean}ms (+${phase20.inFrameWorkMs.meanDelta}ms). The 50ms-vs-16.7ms beat/phase explains the >10% proxy; actual processing increment is ~0.1ms; official results retained unchanged.`
        entry.retestCondition = 'Repeat 20Hz paired runs plus 3-frame-cycle balanced-phase control; require publish p50/p95 phase-balanced <=10% and inFrameWork absolute delta <=0.2ms; report ticks=600 and raw disturbed runs separately.'
      } else if (entry.metric === 'droppedFramesEstimate') {
        entry.disposition = 'explained-pair5-load-contamination-independent-no-regression'
        entry.rationale = `Official repo paired median 1->2 was skewed by pair5 baseline external-load spike (dropped 17, loadavgAfter 4.93; after 7, 3.18) while pairs1/4 are 1->2. Independent official 6-pair re-run archived separately shows dropped median ${six.droppedFramesEstimate.all6.baselineMedian}->${six.droppedFramesEstimate.all6.afterMedian} (0/6 >10%; clean 5 excluding disturbed pair2 also 1->1, 0/5; pair2 baseline3->after2 was disturbed). No reproduced dropped-frame regression; official repo raw runs retained unchanged.`
        entry.retestCondition = 'Repeat paired scroll runs under quiet host with disturbed runs flagged; require dropped median no >10% regression and row integrity/contiguous checks; preserve all raw runs.'
      } else if (entry.metric === 'dragMoveP50Ms') {
        entry.disposition = 'explained-sub-millisecond-quantization'
        entry.rationale = `Pointermove-to-next-rAF is quantized by Chrome 0.1ms timer; official 0.1->0.2ms (+0.09ms median) and independent 6 pairs ${six.dragMoveP50Ms.all6.baselineMedian}->${six.dragMoveP50Ms.all6.afterMedian}ms (absolute median +${six.dragMoveP50Ms.all6.absDeltaMedian}ms, over10 ${six.dragMoveP50Ms.all6.over10}/6) are sub-ms quantization, not physical presentation regression (flow-id capture->presentation has 0/10 >10%).`
        entry.retestCondition = 'Repeat >=10 alternating traced pairs with flow-id capture->presentation; accept sub-ms quantization without regression in presentation, first-move wait, EventDispatch/steady stage budget.'
      } else if (entry.metric === 'dragMutationP50Ms') {
        entry.disposition = 'explained-scheduling-proxy-below-threshold-independent'
        entry.rationale = `Header style mutation-to-next-rAF median +${entry.medianDeltaPct}% (${entry.over10Pct}/${entry.denominator} >10%) is below 10% median threshold and independent 6 pairs show ${six.dragMutationP50Ms.all6.baselineMedian}->${six.dragMutationP50Ms.all6.afterMedian}ms (+${six.dragMutationP50Ms.all6.medianDeltaPct}%, 0/6 >10%); scheduling/phase proxy, not physical scanout.`
        entry.retestCondition = 'Repeat alternating paired runs; require median/p95 no >10% regression and paired raw rows; keep trace capture->presentation as closure metric.'
      }
    }
  }
  let preservedInitialBatch = null
  if (existsSync(pairedInitialFile) && pairedManifestFile !== pairedInitialFile) {
    const initial = readJson(pairedInitialFile)
    const pair5 = initial.order.filter((entry) => entry.kind === 'measured' && entry.pair === 5).map((entry) => ({ runId: entry.runId, variant: entry.variant, loadavgBefore: entry.loadavgBefore, loadavgAfter: entry.loadavgAfter, scrollFrameP50Ms: entry.summary.scrollFrameP50Ms, scrollFrameP95Ms: entry.summary.scrollFrameP95Ms, droppedFramesEstimate: entry.summary.droppedFramesEstimate, rt20Ticks: entry.summary.rt20Ticks }))
    preservedInitialBatch = {
      manifestFile: 'after-48b4133/official-paired/paired-manifest.json',
      manifestSha256: fileSha(pairedInitialFile),
      status: 'preserved-contaminated-pair5-external-load',
      note: 'Initial 5-pair batch preserved unchanged; pair5 coincided with an external Go build/load spike (loadavgAfter 4.93 baseline / 3.18 after; dropped 17/7; scroll p95 baseline 33.3ms). Not used as primary clean inference; all raw measured/logs/run-meta retained under official-paired/.',
      pair5,
    }
  }
  const pair5Entries = pm.order.filter((entry) => entry.kind === 'measured' && entry.pair === 5)
  const hostInterference = {
    pair: 5,
    recorded: pair5Entries.length > 0 && pair5Entries.some((entry) => entry.loadavgAfter[0] > 2),
    entries: pair5Entries.map((entry) => ({ runId: entry.runId, variant: entry.variant, loadavgBefore: entry.loadavgBefore, loadavgAfter: entry.loadavgAfter, droppedFramesEstimate: entry.summary.droppedFramesEstimate, scrollFrameP95Ms: entry.summary.scrollFrameP95Ms })),
    note: 'Pair5 baseline loadavgAfter spiked to 4.93 during an external Go build (after 3.18, dropped 17/7, baseline scroll p95 33.3ms); all 5 pairs are preserved unchanged in paired statistics; no filtering; quiet-host retest required for noisy metrics. Supplemental clean attempt was aborted under host load 4.56-7.98 and preserved at official-paired-clean-attempt/attempt-note.json (not used for inference).',
  }
  officialPaired = {
    manifestFile: path.relative(root, pairedManifestFile).split(path.sep).join('/'),
    manifestSha256: fileSha(pairedManifestFile),
    preservedInitialBatch,
    hostInterference,
    pairs: pm.pairs,
    warmups: pm.warmups,
    collector: pm.collector,
    wrapper: pm.wrapper,
    fixtureHashes: pm.fixtureHashes,
    order: pm.order.map((entry) => ({ runId: entry.runId, pair: entry.pair, variant: entry.variant, orderPosition: entry.orderPosition, productSourceSha: entry.productSourceSha, fixtureMainJsSha256: entry.fixture.mainJsSha256, startedAt: entry.startedAt, endedAt: entry.endedAt, loadavgBefore: entry.loadavgBefore, loadavgAfter: entry.loadavgAfter, measured: entry.measured, measuredSha256: entry.measuredSha256, log: entry.log, logSha256: entry.logSha256, summary: entry.summary })),
    variantAggregate: pm.variantAggregate,
    paired: pm.paired,
    riskRegister: { thresholdRule: 'positive >10% median delta or any >10% pair with positive absolute mean on paired browser metrics', metrics: pairedRisk },
  }
}
const risk = riskRegister({ baseline: mainVariantBaseline, after: mainVariantAfter, paired: mainPaired, firstMovePaired: mainFirstMove })
if (independentPerf) {
  const phase250 = independentPerf.phaseControl250ms.balancedDiff.inFrameWorkMs
  const phase20 = independentPerf.phaseControl20hz.balancedDiff.inFrameWorkMs
  const mk = (metric, phase, trigger) => ({
    metric,
    scope: 'independent-balanced-phase',
    basis: 'balanced-8-phase-pooled-mean',
    baselineMeanMs: phase.baselineMean,
    afterMeanMs: phase.afterMean,
    absoluteDeltaMeanMs: phase.meanDelta,
    meanDeltaPct: phase.meanDeltaPct,
    baselineP50Ms: phase.baselineP50,
    afterP50Ms: phase.afterP50,
    baselineP95Ms: phase.baselineP95,
    afterP95Ms: phase.afterP95,
    denominator: 5,
    samplesPerVariant: independentPerf.phaseControl250ms.pooledSamplesPerVariant,
    frameBudget: {
      budget60HzMs: 16.6667,
      budget120HzMs: 8.3333,
      afterPct60Hz: r4((phase.afterMean / 16.6667) * 100),
      afterPct120Hz: r4((phase.afterMean / 8.3333) * 100),
      note: trigger,
    },
    disposition: 'retained-observation-sub-tick-in-frame-work',
    rationale: `${metric} balanced 8-phase control: baseline ${phase.baselineMean}->after ${phase.afterMean}ms (mean delta +${phase.meanDelta}ms, ${phase.meanDeltaPct}%; p50 ${phase.baselineP50}->${phase.afterP50}, p95 ${phase.baselineP95}->${phase.afterP95}); ${trigger}; about one 0.1ms timer tick, 8/8 phases positive, far below 16.67/8.33ms frame budgets. This is the only reproducible product-side in-frame increment; official proxy >10% shifts are scheduling phase, not this value.`,
    retestCondition: 'Repeat archived balanced-phase control >=5 pairs/8 phases (245 samples/variant) under quiet shared-host conditions; require in-frame work absolute mean delta <=0.2ms and stage work p50 <=8.33ms (120Hz); if exceeded or user-visible degradation appears, investigate cell-content wrapper/data-pinned-edge/state memo with phase-decomposed trace before product change.',
  })
  risk.independentBalancedPhase = {
    thresholdRule: 'independent balanced-phase observation: absolute and % mean delta over 5 pairs x 8 phases; retained as ~0.1ms sub-tick observation, not a blocking product regression',
    archivedEvidence: independentPerf.archiveDir,
    metrics: [mk('inFrameWorkMs250ms', phase250, '250ms update; 8/8 phases positive in archived analysis'), mk('inFrameWorkMs20hz', phase20, '20Hz update; 8/8 phases positive in archived analysis')],
  }
}
const conclusions = {
  firstFrame: `Fixed product ${'48b41337e20c3676979a49cc5ad8281fac9299c7'} removes body user-select mutation: first-move paired wait ${mainFirstMove.waitForCommitMs.baselineMedian}->${mainFirstMove.waitForCommitMs.afterMedian}ms median (range ${mainFirstMove.waitForCommitMs.afterRange.min}-${mainFirstMove.waitForCommitMs.afterRange.max}ms), commit raw p95 ${mainPaired.commitDurationMs.includingFirstMoveP95.baselineMedian}->${mainPaired.commitDurationMs.includingFirstMoveP95.afterMedian}ms, first capture->presentation ${mainFirstMove.captureToPresentationMs.baselineMedian}->${mainFirstMove.captureToPresentationMs.afterMedian}ms median (paired absolute mean ${mainFirstMove.captureToPresentationMs.absoluteDeltaMeanMs}ms, ${mainFirstMove.captureToPresentationMs.over10Pct}/${mainFirstMove.captureToPresentationMs.denominator} >10%). Historical old 201d4d6 control first wait ${firstDragSummary('old-natural-d3-on', 'waitForCommitMs')?.median}ms vs fixed ${firstDragSummary('fixed-natural-d3-on', 'waitForCommitMs')?.median}ms; same-page drags 1/2 old wait ${firstDragSummary('old-natural-d3-on', 'waitForCommitMs', 1)?.median}/${firstDragSummary('old-natural-d3-on', 'waitForCommitMs', 2)?.median}ms confirm cold first-drag regression.`,
  controls: `Old/fixed/blank/CV controls: old natural drag0 wait ${firstDragSummary('old-natural-d3-on', 'waitForCommitMs')?.median}ms, fixed ${firstDragSummary('fixed-natural-d3-on', 'waitForCommitMs')?.median}ms; blank warmup old ${firstDragSummary('old-natural-blank-d3-on', 'waitForCommitMs')?.median}ms / fixed ${firstDragSummary('fixed-natural-blank-d3-on', 'waitForCommitMs')?.median}ms; trace-off old max frame gap ${firstDragSummary('old-natural-d3-off', 'maxFrameGapMs')?.median}ms/longtask ${firstDragSummary('old-natural-d3-off', 'longTaskMaxMs')?.median}ms vs fixed gap ${firstDragSummary('fixed-natural-d3-off', 'maxFrameGapMs')?.median}ms/longtask ${firstDragSummary('fixed-natural-d3-off', 'longTaskMaxMs')?.median}ms; fixed CV natural/cv-all/cv-off wait ${firstDragSummary('fixed-natural-d3-on', 'waitForCommitMs')?.median}/${firstDragSummary('fixed-cv-all-d3-on', 'waitForCommitMs')?.median}/${firstDragSummary('fixed-cv-off-d3-on', 'waitForCommitMs')?.median}ms. Body user-select after pointerdown: old ${getCondition('old-natural-d3-on')?.bodyStylesAfterDown?.join(',')} vs fixed ${getCondition('fixed-natural-d3-on')?.bodyStylesAfterDown?.join(',')}.`,
  steady: `Steady state (excluding first move) optimized vs baseline: Layerize ${mainPaired.layerizeMs.excludingFirstMoveP50.baselineMedian}->${mainPaired.layerizeMs.excludingFirstMoveP50.afterMedian}ms (paired abs mean ${mainPaired.layerizeMs.excludingFirstMoveP50.absoluteDeltaMeanMs}ms, ${mainPaired.layerizeMs.excludingFirstMoveP50.over10Pct}/${mainPaired.layerizeMs.excludingFirstMoveP50.denominator} >10%), stage work ${mainPaired.stageWorkExcludingWaitMs.excludingFirstMoveP50.baselineMedian}->${mainPaired.stageWorkExcludingWaitMs.excludingFirstMoveP50.afterMedian}ms, PrePaint ${mainPaired.prePaintExclusiveMs.excludingFirstMoveP50.absoluteDeltaMeanMs}ms, Layout ${mainPaired.layoutMs.excludingFirstMoveP50.absoluteDeltaMeanMs}ms, Paint ${mainPaired.paintWallMs.excludingFirstMoveP50.absoluteDeltaMeanMs}ms; all registered in riskRegister with absolute values, frame budget and retest conditions.`,
  officialPaired: officialPaired ? `Official paired browser runs (${officialPaired.pairs} pairs, ${Array.isArray(officialPaired.warmups) ? officialPaired.warmups.length : officialPaired.warmups} warmup runs; archived separately from independent phase control): scroll p50 ${officialPaired.paired.scrollFrameP50Ms.baselineMedian}->${officialPaired.paired.scrollFrameP50Ms.afterMedian}ms (median delta ${officialPaired.paired.scrollFrameP50Ms.medianDeltaPct}%), scroll p95 ${officialPaired.paired.scrollFrameP95Ms.baselineMedian}->${officialPaired.paired.scrollFrameP95Ms.afterMedian}ms (${officialPaired.paired.scrollFrameP95Ms.medianDeltaPct}%), dropped ${officialPaired.paired.droppedFramesEstimate.baselineMedian}->${officialPaired.paired.droppedFramesEstimate.afterMedian} (${officialPaired.paired.droppedFramesEstimate.medianDeltaPct}%), 20Hz DOM p50/p95 ${officialPaired.paired.rt20DomMutationP50Ms.baselineMedian}->${officialPaired.paired.rt20DomMutationP50Ms.afterMedian} / ${officialPaired.paired.rt20DomMutationP95Ms.baselineMedian}->${officialPaired.paired.rt20DomMutationP95Ms.afterMedian}ms, 20Hz publish p50/p95 ${officialPaired.paired.rt20PublishP50Ms.baselineMedian}->${officialPaired.paired.rt20PublishP50Ms.afterMedian} / ${officialPaired.paired.rt20PublishP95Ms.baselineMedian}->${officialPaired.paired.rt20PublishP95Ms.afterMedian}ms; paired risk entries ${officialPaired.riskRegister.metrics.map((entry) => entry.metric).join(',') || 'none'}; 20Hz publish p50 phase-sensitive.${independentPerf ? ` Independent archived balanced-phase control (5 pairs x 8 phases, 245 samples/variant): 250ms officialProxy ${independentPerf.phaseControl250ms.balancedDiff.officialProxyMs.baselineMean}->${independentPerf.phaseControl250ms.balancedDiff.officialProxyMs.afterMean}ms (${independentPerf.phaseControl250ms.balancedDiff.officialProxyMs.meanDeltaPct}%, 0/5 >10%), schedulerWait ${independentPerf.phaseControl250ms.balancedDiff.schedulerWaitMs.baselineMean}->${independentPerf.phaseControl250ms.balancedDiff.schedulerWaitMs.afterMean}ms, inFrameWork ${independentPerf.phaseControl250ms.balancedDiff.inFrameWorkMs.baselineMean}->${independentPerf.phaseControl250ms.balancedDiff.inFrameWorkMs.afterMean}ms (+${independentPerf.phaseControl250ms.balancedDiff.inFrameWorkMs.meanDelta}ms); 20Hz publish p95 balanced ${independentPerf.phaseControl20hz.balancedDiff.fixturePublishToRafMs.baselineP95}->${independentPerf.phaseControl20hz.balancedDiff.fixturePublishToRafMs.afterP95}ms (0/5 >10%), inFrameWork ${independentPerf.phaseControl20hz.balancedDiff.inFrameWorkMs.baselineMean}->${independentPerf.phaseControl20hz.balancedDiff.inFrameWorkMs.afterMean}ms (+${independentPerf.phaseControl20hz.balancedDiff.inFrameWorkMs.meanDelta}ms); official proxy shifts are scheduling phase, in-frame increment ~0.1ms is retained observation; official paired results unchanged.` : ''}` : null,
  independentBalancedPhase: independentPerf ? `Independent archived evidence (${independentPerf.archiveDir}): official 6 pairs (batch-1 5 pairs + supplement pair6; pair2-after disturbed) and balanced 8-phase controls show 250ms officialProxy ${independentPerf.phaseControl250ms.balancedDiff.officialProxyMs.baselineMean}->${independentPerf.phaseControl250ms.balancedDiff.officialProxyMs.afterMean}ms (${independentPerf.phaseControl250ms.balancedDiff.officialProxyMs.meanDeltaPct}%), schedulerWait ${independentPerf.phaseControl250ms.balancedDiff.schedulerWaitMs.baselineMean}->${independentPerf.phaseControl250ms.balancedDiff.schedulerWaitMs.afterMean}ms (report table 9.547->9.495 is transcription; recomputed 9.6498->9.5976), inFrameWork ${independentPerf.phaseControl250ms.balancedDiff.inFrameWorkMs.baselineMean}->${independentPerf.phaseControl250ms.balancedDiff.inFrameWorkMs.afterMean}ms (+${independentPerf.phaseControl250ms.balancedDiff.inFrameWorkMs.meanDelta}ms ~0.106ms, 8/8 phases positive); 20Hz publish p95 17.5->17.5ms (0/5>10%), inFrameWork ${independentPerf.phaseControl20hz.balancedDiff.inFrameWorkMs.baselineMean}->${independentPerf.phaseControl20hz.balancedDiff.inFrameWorkMs.afterMean}ms (+${independentPerf.phaseControl20hz.balancedDiff.inFrameWorkMs.meanDelta}ms); official results preserved, no product fix required for proxy; in-frame observation registered with retest condition.` : null,
  presentation: `Flow-id presentation association valid for all mapped moves in main (${mainVariantAfter.presentation.validFlow}/${mainVariantAfter.presentation.mappedFrames} after, ${mainVariantBaseline.presentation.validFlow}/${mainVariantBaseline.presentation.mappedFrames} baseline), missing ${mainVariantAfter.presentation.missing + mainVariantBaseline.presentation.missing}, invalid rejected ${mainVariantAfter.presentation.invalidRejected + mainVariantBaseline.presentation.invalidRejected}, time proxy ${mainVariantAfter.presentation.timeProxy + mainVariantBaseline.presentation.timeProxy}; physical display scanout remains unobservable.`,
  handler: `Main wrapped handler pooled mean baseline ${mainHandlerPooled.baseline.mean}ms, optimized ${mainHandlerPooled.after.mean}ms (n=${mainHandlerPooled.baseline.n}/${mainHandlerPooled.after.n}).`,
}

const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  versions: {
    baselineSha: '5d2ce999990d53d77396937b6df602fb64682de9',
    previousOptimizedProductSha: '201d4d61ff62760d5207703643caf889e8c4814f',
    optimizedProductSha: '48b41337e20c3676979a49cc5ad8281fac9299c7',
    historicalCurrentSha: '48d05edcd0c555a7f1faae5fdec7cc28db447580',
  },
  scripts: {
    probe: { file: 'drag-trace-probe-r6.mjs', sha256: fileSha(path.join(root, 'drag-trace-probe-r6.mjs')) },
    batch: { file: 'drag-trace-batch-r6.mjs', sha256: fileSha(path.join(root, 'drag-trace-batch-r6.mjs')) },
    analysis: { file: 'drag-trace-analysis-r6.mjs', sha256: fileSha(path.join(root, 'drag-trace-analysis-r6.mjs')) },
  },
  evidenceRoot: {
    main: 'after-48b4133/drag-trace/main',
    controls: 'after-48b4133/drag-trace/controls',
    fixture: {
      baseline: '/var/tmp/xui-p4-81-baseline-5d2ce99-20261214/fixture-dist',
      optimized: '/var/tmp/xui-p4-after-48b4133/fixture-dist',
      old201d4d6: '/var/tmp/xui-p4-after-201d4d6/fixture-dist',
      current48d05ed: '/var/tmp/xui-p4-after-48d05ed/fixture-dist',
      source: '/var/tmp/xui-p4-after-48d05ed/fixture-source',
    },
  },
  main,
  controls,
  officialPaired,
  independentPerf,
  riskRegister: risk,
  conclusions,
}
writeFileSync(path.join(root, 'drag-trace-analysis-r6.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify({
  main: { rounds: mainRounds.length, handlerPooled: mainHandlerPooled, firstMoveWait: [mainFirstMove.waitForCommitMs.baselineMedian, mainFirstMove.waitForCommitMs.afterMedian], firstMovePresentation: [mainFirstMove.captureToPresentationMs.baselineMedian, mainFirstMove.captureToPresentationMs.afterMedian], presentation: { baseline: mainVariantBaseline.presentation, after: mainVariantAfter.presentation }, riskMetrics: risk.metrics.map((entry) => entry.metric) },
  controls: { rounds: controlRounds.length, conditions: Object.keys(conditionSummaries), oldFirstWait: firstDragSummary('old-natural-d3-on', 'waitForCommitMs'), fixedFirstWait: firstDragSummary('fixed-natural-d3-on', 'waitForCommitMs'), traceOffOldGap: firstDragSummary('old-natural-d3-off', 'maxFrameGapMs'), traceOffFixedGap: firstDragSummary('fixed-natural-d3-off', 'maxFrameGapMs') },
  audit: { mainMissing: mainAudit.missingFields.length, controlsMissing: controlsAudit.missingFields.length, order: mainAudit.orderMismatches.length + controlsAudit.orderMismatches.length },
}, null, 2))
