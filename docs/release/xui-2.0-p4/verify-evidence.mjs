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
for (const [name, rounds, expectedCategories] of [
  ['main', r5Main, { validFlow: 400, timeProxy: 0, invalidRejected: 0, missing: 0 }],
  ['cv-bilateral', r5Cv, { validFlow: 798, timeProxy: 2, invalidRejected: 0, missing: 0 }],
  ['current-vs-optimized', r5Current, { validFlow: 160, timeProxy: 0, invalidRejected: 0, missing: 0 }],
  ['scheme-compare', r5Scheme, { validFlow: 160, timeProxy: 0, invalidRejected: 0, missing: 0 }],
  ['handle-bilateral', r5Handle, { validFlow: 480, timeProxy: 0, invalidRejected: 0, missing: 0 }],
]) {
  const pres = r5Presentation(rounds)
  check(pres.badOrder === 0, `r5 ${name} no presentation marker before commitEnd selected`)
  check(pres.mapped === rounds.length * 20 && pres.validFlow + pres.timeProxy + pres.invalidRejected + pres.missing === pres.mapped, `r5 ${name} presentation classification partitions all mapped moves`)
  check(pres.validFlow === expectedCategories.validFlow && pres.timeProxy === expectedCategories.timeProxy && pres.invalidRejected === expectedCategories.invalidRejected && pres.missing === expectedCategories.missing, `r5 ${name} valid/proxy/invalid/missing counts match raw recomputation`)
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
const osPrefix = 'after-201d4d6/official-single/'
const officialSingleManifest = readJson(`${osPrefix}manifest.json`)
check(officialSingleManifest.kind === 'historical-round5-official-single-screening-manifest' && officialSingleManifest.logSampleDiscrepancy?.status === 'preserved-old-log-not-bound-to-current-sample', 'round-five official single manifest distinguishes preserved old log from retained sample')
for (const [key, entry] of Object.entries(officialSingleManifest.variants)) {
  check(fileSha(`${osPrefix}${entry.measured}`) === entry.measuredSha256 && fileSha(`${osPrefix}${entry.log}`) === entry.logSha256, `round-five official screening ${key} measured/log hashes match manifest`)
}
const oldOptimizedLog = readText(`${osPrefix}${officialSingleManifest.logSampleDiscrepancy.preservedOldLog}`)
check(oldOptimizedLog.includes('mount=12.20ms') && fileSha(`${osPrefix}${officialSingleManifest.logSampleDiscrepancy.preservedOldLog}`) === officialSingleManifest.hashBaselineOldLog, 'preserved old optimized screening log is unchanged and not rewritten')
const optimizedRunLog = readText(`${osPrefix}${officialSingleManifest.variants.optimized201d4d6.log}`)
const optimizedMeasured = readJson(`${osPrefix}${officialSingleManifest.variants.optimized201d4d6.measured}`)
check(optimizedRunLog.includes('mount=11.90ms') && same(optimizedMeasured.timing.mountToVisibleMs, 11.9, 0.001) && officialSingleManifest.logSampleDiscrepancy.currentMeasuredMountMs === 11.9, 'round-five optimized retained sample matches its run.log (11.90ms) and old log is marked unbound/no fabrication')
check(officialSingleManifest.note.includes('n=1/variant screening') && officialSingleManifest.note.includes('supersedes') && officialSingleManifest.logSampleDiscrepancy.explanation.includes('fabricated'), 'round-five screening manifest states screening-only status and no fabricated history')


// 2d. Round-six first-frame regression fix, 10 alternating main pairs, same-load controls and risk register.
const dragTraceAnalysisR6 = readJson('drag-trace-analysis-r6.json')
const r6Root = path.join(root, 'after-48b4133')
const r6DragRoot = path.join(r6Root, 'drag-trace')
const r6MetricExtract = {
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
  commitWaitMs: (move) => (move.trace.frame ? (move.trace.frame._r6CommitWaitUs ?? move.trace.frame.commitWaitUs ?? 0) / 1000 : null),
  commitExclusiveMs: (move) => (move.trace.frame ? (move.trace.frame._r6CommitExclusiveUs ?? move.trace.frame.commitExclusiveUs ?? move.trace.frame.commitDurationUs) / 1000 : null),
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
const r6MetricNames = Object.keys(r6MetricExtract)
const r6TargetKey = (targets) => JSON.stringify(Object.entries(targets).sort(([a], [b]) => a.localeCompare(b)))
const r6Round4 = (v) => (typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(4)) : null)
const r6DeltaPct4 = (before, after) => {
  if (typeof before !== 'number' || typeof after !== 'number' || !Number.isFinite(before) || !Number.isFinite(after)) return null
  if (before === 0) return after === 0 ? 0 : null
  return Number((((after - before) / Math.abs(before)) * 100).toFixed(4))
}
const r6Mean = (values) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  return clean.length ? clean.reduce((a, b) => a + b, 0) / clean.length : null
}
const r6RoundValueStats = (round, metric, excludeFirstMove = false) => {
  const moves = excludeFirstMove ? round.moves.filter((move) => move.index !== 0) : round.moves
  return moves.map((move) => r6MetricExtract[metric](move)).filter((value) => typeof value === 'number' && Number.isFinite(value))
}
const r6RoundP = (round, metric, q, excludeFirstMove = false) => quantile(r6RoundValueStats(round, metric, excludeFirstMove), q)
const r6PairedFromRaw = (rounds, metric, q, excludeFirstMove) => {
  const baseline = new Map(rounds.filter((r) => r.variant === 'baseline').map((r) => [r.pair, r]))
  const after = new Map(rounds.filter((r) => r.variant === 'after').map((r) => [r.pair, r]))
  const rows = []
  for (const pair of [...baseline.keys()].sort((a, b) => a - b)) {
    const b = r6RoundP(baseline.get(pair), metric, q, excludeFirstMove)
    const a = r6RoundP(after.get(pair), metric, q, excludeFirstMove)
    if (typeof b !== 'number' || typeof a !== 'number') continue
    rows.push({ pair, baseline: r6Round4(b), after: r6Round4(a), absoluteDelta: r6Round4(a - b), deltaPct: r6DeltaPct4(b, a) })
  }
  const deltas = rows.map((row) => row.absoluteDelta)
  return {
    rows,
    denominator: rows.length,
    over10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct > 10).length,
    strictlyFasterOver10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < -10).length,
    absoluteDeltaMeanMs: round(r6Mean(deltas), 4),
    absoluteDeltaMedianMs: round(quantile(deltas, 0.5), 4),
    baselineMedian: round(quantile(rows.map((row) => row.baseline), 0.5), 4),
    afterMedian: round(quantile(rows.map((row) => row.after), 0.5), 4),
    medianDeltaPct: r6DeltaPct4(quantile(rows.map((row) => row.baseline), 0.5), quantile(rows.map((row) => row.after), 0.5)),
  }
}
const r6AuditRawRound = (label, round, events) => {
  const issues = []
  const problem = (condition, message) => { if (!condition) issues.push(message) }
  if (!Array.isArray(events)) return { issues: ['traceEvents array'] }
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
  for (const move of round.moves) {
    const key = `d${move.dragIndex}m${move.index}`
    const frame = move.trace.frame
    if (!frame) { issues.push(`${key} missing frame`); continue }
    const seq = frame.frameSeqId
    const commit = commits.find((event) => event.args.frameSeqId === seq && event.ts === frame.commitStartUs && event.dur === frame.commitDurationUs)
    problem(commit !== undefined, `${key} Commit event exact`)
    if (!commit) continue
    const commitEnd = commit.ts + commit.dur
    problem(frame.commitEndUs === commitEnd, `${key} commitEnd exact`)
    const bmf = bmfs.find((event) => event.args.begin_frame_id === seq && event.ts === frame.bmfStartUs && event.dur === frame.bmfDurationUs)
    problem(bmf !== undefined && bmf.ts <= commit.ts && bmf.ts + bmf.dur >= commitEnd - 1, `${key} BMF window exact/contains commit`)
    problem(frame.bmfAssociation === 'begin_frame_id', `${key} BMF association`)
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
      const checkRaw = (field, expected, eps = 0.01) => problem(traceClose(frame[field], expected, eps), `${key} ${field} raw mismatch ${frame[field]} vs ${expected}`)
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
      problem(frame.paintArtifactCompositorNestedInLayerize === (pacIntervals.length > 0 && traceOverlap(pacIntervals, layerizeIntervals) > 0), `${key} PAC nested flag`)
      checkRaw('stageUnionIncludingWaitUs', traceDuration(stageIntervals))
      checkRaw('stageWorkExcludingWaitUs', stageWork)
      checkRaw('rafCallbacksInBmfUs', traceDuration(fireIntervals))
      checkRaw('phaseWorkWithRafExcludingWaitUs', phaseWork)
      const commitWaitUs = traceOverlap([{ start: commit.ts, end: commitEnd }], waitIntervals)
      frame._r6CommitWaitUs = commitWaitUs
      frame._r6CommitExclusiveUs = commit.dur - commitWaitUs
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
    problem(frame.presentationAssociation === expectedAssoc, `${key} presentation association ${frame.presentationAssociation} vs ${expectedAssoc}`)
    problem(frame.presentationUs === expectedPres, `${key} presentationUs ${frame.presentationUs} vs ${expectedPres}`)
    if (frame.presentationUs !== null) problem(frame.presentationUs >= commitEnd, `${key} presentation >= commitEnd`)
    problem(frame.presentationFlowId === flowId, `${key} flowId`)
    problem(frame.presentationMarkerBeginFrameSeq === (expectedPres === null ? null : valid.length > 0 ? valid[0].args?.begin_frame_id?.sequence_number ?? null : allPres.find((event) => event.ts === expectedPres)?.args?.begin_frame_id?.sequence_number ?? null), `${key} marker begin_frame sequence audit`)
    problem(frame.flowBeginCandidateCount === (afBySeq.get(seq) ?? []).length, `${key} flow begin candidate count`)
    problem(frame.flowMarkerCount === flowMarkers.length, `${key} flow marker count`)
    problem(frame.flowInvalidBeforeCommitEndCount === invalid.length, `${key} invalid before commitEnd count`)
    problem(frame.flowInvalidInCommitCount === invalidInCommit.length, `${key} invalid in commit count`)
    problem(frame.flowValidAfterCommitEndCount === valid.length, `${key} valid after commitEnd count`)
    problem(expectedAssoc === 'flow-animationframe-id', `${key} must use valid flow-id presentation (got ${expectedAssoc})`)
  }
  return { issues }
}
const loadR6Batch = (label, folder, expectedRounds) => {
  const dir = path.join(r6DragRoot, folder)
  const manifest = readJson(path.relative(root, path.join(dir, 'batch-manifest.json')))
  const orderByFile = new Map((manifest.order ?? []).map((entry) => [entry.file, entry]))
  const files = readdirSync(dir).filter((name) => name.endsWith('.json') && name !== 'batch-manifest.json').sort()
  check(manifest.schemaVersion === 3 && manifest.kind === 'drag-trace-v6-batch', `r6 ${label} manifest schema/kind`)
  check(manifest.expectedRounds === expectedRounds && files.length === expectedRounds && manifest.order.length === expectedRounds, `r6 ${label} expected ${expectedRounds} rounds`)
  check(manifest.probe.sha256 === fileSha('drag-trace-probe-r6.mjs') && manifest.driver.sha256 === fileSha('drag-trace-batch-r6.mjs'), `r6 ${label} probe/driver hashes match current scripts`)
  for (const [fixtureKey, target] of Object.entries(manifest.fixture ?? {})) {
    if (target && typeof target === 'object' && target.mainJsSha256) {
      const mainJs = path.join(target.fixture, 'main.js')
      check(existsSync(mainJs) && target.mainJsSha256 === fileSha(path.relative(root, mainJs)), `r6 ${label} fixture ${fixtureKey} path/hash matches manifest`)
    }
  }
  const rawTraceAuditCount = { checked: 0, issues: 0 }
  const rounds = files.map((name) => {
    const full = path.join(dir, name)
    const raw = JSON.parse(readFileSync(full, 'utf8'))
    const order = orderByFile.get(name)
    const round = {
      ...raw,
      file: name,
      condition: order?.condition,
      fixtureKey: order?.fixtureKey,
      drags: order?.drags ?? raw.drags,
      traceEnabled: order?.traceEnabled ?? raw.traceEnabled,
      warmup: order?.warmup ?? raw.warmup,
      pair: order?.pair ?? raw.pair,
      sequence: order?.sequence ?? raw.sequence,
    }
    check(order !== undefined, `r6 ${label} ${name} order entry exists`)
    if (order) {
      check(order.fileSha256 === fileSha(path.relative(root, full)), `r6 ${label} ${name} round file hash matches order`)
      check(order.sequence === raw.sequence && order.pair === raw.pair && order.traceEnabled === raw.traceEnabled && order.drags === raw.drags, `r6 ${label} ${name} order metadata matches round`)
      if (order.traceFile) {
        const tracePath = path.join(dir, order.traceFile)
        check(existsSync(tracePath) && fileSha(path.relative(root, tracePath)) === order.traceFileSha256, `r6 ${label} ${name} trace hash matches order`)
      }
      check(order.fixtureBuildHash === raw.fixture?.buildHash?.sha256 && order.productSourceSha === raw.productSourceSha, `r6 ${label} ${name} fixture/product hashes match order`)
    }
    for (const field of ['startedAt', 'endedAt', 'loadavgBefore', 'loadavgAfter', 'productSourceSha', 'workspaceHeadSha', 'fixture', 'initial', 'moves', 'handlers', 'mutations', 'dragsSummary', 'traceEnabled', 'drags', 'warmup', 'orderPosition', 'pair', 'sequence']) {
      check(raw[field] !== undefined && raw[field] !== null, `r6 ${label} ${name} metadata ${field}`)
    }
    check(Array.isArray(raw.loadavgBefore) && raw.loadavgBefore.length === 3 && Array.isArray(raw.loadavgAfter) && raw.loadavgAfter.length === 3, `r6 ${label} ${name} loadavg arrays`)
    check(raw.moves.length === round.drags * 20 && raw.handlers.length === raw.moves.length && raw.mutations.length === round.drags * 80 && raw.dragsSummary.length === round.drags, `r6 ${label} ${name} move/handler/mutation/drag counts`)
    const expectedHandlerKeys = raw.moves.map((move) => `${move.dragIndex}:${move.eventTs}`).sort().join('|')
    const actualHandlerKeys = raw.handlers.map((handler) => `${handler.dragIndex}:${handler.eventTs}`).sort().join('|')
    check(expectedHandlerKeys === actualHandlerKeys, `r6 ${label} ${name} handler events match moves one-to-one`)
    check(raw.moves.every((move) => move.handlerDuration !== null && move.target && typeof move.target.className === 'string' && move.mutationCount > 0), `r6 ${label} ${name} move targets/handlers/mutations populated`)
    check(raw.pageErrors.length === 0 && raw.consoleErrors.length === 0, `r6 ${label} ${name} no page/console errors`)
    const fixtureTarget = manifest.fixture?.[round.fixtureKey]
    check(fixtureTarget !== undefined && fixtureTarget.sourceSha === raw.productSourceSha && fixtureTarget.mainJsSha256 === raw.fixture.files['main.js']?.sha256, `r6 ${label} ${name} product/fixture binding matches manifest`)
    if (round.traceEnabled) {
      const tracePath = path.join(dir, 'traces', raw.rawTrace.file)
      check(existsSync(tracePath) && fileSha(path.relative(root, tracePath)) === raw.rawTrace.sha256, `r6 ${label} ${name} raw trace exists/hash`)
      const events = JSON.parse(brotliDecompressSync(readFileSync(tracePath)).toString('utf8')).traceEvents
      const audit = r6AuditRawRound(`${label}/${name}`, round, events)
      rawTraceAuditCount.checked += 1
      rawTraceAuditCount.issues += audit.issues.length
      check(audit.issues.length === 0, `r6 ${label} ${name} raw trace audit clean${audit.issues.length ? ': ' + audit.issues.slice(0, 3).join('; ') : ''}`)
      const frames = round.moves.map((move) => move.trace.frame).filter(Boolean)
      check(frames.length === round.moves.length && frames.every((frame) => frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs >= frame.commitEndUs && frame.flowInvalidBeforeCommitEndCount <= frame.flowMarkerCount), `r6 ${label} ${name} all ${round.moves.length} frames valid flow-id presentation after commitEnd`)
    } else {
      check(raw.rawTrace === null && raw.traceEnabled === false && raw.frames.length === 0 && Array.isArray(raw.frameTimes) && raw.frameTimes.length > 0 && Array.isArray(raw.longTasks), `r6 ${label} ${name} trace-off shape (no raw trace, frameTimes/longTasks present)`)
    }
    return round
  })
  return { manifest, rounds, rawTraceAuditCount }
}
const r6MainBatch = loadR6Batch('main', 'main', 20)
const r6Main = r6MainBatch.rounds
const r6ControlBatch = loadR6Batch('controls', 'controls', 48)
const r6Control = r6ControlBatch.rounds
check(dragTraceAnalysisR6.main.audit.missingFields.length === 0 && dragTraceAnalysisR6.main.audit.orderMismatches.length === 0 && dragTraceAnalysisR6.main.audit.rounds === 20, 'r6 analysis main metadata audit clean')
check(dragTraceAnalysisR6.controls.audit.missingFields.length === 0 && dragTraceAnalysisR6.controls.audit.orderMismatches.length === 0 && dragTraceAnalysisR6.controls.audit.rounds === 48, 'r6 analysis controls metadata audit clean')
check(r6MainBatch.rawTraceAuditCount.checked === 20 && r6MainBatch.rawTraceAuditCount.issues === 0 && r6ControlBatch.rawTraceAuditCount.checked === 40 && r6ControlBatch.rawTraceAuditCount.issues === 0, 'r6 raw trace audit covered 20 main + 40 control trace-on rounds with 0 issues')
// Main recomputation: handler pooled means, all paired p50/p95 incl/excl first, first-move paired.
const r6HandlerMeans = {
  baseline: round(r6Mean(r6Main.filter((r) => r.variant === 'baseline').flatMap((r) => r.moves.map((m) => m.handlerDuration))), 4),
  after: round(r6Mean(r6Main.filter((r) => r.variant === 'after').flatMap((r) => r.moves.map((m) => m.handlerDuration))), 4),
}
check(same(r6HandlerMeans.baseline, dragTraceAnalysisR6.main.handlerPooledMs.baseline.mean, 0.0001) && same(r6HandlerMeans.after, dragTraceAnalysisR6.main.handlerPooledMs.after.mean, 0.0001), `r6 main handler pooled means recomputed from raw moves (${r6HandlerMeans.baseline}/${r6HandlerMeans.after})`)
for (const metric of r6MetricNames) {
  for (const [key, q, exclude] of [['includingFirstMoveP50', 0.5, false], ['includingFirstMoveP95', 0.95, false], ['excludingFirstMoveP50', 0.5, true], ['excludingFirstMoveP95', 0.95, true]]) {
    const expected = dragTraceAnalysisR6.main.paired[metric]?.[key]
    if (!expected) { fail(`r6 analysis missing paired ${metric}.${key}`); continue }
    const recomputed = r6PairedFromRaw(r6Main, metric, q, exclude)
    check(recomputed.rows.length === expected.rows.length && recomputed.denominator === expected.denominator
      && recomputed.over10Pct === expected.over10Pct && recomputed.strictlyFasterOver10Pct === expected.strictlyFasterOver10Pct
      && same(recomputed.absoluteDeltaMeanMs, expected.absoluteDeltaMeanMs, 0.001)
      && same(recomputed.medianDeltaPct, expected.medianDeltaPct, 0.001)
      && same(recomputed.baselineMedian, expected.baselineMedian, 0.001)
      && same(recomputed.afterMedian, expected.afterMedian, 0.001), `r6 main paired ${metric}.${key} matches raw recomputation and denominator ${recomputed.denominator}`)
  }
}
const r6FirstMovePaired = (metric, getter) => {
  const baseline = new Map(r6Main.filter((r) => r.variant === 'baseline').map((r) => [r.pair, r]))
  const after = new Map(r6Main.filter((r) => r.variant === 'after').map((r) => [r.pair, r]))
  const rows = []
  for (const pair of [...baseline.keys()].sort((a, b) => a - b)) {
    const b = getter(baseline.get(pair).moves.find((move) => move.index === 0))
    const a = getter(after.get(pair).moves.find((move) => move.index === 0))
    if (typeof b !== 'number' || typeof a !== 'number') continue
    rows.push({ pair, baseline: r6Round4(b), after: r6Round4(a), absoluteDelta: r6Round4(a - b), deltaPct: r6DeltaPct4(b, a) })
  }
  const deltas = rows.map((row) => row.absoluteDelta)
  return { rows, denominator: rows.length, over10Pct: rows.filter((row) => row.deltaPct > 10).length, strictlyFasterOver10Pct: rows.filter((row) => row.deltaPct < -10).length, absoluteDeltaMeanMs: r6Round4(r6Mean(deltas)), baselineMedian: r6Round4(quantile(rows.map((row) => row.baseline), 0.5)), afterMedian: r6Round4(quantile(rows.map((row) => row.after), 0.5)), medianDeltaPct: r6DeltaPct4(quantile(rows.map((row) => row.baseline), 0.5), quantile(rows.map((row) => row.after), 0.5)) }
}
const r6FirstGetters = {
  waitForCommitMs: (move) => move.trace.frame ? move.trace.frame.waitForCommitUs / 1000 : null,
  commitDurationMs: (move) => move.trace.frame ? move.trace.frame.commitDurationUs / 1000 : null,
  commitExclusiveMs: (move) => move.trace.frame ? move.trace.frame._r6CommitExclusiveUs / 1000 : null,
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
for (const [metric, getter] of Object.entries(r6FirstGetters)) {
  const recomputed = r6FirstMovePaired(metric, getter)
  const recorded = dragTraceAnalysisR6.main.firstMovePaired[metric]
  check(recomputed.rows.length === recorded.rows.length && recomputed.denominator === recorded.denominator && recomputed.over10Pct === recorded.over10Pct && recomputed.strictlyFasterOver10Pct === recorded.strictlyFasterOver10Pct && same(recomputed.absoluteDeltaMeanMs, recorded.absoluteDeltaMeanMs, 0.001) && same(recomputed.baselineMedian, recorded.baselineMedian, 0.001) && same(recomputed.afterMedian, recorded.afterMedian, 0.001) && same(recomputed.medianDeltaPct, recorded.medianDeltaPct, 0.001), `r6 main first-move paired ${metric} matches raw recomputation`)
}
const r6FirstWait = dragTraceAnalysisR6.main.firstMovePaired.waitForCommitMs
const r6FirstPres = dragTraceAnalysisR6.main.firstMovePaired.captureToPresentationMs
const r6FirstExcl = dragTraceAnalysisR6.main.firstMovePaired.commitExclusiveMs
check(r6FirstWait.afterRange.max < 5 && r6FirstWait.afterMedian < 1.5 && r6FirstWait.afterRange.min > 0, 'r6 fixed first-move WaitForCommitCompletion is sub-ms (max <5ms), regression removed')
check(r6FirstPres.over10Pct === 0 && Math.abs(r6FirstPres.medianDeltaPct) < 10 && r6FirstPres.absoluteDeltaMeanMs < 5, 'r6 first-move capture-to-presentation paired delta below 10% threshold (0/10 >10%)')
check(r6FirstExcl.over10Pct === 0 && r6FirstExcl.absoluteDeltaMeanMs <= 0, 'r6 first-move commit-exclusive not slower than baseline')
check(dragTraceAnalysisR6.main.baseline.presentation.validFlow === 200 && dragTraceAnalysisR6.main.after.presentation.validFlow === 200 && dragTraceAnalysisR6.main.baseline.presentation.missing === 0 && dragTraceAnalysisR6.main.after.presentation.missing === 0 && dragTraceAnalysisR6.main.baseline.presentation.invalidRejected === 0 && dragTraceAnalysisR6.main.after.presentation.invalidRejected === 0 && dragTraceAnalysisR6.main.baseline.presentation.timeProxy === 0 && dragTraceAnalysisR6.main.after.presentation.timeProxy === 0, 'r6 main presentation 200/200 baseline + 200/200 fixed valid flow-id, 0 missing/invalid/proxy')
const r6MainTargets = (variant) => r6Main.filter((round) => round.variant === variant).reduce((acc, round) => {
  for (const move of round.moves) { const key = `${move.target.tag}|${move.target.className}|${move.target.depth}`; acc[key] = (acc[key] ?? 0) + 1 }
  return acc
}, {})
check(r6TargetKey(r6MainTargets('baseline')) === r6TargetKey({ 'DIV|x-data-grid-header-cell|9': 200 }) && r6TargetKey(r6MainTargets('after')) === r6TargetKey({ 'DIV|x-data-grid-resize-handle|10': 200 }), 'r6 main targets header-cell depth9 (baseline) vs resize-handle depth10 (fixed) 200/200 each')
check(r6Main.every((round) => round.bodyStyle.afterDownByDrag[0].cursor === (round.variant === 'after' ? 'col-resize' : '') && round.bodyStyle.afterDownByDrag[0].userSelect === ''), 'r6 main body style only toggles cursor, never user-select, in baseline and fixed')
// Controls: condition recomputation, cold/warm, blank warmup, trace-off, CV/inline and steady benefit.
const r6ConditionRounds = (condition) => r6Control.filter((round) => round.condition === condition)
const r6ConditionNames = ['baseline-natural-d3-on', 'baseline-cv-all-d3-on', 'current-natural-d3-on', 'current-cv-off-d3-on', 'old-natural-d3-on', 'old-natural-blank-d3-on', 'fixed-natural-d3-on', 'fixed-natural-blank-d3-on', 'fixed-cv-all-d3-on', 'fixed-cv-off-d3-on', 'fixed-natural-d3-off', 'old-natural-d3-off']
for (const condition of r6ConditionNames) {
  const rounds = r6ConditionRounds(condition)
  check(rounds.length === 4, `r6 control ${condition} n=4 blocks`)
  check(dragTraceAnalysisR6.controls.conditions[condition]?.rounds === 4, `r6 control ${condition} analysis group recorded`)
  const traceExpected = !condition.endsWith('-off')
  check(rounds.every((round) => round.traceEnabled === traceExpected && round.drags === 3 && round.moves.length === 60), `r6 control ${condition} 3 drags/trace=${traceExpected}`)
  check(rounds.every((round) => round.initial.mountedRowsCvAuto !== undefined), `r6 control ${condition} initial CV recorded`)
  const targets = rounds.reduce((acc, round) => { for (const move of round.moves) { const key = `${move.target.tag}|${move.target.className}|${move.target.depth}`; acc[key] = (acc[key] ?? 0) + 1 } return acc }, {})
  check(r6TargetKey(targets) === r6TargetKey(dragTraceAnalysisR6.controls.conditions[condition].targets), `r6 control ${condition} target summary matches raw`)
  const styles = [...new Set(rounds.flatMap((round) => round.bodyStyle.afterDownByDrag.map((entry) => JSON.stringify(entry))))]
  check(JSON.stringify(styles) === JSON.stringify(dragTraceAnalysisR6.controls.conditions[condition].bodyStylesAfterDown), `r6 control ${condition} bodyStyle summary matches raw`)
  if (condition.startsWith('fixed-')) check(styles.every((entry) => JSON.parse(entry).cursor === 'col-resize' && JSON.parse(entry).userSelect === ''), `r6 control ${condition} fixed body cursor only, userSelect empty`)
  if (condition.startsWith('old-') || condition.startsWith('current-')) check(styles.every((entry) => JSON.parse(entry).cursor === 'col-resize' && JSON.parse(entry).userSelect === 'none'), `r6 control ${condition} old/current retains user-select none`)
  if (condition.startsWith('baseline-')) check(styles.every((entry) => JSON.parse(entry).cursor === '' && JSON.parse(entry).userSelect === ''), `r6 control ${condition} baseline body style untouched`)
  const conditionSummary = dragTraceAnalysisR6.controls.conditions[condition]
  for (let dragIndex = 0; dragIndex < 3; dragIndex += 1) {
    const firstMoves = rounds.map((round) => round.moves.find((move) => move.dragIndex === dragIndex && move.index === 0))
    const firstTarget = dragIndex
    if (traceExpected) {
      const waitMedian = quantile(firstMoves.map((move) => move.trace.frame.waitForCommitUs / 1000), 0.5)
      const presValues = firstMoves.map((move) => {
        const frame = move.trace.frame
        return frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs !== null && frame.presentationUs >= frame.commitEndUs ? (frame.presentationUs - move.trace.captureTraceUs) / 1000 : null
      })
      const presMedian = quantile(presValues, 0.5)
      check(same(round(waitMedian, 4), conditionSummary.drags[dragIndex].first.waitForCommitMs.median, 0.001), `r6 control ${condition} drag${dragIndex} wait median matches raw`)
      check(same(round(presMedian, 4), conditionSummary.drags[dragIndex].first.captureToPresentationMs.median, 0.001) || (presMedian === null && conditionSummary.drags[dragIndex].first.captureToPresentationMs.median === null), `r6 control ${condition} drag${dragIndex} presentation median matches raw`)
      check(conditionSummary.drags[dragIndex].first.presentationAssociations['flow-animationframe-id'] === 4, `r6 control ${condition} drag${dragIndex} all 4 blocks valid flow-id presentation`)
    } else {
      const gaps = rounds.map((round) => {
        const move = round.moves.find((candidate) => candidate.dragIndex === dragIndex && candidate.index === 0)
        const times = round.frameTimes.filter((value) => typeof value === 'number')
        const frameGaps = []
        for (let index = 1; index < times.length; index += 1) {
          if (times[index] >= move.captureAt && times[index - 1] <= move.captureAt + 150) frameGaps.push(times[index] - times[index - 1])
        }
        const longTasks = round.longTasks.filter((entry) => entry.startTime + entry.duration >= move.captureAt && entry.startTime <= move.captureAt + 150)
        return { maxGap: frameGaps.length ? Math.max(...frameGaps) : null, longTaskMax: longTasks.length ? Math.max(...longTasks.map((entry) => entry.duration)) : 0, longTaskCount: longTasks.length }
      })
      check(same(round(quantile(gaps.map((entry) => entry.maxGap), 0.5), 4), conditionSummary.drags[dragIndex].first.maxFrameGapMs.median, 0.001), `r6 control ${condition} drag${dragIndex} trace-off max frame gap median matches raw`)
      check(same(round(quantile(gaps.map((entry) => entry.longTaskMax), 0.5), 4), conditionSummary.drags[dragIndex].first.longTaskMaxMs.median, 0.001), `r6 control ${condition} drag${dragIndex} trace-off longtask max median matches raw`)
    }
    // Steady layerize median recomputation for all conditions.
    const steadyLayer = quantile(rounds.map((round) => quantile(round.moves.filter((move) => move.dragIndex === dragIndex && move.index > 0 && move.trace.frame).map((move) => move.trace.frame.layerizeUs / 1000), 0.5)), 0.5)
    if (traceExpected) check(same(round(steadyLayer, 4), conditionSummary.drags[dragIndex].steady.layerizeMs.summary.median, 0.001), `r6 control ${condition} drag${dragIndex} steady layerize median matches raw`)
  }
}
const r6FirstWaitMedian = (condition, drag = 0) => dragTraceAnalysisR6.controls.conditions[condition].drags[drag].first.waitForCommitMs.median
const r6FirstPresMedian = (condition, drag = 0) => dragTraceAnalysisR6.controls.conditions[condition].drags[drag].first.captureToPresentationMs.median
const r6TraceOffMetric = (condition, metric, drag = 0) => dragTraceAnalysisR6.controls.conditions[condition].drags[drag].first[metric].median
check(r6FirstWaitMedian('old-natural-d3-on') > 30 && r6FirstWaitMedian('fixed-natural-d3-on') < 2, 'r6 controls old 201d4d6 first-drag wait >30ms vs fixed <2ms')
check(r6FirstPresMedian('old-natural-d3-on') > r6FirstPresMedian('fixed-natural-d3-on') + 20 && r6FirstPresMedian('fixed-natural-d3-on') < r6FirstPresMedian('baseline-natural-d3-on') + 10, 'r6 controls old first presentation >20ms slower than fixed; fixed close to baseline')
check(r6FirstWaitMedian('old-natural-d3-on', 1) < 2 && r6FirstWaitMedian('old-natural-d3-on', 2) < 2 && r6FirstWaitMedian('fixed-natural-d3-on', 1) < 2 && r6FirstWaitMedian('fixed-natural-d3-on', 2) < 2, 'r6 same-page drags 1/2 are sub-2ms wait for old and fixed (cold first drag regression isolated)')
check(r6FirstWaitMedian('old-natural-blank-d3-on') > 20 && r6FirstWaitMedian('fixed-natural-blank-d3-on') < 2, 'r6 blank warmup does not remove old first-drag wait; fixed stays <2ms')
check(r6TraceOffMetric('old-natural-d3-off', 'maxFrameGapMs') > 40 && r6TraceOffMetric('old-natural-d3-off', 'longTaskMaxMs') > 30 && dragTraceAnalysisR6.controls.conditions['old-natural-d3-off'].drags[0].first.longTaskRounds === 4, 'r6 trace-off old shows >40ms max frame gap and longtask on all 4 blocks (probe trace not required)')
check(r6TraceOffMetric('fixed-natural-d3-off', 'maxFrameGapMs') < 35 && r6TraceOffMetric('fixed-natural-d3-off', 'longTaskMaxMs') === 0 && dragTraceAnalysisR6.controls.conditions['fixed-natural-d3-off'].drags[0].first.longTaskRounds === 0, 'r6 trace-off fixed has no longtask and normal frame gaps')
check(r6FirstWaitMedian('baseline-natural-d3-on') < 2 && r6FirstWaitMedian('baseline-cv-all-d3-on') < 2 && r6FirstWaitMedian('fixed-cv-all-d3-on') < 2 && r6FirstWaitMedian('fixed-cv-off-d3-on') < 2, 'r6 CV range controls (baseline natural/cv-all, fixed natural/cv-all/cv-off) all first wait <2ms')
check(r6FirstWaitMedian('current-natural-d3-on') > 5 && r6FirstWaitMedian('current-cv-off-d3-on') > 5, 'r6 current 48d05ed natural/cv-off retains >5ms first-drag wait (historical product)')
const r6SteadyLayer = (condition) => dragTraceAnalysisR6.controls.conditions[condition].drags[0].steady.layerizeMs.summary.median
check(r6SteadyLayer('fixed-natural-d3-on') < 2 && r6SteadyLayer('fixed-cv-all-d3-on') > 4 && r6SteadyLayer('fixed-natural-d3-on') < r6SteadyLayer('fixed-cv-all-d3-on') / 2, 'r6 fixed overscan-only inline CV preserves steady layerize benefit vs cv-all')
check(dragTraceAnalysisR6.controls.conditions['fixed-natural-d3-on'].initialCv['8/23'] === 4 && dragTraceAnalysisR6.controls.conditions['fixed-cv-all-d3-on'].initialCv['31/0'] === 4 && dragTraceAnalysisR6.controls.conditions['fixed-cv-off-d3-on'].initialCv['0/31'] === 4, 'r6 CV range initial mounted auto/visible counts match natural/cv-all/cv-off')
// Risk register: structured entries with absolute, budget, disposition and retest condition.
const r6Risk = dragTraceAnalysisR6.riskRegister
check(r6Risk && Array.isArray(r6Risk.metrics) && r6Risk.metrics.length >= 6, 'r6 risk register has structured over-threshold entries')
for (const requiredMetric of ['layerizeMs', 'prePaintExclusiveMs', 'layoutMs', 'paintWallMs', 'stageWorkExcludingWaitMs', 'bmfDurationMs']) {
  const entry = r6Risk.metrics.find((item) => item.metric === requiredMetric)
  check(entry !== undefined && typeof entry.absoluteDeltaMeanMs === 'number' && Number.isFinite(entry.absoluteDeltaMeanMs) && entry.denominator === 10 && entry.over10Pct >= 0 && entry.over10Pct <= entry.denominator && entry.frameBudget && entry.frameBudget.budget60HzMs === 16.6667 && entry.frameBudget.budget120HzMs === 8.3333 && typeof entry.disposition === 'string' && entry.disposition.length > 0 && typeof entry.retestCondition === 'string' && entry.retestCondition.length > 0, `r6 risk register ${requiredMetric} has absolute/frameBudget/disposition/retestCondition and denominator 10`)
}
check(r6Risk.frameBudget.optimizedStageWorkP50ExcludingFirstMoveMs === dragTraceAnalysisR6.main.after.metrics.stageWorkExcludingWaitMs.perRoundP50ExcludingFirstMove.summary.median && r6Risk.frameBudget.optimizedStageWorkP50ExcludingFirstMoveMs < 8.3333 && r6Risk.frameBudget.headroom120HzMs > 0, 'r6 risk budget stage work p50 excludes first move, stays under 120Hz 8.33ms')
check(r6Risk.metrics.every((entry) => Number.isFinite(entry.absoluteDeltaMeanMs) && typeof entry.disposition === 'string' && entry.disposition.length > 0 && typeof entry.retestCondition === 'string' && entry.retestCondition.length > 0 && entry.frameBudget && entry.frameBudget.budget120HzMs === 8.3333), 'r6 every risk entry has finite absolute value, disposition, retestCondition and frame budget')

// 2e. Round-six official paired browser perf runs (scroll, dropped frames, 20Hz) and source/fixture binding.
const r6PairedDirRel = existsSync(path.join(root, 'after-48b4133/official-paired-clean/paired-manifest.json')) ? 'after-48b4133/official-paired-clean' : 'after-48b4133/official-paired'
const r6PairedManifest = readJson(`${r6PairedDirRel}/paired-manifest.json`)
check(r6PairedManifest.schemaVersion === 1 && r6PairedManifest.kind === 'browser-perf-paired-v1' && r6PairedManifest.pairs >= 5 && Array.isArray(r6PairedManifest.warmups) && r6PairedManifest.warmups.length >= 2, 'r6 official paired manifest has >=5 pairs and warmups')
check(r6PairedManifest.collector.sha256 === fileSha('scripts/collect-browser-perf.mjs') && r6PairedManifest.wrapper.sha256 === fileSha('browser-perf-paired.mjs'), 'r6 official paired collector/wrapper hashes match current scripts')
check(r6PairedManifest.order.length === r6PairedManifest.pairs * 2 && r6PairedManifest.warmups.length >= 2, 'r6 official paired order length matches pairs*2')
const r6PairedDerive = (raw) => {
  const scrollFrames = raw.scroll?.frames ?? []
  const deltas = scrollFrames.filter((frame) => (frame.label === 'vertical' || frame.label === 'horizontal') && frame.delta > 0).map((frame) => frame.delta)
  const dropped = deltas.reduce((sum, delta) => sum + Math.max(0, Math.round(delta / (1000 / 60)) - 1), 0)
  const rt20Mutations = (raw.realtime20?.probe?.domMutations ?? []).map((entry) => entry.paintAt === null || entry.paintAt === undefined || entry.at === undefined ? null : entry.paintAt - entry.at)
  const rt250Mutations = (raw.realtime250?.probe?.domMutations ?? []).map((entry) => entry.paintAt === null || entry.paintAt === undefined || entry.at === undefined ? null : entry.paintAt - entry.at)
  const tickValues = (rt) => (rt?.ticks ?? []).map((tick) => tick.publishToRafMs)
  return {
    mountToVisibleMs: raw.timing?.mountToVisibleMs ?? null,
    scrollFrameCount: deltas.length,
    scrollFrameP50Ms: quantile(deltas, 0.5),
    scrollFrameP95Ms: quantile(deltas, 0.95),
    scrollFrameMaxMs: deltas.length ? Math.max(...deltas) : null,
    droppedFramesEstimate: dropped,
    rt20Ticks: raw.realtime20?.ticks?.length ?? 0,
    rt20MountedRows: raw.realtime20?.metrics?.rows ?? null,
    rt20SubscriptionPeak: raw.realtime20?.metrics?.store?.peakListeners ?? null,
    dragMoves: raw.drag?.moves?.length ?? 0,
    rt20PublishP50Ms: quantile(tickValues(raw.realtime20), 0.5),
    rt20PublishP95Ms: quantile(tickValues(raw.realtime20), 0.95),
    rt20DomMutationP50Ms: quantile(rt20Mutations, 0.5),
    rt20DomMutationP95Ms: quantile(rt20Mutations, 0.95),
    rt250Ticks: raw.realtime250?.ticks?.length ?? 0,
    rt250PublishP50Ms: quantile(tickValues(raw.realtime250), 0.5),
    rt250PublishP95Ms: quantile(tickValues(raw.realtime250), 0.95),
    rt250DomMutationP50Ms: quantile(rt250Mutations, 0.5),
    rt250DomMutationP95Ms: quantile(rt250Mutations, 0.95),
    dragMoveP50Ms: quantile((raw.drag?.moves ?? []).map((move) => move.delay), 0.5),
    dragMutationP50Ms: quantile((raw.drag?.mutations ?? []).map((entry) => entry.delay), 0.5),
    pageErrors: raw.pageErrors?.length ?? 0,
    consoleErrors: raw.consoleErrors?.length ?? 0,
  }
}
const r6PairedAllEntries = [...r6PairedManifest.warmups, ...r6PairedManifest.order]
for (const entry of r6PairedAllEntries) {
  const target = entry.variant === 'baseline' ? r6PairedManifest.targets.baseline : r6PairedManifest.targets.after
  check(entry.exitCode === 0 && entry.productSourceSha === target.sha, `r6 paired ${entry.runId} exit0 and source SHA ${entry.productSourceSha}`)
  check(entry.fixture.mainJsSha256 === r6PairedManifest.fixtureHashes[entry.variant === 'baseline' ? 'baselineMainJsSha256' : 'afterMainJsSha256'] && entry.fixture.mainJsSha256 === target.fixture.mainJsSha256, `r6 paired ${entry.runId} fixture main.js hash bound`)
  check(entry.fixtureSource.sha256 === r6PairedManifest.fixtureSource.sha256, `r6 paired ${entry.runId} fixture source hash bound`)
  check(entry.collector.sha256 === r6PairedManifest.collector.sha256 && entry.command.some((arg) => arg.includes(r6PairedManifest.collector.file)) && entry.command.includes('single') && entry.command.includes(target.sha), `r6 paired ${entry.runId} command/collector bound`)
  const measuredPath = `${r6PairedDirRel}/${entry.measured}`
  const logPath = `${r6PairedDirRel}/${entry.log}`
  check(existsSync(path.join(root, measuredPath)) && fileSha(measuredPath) === entry.measuredSha256, `r6 paired ${entry.runId} measured hash matches manifest`)
  check(existsSync(path.join(root, logPath)) && fileSha(logPath) === entry.logSha256, `r6 paired ${entry.runId} log hash matches manifest`)
  const metaPath = `${r6PairedDirRel}/${path.posix.dirname(entry.log)}/run-meta.json`
  check(existsSync(path.join(root, metaPath)), `r6 paired ${entry.runId} run-meta.json exists`)
  if (existsSync(path.join(root, metaPath))) {
    const meta = readJson(metaPath)
    check(meta.runId === entry.runId && meta.measuredSha256 === entry.measuredSha256 && meta.logSha256 === entry.logSha256 && meta.productSourceSha === entry.productSourceSha, `r6 paired ${entry.runId} run-meta matches manifest`)
  }
  const raw = readJson(measuredPath)
  const logText = readText(logPath)
  check(raw.startedAt === entry.rawStartedAt && raw.endedAt === entry.rawEndedAt && entry.startedAt !== null && entry.endedAt !== null, `r6 paired ${entry.runId} timestamps match raw`)
  check(Array.isArray(entry.loadavgBefore) && entry.loadavgBefore.length === 3 && Array.isArray(entry.loadavgAfter) && entry.loadavgAfter.length === 3 && Array.isArray(raw.environment?.loadavg) && raw.environment.loadavg.length === 3, `r6 paired ${entry.runId} loadavg before/after/raw recorded`)
  check(logText.includes(`runId=${entry.runId}`) && logText.includes(`sourceSha=${entry.productSourceSha}`) && logText.includes(`fixture=${entry.fixture.path}`) && logText.includes(`loadavgBefore=${entry.loadavgBefore.join(' ')}`), `r6 paired ${entry.runId} log binds run/source/fixture/loadavg`)
  check(raw.error === undefined || raw.error === null, `r6 paired ${entry.runId} raw error null`)
  check((raw.pageErrors?.length ?? 0) === 0 && (raw.consoleErrors?.length ?? 0) === 0, `r6 paired ${entry.runId} no page/console errors`)
  check(raw.url.startsWith(`${entry.url}/?mode=perf`), `r6 paired ${entry.runId} URL binds fixture target`)
  const derived = r6PairedDerive(raw)
  for (const key of ['mountToVisibleMs', 'scrollFrameP50Ms', 'scrollFrameP95Ms', 'droppedFramesEstimate', 'rt20Ticks', 'rt20PublishP50Ms', 'rt20PublishP95Ms', 'rt20DomMutationP50Ms', 'rt20DomMutationP95Ms', 'rt250Ticks', 'dragMoveP50Ms']) {
    const recorded = entry.summary[key]
    const expected = derived[key]
    check((recorded === null && expected === null) || same(recorded, expected, 1e-4), `r6 paired ${entry.runId} summary ${key} matches raw`)
  }
  check(entry.summary.pageErrors === 0 && entry.summary.consoleErrors === 0, `r6 paired ${entry.runId} summary errors 0`)
  if (entry.kind === 'measured') {
    const expectedOrder = entry.pair % 2 === 0 ? 'after-first' : 'baseline-first'
    const pairEntries = r6PairedManifest.order.filter((candidate) => candidate.kind === 'measured' && candidate.pair === entry.pair)
    check(entry.orderPosition === expectedOrder && pairEntries.length === 2 && pairEntries[0].variant === (entry.pair % 2 === 0 ? 'after' : 'baseline'), `r6 paired pair ${entry.pair} alternates order and records orderPosition`)
  }
}
const r6PairedMetricNames = ['mountToVisibleMs', 'scrollFrameP50Ms', 'scrollFrameP95Ms', 'scrollFrameMaxMs', 'droppedFramesEstimate', 'rt20Ticks', 'rt20PublishP50Ms', 'rt20PublishP95Ms', 'rt20DomMutationP50Ms', 'rt20DomMutationP95Ms', 'rt20MountedRows', 'rt20SubscriptionPeak', 'rt250Ticks', 'rt250PublishP50Ms', 'rt250PublishP95Ms', 'rt250DomMutationP50Ms', 'rt250DomMutationP95Ms', 'dragMoves', 'dragMoveP50Ms', 'dragMutationP50Ms', 'pageErrors', 'consoleErrors']
for (const metric of r6PairedMetricNames) {
  const rows = []
  for (let pair = 1; pair <= r6PairedManifest.pairs; pair += 1) {
    const baseEntry = r6PairedManifest.order.find((entry) => entry.kind === 'measured' && entry.pair === pair && entry.variant === 'baseline')
    const afterEntry = r6PairedManifest.order.find((entry) => entry.kind === 'measured' && entry.pair === pair && entry.variant === 'after')
    if (!baseEntry || !afterEntry) continue
    const baseRaw = readJson(`${r6PairedDirRel}/${baseEntry.measured}`)
    const afterRaw = readJson(`${r6PairedDirRel}/${afterEntry.measured}`)
    const b = r6PairedDerive(baseRaw)[metric]
    const a = r6PairedDerive(afterRaw)[metric]
    if (typeof b !== 'number' || typeof a !== 'number') continue
    rows.push({ pair, baseline: r6Round4(b), after: r6Round4(a), absoluteDelta: r6Round4(a - b), deltaPct: r6DeltaPct4(b, a) })
  }
  const deltas = rows.map((row) => row.absoluteDelta)
  const recomputed = {
    rows,
    denominator: rows.length,
    over10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct > 10).length,
    strictlyFasterOver10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < -10).length,
    absoluteDeltaMean: round(r6Mean(deltas), 4),
    absoluteDeltaMedian: round(quantile(deltas, 0.5), 4),
    baselineMedian: round(quantile(rows.map((row) => row.baseline), 0.5), 4),
    afterMedian: round(quantile(rows.map((row) => row.after), 0.5), 4),
    medianDeltaPct: r6DeltaPct4(quantile(rows.map((row) => row.baseline), 0.5), quantile(rows.map((row) => row.after), 0.5)),
  }
  const recorded = r6PairedManifest.paired[metric]
  check(recorded !== undefined && recorded.rows.length === rows.length && recorded.denominator === recomputed.denominator && recorded.over10Pct === recomputed.over10Pct && recorded.strictlyFasterOver10Pct === recomputed.strictlyFasterOver10Pct && same(recorded.absoluteDeltaMean, recomputed.absoluteDeltaMean, 0.001) && same(recorded.absoluteDeltaMedian, recomputed.absoluteDeltaMedian, 0.001) && same(recorded.baselineMedian, recomputed.baselineMedian, 0.001) && same(recorded.afterMedian, recomputed.afterMedian, 0.001) && same(recorded.medianDeltaPct, recomputed.medianDeltaPct, 0.001), `r6 official paired ${metric} paired summary matches raw recomputation (denominator ${rows.length})`)
}
const r6PairedVariantMetric = (variant, metric) => {
  const values = r6PairedManifest.order.filter((entry) => entry.kind === 'measured' && entry.variant === variant).map((entry) => readJson(`${r6PairedDirRel}/${entry.measured}`)).map((raw) => r6PairedDerive(raw)[metric]).filter((value) => typeof value === 'number' && Number.isFinite(value))
  return { n: values.length, values, median: quantile(values, 0.5), p95: quantile(values, 0.95), min: Math.min(...values), max: Math.max(...values) }
}
for (const variant of ['baseline', 'after']) {
  for (const metric of ['scrollFrameP50Ms', 'scrollFrameP95Ms', 'droppedFramesEstimate', 'rt20DomMutationP50Ms', 'rt20DomMutationP95Ms', 'rt20Ticks']) {
    const aggregate = r6PairedVariantMetric(variant, metric)
    const recorded = r6PairedManifest.variantAggregate[variant].metrics[metric]
    check(aggregate.n === r6PairedManifest.pairs && recorded.n === r6PairedManifest.pairs && same(round(aggregate.median, 4), recorded.median, 0.001) && same(round(aggregate.p95, 4), recorded.p95, 0.001), `r6 official paired aggregate ${variant} ${metric} matches raw recomputation`)
  }
}
check(r6PairedManifest.order.every((entry) => entry.summary.pageErrors === 0 && entry.summary.consoleErrors === 0), 'r6 official paired all measured runs have 0 page/console errors')
// Preserve and audit the initial contaminated 5-pair batch when a clean repeat exists.
const r6InitialPairedRel = 'after-48b4133/official-paired/paired-manifest.json'
if (r6PairedDirRel !== 'after-48b4133/official-paired' && existsSync(path.join(root, r6InitialPairedRel))) {
  const initialManifest = readJson(r6InitialPairedRel)
  check(initialManifest.pairs >= 5 && initialManifest.order.length >= 10, 'preserved initial paired batch keeps all 5 pairs/10 runs')
  for (const entry of [...initialManifest.warmups, ...initialManifest.order]) {
    const measuredPath = `after-48b4133/official-paired/${entry.measured}`
    const logPath = `after-48b4133/official-paired/${entry.log}`
    check(existsSync(path.join(root, measuredPath)) && fileSha(measuredPath) === entry.measuredSha256 && existsSync(path.join(root, logPath)) && fileSha(logPath) === entry.logSha256, `preserved initial paired ${entry.runId} raw/log hashes unchanged`)
  }
  const initialPair5 = initialManifest.order.filter((entry) => entry.kind === 'measured' && entry.pair === 5)
  check(initialPair5.length === 2 && initialPair5.some((entry) => entry.variant === 'baseline' && entry.loadavgAfter[0] > 4 && entry.summary.droppedFramesEstimate >= 10), 'preserved initial paired batch records pair5 external-load spike and high dropped frames without deletion')
  check(dragTraceAnalysisR6.officialPaired.preservedInitialBatch?.manifestSha256 === fileSha(r6InitialPairedRel) && dragTraceAnalysisR6.officialPaired.preservedInitialBatch?.status === 'preserved-contaminated-pair5-external-load', 'round-six analysis records preserved contaminated initial paired batch')
}
check(dragTraceAnalysisR6.officialPaired?.manifestFile === `${r6PairedDirRel}/paired-manifest.json` && dragTraceAnalysisR6.officialPaired?.manifestSha256 === fileSha(`${r6PairedDirRel}/paired-manifest.json`) && dragTraceAnalysisR6.officialPaired?.pairs === r6PairedManifest.pairs, 'round-six analysis official-paired file hash/rows match primary manifest')
check(dragTraceAnalysisR6.officialPaired?.hostInterference?.recorded === true && dragTraceAnalysisR6.officialPaired.hostInterference.entries.some((entry) => entry.variant === 'baseline' && entry.loadavgAfter[0] > 4 && entry.droppedFramesEstimate === 17) && existsSync(path.join(root, 'after-48b4133/official-paired-clean-attempt/attempt-note.json')), 'round-six analysis documents pair5 external-load contamination and preserves aborted clean attempt note')
check(JSON.parse(readText('after-48b4133/official-paired-clean-attempt/attempt-note.json')).status === 'incomplete-not-used-for-inference', 'aborted supplemental paired attempt is marked incomplete/not used for inference')
const r6ExpectedPairedRisk = Object.entries(r6PairedManifest.paired).filter(([, stats]) => ((stats.medianDeltaPct ?? 0) > 10 || ((stats.over10Pct ?? 0) > 0 && (stats.absoluteDeltaMean ?? 0) > 0))).map(([metric]) => metric).sort()
const r6RecordedPairedRisk = (dragTraceAnalysisR6.officialPaired?.riskRegister?.metrics ?? []).map((entry) => entry.metric).sort()
check(JSON.stringify(r6ExpectedPairedRisk) === JSON.stringify(r6RecordedPairedRisk), `round-six official paired risk register covers all positive >10% metrics (${r6ExpectedPairedRisk.join(',') || 'none'})`)
for (const entry of dragTraceAnalysisR6.officialPaired?.riskRegister?.metrics ?? []) {
  check(Number.isFinite(entry.absoluteDeltaMeanMs) && entry.denominator === r6PairedManifest.pairs && entry.over10Pct >= 0 && entry.over10Pct <= entry.denominator && entry.frameBudget && typeof entry.disposition === 'string' && entry.disposition.length > 0 && typeof entry.retestCondition === 'string' && entry.retestCondition.length > 0, `round-six official paired risk ${entry.metric} has absolute/denominator/frameBudget/disposition/retestCondition`)
}
check(dragTraceAnalysisR6.riskRegister.metrics.every((entry) => !['captureToPresentationMs', 'updateLayoutTreeMs'].includes(entry.metric) || entry.medianDeltaPct > 0 || entry.absoluteDeltaMeanMs > 0), 'round-six trace risk register contains only positive regressions (not faster-only metrics)')


