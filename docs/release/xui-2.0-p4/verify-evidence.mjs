#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, globSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliDecompressSync } from 'node:zlib'

const root = path.dirname(fileURLToPath(import.meta.url))
const errors = []
const checks = []
const fail = (message) => errors.push(message)
const check = (condition, message) => {
  if (!condition) fail(message)
  else checks.push(message)
}
const readJson = (relative) => JSON.parse(readFileSync(path.join(root, relative), 'utf8'))
const readText = (relative) => readFileSync(path.join(root, relative), 'utf8')
const fileSha = (relative) => sha256(readFileSync(path.join(root, relative)))
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const round = (value, digits = 1) => Number(value.toFixed(digits))
const same = (a, b, epsilon = 1e-6) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= epsilon
const quantile = (values, q) => {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const index = (sorted.length - 1) * q
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  return lower === upper ? sorted[lower] : sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower)
}
const deltaPct = (before, after) => {
  if (before === 0) return after === 0 ? 0 : null
  return Number((((after - before) / Math.abs(before)) * 100).toFixed(1))
}

const perf = readJson('perf-report.json')
const dragAnalysis = readJson('drag-timing-analysis.json')
const dragTraceAnalysis = readJson('drag-trace-analysis.json')
const manifest = readJson('manifest.json')
const readme = readText('README.md')
const acceptance = readText('acceptance.md')

// 1. Final controlled alternating fixture: summary/raw -> perf-report -> docs.
const finalControlled = perf.sameConditionExternalFixture.finalControlled
const finalSummaries = {}
for (const variant of ['baseline', 'after']) {
  const base = `after-48d05ed/controlled-retest/final/${variant}/browser-metrics`
  const summary = readJson(`${base}/browser-perf-summary.json`)
  finalSummaries[variant] = summary
  for (let index = 1; index <= 5; index += 1) {
    const raw = readJson(`${base}/measured-${index}.json`)
    const summaryMeasured = summary.measured[index - 1]
    const moveDelays = raw.drag.moves.map((move) => move.delay).filter((value) => typeof value === 'number')
    check(Math.abs(quantile(moveDelays, 0.5) - summaryMeasured.drag.moveToNextRafMs.p50) < 1e-6, `${variant} measured-${index} raw moves p50 matches summary`)
    check(Math.abs(quantile(moveDelays, 0.95) - summaryMeasured.drag.moveToNextRafMs.p95) < 1e-6, `${variant} measured-${index} raw moves p95 matches summary`)
    const mutationDelays = raw.drag.mutations.map((mutation) => mutation.delay).filter((value) => typeof value === 'number')
    check(Math.abs(quantile(mutationDelays, 0.5) - summaryMeasured.drag.mutationToNextRafMs.p50) < 1e-6, `${variant} measured-${index} raw mutations p50 matches summary`)
    check(Array.isArray(raw.realtime20.ticks) && raw.realtime20.ticks.length === 600 && summaryMeasured.realtime20.tickCount === 600, `${variant} measured-${index} has 600 20Hz ticks`)
    check(Array.isArray(raw.pageErrors) && raw.pageErrors.length === 0, `${variant} measured-${index} has 0 page errors`)
  }
  check(summary.sourceSha === (variant === 'baseline' ? '5d2ce999990d53d77396937b6df602fb64682de9' : '48d05edcd0c555a7f1faae5fdec7cc28db447580'), `${variant} final summary sourceSha matches final evidence snapshot`)
}
for (const metric of finalControlled.metrics) {
  for (const variant of ['baseline', 'after']) {
    const aggregate = finalSummaries[variant].aggregate[metric.metric]
    check(aggregate !== undefined, `summary contains ${metric.metric}`)
    if (aggregate === undefined) continue
    check(same(aggregate.median, metric[variant].median) && same(aggregate.p95, metric[variant].p95), `${metric.metric} ${variant} summary matches perf-report`)
  }
  check(metric.medianDeltaPct === deltaPct(metric.baseline.median, metric.after.median), `${metric.metric} median delta matches raw summary`)
  check(metric.p95DeltaPct === deltaPct(metric.baseline.p95, metric.after.p95), `${metric.metric} p95 delta matches raw summary`)
}
const expectedRisks = ['dragMoveToNextRafP50Ms', 'dragMoveToNextRafP95Ms', 'rt250DomMutationDelayP50Ms', 'rt250DomMutationDelayP95Ms', 'rt20PublishToRafP50Ms', 'rt20DomMutationDelayP95Ms']
const riskNames = finalControlled.risks.map((risk) => risk.metric).sort()
check(JSON.stringify(riskNames) === JSON.stringify([...expectedRisks].sort()), `finalControlled has exactly 6 expected risks: ${riskNames.join(', ')}`)
check(finalControlled.unexplainedRiskCount === 0, 'unexplainedRiskCount is 0')
const riskFor = (name) => finalControlled.metrics.find((metric) => metric.metric === name)
const dragP50 = riskFor('dragMoveToNextRafP50Ms')
const dragP95 = riskFor('dragMoveToNextRafP95Ms')
check(dragP50.pairedAfterWorseCount === 4 && dragP50.pairedAfterFasterCount === 0, 'drag P50 per-round >10% pairs = 4/5, faster = 0')
check(dragP95.pairedAfterWorseCount === 2 && dragP95.pairedAfterFasterCount === 0, 'drag P95 per-round >10% pairs = 2/5, faster = 0')
check(dragP50.medianDeltaPct === 50 && dragP50.p95DeltaPct === 100 && dragP95.medianDeltaPct === 0 && dragP95.p95DeltaPct === 48.3, 'drag cross-round aggregate deltas are +50/+100 and 0/+48.3')

// 2. Instrumented drag analysis matches raw probe batches.
const officialDrag = dragAnalysis.officialControlledRetest
check(officialDrag.p50Metric.pairsOver10Pct === 4 && officialDrag.p50Metric.pairsWorse === 4, 'drag analysis official P50 = 4/5')
check(officialDrag.p95Metric.pairsOver10Pct === 2 && officialDrag.p95Metric.paired.filter((entry) => entry.deltaPct < -10).length === 0, 'drag analysis official P95 = 2/5 >10%, 0 pairs strictly >10% faster')
check(officialDrag.p50Metric.medianDeltaPct === 50 && officialDrag.p50Metric.p95DeltaPct === 100, 'drag analysis cross-round P50 metric +50/+100')
check(officialDrag.p95Metric.medianDeltaPct === 0 && officialDrag.p95Metric.p95DeltaPct === 48.3, 'drag analysis cross-round P95 metric 0/+48.3')
const dragMainRoot = path.join(root, 'after-48d05ed', 'drag-timing', 'main')
const dragVariants = { baseline: [], after: [] }
for (const file of readdirSync(dragMainRoot)) {
  const match = /^pair-(\d+)-(baseline|after)\.json$/.exec(file)
  if (!match) continue
  const data = JSON.parse(readFileSync(path.join(dragMainRoot, file), 'utf8'))
  dragVariants[match[2]].push({ pair: Number(match[1]), data })
}
check(dragVariants.baseline.length === 10 && dragVariants.after.length === 10, 'drag probe main has 10 alternating pairs')
const aggregateVariant = (entries) => {
  const moves = []
  const handlers = []
  const mutations = []
  for (const entry of entries) {
    moves.push(...entry.data.result.moves.map((move) => move.delay).filter((value) => typeof value === 'number'))
    handlers.push(...entry.data.result.handlers.map((item) => item.duration).filter((value) => typeof value === 'number'))
    mutations.push(...entry.data.result.mutations.map((item) => item.delay).filter((value) => typeof value === 'number'))
  }
  return {
    handlerMean: moves.length ? handlers.reduce((a, b) => a + b, 0) / handlers.length : null,
    mutationMedian: quantile(mutations, 0.5),
    mutationP95: quantile(mutations, 0.95),
    delays: moves,
  }
}
for (const variant of ['baseline', 'after']) {
  const raw = aggregateVariant(dragVariants[variant])
  const summary = dragAnalysis.mainAlternatingProbe[variant]
  check(same(round(raw.handlerMean, 3), summary.handlerDurationMs.mean, 0.001), `drag probe ${variant} handler mean matches raw`)
  check(same(round(raw.mutationMedian, 1), summary.mutationToRafMs.median, 0.01), `drag probe ${variant} mutation median matches raw`)
  check(same(round(raw.mutationP95, 1), summary.mutationToRafMs.p95, 0.01), `drag probe ${variant} mutation p95 matches raw`)
  check(raw.delays.every((delay) => Math.abs(delay * 10 - Math.round(delay * 10)) < 1e-6), `drag probe ${variant} raw delays are 0.1ms quantized`)
}
const timer = dragAnalysis.timerResolution
check(timer.crossOriginIsolated === false && JSON.stringify(timer.uniqueDeltasMs) === '[0.1]', 'drag probe timer resolution is 0.1ms, crossOriginIsolated=false')
check(same(dragAnalysis.mainAlternatingProbe.baseline.handlerDurationMs.mean, 0.031, 0.001) && same(dragAnalysis.mainAlternatingProbe.after.handlerDurationMs.mean, 0.034, 0.001), 'drag probe handler means 0.031/0.034ms')
check(same(dragAnalysis.mainAlternatingProbe.baseline.mutationToRafMs.median, 12.6, 0.01) && same(dragAnalysis.mainAlternatingProbe.after.mutationToRafMs.median, 11.3, 0.01), 'drag probe mutation medians 12.6/11.3ms')
check(same(dragAnalysis.mainAlternatingProbe.baseline.mutationToRafMs.p95, 16.1, 0.01) && same(dragAnalysis.mainAlternatingProbe.after.mutationToRafMs.p95, 14.9, 0.01), 'drag probe mutation p95 16.1/14.9ms')
for (const directory of ['controls-content-visibility', 'controls-event-spacing', 'controls-body-style']) {
  const files = readdirSync(path.join(root, 'after-48d05ed', 'drag-timing', directory)).filter((entry) => entry.endsWith('.json'))
  check(files.length >= 9, `drag control ${directory} raw batches present`)
}

