#!/usr/bin/env node
// Round-five analysis: recomputes metadata-complete traced drag batches, CV/handle bilateral controls,
// scheme comparison, historical round-four correction, and official single-round screening metrics.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliDecompressSync } from 'node:zlib'

const root = path.dirname(fileURLToPath(import.meta.url))
const evidenceRoot = path.join(root, 'after-201d4d6')
const dragRoot = path.join(evidenceRoot, 'drag-trace')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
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
const summary = (values, digits = 4) => {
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

const METRICS = {
  captureToRafMs: { scope: 'move', get: (move) => move.delay },
  handlerDurationMs: { scope: 'move', get: (move) => move.handlerDuration },
  eventDispatchMs: { scope: 'move', get: (move) => (move.trace.eventDispatchDurationUs === null ? null : move.trace.eventDispatchDurationUs / 1000) },
  rafCallbackMs: { scope: 'move', get: (move) => (move.trace.rafEventDurationUs === null ? null : move.trace.rafEventDurationUs / 1000) },
  bmfDurationMs: { scope: 'frame', get: (frame) => frame.bmfDurationUs / 1000 },
  paintWallMs: { scope: 'frame', get: (frame) => frame.paintWallUs / 1000 },
  paintEventSumMs: { scope: 'frame', get: (frame) => frame.paintEventSumUs / 1000 },
  paintMaxMs: { scope: 'frame', get: (frame) => frame.paintMaxUs / 1000 },
  updateLayoutTreeMs: { scope: 'frame', get: (frame) => frame.updateLayoutTreeUs / 1000 },
  layoutMs: { scope: 'frame', get: (frame) => frame.layoutUs / 1000 },
  prePaintTotalMs: { scope: 'frame', get: (frame) => frame.prePaintTotalUs / 1000 },
  prePaintWaitMs: { scope: 'frame', get: (frame) => frame.prePaintWaitUs / 1000 },
  prePaintExclusiveMs: { scope: 'frame', get: (frame) => frame.prePaintExclusiveUs / 1000 },
  waitForCommitMs: { scope: 'frame', get: (frame) => frame.waitForCommitUs / 1000 },
  layerizeMs: { scope: 'frame', get: (frame) => frame.layerizeUs / 1000 },
  paintArtifactCompositorMs: { scope: 'frame', get: (frame) => frame.paintArtifactCompositorUs / 1000 },
  stageWorkExcludingWaitMs: { scope: 'frame', get: (frame) => frame.stageWorkExcludingWaitUs / 1000 },
  phaseWorkWithRafExcludingWaitMs: { scope: 'frame', get: (frame) => frame.phaseWorkWithRafExcludingWaitUs / 1000 },
  commitDurationMs: { scope: 'frame', get: (frame) => frame.commitDurationUs / 1000 },
  commitWaitMs: { scope: 'frame', get: (frame) => (frame.commitWaitUs ?? 0) / 1000 },
  commitExclusiveMs: { scope: 'frame', get: (frame) => (frame.commitExclusiveUs ?? frame.commitDurationUs) / 1000 },
  captureToCommitStartMs: { scope: 'frame', get: (frame) => frame.captureToCommitStartUs / 1000 },
  commitEndToPresentationMs: { scope: 'frame', get: (frame) => (frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs !== null && frame.presentationUs >= frame.commitEndUs ? (frame.presentationUs - frame.commitEndUs) / 1000 : null) },
  captureToPresentationMs: { scope: 'frame', get: (frame) => (frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs !== null && frame.presentationUs >= frame.commitEndUs ? (frame.presentationUs - moveCapture(frame)) / 1000 : null), needsMove: true },
  eventDispatchStartToPresentationMs: { scope: 'frame', get: (frame, move) => (frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs !== null && frame.presentationUs >= frame.commitEndUs && move.trace.eventDispatchStartUs !== null ? (frame.presentationUs - move.trace.eventDispatchStartUs) / 1000 : null), needsMove: true },
}
// Helper for frame-only extractors needing capture time stored by caller; captureToPresentation handled in extractValues.
function moveCapture() { return 0 }
const EXTRACT = {
  captureToRafMs: (move) => move.delay,
  handlerDurationMs: (move) => move.handlerDuration,
  eventDispatchMs: (move) => (move.trace.eventDispatchDurationUs === null ? null : move.trace.eventDispatchDurationUs / 1000),
  rafCallbackMs: (move) => (move.trace.rafEventDurationUs === null ? null : move.trace.rafEventDurationUs / 1000),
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

const augmentCommitFromRaw = (directory, round) => {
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
    const intervals = waits
      .filter((w) => w.ts >= commit.ts && w.ts + w.dur <= commit.ts + commit.dur)
      .map((w) => ({ start: w.ts, end: w.ts + w.dur }))
      .sort((a, b) => a.start - b.start)
    const merged = []
    for (const interval of intervals) {
      const last = merged[merged.length - 1]
      if (last === undefined || interval.start > last.end) merged.push({ ...interval })
      else last.end = Math.max(last.end, interval.end)
    }
    const waitUs = merged.reduce((sum, interval) => sum + (interval.end - interval.start), 0)
    frame.commitWaitUs = waitUs
    frame.commitExclusiveUs = frame.commitDurationUs - waitUs
  }
}
const loadRounds = (directory) => {
  const manifest = readJson(path.join(directory, 'batch-manifest.json'))
  const files = readdirSync(directory).filter((name) => name.endsWith('.json') && name !== 'batch-manifest.json').sort()
  const rounds = files.map((name) => {
    const round = { file: name, ...readJson(path.join(directory, name)) }
    augmentCommitFromRaw(directory, round)
    return round
  })
  return { manifest, rounds }
}
const roundValues = (roundData, metric, options = {}) => {
  const moves = options.excludeFirstMove ? roundData.moves.filter((move) => move.index !== 0) : roundData.moves
  return moves.map((move) => EXTRACT[metric](move)).filter((value) => typeof value === 'number' && Number.isFinite(value))
}
const roundStats = (roundData) => {
  const result = {}
  for (const metric of metricNames) {
    const values = roundValues(roundData, metric)
    result[metric] = {
      p50: quantile(values, 0.5),
      p95: quantile(values, 0.95),
      mean: mean(values),
      p50ExcludingFirstMove: quantile(roundValues(roundData, metric, { excludeFirstMove: true }), 0.5),
      p95ExcludingFirstMove: quantile(roundValues(roundData, metric, { excludeFirstMove: true }), 0.95),
    }
  }
  const fs = roundData.moves.map((move) => move.trace.frame).filter((frame) => frame !== null)
  result._presentation = {
    mappedFrames: fs.length,
    validFlow: fs.filter((frame) => frame.presentationAssociation === 'flow-animationframe-id').length,
    timeProxy: fs.filter((frame) => frame.presentationAssociation === 'time-after-commit-proxy').length,
    invalidRejected: fs.filter((frame) => frame.presentationAssociation === 'invalid-flow-rejected').length,
    missing: fs.filter((frame) => frame.presentationAssociation === 'missing').length,
    invalidBeforeCommitEndMarkers: fs.reduce((sum, frame) => sum + (frame.flowInvalidBeforeCommitEndCount ?? 0), 0),
    invalidInCommitMarkers: fs.reduce((sum, frame) => sum + (frame.flowInvalidInCommitCount ?? 0), 0),
    validMarkersAfterCommitEnd: fs.reduce((sum, frame) => sum + (frame.flowValidAfterCommitEndCount ?? 0), 0),
  }
  result._targets = roundData.moves.reduce((acc, move) => {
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
  const selected = rounds.filter((round) => round.variant === variant && (variant !== 'custom' ? true : true))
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
  const firstMoves = selected.map((round) => ({ file: round.file, sequence: round.sequence, pair: round.pair, ...(() => { const st = roundStats(round); return { commitP50: r4(st.commitDurationMs.p50), commitP95: r4(st.commitDurationMs.p95), firstMoveCommitMs: r4(round.moves[0]?.trace.frame?.commitDurationUs !== undefined ? round.moves[0].trace.frame.commitDurationUs / 1000 : null), firstMoveCommitWaitMs: r4(round.moves[0]?.trace.frame?.commitWaitUs !== undefined ? round.moves[0].trace.frame.commitWaitUs / 1000 : null), firstMoveCommitExclusiveMs: r4(round.moves[0]?.trace.frame?.commitExclusiveUs !== undefined ? round.moves[0].trace.frame.commitExclusiveUs / 1000 : null), bmfP50: r4(st.bmfDurationMs.p50), layerizeP50: r4(st.layerizeMs.p50) } })() }))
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
    loadavgOneMinute: { minBefore: Math.min(...selected.map((r) => r.loadavgBefore[0])), maxBefore: Math.max(...selected.map((r) => r.loadavgBefore[0])), maxAfter: Math.max(...selected.map((r) => r.loadavgAfter[0])) },
    firstMoves,
  }
}

const metadataAudit = (label, { manifest, rounds }) => {
  const required = ['sequence', 'pair', 'orderPosition', 'bodyStyleMode', 'cssMode', 'productSourceSha', 'workspaceHeadSha', 'startedAt', 'endedAt', 'loadavgBefore', 'loadavgAfter', 'fixture', 'moves', 'frames', 'trace', 'rawTrace', 'initial']
  const missing = []
  for (const round of rounds) {
    for (const field of required) if (round[field] === undefined || round[field] === null) missing.push({ file: round.file, field })
    if (!round.rawTrace?.sha256 || !existsSync(path.join(dragRoot, path.parse(label).name, 'traces', round.rawTrace.file))) missing.push({ file: round.file, field: 'raw trace file/hash' })
    if (round.moves.length !== 20 || round.handlers.length !== 20 || round.mutations.length !== 80) missing.push({ file: round.file, field: 'move/handler/mutation count' })
    if (round.pageErrors.length !== 0 || round.consoleErrors.length !== 0) missing.push({ file: round.file, field: 'page/console errors' })
    if (round.trace.mappedUniqueFrames !== 20) missing.push({ file: round.file, field: 'mappedUniqueFrames' })
    for (const move of round.moves) {
      if (!move.trace.frame) missing.push({ file: round.file, field: `frame ${move.index}` })
      if (!move.target) missing.push({ file: round.file, field: `target ${move.index}` })
      const frame = move.trace.frame
      if (frame) {
        if (frame.presentationAssociation === 'flow-animationframe-id' && (frame.presentationUs === null || frame.presentationUs < frame.commitEndUs)) missing.push({ file: round.file, field: `presentation order ${move.index}` })
        if (frame.presentationUs !== null && frame.presentationUs < frame.commitEndUs) missing.push({ file: round.file, field: `presentation before commitEnd ${move.index}` })
        if (frame.bmfAssociation !== 'begin_frame_id') missing.push({ file: round.file, field: `BMF association ${move.index}` })
      }
    }
  }
  for (const fileEntry of manifest.files ?? []) {
    const full = path.join(dragRoot, label, fileEntry.name)
    if (!existsSync(full) || sha256(readFileSync(full)) !== fileEntry.sha256) missing.push({ file: fileEntry.name, field: 'manifest file hash' })
  }
  for (const traceEntry of manifest.traceFiles ?? []) {
    const full = path.join(dragRoot, label, traceEntry.name)
    if (!existsSync(full) || sha256(readFileSync(full)) !== traceEntry.sha256) missing.push({ file: traceEntry.name, field: 'manifest trace hash' })
  }
  const bySeq = [...rounds].sort((a, b) => a.sequence - b.sequence)
  return {
    label,
    manifest: {
      label: manifest.label,
      mode: manifest.mode,
      rounds: manifest.order?.length ?? 0,
      files: manifest.files?.length ?? 0,
      traceFiles: manifest.traceFiles?.length ?? 0,
      startedAt: manifest.startedAt,
      endedAt: manifest.endedAt,
      sourceShas: manifest.sourceShas,
      fixture: manifest.fixture,
      probeSha256: manifest.probe?.sha256,
      driverSha256: manifest.driver?.sha256,
      gitHeadAtStart: manifest.gitHeadAtStart,
    },
    rounds: rounds.length,
    missingFields: missing,
    sequenceSequential: bySeq.every((round, index) => round.sequence === index + 1),
    timestampsMonotonic: bySeq.every((round, index) => index === 0 || Date.parse(round.startedAt) >= Date.parse(bySeq[index - 1].endedAt)),
    orderFileCountMatches: manifest.order?.length === rounds.length && manifest.files?.length === rounds.length,
    loadavgOneMinuteRange: { minBefore: Math.min(...rounds.map((r) => r.loadavgBefore[0])), maxBefore: Math.max(...rounds.map((r) => r.loadavgBefore[0])), maxAfter: Math.max(...rounds.map((r) => r.loadavgAfter[0])) },
  }
}

const batches = {}
for (const key of ['main', 'cv-bilateral', 'current-vs-optimized', 'scheme-compare', 'handle-bilateral']) {
  if (!existsSync(path.join(dragRoot, key))) continue
  batches[key] = loadRounds(path.join(dragRoot, key))
}
const mainRounds = batches.main.rounds
const main = {
  metadataAudit: metadataAudit('main', batches.main),
  baseline: variantSummary(mainRounds, 'baseline'),
  after: variantSummary(mainRounds, 'after'),
  paired: Object.fromEntries(metricNames.map((metric) => [metric, {
    includingFirstMoveP50: pairedStats(mainRounds, metric, 'p50'),
    includingFirstMoveP95: pairedStats(mainRounds, metric, 'p95'),
    excludingFirstMoveP50: pairedStats(mainRounds, metric, 'p50ExcludingFirstMove'),
    excludingFirstMoveP95: pairedStats(mainRounds, metric, 'p95ExcludingFirstMove'),
  }])),
}
const cvGroups = {}
for (const round of batches['cv-bilateral']?.rounds ?? []) {
  const key = `${round.variant}-${round.cssMode}`
  if (!cvGroups[key]) cvGroups[key] = []
  cvGroups[key].push(round)
}
const cvBilateral = batches['cv-bilateral'] ? {
  metadataAudit: metadataAudit('cv-bilateral', batches['cv-bilateral']),
  groups: Object.fromEntries(Object.entries(cvGroups).map(([key, rounds]) => [key, { rounds: rounds.length, ...variantSummary(rounds.map((r) => ({ ...r, variant: 'baseline' })), 'baseline') }])),
  blocks: Object.fromEntries(Object.entries(cvGroups).map(([key, rounds]) => [key, {
    rounds: rounds.length,
    observedInitialCv: rounds.reduce((acc, r) => { const k = `${r.initial.mountedRowsCvAuto}/${r.initial.mountedRowsCvVisible}`; acc[k] = (acc[k] ?? 0) + 1; return acc }, {}),
    layerizeP50s: rounds.map((r) => r4(roundStats(r).layerizeMs.p50)),
    stageWorkP50s: rounds.map((r) => r4(roundStats(r).stageWorkExcludingWaitMs.p50)),
    paintWallP50s: rounds.map((r) => r4(roundStats(r).paintWallMs.p50)),
    delayP50s: rounds.map((r) => r4(roundStats(r).captureToRafMs.p50)),
    eventDispatchP50s: rounds.map((r) => r4(roundStats(r).eventDispatchMs.p50)),
    bmfP50s: rounds.map((r) => r4(roundStats(r).bmfDurationMs.p50)),
  }])),
  comparisons: (() => {
    const byBlock = (variant, cssMode) => new Map((batches['cv-bilateral'].rounds).filter((r) => r.variant === variant && r.cssMode === cssMode).map((r) => [r.pair, r]))
    const make = (leftKey, rightKey, metric, mode = 'p50') => {
      const [lv, lc] = leftKey.split('#')
      const [rv, rc] = rightKey.split('#')
      const left = byBlock(lv, lc)
      const right = byBlock(rv, rc)
      const rows = [...left.keys()].sort((a, b) => a - b).map((pair) => {
        const l = roundStats(left.get(pair))[metric][mode]
        const r = roundStats(right.get(pair))[metric][mode]
        return { pair, left: r4(l), right: r4(r), absoluteDelta: r4(r - l), deltaPct: deltaPct(l, r) }
      }).filter((row) => typeof row.absoluteDelta === 'number')
      const deltas = rows.map((row) => row.absoluteDelta)
      return { metric, mode, left: leftKey, right: rightKey, rows, over10Pct: rows.filter((r) => r.deltaPct !== null && r.deltaPct > 10).length, strictlyFasterOver10Pct: rows.filter((r) => r.deltaPct !== null && r.deltaPct < -10).length, absoluteDeltaMeanMs: r4(mean(deltas)), absoluteDeltaMedianMs: r4(quantile(deltas, 0.5)), leftMedian: r4(quantile(rows.map((r) => r.left), 0.5)), rightMedian: r4(quantile(rows.map((r) => r.right), 0.5)), medianDeltaPct: deltaPct(quantile(rows.map((r) => r.left), 0.5), quantile(rows.map((r) => r.right), 0.5)) }
    }
    return {
      baselineCvAllVsNaturalLayerize: make('baseline#natural', 'baseline#cv-all', 'layerizeMs'),
      afterCvOffVsNaturalLayerize: make('after#natural', 'after#cv-off', 'layerizeMs'),
      afterNaturalVsBaselineNaturalLayerize: make('baseline#natural', 'after#natural', 'layerizeMs'),
      baselineCvAllVsNaturalStageWork: make('baseline#natural', 'baseline#cv-all', 'stageWorkExcludingWaitMs'),
      afterCvOffVsNaturalStageWork: make('after#natural', 'after#cv-off', 'stageWorkExcludingWaitMs'),
      afterNaturalVsBaselineNaturalStageWork: make('baseline#natural', 'after#natural', 'stageWorkExcludingWaitMs'),
      afterNaturalVsBaselineNaturalPaint: make('baseline#natural', 'after#natural', 'paintWallMs'),
      afterNaturalVsBaselineNaturalPrePaint: make('baseline#natural', 'after#natural', 'prePaintExclusiveMs'),
      afterNaturalVsBaselineNaturalLayout: make('baseline#natural', 'after#natural', 'layoutMs'),
    }
  })(),
} : null

const batchSummary = (key) => {
  if (!batches[key]) return null
  const rounds = batches[key].rounds
  const baseRounds = rounds.filter((r) => r.variant === 'baseline')
  const afterRounds = rounds.filter((r) => r.variant === 'after')
  const baseView = { ...variantSummary(baseRounds.map((r) => ({ ...r, variant: 'baseline' })), 'baseline') }
  const afterView = { ...variantSummary(afterRounds.map((r) => ({ ...r, variant: 'after' })), 'after') }
  return {
    metadataAudit: metadataAudit(key, batches[key]),
    baseline: baseView,
    after: afterView,
    paired: Object.fromEntries(metricNames.map((metric) => [metric, {
      includingFirstMoveP50: pairedStats(rounds, metric, 'p50'),
      includingFirstMoveP95: pairedStats(rounds, metric, 'p95'),
      excludingFirstMoveP50: pairedStats(rounds, metric, 'p50ExcludingFirstMove'),
      excludingFirstMoveP95: pairedStats(rounds, metric, 'p95ExcludingFirstMove'),
    }])),
  }
}
const currentVsOptimized = batchSummary('current-vs-optimized')
const schemeCompare = batchSummary('scheme-compare')

const handleGroups = {}
for (const round of batches['handle-bilateral']?.rounds ?? []) {
  const key = `${round.variant}-${round.cssMode}`
  if (!handleGroups[key]) handleGroups[key] = []
  handleGroups[key].push(round)
}
const handleControl = batches['handle-bilateral'] ? {
  metadataAudit: metadataAudit('handle-bilateral', batches['handle-bilateral']),
  groups: Object.fromEntries(Object.entries(handleGroups).map(([key, rounds]) => [key, {
    rounds: rounds.length,
    targetSummary: rounds.reduce((acc, round) => { for (const [target, count] of Object.entries(roundStats(round)._targets)) acc[target] = (acc[target] ?? 0) + count; return acc }, {}),
    delayP50: r4(quantile(rounds.map((r) => roundStats(r).captureToRafMs.p50), 0.5)),
    delayP95: r4(quantile(rounds.map((r) => roundStats(r).captureToRafMs.p95), 0.5)),
    eventDispatchP50: r4(quantile(rounds.map((r) => roundStats(r).eventDispatchMs.p50), 0.5)),
    eventDispatchMean: r4(mean(rounds.flatMap((r) => roundValues(r, 'eventDispatchMs')))),
    layerizeP50: r4(quantile(rounds.map((r) => roundStats(r).layerizeMs.p50), 0.5)),
    delayP50s: rounds.map((r) => r4(roundStats(r).captureToRafMs.p50)),
    eventDispatchP50s: rounds.map((r) => r4(roundStats(r).eventDispatchMs.p50)),
  }])),
} : null

// Historical round-four correction (raw per-round JSON only; sequence-keyed presentation matching retracted).
const oldR4Dir = path.join(root, 'after-48d05ed', 'drag-trace', 'main')
const oldR4Rounds = existsSync(oldR4Dir)
  ? readdirSync(oldR4Dir).filter((name) => /^main-pair-\d+-(baseline|after)\.json$/.test(name)).sort().map((name) => readJson(path.join(oldR4Dir, name)))
  : []
const oldR4Handler = { baseline: [], after: [] }
const oldR4Delay = { baseline: [], after: [] }
for (const round of oldR4Rounds) {
  const variant = round.variant
  for (const move of round.moves) {
    if (typeof move.handlerDuration === 'number') oldR4Handler[variant].push(move.handlerDuration)
    if (typeof move.delay === 'number') oldR4Delay[variant].push(move.delay)
  }
}
const oldRound4Corrected = {
  source: 'after-48d05ed/drag-trace/main/main-pair-01..10-{baseline,after}.json',
  status: 'historical raw data preserved; historical sequence-keyed presentation conclusions retracted',
  handlerPooledMeanMs: {
    baseline: r4(mean(oldR4Handler.baseline)),
    after: r4(mean(oldR4Handler.after)),
    delta: r4(mean(oldR4Handler.after) - mean(oldR4Handler.baseline)),
    baselineSamples: oldR4Handler.baseline.length,
    afterSamples: oldR4Handler.after.length,
  },
  delayPooled: { baseline: summary(oldR4Delay.baseline), after: summary(oldR4Delay.after) },
  presentationStatus: 'retracted-invalid-sequence-keying',
  presentationNote: 'Round-four presentation values were matched by frameSeqId == begin_frame_id.sequence_number; 72/186 baseline markers occurred before Commit start and 4 inside Commit interval. Those paired presentation conclusions (32.9->31.5ms, 4/10 slower/6/10 faster, 186/200+190/200 availability) are withdrawn. Round-four raw trace streams were not archived for all rounds, so flow-level reassociation is not possible from that snapshot; round-five metadata-complete raw traces supply valid flow-id association.',
  historicalMetadataGap: { files: 58, missing: ['loadavg', 'startedAt/timestamp', 'sequence/order', 'productSourceSha', 'fixtureBuildHash'], backfilled: false },
  retractedClaims: [
    'real paint / mutation-to-Raf paint claims (rAF and mutation-to-rAF are scheduling proxies only)',
    'same-frame residual <1 tick claim (not computed/exported and inconsistent with raw residual)',
    'old after-only body-style bilateral control claim',
    'historical sequence-keyed presentation results and paired faster/slower conclusions',
  ],
}

// Official single-round screening metric summary.
const readOfficial = (label) => {
  const dir = path.join(evidenceRoot, 'official-single', label)
  const file = path.join(dir, 'measured-1.json')
  if (!existsSync(file)) return null
  const d = readJson(file)
  const frameDeltas = d.scroll.frames.map((frame) => frame.delta)
  const dropped = frameDeltas.reduce((sum, delta) => sum + Math.max(0, Math.round(delta / (1000 / 60)) - 1), 0)
  const rt = d.realtime20
  const ticks = rt.ticks ?? []
  const mutationDelays = (rt.probe?.domMutations ?? []).map((entry) => (entry.at === undefined || entry.paintAt === null || entry.paintAt === undefined ? null : entry.paintAt - entry.at)).filter((value) => typeof value === 'number')
  const publish = ticks.map((tick) => tick.publishToRafMs).filter((value) => typeof value === 'number')
  const s = (values) => summary(values)
  return {
    rounds: 1,
    environment: d.environment,
    timing: { mountToVisibleMs: d.timing.mountToVisibleMs, navToVisibleMs: d.timing.navToVisibleMs },
    scroll: { frames: frameDeltas.length, frameP50Ms: s(frameDeltas).median, frameP95Ms: s(frameDeltas).p95, frameMaxMs: s(frameDeltas).max, droppedFramesEstimate: dropped, rowIntegrity: d.scroll.rowIntegrity, finalRange: d.scroll.finalRange },
    rt20: { ticks: ticks.length, publishToRafP50Ms: quantile(publish, 0.5), publishToRafP95Ms: quantile(publish, 0.95), domMutationCount: mutationDelays.length, domMutationP50Ms: quantile(mutationDelays, 0.5), domMutationP95Ms: quantile(mutationDelays, 0.95), longTasks: (rt.probe?.longTasks ?? []).length, subscriptionPeakListeners: rt.metrics?.store?.peakListeners ?? null, mountedRows: rt.metrics?.rows ?? null, mountedCells: rt.metrics?.cells ?? null },
    drag: { moves: d.drag.moves.length, moveDelayP50Ms: quantile(d.drag.moves.map((m) => m.delay).filter((v) => typeof v === 'number'), 0.5), moveDelayP95Ms: quantile(d.drag.moves.map((m) => m.delay).filter((v) => typeof v === 'number'), 0.95), mutationDelayP50Ms: quantile(d.drag.mutations.map((m) => m.delay).filter((v) => typeof v === 'number'), 0.5) },
    pageErrors: d.pageErrors.length,
    consoleErrors: d.consoleErrors.length,
  }
}
const officialScreening = {
  note: 'Single measured round per variant from unchanged collect-browser-perf.mjs; loadavg/order recorded per round but n=1 per variant is screening evidence only, not a multi-pair inference; 20Hz publishToRaf p50 is phase-sensitive. Trace batches are the controlled alternating evidence.',
  baseline: readOfficial('baseline'),
  current48d05ed: readOfficial('current48d05ed'),
  optimized201d4d6: readOfficial('optimized201d4d6'),
  schemeBResizeOff: readOfficial('schemeB-resize-off'),
}

const OPTIMIZED_SHA = '201d4d61ff62760d5207703643caf889e8c4814f'
const report = {
  schemaVersion: 2,
  generatedAt: new Date().toISOString(),
  versions: {
    baselineCodeSha: '5d2ce999990d53d77396937b6df602fb64682de9',
    historicalProductCodeSha: '48d05edcd0c555a7f1faae5fdec7cc28db447580',
    optimizedProductCodeSha: OPTIMIZED_SHA,
    roundFiveTestedSnapshotDate: new Date().toISOString().slice(0, 10),
  },
  scripts: {
    'drag-trace-probe.mjs': sha256(readFileSync(path.join(root, 'drag-trace-probe.mjs'))),
    'drag-trace-batch.mjs': sha256(readFileSync(path.join(root, 'drag-trace-batch.mjs'))),
    'drag-trace-analysis.mjs': sha256(readFileSync(fileURLToPath(import.meta.url))),
  },
  protocol: 'Fresh Chromium per round; same fixture drag (price resize handle, 20 x +3px pointermove with 16ms sleep, pointerup); taskset 0-3; trace categories devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing,cc,blink,benchmark; MutationObserver records timestamps/inline width only (no getBoundingClientRect/forced layout); target recorded after drag from element reference; BMF window ProxyMain::BeginMainFrame begin_frame_id matched to Commit frameSeqId; Paint counted as non-overlapping union of Paint intervals (event sum recorded separately); Layerize and nested PaintArtifactCompositor::Update recorded separately and not added twice; WaitForCommitCompletion excluded from PrePaint exclusive and phase work and recorded separately; presentation markers associated via AnimationFrame ph=b args.id shared with AnimationFrame::Presentation and begin_frame_timing_info.begin_frame_id.sequence_number == Commit.frameSeqId, rejecting any marker earlier than commitEnd; time-after-commit fallback labeled proxy; raw trace archived brotli-compressed per round.',
  unobservable: [
    'Physical display presentation/scanout and pixel latency are not observable in headless software Chromium tracing; AnimationFrame::Presentation is a browser trace marker only.',
    'Main-thread trace phases do not include compositor/raster thread work separately; frame work here is the non-overlapping main-thread interval union within the matched BMF window.',
  ],
  newTraceMain: main,
  cvBilateral,
  currentVsOptimized,
  schemeComparison: schemeCompare,
  handleTargetControl: handleControl,
  oldRound4Corrected,
  officialScreening,
  conclusions: {
    handler: `Round-five main handlerDurationMs pooled mean baseline ${main.baseline.metrics.handlerDurationMs.pooled.mean} -> optimized ${main.after.metrics.handlerDurationMs.pooled.mean} (delta ${r4(main.after.metrics.handlerDurationMs.pooled.mean - main.baseline.metrics.handlerDurationMs.pooled.mean)}); historical round-four corrected pooled mean ${oldRound4Corrected.handlerPooledMeanMs.baseline} -> ${oldRound4Corrected.handlerPooledMeanMs.after} (delta +${oldRound4Corrected.handlerPooledMeanMs.delta}).`,
    optimization: `Optimized product ${OPTIMIZED_SHA} (overscan-only content-visibility via inline row style) vs historical 48d05ed in current-vs-optimized: layerize p50 ${currentVsOptimized?.baseline.metrics.layerizeMs.perRoundP50.summary.median} -> ${currentVsOptimized?.after.metrics.layerizeMs.perRoundP50.summary.median} ms; stage work ${currentVsOptimized?.baseline.metrics.stageWorkExcludingWaitMs.perRoundP50.summary.median} -> ${currentVsOptimized?.after.metrics.stageWorkExcludingWaitMs.perRoundP50.summary.median} ms; BMF duration ${currentVsOptimized?.baseline.metrics.bmfDurationMs.perRoundP50.summary.median} -> ${currentVsOptimized?.after.metrics.bmfDurationMs.perRoundP50.summary.median} ms.`,
    cvCause: `CV bilateral controls: baseline natural/cv-all layerize p50 ${cvBilateral?.groups['baseline-natural'].metrics.layerizeMs.perRoundP50.summary.median} -> ${cvBilateral?.groups['baseline-cv-all'].metrics.layerizeMs.perRoundP50.summary.median} ms; optimized natural/cv-off ${cvBilateral?.groups['after-natural'].metrics.layerizeMs.perRoundP50.summary.median} -> ${cvBilateral?.groups['after-cv-off'].metrics.layerizeMs.perRoundP50.summary.median} ms.`,
    presentation: `Flow-id presentation association valid for all mapped moves in main (${main.baseline.presentation.validFlow}/${main.baseline.presentation.mappedFrames} baseline, ${main.after.presentation.validFlow}/${main.after.presentation.mappedFrames} after); missing ${main.baseline.presentation.missing}/${main.after.presentation.missing}; invalid rejected ${main.baseline.presentation.invalidRejected}/${main.after.presentation.invalidRejected}; time-proxy ${main.baseline.presentation.timeProxy}/${main.after.presentation.timeProxy}. No pre-commit-end marker is used; physical scanout remains unobservable.`,
    residual: `Residual against baseline in main: layerize ${main.paired.layerizeMs.includingFirstMoveP50.absoluteDeltaMeanMs} ms (${main.paired.layerizeMs.includingFirstMoveP50.medianDeltaPct}%), prePaintExclusive ${main.paired.prePaintExclusiveMs.includingFirstMoveP50.absoluteDeltaMeanMs} ms, layout ${main.paired.layoutMs.includingFirstMoveP50.absoluteDeltaMeanMs} ms, paintWall ${main.paired.paintWallMs.includingFirstMoveP50.absoluteDeltaMeanMs} ms, eventDispatch ${main.paired.eventDispatchMs.includingFirstMoveP50.absoluteDeltaMeanMs} ms; first-move commit outlier remains and is reported separately.`,
  },
}
writeFileSync(path.join(root, 'drag-trace-analysis.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify({
  mainRounds: mainRounds.length,
  mainHandler: [main.baseline.metrics.handlerDurationMs.pooled.mean, main.after.metrics.handlerDurationMs.pooled.mean],
  mainDelayPairedP50: main.paired.captureToRafMs.includingFirstMoveP50,
  mainDelayPairedP95: main.paired.captureToRafMs.includingFirstMoveP95,
  mainLayerizePairedP50: main.paired.layerizeMs.includingFirstMoveP50,
  mainPaintPairedP50: main.paired.paintWallMs.includingFirstMoveP50,
  mainPresentation: { baseline: main.baseline.presentation, after: main.after.presentation },
  curve: cvBilateral?.comparisons,
  currentVsOptimized: { layerize: currentVsOptimized?.paired.layerizeMs.includingFirstMoveP50, stageWork: currentVsOptimized?.paired.stageWorkExcludingWaitMs.includingFirstMoveP50 },
}, null, 2))