// 2f. Round-seven archived independent balanced-phase evidence and official 6-pair reproduction.
const r7IndRel = 'after-48b4133/independent-perf-48b4133-20261215'
const r7IndChecksumLines = readText(`${r7IndRel}/checksums.sha256`).trim().split('\n').filter(Boolean)
check(r7IndChecksumLines.length === 148, 'r7 independent archive checksums.sha256 has 148 entries')
for (const line of r7IndChecksumLines) {
  const match = /^([0-9a-f]{64})  \.\/(.+)$/.exec(line)
  if (!match) { fail(`r7 malformed independent checksum line: ${line}`); continue }
  const [, expectedHash, rel] = match
  const full = path.join(root, r7IndRel, rel)
  check(existsSync(full) && fileSha(path.relative(root, full)) === expectedHash, `r7 independent archive checksum ${rel}`)
}
const r7IndFiles = globSync(path.join(root, r7IndRel, '**/*')).filter((file) => statSync(file).isFile())
check(r7IndFiles.length === 149, 'r7 independent archive has 149 files')
const r7IndCovered = new Set(r7IndChecksumLines.map((line) => /\.\/(.+)$/.exec(line)?.[1]).filter(Boolean))
check(r7IndFiles.every((file) => {
  const rel = path.relative(path.join(root, r7IndRel), file).split(path.sep).join('/')
  return rel === 'checksums.sha256' || r7IndCovered.has(rel)
}), 'r7 independent archive every file is covered by checksums')
const r7IndProvenance = readJson(`${r7IndRel}/provenance/build-provenance.json`)
check(r7IndProvenance.workspaceHead === 'c50053da8a073662b9c8edc4acdc36d29234fda1' && r7IndProvenance.productCodeSha === '48b41337e20c3676979a49cc5ad8281fac9299c7' && r7IndProvenance.baselineSha === '5d2ce999990d53d77396937b6df602fb64682de9' && r7IndProvenance.runtimeDiff48b4133ToHead === '0 files', 'r7 independent provenance binds workspace c50053d, product 48b4133, baseline 5d2ce99 and zero runtime diff')
check(r7IndProvenance.fixtureSourceSha256 === 'bcdde037e77ddb9583903535396ad9d012eb12876504b9249668b3b97915cb6e' && r7IndProvenance.independentRebuild?.baseline?.normalizedEqualsOfficial === true && r7IndProvenance.independentRebuild?.after?.normalizedEqualsOfficial === true, 'r7 independent normalized fixture rebuild equals official baseline/after fixture')
check(r7IndProvenance.officialScripts?.collector?.sha256 === fileSha('scripts/collect-browser-perf.mjs') && r7IndProvenance.officialScripts?.pairedWrapper?.sha256 === fileSha('browser-perf-paired.mjs') && r7IndProvenance.officialScripts?.serveStatic?.sha256 === fileSha('scripts/serve-static.mjs'), 'r7 independent provenance script hashes match current official scripts')
check(existsSync(path.join(root, r7IndRel, 'REPORT.md')) && existsSync(path.join(root, r7IndRel, 'phase-control/phase-controlled-perf.mjs')) && existsSync(path.join(root, r7IndRel, 'analysis/analyze-phase.mjs')), 'r7 archived independent report/method/analysis scripts exist')