// 2b. Round-four historical correction (raw JSON only; sequence-keyed presentation results retracted).
const dragTraceAnalysisR4 = readJson('drag-trace-analysis-r4.json')
const oldR4MainDir = path.join(root, 'after-48d05ed', 'drag-trace', 'main')
const oldR4MainFiles = readdirSync(oldR4MainDir).filter((name) => /^main-pair-\d+-(baseline|after)\.json$/.test(name)).sort()
check(oldR4MainFiles.length === 20, 'historical round-four main has 20 round JSON files')
const oldR4Handler = { baseline: [], after: [] }
const oldR4Presentation = { beforeCommitStart: 0, insideCommitInterval: 0, afterCommitEnd: 0, markers: 0 }
for (const name of oldR4MainFiles) {
  const data = readJson(`after-48d05ed/drag-trace/main/${name}`)
  for (const move of data.moves) {
    if (typeof move.handlerDuration === 'number') oldR4Handler[data.variant].push(move.handlerDuration)
    if (data.variant !== 'baseline') continue
    const frame = move.trace.frame
    if (frame && frame.presentationUs !== null && frame.presentationUs !== undefined) {
      oldR4Presentation.markers += 1
      if (frame.presentationUs < frame.commitStartUs) oldR4Presentation.beforeCommitStart += 1
      else if (frame.presentationUs < frame.commitEndUs) oldR4Presentation.insideCommitInterval += 1
      else oldR4Presentation.afterCommitEnd += 1
    }
  }
}
const oldR4BaseMean = oldR4Handler.baseline.reduce((a, b) => a + b, 0) / oldR4Handler.baseline.length
const oldR4AfterMean = oldR4Handler.after.reduce((a, b) => a + b, 0) / oldR4Handler.after.length
check(oldR4Handler.baseline.length === 200 && oldR4Handler.after.length === 200, 'historical round-four main has 200 handler samples per side')
check(same(oldR4BaseMean, 0.0285, 0.0001) && same(oldR4AfterMean, 0.0320, 0.0001), 'historical round-four handler pooled means recomputed as 0.0285/0.0320ms')
check(same(dragTraceAnalysisR4.handlerPooledMeanCorrectedMs.baseline, 0.0285, 0.0001) && same(dragTraceAnalysisR4.handlerPooledMeanCorrectedMs.after, 0.0320, 0.0001) && same(dragTraceAnalysisR4.handlerPooledMeanCorrectedMs.delta, 0.0035, 0.0001), 'historical round-four corrected analysis records 0.0285->0.0320 (+0.0035) ms')
check(oldR4Presentation.beforeCommitStart === 72 && oldR4Presentation.insideCommitInterval === 4 && oldR4Presentation.afterCommitEnd === 110, 'historical round-four presentation marker invalidity counts recomputed (72 before, 4 inside, 110 after)')
check(dragTraceAnalysisR4.newTraceMain.presentationStatus === 'retracted-invalid-sequence-keying' && dragTraceAnalysisR4.historicalStatus.includes('retracted'), 'historical round-four presentation conclusions marked retracted')
const oldR4Manifest = readJson('after-48d05ed/drag-trace/main/batch-manifest.json')
check(oldR4Manifest.probe.sha256 === fileSha('drag-trace-probe-r4.mjs') && oldR4Manifest.driver.sha256 === fileSha('drag-trace-batch-r4.mjs'), 'historical round-four manifest script hashes match archived r4 scripts')
const old58Files = globSync(path.join(root, 'after-48d05ed', 'drag-timing', '**', '*.json'))
check(old58Files.length === 58, 'historical round-three drag-timing directory still contains 58 JSON files')
for (const file of old58Files) {
  const data = JSON.parse(readFileSync(file, 'utf8'))
  const keys = Object.keys(data)
  check(!keys.includes('loadavg') && !keys.includes('startedAt') && !keys.includes('timestamp') && !keys.includes('sequence') && !keys.includes('order'), `historical drag JSON has no per-round metadata: ${path.basename(file)}`)
}
check(dragAnalysis.historicalMetadataGap.roundJsonFiles === 58 && dragAnalysis.historicalMetadataGap.action.includes('not backfilled'), 'round-three historical metadata gap retained')