// Recompute independent official 6-pair metrics from archived raw measured JSON.
const r7IndDerive = (raw) => {
  const qv = (values, q) => quantile(values.filter((value) => typeof value === 'number' && Number.isFinite(value)), q)
  const dom250 = (raw.realtime250?.probe?.domMutations ?? []).map((entry) => entry.paintAt - entry.at)
  const dom20 = (raw.realtime20?.probe?.domMutations ?? []).map((entry) => entry.paintAt - entry.at)
  const deltas = (raw.scroll?.frames ?? []).filter((frame) => (frame.label === 'vertical' || frame.label === 'horizontal') && frame.delta > 0).map((frame) => frame.delta)
  const dropped = deltas.reduce((sum, delta) => sum + Math.max(0, Math.round(delta / (1000 / 60)) - 1), 0)
  const pub250 = (raw.realtime250?.ticks ?? []).map((tick) => tick.publishToRafMs)
  const pub20 = (raw.realtime20?.ticks ?? []).map((tick) => tick.publishToRafMs)
  const dragMove = (raw.drag?.moves ?? []).map((move) => move.delay)
  const dragMut = (raw.drag?.mutations ?? []).map((entry) => entry.delay)
  return {
    rt250DomMutationP50Ms: qv(dom250, 0.5),
    rt250DomMutationP95Ms: qv(dom250, 0.95),
    rt250PublishP50Ms: qv(pub250, 0.5),
    rt250PublishP95Ms: qv(pub250, 0.95),
    droppedFramesEstimate: dropped,
    scrollFrameP50Ms: qv(deltas, 0.5),
    scrollFrameP95Ms: qv(deltas, 0.95),
    rt20DomMutationP50Ms: qv(dom20, 0.5),
    rt20DomMutationP95Ms: qv(dom20, 0.95),
    rt20PublishP50Ms: qv(pub20, 0.5),
    rt20PublishP95Ms: qv(pub20, 0.95),
    dragMoveP50Ms: qv(dragMove, 0.5),
    dragMoveP95Ms: qv(dragMove, 0.95),
    dragMutationP50Ms: qv(dragMut, 0.5),
    dragMutationP95Ms: qv(dragMut, 0.95),
    mountToVisibleMs: raw.timing?.mountToVisibleMs ?? null,
  }
}
const r7IndRuns = []
for (const [folder, pairOffset] of [['official-paired/batch-1', 0], ['official-paired/supplement-pair-6', 5]]) {
  const manifest = readJson(`${r7IndRel}/${folder}/paired-manifest.json`)
  check(manifest.kind === 'browser-perf-paired-v1' && Array.isArray(manifest.order), `r7 independent ${folder} paired manifest valid`)
  for (const entry of manifest.order) {
    if (entry.kind !== 'measured') continue
    const measuredRel = `${r7IndRel}/${folder}/${entry.measured}`
    check(existsSync(path.join(root, measuredRel)) && fileSha(measuredRel) === entry.measuredSha256, `r7 independent ${entry.runId} measured hash matches manifest`)
    const raw = readJson(measuredRel)
    check((raw.pageErrors?.length ?? 0) === 0 && (raw.consoleErrors?.length ?? 0) === 0 && !raw.error, `r7 independent ${entry.runId} no errors`)
    r7IndRuns.push({ pair: pairOffset + Number(entry.pair), variant: entry.variant, runId: entry.runId, metrics: r7IndDerive(raw) })
  }
}
check(r7IndRuns.length === 12 && new Set(r7IndRuns.map((entry) => `${entry.pair}:${entry.variant}`)).size === 12, 'r7 independent official batches provide 6 pairs x 2 variants measured runs')
const r7IndOfficialAnalysis = readJson(`${r7IndRel}/official-paired/official-paired-analysis.json`)
check(Array.isArray(r7IndOfficialAnalysis.disturbedRuns) && r7IndOfficialAnalysis.disturbedRuns.includes('independent-official-batch-1-measured-pair-02-after') && r7IndOfficialAnalysis.monitor?.maxL1 > 2, 'r7 independent official batch records disturbed pair2-after and monitor max L1 >2')
const r7IndCombined = readJson(`${r7IndRel}/analysis/combined-pairs-summary.json`)
const r7IndComputed = {}
for (const [metric, field] of Object.entries({
  rt250DomMutationP50Ms: 'rt250DomMutationP50Ms',
  rt250DomMutationP95Ms: 'rt250DomMutationP95Ms',
  rt250PublishP50Ms: 'rt250PublishP50Ms',
  rt250PublishP95Ms: 'rt250PublishP95Ms',
  droppedFramesEstimate: 'droppedFramesEstimate',
  scrollFrameP50Ms: 'scrollFrameP50Ms',
  scrollFrameP95Ms: 'scrollFrameP95Ms',
  rt20DomMutationP50Ms: 'rt20DomMutationP50Ms',
  rt20DomMutationP95Ms: 'rt20DomMutationP95Ms',
  rt20PublishP50Ms: 'rt20PublishP50Ms',
  rt20PublishP95Ms: 'rt20PublishP95Ms',
  dragMoveP50Ms: 'dragMoveP50Ms',
  dragMoveP95Ms: 'dragMoveP95Ms',
  dragMutationP50Ms: 'dragMutationP50Ms',
  dragMutationP95Ms: 'dragMutationP95Ms',
  mountToVisibleMs: 'mountToVisibleMs',
})) {
  const rows = []
  for (let pair = 1; pair <= 6; pair += 1) {
    const b = r7IndRuns.find((entry) => entry.pair === pair && entry.variant === 'baseline')
    const a = r7IndRuns.find((entry) => entry.pair === pair && entry.variant === 'after')
    check(b !== undefined && a !== undefined, `r7 independent ${metric} pair ${pair} has both variants`)
    if (b && a) rows.push({ pair, baseline: b.metrics[field], after: a.metrics[field], disturbed: pair === 2 })
  }
  const summarizeGroup = (subset) => {
    const baselineMedian = r6Round4(quantile(subset.map((row) => row.baseline), 0.5))
    const afterMedian = r6Round4(quantile(subset.map((row) => row.after), 0.5))
    const deltas = subset.map((row) => row.after - row.baseline)
    const deltaPcts = subset.map((row) => r6DeltaPct4(row.baseline, row.after))
    return {
      n: subset.length,
      baselineMedian,
      afterMedian,
      medianDeltaPct: r6DeltaPct4(baselineMedian, afterMedian),
      over10: deltaPcts.filter((value) => value !== null && value > 10).length,
      absDeltaMean: r6Round4(r6Mean(deltas)),
      absDeltaMedian: r6Round4(quantile(deltas, 0.5)),
    }
  }
  r7IndComputed[metric] = {
    all6: summarizeGroup(rows),
    clean5_excludingDisturbedPair2: summarizeGroup(rows.filter((row) => !row.disturbed)),
    strictClean4_pairs3to6: summarizeGroup(rows.filter((row) => row.pair >= 3)),
  }
  for (const groupName of ['all6', 'clean5_excludingDisturbedPair2', 'strictClean4_pairs3to6']) {
    const archived = r7IndCombined[metric]?.[groupName]
    const computed = r7IndComputed[metric][groupName]
    check(archived !== undefined && computed.n === archived.n && same(computed.baselineMedian, archived.baselineMedian, 0.01) && same(computed.afterMedian, archived.afterMedian, 0.01) && same(computed.medianDeltaPct, archived.medianDeltaPct, 0.01) && computed.over10 === archived.over10 && same(computed.absDeltaMean, archived.absDeltaMean, 0.01) && same(computed.absDeltaMedian, archived.absDeltaMedian, 0.01), `r7 independent official ${metric} ${groupName} matches raw recomputation`)
  }
}

// Recompute archived 8-phase balanced-phase controls from raw run.json timestamps.
const r7RecomputePhase = (relDir) => {
  const manifest = readJson(`${r7IndRel}/${relDir}/phase-control-manifest.json`)
  check(manifest.kind === 'phase-controlled-browser-perf' && manifest.pairs === 5 && manifest.order.length === 10 && manifest.phasesMs.length === 8, `r7 independent ${relDir} manifest shape`)
  const lastAtOrBefore = (arr, t) => {
    let lo = 0, hi = arr.length - 1, ans = -1
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (arr[mid] <= t) { ans = mid; lo = mid + 1 } else hi = mid - 1 }
    return ans < 0 ? null : arr[ans]
  }
  const firstAfter = (arr, t) => {
    let lo = 0, hi = arr.length - 1, ans = -1
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (arr[mid] > t) { ans = mid; hi = mid - 1 } else lo = mid + 1 }
    return ans < 0 ? null : arr[ans]
  }
  const samples = { baseline: [], after: [] }
  for (const entry of manifest.order) {
    const data = readJson(`${r7IndRel}/${relDir}/runs/${entry.runId}/run.json`)
    check(data.kind === 'measured' && data.variant === entry.variant && data.pageErrors.length === 0 && data.consoleErrors.length === 0 && !data.error, `r7 independent ${entry.runId} raw run valid/no errors`)
    const raw = data.raw
    const frames = raw.frameTimes
    const calls = raw.measuredCalls
    const ticks = raw.tickLog
    const muts = raw.domMutations
    const tickByNumber = new Map(ticks.map((tick) => [tick.tick, tick]))
    calls.forEach((call, index) => {
      const next = calls[index + 1]
      const limit = next ? next.calledAt : call.calledAt + 300
      const mut = muts.find((candidate) => candidate.at >= call.calledAt && candidate.at < limit)
      if (!mut) return
      const frameBefore = lastAtOrBefore(frames, call.calledAt)
      const nextFrame = firstAfter(frames, call.calledAt)
      const mutationFrame = lastAtOrBefore(frames, mut.at)
      const tick = tickByNumber.get(call.tick)
      samples[data.variant].push({
        officialProxyMs: mut.paintAt - mut.at,
        schedulerWaitMs: nextFrame === null ? null : nextFrame - call.calledAt,
        inFrameWorkMs: mutationFrame === null ? null : mut.at - mutationFrame,
        mutationFromCallMs: mut.at - call.calledAt,
        fixturePublishToRafMs: tick?.publishToRafMs ?? null,
        frameBefore,
      })
    })
  }
  check(samples.baseline.length === 245 && samples.after.length === 245, `r7 independent ${relDir} has 245 balanced-phase samples per variant`)
  const analysis = readJson(`${r7IndRel}/${relDir}/phase-control-analysis.json`)
  const computed = {}
  for (const metric of ['officialProxyMs', 'schedulerWaitMs', 'inFrameWorkMs', 'mutationFromCallMs', 'fixturePublishToRafMs']) {
    const stats = {}
    for (const variant of ['baseline', 'after']) {
      const values = samples[variant].map((sample) => sample[metric]).filter((value) => typeof value === 'number' && Number.isFinite(value))
      stats[variant] = { mean: r6Mean(values), p50: quantile(values, 0.5), p95: quantile(values, 0.95) }
    }
    const computedDiff = {
      baselineP50: r6Round4(stats.baseline.p50),
      afterP50: r6Round4(stats.after.p50),
      baselineP95: r6Round4(stats.baseline.p95),
      afterP95: r6Round4(stats.after.p95),
      baselineMean: r6Round4(stats.baseline.mean),
      afterMean: r6Round4(stats.after.mean),
      meanDelta: r6Round4(stats.after.mean - stats.baseline.mean),
      meanDeltaPct: r6DeltaPct4(stats.baseline.mean, stats.after.mean),
    }
    const archived = analysis.balancedDiff[metric]
    check(archived !== undefined && same(computedDiff.baselineMean, archived.baselineMean, 0.001) && same(computedDiff.afterMean, archived.afterMean, 0.001) && same(computedDiff.meanDelta, archived.meanDelta, 0.001) && same(computedDiff.meanDeltaPct, archived.meanDeltaPct, 0.01) && same(computedDiff.baselineP50, archived.baselineP50, 0.02) && same(computedDiff.afterP50, archived.afterP50, 0.02) && same(computedDiff.baselineP95, archived.baselineP95, 0.02) && same(computedDiff.afterP95, archived.afterP95, 0.02), `r7 independent ${relDir} ${metric} matches raw timestamp recomputation`)
    computed[metric] = computedDiff
  }
  return computed
}
const r7Phase250 = r7RecomputePhase('phase-control/batch-1')
const r7Phase20 = r7RecomputePhase('phase-control/batch-1-20hz')
check(r7Phase250.officialProxyMs.meanDeltaPct < 0 && r7Phase250.inFrameWorkMs.meanDelta > 0.09 && r7Phase250.inFrameWorkMs.meanDelta < 0.12, 'r7 independent 250ms balanced phase: proxy flat, inFrameWork ~+0.1ms')
check(r7Phase20.officialProxyMs.meanDeltaPct < 0 && r7Phase20.inFrameWorkMs.meanDelta > 0.09 && r7Phase20.inFrameWorkMs.meanDelta < 0.12, 'r7 independent 20Hz balanced phase: proxy flat, inFrameWork ~+0.1ms')
check(r7IndComputed.rt250DomMutationP50Ms.all6.baselineMedian === 4.05 && r7IndComputed.rt250DomMutationP50Ms.all6.afterMedian === 9.35 && r7IndComputed.droppedFramesEstimate.all6.baselineMedian === 1 && r7IndComputed.droppedFramesEstimate.all6.afterMedian === 1 && r7IndComputed.scrollFrameP50Ms.all6.medianDeltaPct === 0, 'r7 independent official 6 pairs reproduce proxy shift, dropped 1->1 and stable scroll')
check(dragTraceAnalysisR6.independentPerf?.archiveDir === r7IndRel && dragTraceAnalysisR6.independentPerf.checksumEntries === 148 && dragTraceAnalysisR6.independentPerf.fileCount === 149 && same(dragTraceAnalysisR6.independentPerf.phaseControl250ms.balancedDiff.inFrameWorkMs.meanDelta, r7Phase250.inFrameWorkMs.meanDelta, 0.001) && same(dragTraceAnalysisR6.independentPerf.phaseControl20hz.balancedDiff.inFrameWorkMs.meanDelta, r7Phase20.inFrameWorkMs.meanDelta, 0.001), 'r7 analysis independentPerf matches archived raw recomputation')
check(dragTraceAnalysisR6.independentPerf.provenance.workspaceHead === 'c50053da8a073662b9c8edc4acdc36d29234fda1' && dragTraceAnalysisR6.independentPerf.provenance.runtimeDiff48b4133ToHead === '0 files' && dragTraceAnalysisR6.independentPerf.batches.disturbedRuns.includes('independent-official-batch-1-measured-pair-02-after'), 'r7 analysis independentPerf records provenance, zero runtime diff and disturbed pair')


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
// #155 dynamic scheme comparison denominators (4 pairs, not 10) and stale manifest note checks.
const r5SchemeLayerPaired = dragTraceAnalysis.schemeComparison.paired.layerizeMs.includingFirstMoveP50
const r5SchemeStagePaired = dragTraceAnalysis.schemeComparison.paired.stageWorkExcludingWaitMs.includingFirstMoveP50
const r5SchemeDenominator = r5SchemeLayerPaired.rows.length
const r5SchemeLayerOver = r5SchemeLayerPaired.over10Pct
const r5SchemeStageOver = r5SchemeStagePaired.over10Pct
const r5SchemeLayerToken = `${r5SchemeLayerOver}/${r5SchemeDenominator} >10% for A`
const r5SchemeStageToken = `${r5SchemeStageOver}/${r5SchemeDenominator} >10%`
check(r5SchemeDenominator === 4 && r5SchemeLayerOver === 2 && r5SchemeStageOver === 0, 'r5 scheme comparison denominator/over-count dynamic values are 4/2/0')
check(readme.includes(r5SchemeLayerToken) && readme.includes(r5SchemeStageToken), `README scheme comparison counts match dynamic ${r5SchemeLayerToken} and ${r5SchemeStageToken}`)
check(!readme.includes('2/10 >10% for A'), 'README has no wrong 2/10 scheme denominator')
const wrongSchemeReadme = readme.replaceAll(r5SchemeLayerToken, '2/10 >10% for A')
check(wrongSchemeReadme !== readme && !wrongSchemeReadme.includes(r5SchemeLayerToken), 'counterexample wrong scheme denominator 2/10 is rejected')
check(!manifest.provenance.evidenceCommitNote.includes('No runtime/product changes after 48d05ed'), 'manifest evidenceCommitNote no longer claims no runtime/product changes after 48d05ed')
check(manifest.provenance.evidenceCommitNote.includes('201d4d6') && manifest.provenance.evidenceCommitNote.includes('48b4133') && /user-select/i.test(manifest.provenance.evidenceCommitNote), 'manifest evidenceCommitNote records 201d4d6 inline-CV and 48b4133 user-select runtime changes')
check(manifest.provenance.optimizedProductSha === '48b41337e20c3676979a49cc5ad8281fac9299c7' && manifest.provenance.roundFiveOptimizedProductSha === '201d4d61ff62760d5207703643caf889e8c4814f' && manifest.provenance.historicalProductCodeSha === '48d05edcd0c555a7f1faae5fdec7cc28db447580', 'manifest provenance distinguishes round-six 48b4133, round-five 201d4d6 and historical 48d05ed')
// Round-six documentation facts generated from analysis JSON.
const r6a = dragTraceAnalysisR6
const fmtHalf = (value, digits = 4) => (Math.round(Number(value) * 10 ** digits) / 10 ** digits).toFixed(digits)
const r6MainA = r6a.main
const r6WaitFirst = r6MainA.firstMovePaired.waitForCommitMs
const r6PresFirst = r6MainA.firstMovePaired.captureToPresentationMs
const r6ExclFirst = r6MainA.firstMovePaired.commitExclusiveMs
const r6Cond = r6a.controls.conditions
const r6CondFirst = (condition, key, drag = 0) => r6Cond[condition].drags[drag].first[key].median
const r6DocsSteadyLayer = (condition) => r6Cond[condition].drags[0].steady.layerizeMs.summary.median
const r6ReadmeTokens = [
  '48b41337e20c3676979a49cc5ad8281fac9299c7',
  `${fmtHalf(r6MainA.handlerPooledMs.baseline.mean, 4)}→${fmtHalf(r6MainA.handlerPooledMs.after.mean, 4)}ms`,
  `${fmtHalf(r6WaitFirst.baselineMedian, 3)}→${fmtHalf(r6WaitFirst.afterMedian, 3)}ms`,
  signed(r6WaitFirst.absoluteDeltaMeanMs, 4),
  `${fmtHalf(r6WaitFirst.afterRange.min, 3)}–${fmtHalf(r6WaitFirst.afterRange.max, 3)}ms`,
  `${fmtHalf(r6ExclFirst.baselineMedian, 4)}→${fmtHalf(r6ExclFirst.afterMedian, 3)}ms`,
  `${fmtHalf(r6PresFirst.baselineMedian, 4)}→${fmtHalf(r6PresFirst.afterMedian, 4)}ms`,
  signed(r6PresFirst.absoluteDeltaMeanMs, 4),
  `${r6PresFirst.over10Pct}/${r6PresFirst.denominator} >10%`,
  `${fmtHalf(r6CondFirst('old-natural-d3-on', 'waitForCommitMs'), 4)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('baseline-natural-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-d3-on', 'captureToPresentationMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'captureToPresentationMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('baseline-natural-d3-on', 'captureToPresentationMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-blank-d3-on', 'waitForCommitMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-blank-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-d3-off', 'maxFrameGapMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-d3-off', 'longTaskMaxMs'), 0)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-off', 'maxFrameGapMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-d3-on', 'waitForCommitMs', 1), 3)}/${fmtHalf(r6CondFirst('old-natural-d3-on', 'waitForCommitMs', 2), 3)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'waitForCommitMs', 1), 3)}/${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'waitForCommitMs', 2), 3)}ms`,
  `${fmtHalf(r6CondFirst('current-natural-d3-on', 'waitForCommitMs'), 3)}/${fmtHalf(r6CondFirst('current-cv-off-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('baseline-natural-d3-on', 'waitForCommitMs'), 3)}/${fmtHalf(r6CondFirst('baseline-cv-all-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'waitForCommitMs'), 3)}/${fmtHalf(r6CondFirst('fixed-cv-all-d3-on', 'waitForCommitMs'), 3)}/${fmtHalf(r6CondFirst('fixed-cv-off-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6DocsSteadyLayer('fixed-natural-d3-on'), 3)}ms`,
  `${fmtHalf(r6DocsSteadyLayer('fixed-cv-all-d3-on'), 3)}ms`,
]
const missingReadmeR6 = r6ReadmeTokens.filter((token) => !readme.includes(token))
check(missingReadmeR6.length === 0, `README.md contains all generated round-six facts (${missingReadmeR6.slice(0, 4).join(', ')})`)
const r6AcceptanceTokens = [
  '48b41337e20c3676979a49cc5ad8281fac9299c7',
  `${fmtHalf(r6MainA.handlerPooledMs.baseline.mean, 4)}→${fmtHalf(r6MainA.handlerPooledMs.after.mean, 4)}ms`,
  `${fmtHalf(r6WaitFirst.baselineMedian, 3)}→${fmtHalf(r6WaitFirst.afterMedian, 3)}ms`,
  signed(r6WaitFirst.absoluteDeltaMeanMs, 4),
  `${fmtHalf(r6WaitFirst.afterRange.min, 3)}–${fmtHalf(r6WaitFirst.afterRange.max, 3)}ms`,
  `${fmtHalf(r6ExclFirst.baselineMedian, 4)}→${fmtHalf(r6ExclFirst.afterMedian, 3)}ms`,
  `${fmtHalf(r6PresFirst.baselineMedian, 4)}→${fmtHalf(r6PresFirst.afterMedian, 4)}ms`,
  signed(r6PresFirst.absoluteDeltaMeanMs, 4),
  `${r6PresFirst.over10Pct}/${r6PresFirst.denominator} >10%`,
  `${fmtHalf(r6CondFirst('old-natural-d3-on', 'waitForCommitMs'), 4)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('baseline-natural-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-d3-on', 'captureToPresentationMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'captureToPresentationMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('baseline-natural-d3-on', 'captureToPresentationMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-blank-d3-on', 'waitForCommitMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-blank-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-d3-off', 'maxFrameGapMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-d3-off', 'longTaskMaxMs'), 0)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-off', 'maxFrameGapMs'), 2)}ms`,
  `${fmtHalf(r6CondFirst('old-natural-d3-on', 'waitForCommitMs', 1), 3)}/${fmtHalf(r6CondFirst('old-natural-d3-on', 'waitForCommitMs', 2), 3)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'waitForCommitMs', 1), 3)}/${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'waitForCommitMs', 2), 3)}ms`,
  `${fmtHalf(r6CondFirst('current-natural-d3-on', 'waitForCommitMs'), 3)}/${fmtHalf(r6CondFirst('current-cv-off-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('baseline-natural-d3-on', 'waitForCommitMs'), 3)}/${fmtHalf(r6CondFirst('baseline-cv-all-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6CondFirst('fixed-natural-d3-on', 'waitForCommitMs'), 3)}/${fmtHalf(r6CondFirst('fixed-cv-all-d3-on', 'waitForCommitMs'), 3)}/${fmtHalf(r6CondFirst('fixed-cv-off-d3-on', 'waitForCommitMs'), 3)}ms`,
  `${fmtHalf(r6DocsSteadyLayer('fixed-natural-d3-on'), 3)}ms`,
  `${fmtHalf(r6DocsSteadyLayer('fixed-cv-all-d3-on'), 3)}ms`,
  'after-201d4d6/official-single/manifest.json', '12.20ms', '11.90ms',
]
const missingAcceptanceR6 = r6AcceptanceTokens.filter((token) => !acceptance.includes(token))
check(missingAcceptanceR6.length === 0, `acceptance.md contains all generated round-six facts (${missingAcceptanceR6.slice(0, 4).join(', ')})`)
const r6SteadyTokens = [
  `${fmtHalf(r6MainA.paired.layerizeMs.excludingFirstMoveP50.baselineMedian, 3)}→${fmtHalf(r6MainA.paired.layerizeMs.excludingFirstMoveP50.afterMedian, 4)}ms`,
  signed(r6MainA.paired.layerizeMs.excludingFirstMoveP50.absoluteDeltaMeanMs, 4),
  `${fmtHalf(r6MainA.paired.prePaintExclusiveMs.excludingFirstMoveP50.absoluteDeltaMeanMs, 4)}`,
  `${fmtHalf(r6MainA.paired.layoutMs.excludingFirstMoveP50.absoluteDeltaMeanMs, 4)}`,
  `${fmtHalf(r6MainA.paired.paintWallMs.excludingFirstMoveP50.absoluteDeltaMeanMs, 4)}`,
  `${fmtHalf(r6MainA.paired.stageWorkExcludingWaitMs.excludingFirstMoveP50.baselineMedian, 3)}→${fmtHalf(r6MainA.paired.stageWorkExcludingWaitMs.excludingFirstMoveP50.afterMedian, 4)}ms`,
  signed(r6MainA.paired.stageWorkExcludingWaitMs.excludingFirstMoveP50.absoluteDeltaMeanMs, 4),
  `${fmtHalf(r6MainA.paired.bmfDurationMs.excludingFirstMoveP50.baselineMedian, 3)}→${fmtHalf(r6MainA.paired.bmfDurationMs.excludingFirstMoveP50.afterMedian, 1)}ms`,
  signed(r6MainA.paired.bmfDurationMs.excludingFirstMoveP50.absoluteDeltaMeanMs, 3),
  `${fmtHalf(r6MainA.paired.commitExclusiveMs.excludingFirstMoveP50.baselineMedian, 4)}→${fmtHalf(r6MainA.paired.commitExclusiveMs.excludingFirstMoveP50.afterMedian, 3)}ms`,
  `${fmtHalf(r6MainA.paired.captureToPresentationMs.excludingFirstMoveP50.baselineMedian, 3)}→${fmtHalf(r6MainA.paired.captureToPresentationMs.excludingFirstMoveP50.afterMedian, 4)}ms`,
  signed(r6MainA.paired.captureToPresentationMs.excludingFirstMoveP50.absoluteDeltaMeanMs, 4),
  '35.7%', '71.4%',
]
const missingReadmeSteady = r6SteadyTokens.filter((token) => !readme.includes(token))
check(missingReadmeSteady.length === 0, `README.md contains round-six steady paired facts (${missingReadmeSteady.slice(0, 4).join(', ')})`)
// Official paired browser perf documentation tokens (source/fixture/loadavg-bound raw rows).
const r6PairedP = r6a.officialPaired?.paired
check(r6PairedP !== undefined && r6a.officialPaired.pairs >= 5 && r6a.officialPaired.manifestFile === `${r6PairedDirRel}/paired-manifest.json`, 'round-six analysis officialPaired summary matches primary manifest path/pairs')
const r6PairedDocsTokens = [
  `${fmtHalf(r6PairedP.scrollFrameP50Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.scrollFrameP50Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.scrollFrameP95Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.scrollFrameP95Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.droppedFramesEstimate.baselineMedian, 0)}→${fmtHalf(r6PairedP.droppedFramesEstimate.afterMedian, 0)}`,
  `${fmtHalf(r6PairedP.rt20DomMutationP50Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.rt20DomMutationP50Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.rt20DomMutationP95Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.rt20DomMutationP95Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.rt20PublishP50Ms.baselineMedian, 2)}→${fmtHalf(r6PairedP.rt20PublishP50Ms.afterMedian, 2)}ms`,
  `${fmtHalf(r6PairedP.rt20PublishP95Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.rt20PublishP95Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.rt250DomMutationP50Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.rt250DomMutationP50Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.rt250DomMutationP50Ms.absoluteDeltaMean, 2)}ms`,
  `${fmtHalf(r6PairedP.rt250DomMutationP50Ms.medianDeltaPct, 1)}%`,
  `${fmtHalf(r6PairedP.rt250DomMutationP95Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.rt250DomMutationP95Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.rt250DomMutationP95Ms.absoluteDeltaMean, 3)}ms`,
  `${fmtHalf(r6PairedP.rt250DomMutationP95Ms.medianDeltaPct, 1)}%`,
  `${fmtHalf(r6PairedP.dragMoveP50Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.dragMoveP50Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.dragMoveP50Ms.absoluteDeltaMean, 2)}ms`,
  `${fmtHalf(r6PairedP.dragMutationP50Ms.baselineMedian, 1)}→${fmtHalf(r6PairedP.dragMutationP50Ms.afterMedian, 1)}ms`,
  `${fmtHalf(r6PairedP.dragMutationP50Ms.absoluteDeltaMean, 2)}ms`,
  'after-48b4133/official-paired/', 'after-48b4133/official-paired-clean-attempt/attempt-note.json', '4.93', '3.18',
]
const missingReadmePaired = r6PairedDocsTokens.filter((token) => !readme.includes(token))
check(missingReadmePaired.length === 0, `README.md contains official paired facts (${missingReadmePaired.slice(0, 4).join(', ')})`)
const missingAcceptancePaired = r6PairedDocsTokens.filter((token) => !acceptance.includes(token))
check(missingAcceptancePaired.length === 0, `acceptance.md contains official paired facts (${missingAcceptancePaired.slice(0, 4).join(', ')})`)
check(perf.dragTraceAnalysisR6?.metadataAuditOk === true && perf.dragTraceAnalysisR6?.rounds?.main === 20 && perf.dragTraceAnalysisR6?.rounds?.controls === 48 && perf.dragTraceAnalysisR6?.rounds?.controlsTraceOff === 8, 'perf-report embeds round-six trace metadata audit (20 main + 48 controls incl 8 trace-off)')
check(same(perf.dragTraceAnalysisR6?.handlerPooledMs?.baseline?.mean, r6MainA.handlerPooledMs.baseline.mean, 0.0001) && same(perf.dragTraceAnalysisR6?.handlerPooledMs?.after?.mean, r6MainA.handlerPooledMs.after.mean, 0.0001), 'perf-report embedded round-six handler pooled means match raw')
check(perf.dragTraceAnalysisR6?.riskRegister?.metrics?.length === dragTraceAnalysisR6.riskRegister.metrics.length && perf.dragTraceAnalysisR6?.officialPaired?.riskRegister?.metrics?.length === dragTraceAnalysisR6.officialPaired.riskRegister.metrics.length, 'perf-report embeds round-six trace and paired risk registers')
// Counterexamples for classification, first-frame wait and version.
const r6FramesOfRound = (round) => round.moves.map((move) => move.trace.frame).filter(Boolean)
const r6PresentationValid = (frames) => frames.length > 0 && frames.every((frame) => frame.presentationAssociation === 'flow-animationframe-id' && frame.presentationUs !== null && frame.presentationUs >= frame.commitEndUs)
check(r6PresentationValid(r6FramesOfRound(r6Main[0])), 'r6 presentation classification validator accepts valid flow-id frames')
const r6BadClassFrame = { ...r6FramesOfRound(r6Main[0])[0], presentationAssociation: 'missing' }
check(!r6PresentationValid([r6BadClassFrame]), 'counterexample bad presentation classification is rejected')
const r6BadOrderFrame = { ...r6FramesOfRound(r6Main[0])[0], presentationUs: r6FramesOfRound(r6Main[0])[0].commitStartUs }
check(!r6PresentationValid([r6BadOrderFrame]), 'counterexample presentation marker earlier than commitEnd is rejected')
const r6FirstFrameValid = (waitStats, presStats) => waitStats.afterRange.max < 5 && waitStats.afterMedian < 1.5 && presStats.over10Pct === 0 && Math.abs(presStats.medianDeltaPct) < 10 && presStats.absoluteDeltaMeanMs < 5
check(r6FirstFrameValid(r6WaitFirst, r6PresFirst), 'r6 first-frame validator accepts fixed wait/presentation stats')
check(!r6FirstFrameValid({ ...r6WaitFirst, afterRange: { min: 37, max: 55 } }, r6PresFirst), 'counterexample old 37-55ms first-frame wait is rejected')
check(!r6FirstFrameValid(r6WaitFirst, { ...r6PresFirst, medianDeltaPct: 32 }), 'counterexample +32ms first presentation is rejected')
const r6VersionValid = (manifestObj, docText) => manifestObj.provenance.finalCodeSha === '48b41337e20c3676979a49cc5ad8281fac9299c7' && !manifestObj.provenance.evidenceCommitNote.includes('No runtime/product changes after 48d05ed') && docText.includes('48b41337e20c3676979a49cc5ad8281fac9299c7')
check(r6VersionValid(manifest, readme), 'r6 version validator accepts final product and corrected manifest note')
check(!r6VersionValid({ ...manifest, provenance: { ...manifest.provenance, evidenceCommitNote: 'No runtime/product changes after 48d05ed.' } }, readme), 'counterexample stale manifest product note is rejected')
check(!r6VersionValid(manifest, readme.replaceAll('48b41337e20c3676979a49cc5ad8281fac9299c7', '201d4d61ff62760d5207703643caf889e8c4814f')), 'counterexample wrong product version in README is rejected')
const forbidden = [
  ['README.md', readme, [/\[object Object\]/, /820\)ly PNGs/, /806 PNGs total/, /0\.489–0\.658ms/, /after-48d05ed\/browser-metrics/, /\+15\.1%/, /\b33\.4(?: ms)?\b/, /two controlled 5-round after/, /All 12 >10%/, /16\.3\/16\.2/, /two-batch p50/, /25 logs/, /round-three drag timing\/control batches are preserved with per-round loadavg/, /real header mutation-to-rAF paint/, /0\.027→0\.035/, /0\.153→0\.253ms/, /3\.310→3\.355/, /0\.90→5\.52/, /32\.9→31\.5/, /186\/200|190\/200/]],
  ['acceptance.md', acceptance, [/\[object Object\]/, /820\)ly PNGs/, /806 PNGs total/, /0\.489–0\.658ms/, /after-48d05ed\/browser-metrics/, /\+15\.1%/, /\b33\.4(?: ms)?\b/, /two controlled 5-round after/, /All 12 >10%/, /16\.3\/16\.2/, /two-batch p50/, /16\.8→33\.3/, /25 logs/, /real header mutation-to-rAF paint/, /0\.027→0\.035/, /0\.153→0\.253ms/, /3\.310→3\.355/, /0\.90→5\.52/, /32\.9→31\.5/, /186\/200|190\/200/]],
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
const counterLogR6 = readText('after-48b4133/logs/verify-evidence-counterexample.log')
for (const label of ['classification', 'denominator', 'first-frame', 'version']) check(counterLogR6.includes(`[${label}] exit=1 rejected=True`) && counterLogR6.includes('FAIL:'), `round-six external counterexample ${label} rejected with FAIL and exit=1`)
check(counterLogR6.includes('restored afterwards') && !counterLogR6.includes('Traceback') && ['png-total', 'warmup-template', 'phase-risk'].every((label) => counterLogR6.includes(`[${label}] exit=1 rejected=True`)), 'counterexample log records clean restored validation runs including png-total/warmup-template/phase-risk')