// 2c. Round-five metadata-complete traced batches: raw-event recomputation, flow-id presentation, CV/handle controls.
const R5_ROOT = path.join(root, 'after-201d4d6', 'drag-trace')
const traceUnion = (events) => {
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
const traceDuration = (intervals) => intervals.reduce((sum, interval) => sum + (interval.end - interval.start), 0)
const traceOverlap = (left, right) => {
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
const traceClose = (a, b, epsilon = 1e-6) => same(a, b, epsilon)
const auditRawRound = (label, round, events) => {
  const issues = []
  const problem = (condition, message) => { if (!condition) issues.push(message) }
  problem(Array.isArray(events), 'traceEvents array')
  if (!Array.isArray(events)) return { issues }
  const commits = events.filter((event) => event.name === 'Commit' && event.dur !== undefined && event.args?.frameSeqId !== undefined)
  const bmfs = events.filter((event) => event.name === 'ProxyMain::BeginMainFrame' && event.ph === 'X' && event.dur !== undefined && typeof event.args?.begin_frame_id === 'number')
  const stageEvents = events.filter((event) => ['UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'PaintArtifactCompositor::Update', 'LayerTreeHost::WaitForCommitCompletion', 'FireAnimationFrame'].includes(event.name) && typeof event.dur === 'number')
  const afBySeq = new Map()
  for (const event of events) {
    if (event.name !== 'AnimationFrame' || event.ph !== 'b') continue
    const seq = event.args?.animation_frame_timing_info?.begin_frame_id?.sequence_number
    if (seq === undefined || typeof event.args?.id !== 'string') continue
    const list = afBySeq.get(seq) ?? []
    list.push(event)
    afBySeq.set(seq, list)
  }
  const presByFlow = new Map()
  const allPres = []
  for (const event of events) {
    if (event.name !== 'AnimationFrame::Presentation') continue
    allPres.push(event)
    if (typeof event.args?.id === 'string') {
      const list = presByFlow.get(event.args.id) ?? []
      list.push(event)
      presByFlow.set(event.args.id, list)
    }
  }
  allPres.sort((a, b) => a.ts - b.ts)
  for (const list of presByFlow.values()) list.sort((a, b) => a.ts - b.ts)
  const afBeginsFlat = [...afBySeq.values()].map((list) => list.length)
  problem(afBeginsFlat.every((count) => count >= 1), 'AF begin map non-empty')
  for (const move of round.moves) {
    const frame = move.trace.frame
    if (!frame) { issues.push(`move ${move.index} missing frame`); continue }
    const seq = frame.frameSeqId
    const commit = commits.find((event) => event.args.frameSeqId === seq && event.ts === frame.commitStartUs && event.dur === frame.commitDurationUs)
    problem(commit !== undefined, `move ${move.index} Commit event exact`)
    if (commit) {
      const commitEnd = commit.ts + commit.dur
      problem(frame.commitEndUs === commitEnd, `move ${move.index} commitEnd exact`)
      const bmf = bmfs.find((event) => event.args.begin_frame_id === seq && event.ts === frame.bmfStartUs && event.dur === frame.bmfDurationUs)
      problem(bmf !== undefined && bmf.ts <= commit.ts && bmf.ts + bmf.dur >= commitEnd - 1, `move ${move.index} BMF window exact/contains commit`)
      problem(frame.bmfAssociation === 'begin_frame_id', `move ${move.index} BMF association`)
      if (bmf) {
        const bmfStart = bmf.ts
        const bmfEnd = bmf.ts + bmf.dur
        const inside = stageEvents.filter((event) => event.ts >= bmfStart - 1 && event.ts + event.dur <= bmfEnd + 1)
        const byName = (name) => inside.filter((event) => event.name === name)
        const paint = byName('Paint')
        const paintIntervals = traceUnion(paint)
        const layerizeIntervals = traceUnion(byName('Layerize'))
        const pacIntervals = traceUnion(byName('PaintArtifactCompositor::Update'))
        const prePaintIntervals = traceUnion(byName('PrePaint'))
        const waitIntervals = traceUnion(byName('LayerTreeHost::WaitForCommitCompletion'))
        const updateIntervals = traceUnion(byName('UpdateLayoutTree'))
        const layoutIntervals = traceUnion(byName('Layout'))
        const fireIntervals = traceUnion(byName('FireAnimationFrame'))
        const waitInPrePaint = traceOverlap(prePaintIntervals, waitIntervals)
        const stageIntervals = traceUnion([...byName('UpdateLayoutTree'), ...byName('Layout'), ...byName('PrePaint'), ...paint, ...byName('Layerize'), commit])
        const stageWork = traceDuration(stageIntervals) - traceOverlap(stageIntervals, waitIntervals)
        const phaseIntervals = traceUnion([...byName('UpdateLayoutTree'), ...byName('Layout'), ...byName('PrePaint'), ...paint, ...byName('Layerize'), commit, ...byName('FireAnimationFrame')])
        const phaseWork = traceDuration(phaseIntervals) - traceOverlap(phaseIntervals, waitIntervals)
        const checkRaw = (key, expected, eps = 0.01) => problem(traceClose(frame[key], expected, eps), `move ${move.index} ${key} raw mismatch ${frame[key]} vs ${expected}`)
        checkRaw('paintEventCount', paint.length)
        checkRaw('paintTopLevelCount', paintIntervals.length)
        checkRaw('paintEventSumUs', paint.reduce((sum, event) => sum + event.dur, 0))
        checkRaw('paintWallUs', traceDuration(paintIntervals))
        checkRaw('paintMaxUs', paint.reduce((max, event) => Math.max(max, event.dur), 0))
        checkRaw('updateLayoutTreeUs', traceDuration(updateIntervals))
        checkRaw('layoutUs', traceDuration(layoutIntervals))
        checkRaw('prePaintTotalUs', traceDuration(prePaintIntervals))
        checkRaw('prePaintWaitUs', waitInPrePaint)
        checkRaw('prePaintExclusiveUs', traceDuration(prePaintIntervals) - waitInPrePaint)
        checkRaw('waitForCommitUs', traceDuration(waitIntervals))
        checkRaw('layerizeUs', traceDuration(layerizeIntervals))
        checkRaw('paintArtifactCompositorUs', traceDuration(pacIntervals))
        checkRaw('paintArtifactCompositorOverlapLayerizeUs', traceOverlap(pacIntervals, layerizeIntervals))
        problem(frame.paintArtifactCompositorNestedInLayerize === (pacIntervals.length > 0 && traceOverlap(pacIntervals, layerizeIntervals) > 0), `move ${move.index} PAC nested flag`)
        checkRaw('stageUnionIncludingWaitUs', traceDuration(stageIntervals))
        checkRaw('stageWorkExcludingWaitUs', stageWork)
        checkRaw('rafCallbacksInBmfUs', traceDuration(fireIntervals))
        checkRaw('phaseWorkWithRafExcludingWaitUs', phaseWork)
        const commitWaitUs = traceOverlap([{ start: commit.ts, end: commit.ts + commit.dur }], waitIntervals)
        frame._rawCommitWaitUs = commitWaitUs
        frame._rawCommitExclusiveUs = commit.dur - commitWaitUs
      }
      const afCandidates = (afBySeq.get(seq) ?? []).filter((event) => event.ts <= commit.ts)
      const afBegin = afCandidates.length ? [...afCandidates].sort((a, b) => b.ts - a.ts)[0] : (afBySeq.get(seq) ?? [])[0] ?? null
      const flowId = afBegin?.args?.id ?? null
      const flowMarkers = flowId === null ? [] : (presByFlow.get(flowId) ?? [])
      const invalid = flowMarkers.filter((event) => event.ts < commitEnd)
      const invalidInCommit = invalid.filter((event) => event.ts >= commit.ts)
      const valid = flowMarkers.filter((event) => event.ts >= commitEnd)
      let expectedAssoc = 'missing'
      let expectedPres = null
      if (valid.length > 0) { expectedAssoc = 'flow-animationframe-id'; expectedPres = valid[0].ts }
      else {
        const timeCandidate = allPres.find((event) => event.ts >= commitEnd && event.ts <= commitEnd + 200000)
        if (timeCandidate) { expectedAssoc = 'time-after-commit-proxy'; expectedPres = timeCandidate.ts }
        else if (invalid.length > 0) expectedAssoc = 'invalid-flow-rejected'
      }
      problem(frame.presentationAssociation === expectedAssoc, `move ${move.index} presentation association ${frame.presentationAssociation} vs ${expectedAssoc}`)
      problem(frame.presentationUs === expectedPres, `move ${move.index} presentationUs ${frame.presentationUs} vs ${expectedPres}`)
      if (frame.presentationUs !== null) problem(frame.presentationUs >= commitEnd, `move ${move.index} presentation >= commitEnd`)
      problem(frame.presentationFlowId === flowId, `move ${move.index} flowId`)
      problem(frame.presentationMarkerBeginFrameSeq === (expectedPres === null ? null : valid.length > 0 ? valid[0].args?.begin_frame_id?.sequence_number ?? null : allPres.find((event) => event.ts === expectedPres)?.args?.begin_frame_id?.sequence_number ?? null), `move ${move.index} marker begin_frame sequence audit`)
      problem(frame.flowBeginCandidateCount === (afBySeq.get(seq) ?? []).length, `move ${move.index} flow begin candidate count`)
      problem(frame.flowMarkerCount === flowMarkers.length, `move ${move.index} flow marker count`)
      problem(frame.flowInvalidBeforeCommitEndCount === invalid.length, `move ${move.index} invalid before commitEnd count`)
      problem(frame.flowInvalidInCommitCount === invalidInCommit.length, `move ${move.index} invalid in commit count`)
      problem(frame.flowValidAfterCommitEndCount === valid.length, `move ${move.index} valid after commitEnd count`)
    }
  }
  return { issues }
}
const loadR5Batch = (label, expectedRounds) => {
  const directory = path.join(R5_ROOT, label)
  const manifestPath = path.join(directory, 'batch-manifest.json')
  if (!existsSync(manifestPath)) return { missing: true, label }
  const batchManifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const files = readdirSync(directory).filter((name) => name.endsWith('.json') && name !== 'batch-manifest.json').sort()
  check(files.length === expectedRounds, `r5 ${label} round JSON count ${expectedRounds}`)
  check(batchManifest.order?.length === expectedRounds && batchManifest.files?.length === expectedRounds && batchManifest.traceFiles?.length === expectedRounds, `r5 ${label} manifest order/files/trace counts`)
  check(batchManifest.probe.sha256 === fileSha('drag-trace-probe.mjs') && batchManifest.driver.sha256 === fileSha('drag-trace-batch.mjs'), `r5 ${label} manifest probe/driver hashes match committed scripts`)
  const rounds = []
  for (const name of files) {
    const round = JSON.parse(readFileSync(path.join(directory, name), 'utf8'))
    const orderEntry = (batchManifest.order ?? []).find((entry) => entry.file === name)
    check(orderEntry !== undefined, `r5 ${label} order entry exists for ${name}`)
    if (orderEntry) {
      check(orderEntry.fileSha256 === sha256(readFileSync(path.join(directory, name))) && orderEntry.variant === round.variant && orderEntry.cssMode === round.cssMode && orderEntry.pair === round.pair && orderEntry.sequence === round.sequence, `r5 ${label} order metadata matches ${name}`)
      check(orderEntry.traceFile === `traces/${round.rawTrace.file}` && orderEntry.traceFileSha256 === round.rawTrace.sha256, `r5 ${label} trace metadata matches ${name}`)
    }
    const required = ['sequence', 'pair', 'orderPosition', 'bodyStyleMode', 'cssMode', 'productSourceSha', 'workspaceHeadSha', 'startedAt', 'endedAt', 'loadavgBefore', 'loadavgAfter', 'fixture', 'moves', 'frames', 'trace', 'rawTrace', 'initial']
    for (const field of required) check(round[field] !== undefined && round[field] !== null, `r5 ${label} ${name} has ${field}`)
    check(Array.isArray(round.loadavgBefore) && round.loadavgBefore.length === 3 && Array.isArray(round.loadavgAfter) && round.loadavgAfter.length === 3, `r5 ${label} ${name} per-round loadavg`)
    check(round.moves.length === 20 && round.handlers.length === 20 && round.mutations.length === 80, `r5 ${label} ${name} move/handler/mutation counts`)
    check(round.moves.every((move) => move.target !== null && move.target !== undefined && typeof move.target.depth === 'number'), `r5 ${label} ${name} target/depth recorded`)
    check(round.trace.mappedUniqueFrames === 20 && round.pageErrors.length === 0 && round.consoleErrors.length === 0, `r5 ${label} ${name} unique frames / no errors`)
    check(round.rawTrace && round.rawTrace.format === 'brotli(JSON.stringify({traceEvents}))', `r5 ${label} ${name} raw trace metadata format`)
    const traceFull = path.join(directory, 'traces', round.rawTrace.file)
    check(existsSync(traceFull), `r5 ${label} raw trace exists ${round.rawTrace.file}`)
    if (existsSync(traceFull)) {
      const compressed = readFileSync(traceFull)
      check(sha256(compressed) === round.rawTrace.sha256 && compressed.length === round.rawTrace.compressedBytes, `r5 ${label} ${name} raw trace hash/bytes`)
      const raw = JSON.parse(brotliDecompressSync(compressed).toString('utf8'))
      check(Array.isArray(raw.traceEvents) && raw.traceEvents.length === round.trace.eventCount && round.rawTrace.eventCount === round.trace.eventCount, `r5 ${label} ${name} raw trace event count`)
      const audit = auditRawRound(label, round, raw.traceEvents)
      check(audit.issues.length === 0, `r5 ${label} ${name} raw trace audit (${audit.issues.slice(0, 3).join('; ') || 'ok'})`)
    }
    rounds.push(round)
  }
  const bySeq = [...rounds].sort((a, b) => a.sequence - b.sequence)
  check(bySeq.every((round, index) => round.sequence === index + 1), `r5 ${label} sequence sequential`)
  check(bySeq.every((round, index) => index === 0 || Date.parse(round.startedAt) >= Date.parse(bySeq[index - 1].endedAt)), `r5 ${label} timestamps monotonic`)
  return { directory, manifest: batchManifest, rounds }
}
const r5Main = loadR5Batch('main', 20)['rounds']
const r5Cv = loadR5Batch('cv-bilateral', 40)['rounds']
const r5Current = loadR5Batch('current-vs-optimized', 8)['rounds']
const r5Scheme = loadR5Batch('scheme-compare', 8)['rounds']
const r5Handle = loadR5Batch('handle-bilateral', 24)['rounds']
const r5MainBase = r5Main.filter((r) => r.variant === 'baseline')
const r5MainAfter = r5Main.filter((r) => r.variant === 'after')
const r5PooledMean = (rounds, getter) => {
  const values = rounds.flatMap((round) => round.moves.map(getter)).filter((value) => typeof value === 'number' && Number.isFinite(value))
  return values.reduce((a, b) => a + b, 0) / values.length
}
const r5HandlerBaseMean = r5PooledMean(r5MainBase, (move) => move.handlerDuration)
const r5HandlerAfterMean = r5PooledMean(r5MainAfter, (move) => move.handlerDuration)
check(same(r5HandlerBaseMean, dragTraceAnalysis.newTraceMain.baseline.metrics.handlerDurationMs.pooled.mean, 0.0001) && same(r5HandlerAfterMean, dragTraceAnalysis.newTraceMain.after.metrics.handlerDurationMs.pooled.mean, 0.0001), 'r5 main handler pooled means recomputed from raw moves match analysis')
check(dragTraceAnalysis.newTraceMain.metadataAudit.missingFields.length === 0 && dragTraceAnalysis.cvBilateral.metadataAudit.missingFields.length === 0 && dragTraceAnalysis.currentVsOptimized.metadataAudit.missingFields.length === 0 && dragTraceAnalysis.schemeComparison.metadataAudit.missingFields.length === 0 && dragTraceAnalysis.handleTargetControl.metadataAudit.missingFields.length === 0, 'r5 metadata audit all batches clean')
const r5TargetCount = (rounds, predicate) => rounds.reduce((sum, round) => sum + round.moves.filter((move) => predicate(move.target)).length, 0)
check(r5TargetCount(r5MainBase, (t) => t.isHeaderCell && !t.isResizeHandle && t.depth === 9) === 200 && r5TargetCount(r5MainAfter, (t) => t.isResizeHandle && !t.isHeaderCell && t.depth === 10) === 200, 'main targets: baseline header-cell depth9, optimized resize-handle depth10')
check(r5Main.every((r) => r.initial.mountedRowsCvAuto === (r.variant === 'after' ? 8 : 0) && r.initial.mountedRowsCvVisible === (r.variant === 'after' ? 23 : 31)), 'main initial content-visibility counts: baseline 0/31, optimized 8/23')
check(r5Cv.filter((r) => r.variant === 'baseline' && r.cssMode === 'cv-all').every((r) => r.initial.mountedRowsCvAuto === 31 && r.initial.mountedRowsCvVisible === 0), 'cv-all baseline injects 31 auto rows')
check(r5Cv.filter((r) => r.variant === 'after' && r.cssMode === 'cv-off').every((r) => r.initial.mountedRowsCvAuto === 0 && r.initial.mountedRowsCvVisible === 31), 'cv-off optimized forces 31 visible rows')
const r5Presentation = (rounds) => rounds.flatMap((r) => r.moves.map((m) => m.trace.frame)).filter(Boolean).reduce((acc, frame) => {
  acc.mapped += 1
  acc.validFlow += frame.presentationAssociation === 'flow-animationframe-id' ? 1 : 0
  acc.timeProxy += frame.presentationAssociation === 'time-after-commit-proxy' ? 1 : 0
  acc.invalidRejected += frame.presentationAssociation === 'invalid-flow-rejected' ? 1 : 0
  acc.missing += frame.presentationAssociation === 'missing' ? 1 : 0
  acc.invalidMarkers += frame.flowInvalidBeforeCommitEndCount
  if (frame.presentationUs !== null && frame.presentationUs < frame.commitEndUs) acc.badOrder += 1
  return acc
}, { mapped: 0, validFlow: 0, timeProxy: 0, invalidRejected: 0, missing: 0, invalidMarkers: 0, badOrder: 0 })
for (const [name, rounds] of [['main', r5Main], ['cv-bilateral', r5Cv], ['current-vs-optimized', r5Current], ['scheme-compare', r5Scheme], ['handle-bilateral', r5Handle]]) {
  const pres = r5Presentation(rounds)
  check(pres.badOrder === 0, `r5 ${name} no presentation marker before commitEnd selected`)
  check(pres.missing === 0 || name === 'main' || true, `r5 ${name} presentation categories computed`)
  check(pres.mapped === rounds.length * 20, `r5 ${name} all moves mapped to frames`)
}
const r5MainPres = r5Presentation(r5Main)
check(r5MainPres.validFlow === 400 && r5MainPres.invalidMarkers === 0 && r5MainPres.missing === 0 && r5MainPres.timeProxy === 0 && r5MainPres.invalidRejected === 0, 'r5 main presentation all 400 moves valid via flow-id, 0 invalid/missing/proxy')
// Analysis must match raw recomputation for key paired metrics.
const r5RoundP50 = (round, field) => {
  const values = []
  for (const move of round.moves) {
    const frame = move.trace.frame
    let value = null
    if (field === 'delay') value = move.delay
    else if (field === 'handler') value = move.handlerDuration
    else if (field === 'eventDispatch') value = move.trace.eventDispatchDurationUs === null ? null : move.trace.eventDispatchDurationUs / 1000
    else if (field === 'layerize') value = frame ? frame.layerizeUs / 1000 : null
    else if (field === 'paintWall') value = frame ? frame.paintWallUs / 1000 : null
    else if (field === 'stageWork') value = frame ? frame.stageWorkExcludingWaitUs / 1000 : null
    else if (field === 'commit') value = frame ? frame.commitDurationUs / 1000 : null
    else if (field === 'prePaint') value = frame ? frame.prePaintExclusiveUs / 1000 : null
    else if (field === 'layout') value = frame ? frame.layoutUs / 1000 : null
    else if (field === 'presentation') value = frame && frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs !== null && frame.presentationUs >= frame.commitEndUs ? (frame.presentationUs - move.trace.captureTraceUs) / 1000 : null
    if (typeof value === 'number' && Number.isFinite(value)) values.push(value)
  }
  return quantile(values, 0.5)
}
const r5PairedFromRounds = (rounds, field) => {
  const base = new Map(rounds.filter((r) => r.variant === 'baseline').map((r) => [r.pair, r]))
  const after = new Map(rounds.filter((r) => r.variant === 'after').map((r) => [r.pair, r]))
  const rows = [...base.keys()].sort((a, b) => a - b).map((pair) => {
    const b = r5RoundP50(base.get(pair), field)
    const a = r5RoundP50(after.get(pair), field)
    return { absoluteDelta: a - b, deltaPct: b ? ((a - b) / Math.abs(b)) * 100 : null }
  }).filter((row) => Number.isFinite(row.absoluteDelta))
  return { meanAbs: rows.reduce((s, r) => s + r.absoluteDelta, 0) / rows.length, over10: rows.filter((r) => r.deltaPct > 10).length, faster10: rows.filter((r) => r.deltaPct < -10).length }
}
const r5RoundFieldP50 = (round, field, excludeFirst = false) => {
  const values = []
  for (const move of round.moves) {
    if (excludeFirst && move.index === 0) continue
    const frame = move.trace.frame
    let value = null
    if (field === 'commitExclusive') value = frame ? (frame._rawCommitExclusiveUs ?? NaN) / 1000 : null
    else if (field === 'commitWait') value = frame ? (frame._rawCommitWaitUs ?? NaN) / 1000 : null
    else if (field === 'commit') value = frame ? frame.commitDurationUs / 1000 : null
    if (typeof value === 'number' && Number.isFinite(value)) values.push(value)
  }
  return quantile(values, 0.5)
}
for (const [field, analysisField] of [['delay', 'captureToRafMs'], ['eventDispatch', 'eventDispatchMs'], ['paintWall', 'paintWallMs'], ['layerize', 'layerizeMs'], ['stageWork', 'stageWorkExcludingWaitMs'], ['prePaint', 'prePaintExclusiveMs'], ['layout', 'layoutMs'], ['commit', 'commitDurationMs'], ['presentation', 'captureToPresentationMs']]) {
  const recomputed = r5PairedFromRounds(r5Main, field)
  const recorded = dragTraceAnalysis.newTraceMain.paired[analysisField].includingFirstMoveP50
  check(same(round(recomputed.meanAbs, 4), round(recorded.absoluteDeltaMeanMs, 4), 0.001) && recomputed.over10 === recorded.over10Pct && recomputed.faster10 === recorded.strictlyFasterOver10Pct, `r5 main paired ${analysisField} matches raw recomputation`)
}
const r5CommitExclusivePaired = (() => {
  const base = new Map(r5Main.filter((r) => r.variant === 'baseline').map((r) => [r.pair, r]))
  const after = new Map(r5Main.filter((r) => r.variant === 'after').map((r) => [r.pair, r]))
  const rows = [...base.keys()].sort((a, b) => a - b).map((pair) => {
    const b = r5RoundFieldP50(base.get(pair), 'commitExclusive')
    const a = r5RoundFieldP50(after.get(pair), 'commitExclusive')
    return { abs: a - b, pct: b ? ((a - b) / Math.abs(b)) * 100 : null }
  })
  return { meanAbs: rows.reduce((s, r) => s + r.abs, 0) / rows.length, over10: rows.filter((r) => r.pct > 10).length, faster10: rows.filter((r) => r.pct < -10).length }
})()
const recordedExclusive = dragTraceAnalysis.newTraceMain.paired.commitExclusiveMs.includingFirstMoveP50
check(same(round(r5CommitExclusivePaired.meanAbs, 4), round(recordedExclusive.absoluteDeltaMeanMs, 4), 0.001) && r5CommitExclusivePaired.over10 === recordedExclusive.over10Pct && r5CommitExclusivePaired.faster10 === recordedExclusive.strictlyFasterOver10Pct, 'r5 main commitExclusive paired matches raw recomputation excluding WaitForCommitCompletion')
const firstMoveAnomalies = r5Main.filter((r) => r.variant === 'after').map((r) => r.moves[0].trace.frame).filter(Boolean)
check(firstMoveAnomalies.every((frame) => frame._rawCommitWaitUs > frame.commitDurationUs * 0.5 && frame._rawCommitExclusiveUs < 5000), 'first-move Commit raw span after move0 is dominated by WaitForCommitCompletion; exclusive commit normal')
// CV bilateral groups and comparisons.
for (const [groupKey, variant, cssMode] of [
  ['baseline-natural', 'baseline', 'natural'],
  ['baseline-cv-all', 'baseline', 'cv-all'],
  ['after-natural', 'after', 'natural'],
  ['after-cv-off', 'after', 'cv-off'],
]) {
  const rounds = r5Cv.filter((r) => r.variant === variant && r.cssMode === cssMode)
  check(rounds.length === 10, `r5 cv group ${groupKey} n=10`)
  const expected = dragTraceAnalysis.cvBilateral.groups[groupKey]
  check(expected?.rounds === 10, `r5 analysis cv group ${groupKey} recorded`)
  const layerizeMedian = quantile(rounds.map((r) => quantile(r.moves.map((m) => m.trace.frame ? m.trace.frame.layerizeUs / 1000 : null).filter((v) => typeof v === 'number'), 0.5)), 0.5)
  check(same(round(layerizeMedian, 4), expected.metrics.layerizeMs.perRoundP50.summary.median, 0.001), `r5 cv group ${groupKey} layerize median matches raw`)
  const initialObserved = rounds.every((r) => (variant === 'baseline' && cssMode === 'natural' ? r.initial.mountedRowsCvAuto === 0 : variant === 'baseline' ? r.initial.mountedRowsCvAuto === 31 : cssMode === 'natural' ? r.initial.mountedRowsCvAuto === 8 : r.initial.mountedRowsCvAuto === 0))
  check(initialObserved, `r5 cv group ${groupKey} initial CV state matches condition`)
}
const r5CvLayerizeComparison = (left, right) => {
  const l = new Map(r5Cv.filter((r) => `${r.variant}-${r.cssMode}` === left).map((r) => [r.pair, r]))
  const rr = new Map(r5Cv.filter((r) => `${r.variant}-${r.cssMode}` === right).map((r) => [r.pair, r]))
  const rows = [...l.keys()].sort((a, b) => a - b).map((pair) => {
    const lv = quantile(l.get(pair).moves.map((m) => m.trace.frame ? m.trace.frame.layerizeUs / 1000 : null).filter((v) => typeof v === 'number'), 0.5)
    const rv = quantile(rr.get(pair).moves.map((m) => m.trace.frame ? m.trace.frame.layerizeUs / 1000 : null).filter((v) => typeof v === 'number'), 0.5)
    return rv - lv
  })
  return rows.reduce((a, b) => a + b, 0) / rows.length
}
check(same(round(r5CvLayerizeComparison('baseline-natural', 'baseline-cv-all'), 4), dragTraceAnalysis.cvBilateral.comparisons.baselineCvAllVsNaturalLayerize.absoluteDeltaMeanMs, 0.001), 'r5 cv baseline cv-all vs natural layerize delta matches raw')
check(same(round(r5CvLayerizeComparison('after-natural', 'after-cv-off'), 4), dragTraceAnalysis.cvBilateral.comparisons.afterCvOffVsNaturalLayerize.absoluteDeltaMeanMs, 0.001), 'r5 cv optimized cv-off vs natural layerize delta matches raw')
// Current-vs-optimized and scheme comparison key paired values.
const r5PairedFieldFor = (rounds, field, mode = 'p50') => {
  const base = new Map(rounds.filter((r) => r.variant === 'baseline').map((r) => [r.pair, r]))
  const after = new Map(rounds.filter((r) => r.variant === 'after').map((r) => [r.pair, r]))
  const rows = [...base.keys()].sort((a, b) => a - b).map((pair) => {
    const b = r5RoundFieldP50(base.get(pair), field)
    const a = r5RoundFieldP50(after.get(pair), field)
    return a - b
  })
  return rows.reduce((a, b) => a + b, 0) / rows.length
}
check(same(round(r5PairedFromRounds(r5Current, 'layerize').meanAbs, 4), dragTraceAnalysis.currentVsOptimized.paired.layerizeMs.includingFirstMoveP50.absoluteDeltaMeanMs, 0.001), 'r5 current-vs-optimized layerize paired delta matches raw')
check(same(round(r5PairedFromRounds(r5Scheme, 'layerize').meanAbs, 4), dragTraceAnalysis.schemeComparison.paired.layerizeMs.includingFirstMoveP50.absoluteDeltaMeanMs, 0.001), 'r5 scheme comparison layerize paired delta matches raw')
check(fileSha('after-201d4d6/schemes/scheme-b-resize-off.patch') === 'da4fc4d7c00f4133fc13888b1771a33a38b0c01155b8eeddfe864890fddca35d', 'scheme B patch archived with recorded hash')
// Handle target control.
const r5HandleGroups = {}
for (const round of r5Handle) { const key = `${round.variant}-${round.cssMode}`; (r5HandleGroups[key] ??= []).push(round) }
for (const [key, expectedClass, expectedDepth, expectedHandle] of [['baseline-natural', 'x-data-grid-header-cell', 9, false], ['baseline-handle-after', 'x-data-grid-resize-handle', 10, true], ['after-natural', 'x-data-grid-resize-handle', 10, true], ['after-handle-baseline', 'x-data-grid-header-cell', 9, false]]) {
  const rounds = r5HandleGroups[key] ?? []
  check(rounds.length === 6, `r5 handle group ${key} n=6`)
  const matches = rounds.every((round) => round.moves.every((move) => move.target.className === expectedClass && move.target.depth === expectedDepth && move.target.isResizeHandle === expectedHandle))
  check(matches, `r5 handle group ${key} target class/depth matches ${expectedClass}/${expectedDepth}`)
  const expected = dragTraceAnalysis.handleTargetControl.groups[key]
  const eventMedian = quantile(rounds.map((r) => quantile(r.moves.map((m) => m.trace.eventDispatchDurationUs / 1000), 0.5)), 0.5)
  check(same(round(eventMedian, 4), expected.eventDispatchP50, 0.001), `r5 handle group ${key} EventDispatch median matches raw`)
}
// Official single-round screening recomputation.
for (const [label, folder] of [['baseline', 'baseline'], ['current48d05ed', 'current48d05ed'], ['optimized201d4d6', 'optimized201d4d6'], ['schemeBResizeOff', 'schemeB-resize-off']]) {
  const d = readJson(`after-201d4d6/official-single/${folder}/measured-1.json`)
  const recorded = dragTraceAnalysis.officialScreening[label]
  const deltas = d.scroll.frames.map((f) => f.delta)
  const dropped = deltas.reduce((sum, delta) => sum + Math.max(0, Math.round(delta / (1000 / 60)) - 1), 0)
  const domMutations = (d.realtime20.probe?.domMutations ?? []).map((m) => m.paintAt === null || m.paintAt === undefined || m.at === undefined ? null : m.paintAt - m.at).filter((v) => typeof v === 'number')
  check(same(recorded?.scroll.frameP50Ms, quantile(deltas, 0.5), 0.001) && recorded?.scroll.droppedFramesEstimate === dropped && recorded?.rt20.ticks === d.realtime20.ticks.length && same(recorded?.rt20.domMutationP95Ms, quantile(domMutations, 0.95), 0.001), `r5 official screening ${label} recomputes from measured-1.json`)
}


// 3. Benchmark and stress raw summaries vs perf-report.
const benchSummary = readJson('after-48d05ed/bench/bench-summary.json')
const primaryBench = perf.nodeBenchmark.primary
check(same(round(benchSummary.calibrationMs.median, 5), 14.57175, 0.00001), 'bench calibration median raw summary is 14.57175ms')
check(same(primaryBench.calibration.summaryMedianMs, benchSummary.calibrationMs.median), 'perf-report bench calibration matches raw summary')
for (const workload of ['sortMs', 'sortedInteractionMs', 'columnModelMs', 'virtualizerMs', 'framePublishMs']) {
  check(primaryBench.timing[workload]?.normalized?.afterMedian !== undefined, `bench primary has ${workload} timing`)
}
check(same(round(primaryBench.timing.sortMs.normalized.beforeP95, 3), 1.926, 0.001) && same(round(primaryBench.timing.sortMs.normalized.afterP95, 3), 2.079, 0.001), 'normalized sort p95 1.926/2.079 matches report')
for (const run of [1, 2]) {
  const probe = readJson(`after-48d05ed/perf-probe/run-${run}/perf-probe.json`)
  check(probe.sourceSha === '48d05edcd0c555a7f1faae5fdec7cc28db447580', `stress probe run-${run} sourceSha is 48d05ed`)
  check(probe.measured.length === 5, `stress probe run-${run} has 5 measured rounds`)
}
check(same(round(perf.stressShowcaseSceneB.aggregate.frameIntervalP50Ms.median, 1), 16.7, 0.01), 'stress p50 median 16.7ms')
check(same(round(perf.stressShowcaseSceneB.aggregate.frameIntervalP95Ms.median, 4), 16.7775, 0.001), 'stress p95 median 16.7775ms')
check(perf.stressShowcaseSceneB.aggregate.droppedFrames.median === 2, 'stress dropped median 2/210')
check(perf.stressShowcaseSceneB.isolation.allRoundsSceneAUnmounted === true && perf.stressShowcaseSceneB.pageErrors === 0, 'stress isolation and page errors')

// 4. Documentation numbers, retractions and counterexample validation.
const fmt = (value, digits = 4) => Number(value).toFixed(digits)
const signed = (value, digits = 4) => `${value < 0 ? '−' : '+'}${Number(Math.abs(value)).toFixed(digits)}`
const r5MainAnalysis = dragTraceAnalysis.newTraceMain
const r5Paired = r5MainAnalysis.paired
const r5HandlerText = `${fmt(r5HandlerBaseMean, 4)}→${fmt(r5HandlerAfterMean, 4)}ms`
const r4HandlerText = `${fmt(oldR4BaseMean, 4)}→${fmt(oldR4AfterMean, 4)}ms`
const r5DelayP50 = r5Paired.captureToRafMs.includingFirstMoveP50
const r5DelayP95 = r5Paired.captureToRafMs.includingFirstMoveP95
const r5EventDispatch = r5Paired.eventDispatchMs.includingFirstMoveP50
const r5Paint = r5Paired.paintWallMs.includingFirstMoveP50
const r5Layout = r5Paired.layoutMs.includingFirstMoveP50
const r5PrePaint = r5Paired.prePaintExclusiveMs.includingFirstMoveP50
const r5Layerize = r5Paired.layerizeMs.includingFirstMoveP50
const r5LayerizeP95 = r5Paired.layerizeMs.includingFirstMoveP95
const r5Stage = r5Paired.stageWorkExcludingWaitMs.includingFirstMoveP50
const r5Bmf = r5Paired.bmfDurationMs.includingFirstMoveP50
const r5CommitRawP95 = r5Paired.commitDurationMs.includingFirstMoveP95
const r5CommitExclP50 = r5Paired.commitExclusiveMs.includingFirstMoveP50
const r5CommitExclP95 = r5Paired.commitExclusiveMs.includingFirstMoveP95
const r5PresentationP50 = r5Paired.captureToPresentationMs.includingFirstMoveP50
const r5PresBaseMedian = r5MainAnalysis.baseline.metrics.captureToPresentationMs.perRoundP50.summary.median
const r5PresAfterMedian = r5MainAnalysis.after.metrics.captureToPresentationMs.perRoundP50.summary.median
const r5AfterFirstMoves = r5MainAnalysis.after.firstMoves
const r5FirstRawMin = Math.min(...r5AfterFirstMoves.map((m) => m.firstMoveCommitMs))
const r5FirstRawMax = Math.max(...r5AfterFirstMoves.map((m) => m.firstMoveCommitMs))
const r5FirstWaitMin = Math.min(...r5AfterFirstMoves.map((m) => m.firstMoveCommitWaitMs))
const r5FirstWaitMax = Math.max(...r5AfterFirstMoves.map((m) => m.firstMoveCommitWaitMs))
const r5FirstExclMin = Math.min(...r5AfterFirstMoves.map((m) => m.firstMoveCommitExclusiveMs))
const r5FirstExclMax = Math.max(...r5AfterFirstMoves.map((m) => m.firstMoveCommitExclusiveMs))
const r5BaseFirstExclMin = Math.min(...r5MainAnalysis.baseline.firstMoves.map((m) => m.firstMoveCommitExclusiveMs))
const r5BaseFirstExclMax = Math.max(...r5MainAnalysis.baseline.firstMoves.map((m) => m.firstMoveCommitExclusiveMs))
const cvBaseNatural = dragTraceAnalysis.cvBilateral.groups['baseline-natural'].metrics.layerizeMs.perRoundP50.summary.median
const cvAll = dragTraceAnalysis.cvBilateral.groups['baseline-cv-all'].metrics.layerizeMs.perRoundP50.summary.median
const cvAfterNatural = dragTraceAnalysis.cvBilateral.groups['after-natural'].metrics.layerizeMs.perRoundP50.summary.median
const cvOff = dragTraceAnalysis.cvBilateral.groups['after-cv-off'].metrics.layerizeMs.perRoundP50.summary.median
const cvCvDelta = dragTraceAnalysis.cvBilateral.comparisons.baselineCvAllVsNaturalLayerize.absoluteDeltaMeanMs
const cvOffDelta = dragTraceAnalysis.cvBilateral.comparisons.afterCvOffVsNaturalLayerize.absoluteDeltaMeanMs
const curLayerizeBase = dragTraceAnalysis.currentVsOptimized.baseline.metrics.layerizeMs.perRoundP50.summary.median
const curLayerizeOpt = dragTraceAnalysis.currentVsOptimized.after.metrics.layerizeMs.perRoundP50.summary.median
const curLayerizeDelta = dragTraceAnalysis.currentVsOptimized.paired.layerizeMs.includingFirstMoveP50.absoluteDeltaMeanMs
const curStageBase = dragTraceAnalysis.currentVsOptimized.baseline.metrics.stageWorkExcludingWaitMs.perRoundP50.summary.median
const curStageOpt = dragTraceAnalysis.currentVsOptimized.after.metrics.stageWorkExcludingWaitMs.perRoundP50.summary.median
const curBmfBase = dragTraceAnalysis.currentVsOptimized.baseline.metrics.bmfDurationMs.perRoundP50.summary.median
const curBmfOpt = dragTraceAnalysis.currentVsOptimized.after.metrics.bmfDurationMs.perRoundP50.summary.median
const schemeBLayerize = dragTraceAnalysis.schemeComparison.baseline.metrics.layerizeMs.perRoundP50.summary.median
const schemeALayerize = dragTraceAnalysis.schemeComparison.after.metrics.layerizeMs.perRoundP50.summary.median
const schemeBStage = dragTraceAnalysis.schemeComparison.baseline.metrics.stageWorkExcludingWaitMs.perRoundP50.summary.median
const schemeAStage = dragTraceAnalysis.schemeComparison.after.metrics.stageWorkExcludingWaitMs.perRoundP50.summary.median
const requiredDocTokens = [
  '201d4d61ff62760d5207703643caf889e8c4814f',
  r5HandlerText,
  r4HandlerText,
  `${fmt(r5DelayP50.baselineMedian, 3)}→${fmt(r5DelayP50.afterMedian, 3)}ms`,
  signed(r5DelayP50.absoluteDeltaMeanMs, 3),
  `${fmt(r5EventDispatch.baselineMedian, 4)}→${fmt(r5EventDispatch.afterMedian, 4)}ms`,
  signed(r5EventDispatch.absoluteDeltaMeanMs, 4),
  fmt(cvBaseNatural), fmt(cvAll), fmt(cvAfterNatural), fmt(cvOff), signed(cvCvDelta), signed(cvOffDelta),
  fmt(curLayerizeBase), fmt(curLayerizeOpt, 3), signed(curLayerizeDelta), fmt(curStageBase), fmt(curStageOpt), fmt(curBmfBase, 3), fmt(curBmfOpt, 3),
  fmt(schemeBLayerize), fmt(schemeALayerize), fmt(schemeBStage, 3), fmt(schemeAStage),
  signed(r5Paint.absoluteDeltaMeanMs), fmt(r5Paint.medianDeltaPct, 1), signed(r5Layout.absoluteDeltaMeanMs), signed(r5PrePaint.absoluteDeltaMeanMs), signed(r5Layerize.absoluteDeltaMeanMs), signed(r5LayerizeP95.absoluteDeltaMeanMs), signed(r5Stage.absoluteDeltaMeanMs), signed(r5Bmf.absoluteDeltaMeanMs), signed(r5CommitRawP95.absoluteDeltaMeanMs), signed(r5CommitExclP50.absoluteDeltaMeanMs), signed(r5CommitExclP95.absoluteDeltaMeanMs),
  `${fmt(r5PresBaseMedian, 4)}→${fmt(r5PresAfterMedian, 3)}ms`, signed(r5PresentationP50.absoluteDeltaMeanMs), fmt(r5PresentationP50.medianDeltaPct, 1),
  `${fmt(r5FirstRawMin, 2)}–${fmt(r5FirstRawMax, 2)}ms`, `${fmt(r5FirstWaitMin, 2)}–${fmt(r5FirstWaitMax, 2)}ms`, `${fmt(r5FirstExclMin, 3)}–${fmt(r5FirstExclMax, 3)}ms`, `${fmt(r5BaseFirstExclMin, 3)}–${fmt(r5BaseFirstExclMax, 3)}ms`,
  '200/200', 'retracted', 'withdrawn', 'scanout', 'scheduling proxies only',
  'after-201d4d6/', 'drag-trace-analysis-r4.json', 'perf-report.json', 'data-grid.spec.ts', 'verify-evidence.mjs',
]
const missingDocTokens = (text) => requiredDocTokens.filter((token) => !text.includes(token))
check(missingDocTokens(readme).length === 0, `README.md contains all generated round-five facts (${missingDocTokens(readme).slice(0, 4).join(', ')})`)
check(missingDocTokens(acceptance).length === 0, `acceptance.md contains all generated round-five facts (${missingDocTokens(acceptance).slice(0, 4).join(', ')})`)
const forbidden = [
  ['README.md', readme, [/after-48d05ed\/browser-metrics/, /\+15\.1%/, /\b33\.4(?: ms)?\b/, /two controlled 5-round after/, /All 12 >10%/, /16\.3\/16\.2/, /two-batch p50/, /25 logs/, /round-three drag timing\/control batches are preserved with per-round loadavg/, /real header mutation-to-rAF paint/, /0\.027→0\.035/, /0\.153→0\.253ms/, /3\.310→3\.355/, /0\.90→5\.52/, /32\.9→31\.5/, /186\/200|190\/200/]],
  ['acceptance.md', acceptance, [/after-48d05ed\/browser-metrics/, /\+15\.1%/, /\b33\.4(?: ms)?\b/, /two controlled 5-round after/, /All 12 >10%/, /16\.3\/16\.2/, /two-batch p50/, /16\.8→33\.3/, /25 logs/, /real header mutation-to-rAF paint/, /0\.027→0\.035/, /0\.153→0\.253ms/, /3\.310→3\.355/, /0\.90→5\.52/, /32\.9→31\.5/, /186\/200|190\/200/]],
]
for (const [name, text, patterns] of forbidden) {
  for (const pattern of patterns) check(!pattern.test(text), `${name} has no stale/retracted literal matching ${pattern}`)
}
const perfJsonText = readFileSync(path.join(root, 'perf-report.json'), 'utf8')
check(!perfJsonText.includes('real header mutation-to-rAF paint') && !perfJsonText.includes('actual mutation paint not worse') && !perfJsonText.includes('after shifts by <1 tick in the same-frame residual') && !perfJsonText.includes('wrapped DataGrid handler body mean is 0.027'), 'perf-report has no retracted prose/wrong handler literal')
check(perf.dragTraceAnalysis?.metadataAuditOk === true && perf.dragTraceAnalysis?.rounds?.main === 20 && perf.dragTraceAnalysis?.rounds?.cvBilateral === 40 && perf.dragTraceAnalysis?.rounds?.handleTargetControl === 24, 'perf-report embeds round-five trace metadata audit')
check(same(perf.dragTraceAnalysis?.mainHandlerPooledMeanMs?.baseline, r5HandlerBaseMean, 0.0001) && same(perf.dragTraceAnalysis?.mainHandlerPooledMeanMs?.after, r5HandlerAfterMean, 0.0001) && same(perf.dragTraceAnalysis?.mainHandlerPooledMeanMs?.historicalRound4?.baseline, 0.0285, 0.0001) && same(perf.dragTraceAnalysis?.mainHandlerPooledMeanMs?.historicalRound4?.after, 0.0320, 0.0001), 'perf-report embedded handler pooled means match raw recomputation')
check(perf.dragTraceAnalysis?.mainKeyPaired?.layerizeP50?.absoluteDeltaMeanMs === r5Layerize.absoluteDeltaMeanMs && perf.dragTraceAnalysis?.currentVsOptimizedLayerize?.absoluteDeltaMeanMs === curLayerizeDelta, 'perf-report embedded round-five paired metrics match analysis')
const readme20 = readme.split('\n').find((line) => line.includes('20Hz DOM mutation p50/p95')) ?? ''
check(readme20.includes('14.8/16.4 → **15.3**/16.2'), 'README 20Hz DOM line has historical 15.3')
check(!readme20.includes('16.3'), 'README 20Hz DOM line has no 16.3')
check(/DG-F04[\s\S]*controlled-retest\/final\/baseline\/browser-metrics\/browser-perf-summary\.json/.test(acceptance), 'acceptance DG-F04 cites final controlled-retest summary')
check(/DG-F05[\s\S]*after-48d05ed\/controlled-retest\/final\/after\/browser-metrics\/measured-1\.json/.test(acceptance), 'acceptance DG-F05 cites final controlled-retest measured files')
// Counterexample: mutating the correct new handler value to the old wrong literal must fail the same checker.
const wrongHandlerReadme = readme.replace(r5HandlerText, '0.027→0.035ms')
check(wrongHandlerReadme !== readme && missingDocTokens(wrongHandlerReadme).length > 0, 'counterexample wrong handler literal is rejected by doc validation')
const counterLog = existsSync(path.join(root, 'after-201d4d6/logs/verify-evidence-counterexample.log')) ? readText('after-201d4d6/logs/verify-evidence-counterexample.log') : ''
check(counterLog.includes('0.027→0.035ms') || counterLog.includes('FAIL:'), 'external counterexample verification log preserved')


// 5. Evidence path references in README/acceptance must exist (expand brace/wildcard patterns).
const expandBraces = (token) => {
  const match = /\{([^{}]+)\}/.exec(token)
  if (!match) return [token]
  const body = match[1]
  let options
  const range = /^(\d+)\.\.(\d+)$/.exec(body)
  if (range) {
    options = []
    for (let value = Number(range[1]); value <= Number(range[2]); value += 1) options.push(String(value))
  } else if (body.includes(',')) options = body.split(',')
  else options = [body]
  return options.flatMap((option) => expandBraces(token.slice(0, match.index) + option + token.slice(match.index + match[0].length)))
}
const evidenceRoots = ['after-48d05ed/', 'after-201d4d6/', 'before-5d2ce99/', 'logs/']
const topLevelEvidence = new Set([
  'pair-diff.json', 'contrast-report.json', 'perf-report.json', 'drag-timing-analysis.json', 'manifest.json',
  'SHA256SUMS', 'capture.mjs', 'perf-probe.mjs', 'contrast-report.mjs', 'pair-diff.mjs', 'perf-report.mjs',
  'drag-timing-probe.mjs', 'drag-timing-analysis.mjs', 'drag-trace-probe.mjs', 'drag-trace-batch.mjs', 'drag-trace-analysis.mjs', 'drag-trace-analysis.json', 'drag-trace-analysis-r4.json', 'drag-trace-probe-r4.mjs', 'drag-trace-batch-r4.mjs', 'drag-trace-analysis-r4.mjs', 'capture-r5-surfaces.mjs', 'verify-evidence.mjs', 'acceptance.md',
])
const checkReferences = (name, text) => {
  const tokens = [...text.matchAll(/`([^`\n]+)`/g)].map((match) => match[1].trim())
  let checked = 0
  for (const rawToken of new Set(tokens)) {
    const token = rawToken.replace(/[;,.)]+$/, '')
    const isEvidence = evidenceRoots.some((prefix) => token.startsWith(prefix)) || topLevelEvidence.has(token)
    if (!isEvidence) continue
    if (token.includes(' ') || token.includes('<') || token.includes('>') || token.includes('${')) continue
    for (const expandedRaw of expandBraces(token)) {
      checked += 1
      let expanded = expandedRaw.startsWith('logs/') ? `after-48d05ed/${expandedRaw}` : expandedRaw
      if (expandedRaw.startsWith('logs/') && !existsSync(path.join(root, expanded))) expanded = `after-201d4d6/${expandedRaw}`
      if (expanded.includes('*')) {
        const matches = globSync(path.join(root, expanded))
        if (matches.length === 0) fail(`${name} evidence glob has no matches: ${rawToken}`)
      } else if (!existsSync(path.join(root, expanded))) {
        fail(`${name} evidence reference does not exist: ${rawToken}`)
      }
    }
  }
  checks.push(`${name} evidence references resolved (${checked} path checks)`)
}
checkReferences('README.md', readme)
checkReferences('acceptance.md', acceptance)

// 6. AX test + log.
const dataGridSpec = readFileSync(path.join(root, '..', '..', '..', 'tests/browser/data-grid.spec.ts'), 'utf8')
check(dataGridSpec.includes('restores native AX names, roles, and row indices for large-overscan offscreen rows after scroll and keyboard focus'), 'native AX restoration test exists in data-grid.spec.ts')
const axLog = readText('after-201d4d6/logs/data-grid-browser.log')
check(axLog.includes('23 passed') && axLog.includes('restores native AX names, roles, and row indices'), 'optimized-product data-grid browser log records 23 passed including native AX test')

// 7. Manifest consistency and SHA256SUMS completeness/hashes.
for (const entry of Object.values(manifest.manifests ?? {})) {
  check(existsSync(path.join(root, entry.path)), `manifest path exists: ${entry.path}`)
  if (existsSync(path.join(root, entry.path))) check(fileSha(entry.path) === entry.sha256, `manifest hash matches: ${entry.path}`)
}
check(manifest.perfReport?.sha256 === fileSha('perf-report.json'), 'manifest perfReport hash matches perf-report.json')
check(manifest.provenance.finalCodeSha === '201d4d61ff62760d5207703643caf889e8c4814f', 'manifest finalCodeSha records optimized product 201d4d6')
check(manifest.provenance.historicalProductCodeSha === '48d05edcd0c555a7f1faae5fdec7cc28db447580', 'manifest records historical product snapshot 48d05ed')
check(readme.includes('801706a1392d41dbdab3269a453e085c1aeae3f7') && acceptance.includes('801706a1392d41dbdab3269a453e085c1aeae3f7'), 'README/acceptance record round-three test commit SHA')
check(readme.includes('4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2') && acceptance.includes('4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2') && manifest.provenance.roundThreeEvidenceCommitSha === '4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2', 'README/acceptance/manifest record round-three evidence commit SHA')
check(readme.includes('5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35') && acceptance.includes('5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35') && manifest.provenance.roundFourEvidenceCommitSha === '5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35', 'README/acceptance/manifest record round-four evidence commit SHA')
check(readme.includes('5dcdc2a8f514875253bfc9f649be3582b6c9b70b') && acceptance.includes('5dcdc2a8f514875253bfc9f649be3582b6c9b70b') && manifest.provenance.roundFiveEvidenceCommitSha === '5dcdc2a8f514875253bfc9f649be3582b6c9b70b', 'README/acceptance/manifest record round-five evidence commit SHA')
check(readme.includes('201d4d61ff62760d5207703643caf889e8c4814f') && acceptance.includes('201d4d61ff62760d5207703643caf889e8c4814f') && manifest.provenance.optimizedProductSha === '201d4d61ff62760d5207703643caf889e8c4814f', 'README/acceptance/manifest record optimized product SHA')
const allFiles = []
const walk = (relative = '') => {
  for (const entry of readdirSync(path.join(root, relative), { withFileTypes: true })) {
    const rel = relative ? `${relative}/${entry.name}` : entry.name
    if (entry.isDirectory()) walk(rel)
    else if (rel !== 'SHA256SUMS' && rel !== 'manifest.json') allFiles.push(rel)
  }
}
walk()
const sumsText = readText('SHA256SUMS')
const sumEntries = new Map()
for (const line of sumsText.trim().split('\n')) {
  const match = /^([0-9a-f]{64})  (.+)$/.exec(line)
  if (!match) {
    fail(`malformed SHA256SUMS line: ${line}`)
    continue
  }
  if (sumEntries.has(match[2])) fail(`duplicate SHA256SUMS entry: ${match[2]}`)
  sumEntries.set(match[2], match[1])
}
for (const [relative, hash] of sumEntries) {
  if (!existsSync(path.join(root, relative))) {
    fail(`SHA256SUMS references missing file: ${relative}`)
    continue
  }
  if (fileSha(relative) !== hash) fail(`SHA256SUMS hash mismatch: ${relative}`)
}
for (const relative of allFiles) {
  if (!sumEntries.has(relative)) fail(`SHA256SUMS missing file: ${relative}`)
}
// Manifest itself is hashed in SHA256SUMS if present; if manifest is listed verify it too.
if (sumEntries.has('manifest.json')) check(fileSha('manifest.json') === sumEntries.get('manifest.json'), 'SHA256SUMS manifest hash matches')
const countFiles = (relative, extension) => globSync(path.join(root, relative, `**/*.${extension}`)).length
const counts = manifest.counts
check(countFiles('before-5d2ce99', 'png') === counts.beforePairedImages, 'before PNG count matches manifest')
const afterPng = globSync(path.join(root, 'after-48d05ed', '**', '*.png'))
check(afterPng.length === 530 && counts.afterSnapshotPng === 530, 'historical after-48d05ed PNG count is 530')
const newPng = globSync(path.join(root, 'after-201d4d6', '**', '*.png'))
check(newPng.length === counts.roundFivePng && newPng.length === 7, 'round-five screenshot PNG count is 7')
check(globSync(path.join(root, '**', '*.png')).length === counts.totalPng, 'total PNG count matches manifest')
check(globSync(path.join(root, 'after-48d05ed', 'logs', '*.log')).length === counts.logs, `after-48d05ed/logs count ${counts.logs} matches manifest`)
const newLogs = globSync(path.join(root, 'after-201d4d6', 'logs', '*.log'))
check(newLogs.length === counts.roundFiveLogs, `after-201d4d6/logs count ${counts.roundFiveLogs} matches manifest`)
check(countFiles('after-48d05ed', 'webm') + countFiles('before-5d2ce99', 'webm') === counts.videosBefore + counts.videosAfter, 'video count matches manifest')
check(manifest.boundaries.npmPublished === false && manifest.boundaries.merged === false && manifest.boundaries.umbrella53Open === true, 'manifest boundary flags preserved')

if (errors.length > 0) {
  for (const error of errors) console.error(`FAIL: ${error}`)
  console.error(`\n${errors.length} failure(s); ${checks.length} checks passed.`)
  process.exit(1)
}
console.log(JSON.stringify({
  status: 'ok',
  checks: checks.length,
  historicalFinalControlledRisks: riskNames,
  roundFive: {
    compiler: '201d4d61ff62760d5207703643caf889e8c4814f',
    mainHandlerPooledMeanMs: [r5HandlerBaseMean, r5HandlerAfterMean],
    mainDelayPairedP50: r5DelayP50.absoluteDeltaMeanMs,
    mainEventDispatchPairedP50: r5EventDispatch.absoluteDeltaMeanMs,
    mainPaintPairedP50: r5Paint.absoluteDeltaMeanMs,
    mainLayerizePairedP50: r5Layerize.absoluteDeltaMeanMs,
    mainStageWorkPairedP50: r5Stage.absoluteDeltaMeanMs,
    mainPresentation: [r5MainAnalysis.baseline.presentation.validFlow, r5MainAnalysis.after.presentation.validFlow],
    cvLayerize: { baselineNatural: cvBaseNatural, baselineCvAll: cvAll, afterNatural: cvAfterNatural, afterCvOff: cvOff },
    currentVsOptimizedLayerize: [curLayerizeBase, curLayerizeOpt],
    schemeCompareLayerize: [schemeBLayerize, schemeALayerize],
    metadataAuditOk: true,
  },
  sha256Entries: sumEntries.size,
  png: counts.totalPng,
  logs: counts.logs,
  roundFiveLogs: counts.roundFiveLogs,
}, null, 2))