// 4b. Round-seven PNG summary, warmup template, historical scope and independent phase-risk alignment.
const r7BeforePng = globSync(path.join(root, 'before-5d2ce99', '**', '*.png')).length
const r7AfterHistPng = globSync(path.join(root, 'after-48d05ed', '**', '*.png')).length
const r7RoundFivePng = globSync(path.join(root, 'after-201d4d6', '**', '*.png')).length
const r7RoundSixPng = globSync(path.join(root, 'after-48b4133', '**', '*.png')).length
const r7TotalPng = globSync(path.join(root, '**', '*.png')).length
const r7Counts = manifest.counts
check(r7BeforePng === 276 && r7AfterHistPng === 530 && r7RoundFivePng === 7 && r7RoundSixPng === 7 && r7TotalPng === 820 && r7BeforePng + r7AfterHistPng === 806, 'r7 actual PNG files: 276 historical before + 530 historical after (276 paired + 254 after-only) + 7 round-five + 7 round-six = 820; historical 806')
check(r7BeforePng === r7Counts.beforePairedImages && r7AfterHistPng === r7Counts.afterSnapshotPng && r7AfterHistPng === r7Counts.afterPairedImages + r7Counts.afterOnlyImages && r7RoundFivePng === r7Counts.roundFivePng && r7RoundSixPng === r7Counts.roundSixPng && r7TotalPng === r7Counts.totalPng && r7Counts.afterPairedImages === 276 && r7Counts.afterOnlyImages === 254, 'r7 manifest counts match actual PNG files and historical split 276+254+276=806, total 820')
const r7PngAcceptanceTokens = [
  'historical PNG total: 276 before + 276 after paired + 254 after-only = **806**',
  'round-five `after-201d4d6/screenshots` **7 PNG**',
  'round-six `after-48b4133/screenshots` **7 PNG**',
  'manifest `counts.totalPng` **820**',
  'actual PNG files 820',
  'historical logs **26**',
  '4 D-flow WebM',
]
const r7PngAcceptanceLine = acceptance.split('\n').find((line) => line.startsWith('- Evidence pairing:')) ?? ''
const r7ValidatePngSummary = (text) => r7PngAcceptanceTokens.every((token) => text.includes(token)) && !/820\)ly PNGs/.test(text) && !/806 PNGs total/.test(text) && !/historical PNG total:[^\n]*= \*\*820\*\*/.test(text)
check(r7ValidatePngSummary(r7PngAcceptanceLine), `acceptance evidence pairing line has corrected 806+7+7=820 summary (${r7PngAcceptanceTokens.filter((token) => !r7PngAcceptanceLine.includes(token)).slice(0, 3).join(', ')})`)
check(readme.includes('**806 PNGs**') && readme.includes('manifest `counts.totalPng` = 820') && readme.includes('round-five 7 PNGs') && readme.includes('round-six 7 PNGs'), 'README PNG summary states historical 806 + round-five 7 + round-six 7 = manifest 820')
const r7WrongPng813 = r7PngAcceptanceLine.replace('manifest `counts.totalPng` **820**', 'manifest `counts.totalPng` **813**')
const r7WrongPngConflict = r7PngAcceptanceLine.replace('= **806**', '= **820**')
check(!r7ValidatePngSummary(r7WrongPng813) && !r7ValidatePngSummary(r7WrongPngConflict), 'counterexample wrong/conflicting PNG totals are rejected')
// Warmup template fix.
const r7AnalysisJsonText = readText('drag-trace-analysis-r6.json')
const r7PerfJsonText = readText('perf-report.json')
const r7NoObjectTemplate = (text) => !text.includes('[object Object]')
check(r7NoObjectTemplate(r7AnalysisJsonText) && r7NoObjectTemplate(r7PerfJsonText) && r7NoObjectTemplate(readme) && r7NoObjectTemplate(acceptance), 'r7 analysis/perf/docs contain no [object Object] warmup template artifact')
check(dragTraceAnalysisR6.conclusions.officialPaired.includes('2 warmup runs'), 'r7 officialPaired conclusion renders 2 warmup runs')
const r7BadWarmupTemplate = r7AnalysisJsonText.replace('2 warmup runs', '[object Object],[object Object] warmups each')
check(!r7NoObjectTemplate(r7BadWarmupTemplate), 'counterexample warmup template [object Object] is rejected')
// Historical README scope clarification.
const r7HistoricalTokens = [
  'Historical 48d05ed tested snapshot',
  'main 0.479–0.619ms',
  'controls natural 0.486–0.658ms, all 3 same-page drags 0.439–0.658ms',
  'blank-warmup 0.504–0.686ms, all 3 drags 0.457–0.686ms',
  'old 201d4d6 natural drag0 37.73–55.76ms',
  '(historical 201d4d6 only; fixed in round-six 48b4133 — not a current residual)',
  'round-seven change is documentation/evidence/verifier-only with product runtime unchanged at `48b41337e20c3676979a49cc5ad8281fac9299c7`',
]
const r7MissingHist = r7HistoricalTokens.filter((token) => !readme.includes(token))
check(r7MissingHist.length === 0 && !readme.includes('0.489–0.658ms'), `README historical wait ranges/version scope clarified (${r7MissingHist.slice(0, 3).join(', ')})`)
// Independent phase-control documentation facts derived from raw recomputation/archive.
const r7IndSharedTokens = [
  'after-48b4133/independent-perf-48b4133-20261215/',
  'checksums.sha256', '148 entries', 'phase-control/phase-controlled-perf.mjs',
  '4.05→9.35ms', '+130.9%', '4.85→9.99ms', '+106.0%', '5/6 >10%', '6/6 >10%', '1→1', '16.7→16.75ms', '11.55→14.9ms', '+29.0%', '4/6',
  '245 samples/variant',
  '15.8171→15.7592ms', '−0.37%', '15.8→15.8', '16.1→16.0', '0/5 >10%',
  '9.6498→9.5976ms', '9.547→9.495', '−0.0522ms',
  '0.9878→1.0931ms', '+0.1053ms', '+0.106ms', '8/8 phases positive', '6.56%', '13.12%',
  '15.8188→15.7502ms', '−0.43%', '9.5955→9.5914ms', '1.0192→1.1196ms', '+0.1004ms', '11.2→11.1ms', '17.5→17.5ms',
  'pair2-after', 'pair1-after',
]
const r7MissingIndReadme = r7IndSharedTokens.filter((token) => !readme.includes(token))
const r7MissingIndAcceptance = r7IndSharedTokens.filter((token) => !acceptance.includes(token))
check(r7MissingIndReadme.length === 0, `README contains archived independent balanced-phase facts (${r7MissingIndReadme.slice(0, 4).join(', ')})`)
check(r7MissingIndAcceptance.length === 0, `acceptance contains archived independent balanced-phase facts (${r7MissingIndAcceptance.slice(0, 4).join(', ')})`)
check(dragTraceAnalysisR6.independentPerf?.notes?.schedulerWaitCorrection.includes('9.6498->9.5976ms') && dragTraceAnalysisR6.independentPerf?.notes?.phaseProxyConclusion.includes('sparse-rAF') && dragTraceAnalysisR6.independentPerf?.notes?.phaseProxyConclusion.includes('scheduling'), 'r7 analysis independent notes record schedulerWait correction and phase-proxy conclusion')
// Risk register alignment with independent balanced-phase evidence.
const r7ExpectedDispositions = {
  droppedFramesEstimate: 'explained-pair5-load-contamination-independent-no-regression',
  rt20PublishP95Ms: 'explained-20hz-beat-phase-proxy',
  rt250DomMutationP50Ms: 'explained-sparse-raf-scheduling-phase-proxy',
  rt250DomMutationP95Ms: 'explained-sparse-raf-scheduling-phase-proxy',
  dragMoveP50Ms: 'explained-sub-millisecond-quantization',
  dragMutationP50Ms: 'explained-scheduling-proxy-below-threshold-independent',
}
const r7OfficialRiskEntries = Object.fromEntries((dragTraceAnalysisR6.officialPaired?.riskRegister?.metrics ?? []).map((entry) => [entry.metric, entry]))
for (const [metric, expectedDisposition] of Object.entries(r7ExpectedDispositions)) {
  const entry = r7OfficialRiskEntries[metric]
  check(entry !== undefined && entry.disposition === expectedDisposition && /independent|balanced|phase|inFrameWork|quantization/i.test(entry.rationale) && typeof entry.retestCondition === 'string' && entry.retestCondition.length > 20, `r7 official risk ${metric} disposition/rationale aligned to independent phase evidence (${expectedDisposition})`)
}
const r7IndRiskEntries = dragTraceAnalysisR6.riskRegister?.independentBalancedPhase?.metrics ?? []
check(r7IndRiskEntries.length === 2 && r7IndRiskEntries.some((entry) => entry.metric === 'inFrameWorkMs250ms') && r7IndRiskEntries.some((entry) => entry.metric === 'inFrameWorkMs20hz'), 'r7 riskRegister registers balanced-phase inFrameWork observations (250ms and 20Hz)')
for (const entry of r7IndRiskEntries) {
  const expected = entry.metric === 'inFrameWorkMs250ms' ? r7Phase250.inFrameWorkMs : r7Phase20.inFrameWorkMs
  check(same(entry.absoluteDeltaMeanMs, expected.meanDelta, 0.001) && entry.disposition === 'retained-observation-sub-tick-in-frame-work' && entry.frameBudget?.budget120HzMs === 8.3333 && typeof entry.retestCondition === 'string' && entry.retestCondition.includes('balanced-phase'), `r7 independent risk ${entry.metric} matches raw recomputation with frame budget/retest condition`)
}
const r7TraceRiskNames = dragTraceAnalysisR6.riskRegister.metrics.map((entry) => entry.metric)
check(!r7TraceRiskNames.includes('paintEventSumMs') && !r7TraceRiskNames.includes('paintMaxMs') && !r7TraceRiskNames.includes('prePaintTotalMs'), 'r7 trace risk register has no duplicate diagnostic nested Paint/PrePaint totals')
check(dragTraceAnalysisR6.riskRegister.metrics.find((entry) => entry.metric === 'captureToRafMs')?.basis === 'first-move-paired-p50' && dragTraceAnalysisR6.riskRegister.metrics.find((entry) => entry.metric === 'commitDurationMs')?.rationale.includes('First-move'), 'r7 first-move proxy/commitDuration risk basis and rationale are consistent')
const r7PhaseRiskValid = (analysis) => {
  const entry = (analysis.officialPaired?.riskRegister?.metrics ?? []).find((item) => item.metric === 'rt250DomMutationP50Ms')
  return entry?.disposition === 'explained-sparse-raf-scheduling-phase-proxy' && Array.isArray(analysis.riskRegister?.independentBalancedPhase?.metrics) && analysis.riskRegister.independentBalancedPhase.metrics.length === 2
}
check(r7PhaseRiskValid(dragTraceAnalysisR6), 'r7 phase-risk validator accepts independent phase alignment')
const r7BadPhaseRisk = JSON.parse(r7AnalysisJsonText)
r7BadPhaseRisk.officialPaired.riskRegister.metrics.find((entry) => entry.metric === 'rt250DomMutationP50Ms').disposition = 'retained-paired-risk-retest-required'
check(!r7PhaseRiskValid(r7BadPhaseRisk), 'counterexample unaligned phase-risk disposition is rejected')
check(perf.dragTraceAnalysisR6?.independentPerf?.archiveDir === r7IndRel && perf.dragTraceAnalysisR6?.independentPerf?.checksumEntries === 148 && same(perf.dragTraceAnalysisR6?.independentPerf?.phaseControl250ms?.balancedDiff?.inFrameWorkMs?.meanDelta, r7Phase250.inFrameWorkMs.meanDelta, 0.001) && same(perf.dragTraceAnalysisR6?.independentPerf?.phaseControl20hz?.balancedDiff?.inFrameWorkMs?.meanDelta, r7Phase20.inFrameWorkMs.meanDelta, 0.001), 'r7 perf-report embeds independent archive summary matching raw recomputation')
check(perf.dragTraceAnalysisR6?.riskRegister?.independentBalancedPhase?.metrics?.length === 2 && perf.dragTraceAnalysisR6?.riskRegister?.metrics?.length === dragTraceAnalysisR6.riskRegister.metrics.length, 'r7 perf-report embeds independent balanced-phase risk observations')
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
const evidenceRoots = ['after-48d05ed/', 'after-201d4d6/', 'after-48b4133/', 'before-5d2ce99/', 'logs/']
const topLevelEvidence = new Set([
  'pair-diff.json', 'contrast-report.json', 'perf-report.json', 'drag-timing-analysis.json', 'manifest.json',
  'SHA256SUMS', 'capture.mjs', 'perf-probe.mjs', 'contrast-report.mjs', 'pair-diff.mjs', 'perf-report.mjs',
  'drag-timing-probe.mjs', 'drag-timing-analysis.mjs', 'drag-trace-probe.mjs', 'drag-trace-batch.mjs', 'drag-trace-analysis.mjs', 'drag-trace-analysis.json', 'drag-trace-analysis-r4.json', 'drag-trace-probe-r4.mjs', 'drag-trace-batch-r4.mjs', 'drag-trace-analysis-r4.mjs', 'capture-r5-surfaces.mjs', 'drag-trace-probe-r6.mjs', 'drag-trace-batch-r6.mjs', 'drag-trace-analysis-r6.mjs', 'drag-trace-analysis-r6.json', 'browser-perf-paired.mjs', 'capture-r6-surfaces.mjs', 'verify-evidence.mjs', 'acceptance.md',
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
const axLog = readText('after-48b4133/logs/data-grid-browser.log')
check(axLog.includes('23 passed') && axLog.includes('restores native AX names, roles, and row indices'), 'final-product data-grid browser log records 23 passed including native AX test')
const axLogRoundFive = readText('after-201d4d6/logs/data-grid-browser.log')
check(axLogRoundFive.includes('23 passed') && axLogRoundFive.includes('restores native AX names, roles, and row indices'), 'round-five data-grid browser log preserved with 23 passed including native AX test')

// 7. Manifest consistency and SHA256SUMS completeness/hashes.
for (const entry of Object.values(manifest.manifests ?? {})) {
  check(existsSync(path.join(root, entry.path)), `manifest path exists: ${entry.path}`)
  if (existsSync(path.join(root, entry.path))) check(fileSha(entry.path) === entry.sha256, `manifest hash matches: ${entry.path}`)
}
check(manifest.perfReport?.sha256 === fileSha('perf-report.json'), 'manifest perfReport hash matches perf-report.json')
check(manifest.provenance.finalCodeSha === '48b41337e20c3676979a49cc5ad8281fac9299c7', 'manifest finalCodeSha records optimized product 48b4133')
check(manifest.provenance.historicalProductCodeSha === '48d05edcd0c555a7f1faae5fdec7cc28db447580', 'manifest records historical product snapshot 48d05ed')
check(readme.includes('801706a1392d41dbdab3269a453e085c1aeae3f7') && acceptance.includes('801706a1392d41dbdab3269a453e085c1aeae3f7'), 'README/acceptance record round-three test commit SHA')
check(readme.includes('4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2') && acceptance.includes('4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2') && manifest.provenance.roundThreeEvidenceCommitSha === '4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2', 'README/acceptance/manifest record round-three evidence commit SHA')
check(readme.includes('5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35') && acceptance.includes('5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35') && manifest.provenance.roundFourEvidenceCommitSha === '5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35', 'README/acceptance/manifest record round-four evidence commit SHA')
check(readme.includes('5dcdc2a8f514875253bfc9f649be3582b6c9b70b') && acceptance.includes('5dcdc2a8f514875253bfc9f649be3582b6c9b70b') && manifest.provenance.roundFiveEvidenceCommitSha === '5dcdc2a8f514875253bfc9f649be3582b6c9b70b', 'README/acceptance/manifest record round-five evidence commit SHA')
check(readme.includes('201d4d61ff62760d5207703643caf889e8c4814f') && acceptance.includes('201d4d61ff62760d5207703643caf889e8c4814f') && manifest.provenance.roundFiveOptimizedProductSha === '201d4d61ff62760d5207703643caf889e8c4814f', 'README/acceptance/manifest record round-five optimized product SHA 201d4d6')
check(readme.includes('48b41337e20c3676979a49cc5ad8281fac9299c7') && acceptance.includes('48b41337e20c3676979a49cc5ad8281fac9299c7') && manifest.provenance.optimizedProductSha === '48b41337e20c3676979a49cc5ad8281fac9299c7', 'README/acceptance/manifest record round-six optimized product SHA 48b4133')
check(readme.includes('b2fd04eb9da8d937be88e5df65a4dbf9222bb8c3') && acceptance.includes('b2fd04eb9da8d937be88e5df65a4dbf9222bb8c3') && manifest.provenance.roundSixEvidenceCommitSha === 'b2fd04eb9da8d937be88e5df65a4dbf9222bb8c3', 'README/acceptance/manifest record round-six evidence commit SHA')
check(readme.includes('95fc838ee49b9d4e0624053cb11f5acdb14d247f') && acceptance.includes('95fc838ee49b9d4e0624053cb11f5acdb14d247f') && manifest.provenance.roundSevenEvidenceCommitSha === '95fc838ee49b9d4e0624053cb11f5acdb14d247f' && manifest.provenance.roundSevenProductUnchanged === true && manifest.provenance.roundSevenProductSha === '48b41337e20c3676979a49cc5ad8281fac9299c7', 'README/acceptance/manifest record round-seven evidence commit SHA and unchanged product 48b4133')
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
const r6Png = globSync(path.join(root, 'after-48b4133', '**', '*.png'))
check(r6Png.length === counts.roundSixPng && r6Png.length === 7, 'round-six screenshot PNG count is 7')
check(globSync(path.join(root, '**', '*.png')).length === counts.totalPng && counts.totalPng === 820, 'total PNG count matches manifest (820)')
check(globSync(path.join(root, 'after-48d05ed', 'logs', '*.log')).length === counts.logs, `after-48d05ed/logs count ${counts.logs} matches manifest`)
const newLogs = globSync(path.join(root, 'after-201d4d6', 'logs', '*.log'))
check(newLogs.length === counts.roundFiveLogs, `after-201d4d6/logs count ${counts.roundFiveLogs} matches manifest`)
const r6Logs = globSync(path.join(root, 'after-48b4133', 'logs', '*.log'))
check(r6Logs.length === counts.roundSixLogs && counts.roundSixLogs === 10, `after-48b4133/logs count ${counts.roundSixLogs} matches manifest`)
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
  roundSixPng: counts.roundSixPng,
  roundSixLogs: counts.roundSixLogs,
}, null, 2))
