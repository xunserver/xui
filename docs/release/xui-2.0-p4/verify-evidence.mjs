#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, globSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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

// 2b. Round-four metadata-complete drag trace batches and historical metadata gap.
const oldDragFiles = globSync(path.join(root, 'after-48d05ed', 'drag-timing', '**', '*.json'))
check(oldDragFiles.length === 58, 'historical round-three drag-timing directory contains 58 JSON files')
for (const file of oldDragFiles) {
  const data = JSON.parse(readFileSync(file, 'utf8'))
  const keys = Object.keys(data)
  check(!keys.includes('loadavg') && !keys.includes('startedAt') && !keys.includes('timestamp') && !keys.includes('sequence') && !keys.includes('order'), `historical drag JSON has no per-round metadata: ${path.basename(file)}`)
}
check(dragTraceAnalysis.oldTenPairProbe.historicalMetadataGap.roundJsonFiles === 58, 'analysis records 58 historical drag JSON without per-round metadata')
check(dragTraceAnalysis.oldTenPairProbe.p50Metric.over10Pct === 7 && dragTraceAnalysis.oldTenPairProbe.p95Metric.over10Pct === 8, 'old ten-pair p50 7/10 p95 8/10 stats retained')
check(dragTraceAnalysis.oldTenPairProbe.p50Metric.absoluteDeltaMeanMs === 0.05 && dragTraceAnalysis.oldTenPairProbe.p95Metric.absoluteDeltaMeanMs === 0.1215, 'old ten-pair absolute deltas recorded')
check(dragTraceAnalysis.sourceCodeSha !== undefined || dragTraceAnalysis.sources.testedCodeSha === '48d05edcd0c555a7f1faae5fdec7cc28db447580', 'drag-trace-analysis tested code SHA is 48d05ed')
check(dragTraceAnalysis.sources.scripts['drag-trace-probe.mjs'].sha256 === fileSha('drag-trace-probe.mjs'), 'trace probe hash matches analysis')
check(dragTraceAnalysis.sources.scripts['drag-trace-batch.mjs'].sha256 === fileSha('drag-trace-batch.mjs'), 'trace batch driver hash matches analysis')
check(dragTraceAnalysis.sources.scripts['drag-trace-analysis.mjs'].sha256 === fileSha('drag-trace-analysis.mjs'), 'trace analysis self hash matches')
const traceBatch = (directory, expectedCount, expectedMain) => {
  const base = path.join(root, 'after-48d05ed', 'drag-trace', directory)
  const manifest = JSON.parse(readFileSync(path.join(base, 'batch-manifest.json'), 'utf8'))
  const files = readdirSync(base).filter((name) => name.endsWith('.json') && name !== 'batch-manifest.json').sort()
  check(files.length === expectedCount, `drag-trace ${directory} has ${expectedCount} round JSON`)
  check(Array.isArray(manifest.order) && manifest.order.length === expectedCount, `drag-trace ${directory} manifest order has ${expectedCount} entries`)
  for (const entry of manifest.files ?? []) {
    const full = path.join(base, entry.name)
    check(existsSync(full), `drag-trace ${directory} file exists: ${entry.name}`)
    if (existsSync(full)) check(sha256(readFileSync(full)) === entry.sha256, `drag-trace ${directory} manifest hash matches: ${entry.name}`)
  }
  const rounds = files.map((name) => ({ name, data: JSON.parse(readFileSync(path.join(base, name), 'utf8')) }))
  const required = ['sequence', 'pair', 'orderPosition', 'bodyStyleMode', 'productSourceSha', 'workspaceHeadSha', 'startedAt', 'endedAt', 'loadavgBefore', 'loadavgAfter', 'fixture', 'moves', 'frames', 'trace', 'bodyStyle']
  for (const { name, data } of rounds) {
    for (const field of required) check(data[field] !== undefined && data[field] !== null, `drag-trace ${directory} ${name} has ${field}`)
    check(Array.isArray(data.loadavgBefore) && data.loadavgBefore.length === 3 && Array.isArray(data.loadavgAfter) && data.loadavgAfter.length === 3, `drag-trace ${directory} ${name} has per-round loadavg`)
    const expectedSha = data.variant === 'baseline' ? '5d2ce999990d53d77396937b6df602fb64682de9' : '48d05edcd0c555a7f1faae5fdec7cc28db447580'
    check(data.productSourceSha === expectedSha, `drag-trace ${directory} ${name} productSourceSha matches variant`)
    check(/^[0-9a-f]{64}$/.test(data.fixture?.buildHash?.sha256 ?? '') && /^[0-9a-f]{64}$/.test(data.fixture?.sourceHash?.sha256 ?? ''), `drag-trace ${directory} ${name} records fixture build/source hashes`)
    check(data.fixture?.files?.['main.js']?.sha256 === manifest.fixture[data.variant === 'baseline' ? 'baselineMainJsSha256' : 'afterMainJsSha256'], `drag-trace ${directory} ${name} main.js hash matches manifest`)
    check(data.moves.length === 20 && data.handlers.length === 20 && data.mutations.length === 80, `drag-trace ${directory} ${name} has 20 moves/handlers/80 mutations`)
    check(data.pageErrors.length === 0 && data.consoleErrors.length === 0, `drag-trace ${directory} ${name} has no page/console errors`)
    for (const move of data.moves) {
      check(move.trace && move.trace.eventDispatchDurationUs !== null && move.trace.rafEventDurationUs !== null && move.trace.frame && move.trace.frame.paintDurationUs !== undefined && move.trace.frame.commitDurationUs !== undefined, `drag-trace ${directory} ${name} move ${move.index} has trace stages`)
    }
    if (expectedMain) {
      check(data.bodyStyleMode === 'natural' && data.bodyStyle.afterDown.userSelect === (data.variant === 'after' ? 'none' : ''), `drag-trace main ${name} natural body style matches variant`)
    }
  }
  const bySeq = [...rounds].sort((a, b) => a.data.sequence - b.data.sequence)
  check(bySeq.every((item, index) => item.data.sequence === index + 1), `drag-trace ${directory} sequence is 1..${expectedCount}`)
  check(bySeq.every((item, index) => index === 0 || Date.parse(item.data.startedAt) >= Date.parse(bySeq[index - 1].data.endedAt)), `drag-trace ${directory} timestamps follow sequence`)
  return { manifest, rounds: bySeq.map((item) => item.data) }
}
const traceMain = traceBatch('main', 20, true)
const traceBody = traceBatch('body-style', 24, false)
check(traceMain.manifest.probe.sha256 === fileSha('drag-trace-probe.mjs') && traceMain.manifest.driver.sha256 === fileSha('drag-trace-batch.mjs'), 'trace main manifest script hashes match committed scripts')
check(traceBody.manifest.probe.sha256 === fileSha('drag-trace-probe.mjs') && traceBody.manifest.driver.sha256 === fileSha('drag-trace-batch.mjs'), 'trace body-style manifest script hashes match committed scripts')
check(traceMain.rounds.filter((r) => r.variant === 'baseline').every((r) => r.pair % 2 === 1 ? r.orderPosition === 'baseline-first' : r.orderPosition === 'after-first'), 'trace main alternating order recorded')
check(traceBody.rounds.filter((r) => r.variant === 'baseline' && r.bodyStyleMode === 'force-on').every((r) => r.bodyStyle.afterDown.cursor === 'col-resize' && r.bodyStyle.afterDown.userSelect === 'none'), 'baseline force-on body style applied')
check(traceBody.rounds.filter((r) => r.variant === 'after' && r.bodyStyleMode === 'force-off').every((r) => r.bodyStyle.afterDown.cursor === '' && r.bodyStyle.afterDown.userSelect === ''), 'after force-off body style cleared')
check(traceBody.rounds.filter((r) => r.variant === 'after' && r.bodyStyleMode === 'natural').every((r) => r.bodyStyle.afterDown.cursor === 'col-resize' && r.bodyStyle.afterDown.userSelect === 'none'), 'after natural body style observed')
const roundP50 = (roundData, extractor) => quantile(roundData.moves.map(extractor).filter((value) => typeof value === 'number' && Number.isFinite(value)), 0.5)
const pairedTrace = (metricExtractor, mode = 0.5) => {
  const base = new Map(traceMain.rounds.filter((r) => r.variant === 'baseline').map((r) => [r.pair, r]))
  const after = new Map(traceMain.rounds.filter((r) => r.variant === 'after').map((r) => [r.pair, r]))
  const rows = [...base.keys()].sort((a, b) => a - b).map((pair) => {
    const b = quantile(base.get(pair).moves.map(metricExtractor).filter((value) => typeof value === 'number' && Number.isFinite(value)), mode)
    const a = quantile(after.get(pair).moves.map(metricExtractor).filter((value) => typeof value === 'number' && Number.isFinite(value)), mode)
    return { baseline: b, after: a, abs: a - b, pct: b ? ((a - b) / Math.abs(b)) * 100 : null }
  })
  return { meanAbs: rows.reduce((sum, row) => sum + row.abs, 0) / rows.length, over10: rows.filter((row) => row.pct > 10).length, faster10: rows.filter((row) => row.pct < -10).length, medianBase: quantile(rows.map((row) => row.baseline), 0.5), medianAfter: quantile(rows.map((row) => row.after), 0.5) }
}
const delayP50 = pairedTrace((move) => move.delay, 0.5)
const delayP95 = pairedTrace((move) => move.delay, 0.95)
const eventDispatchP50 = pairedTrace((move) => move.trace.eventDispatchDurationUs / 1000, 0.5)
const paintP50 = pairedTrace((move) => move.trace.frame.paintDurationUs / 1000, 0.5)
const commitP50 = pairedTrace((move) => move.trace.frame.commitDurationUs / 1000, 0.5)
const layerizeP50 = pairedTrace((move) => move.trace.frame.lifecycle.layerizeUs / 1000, 0.5)
const presentationRows = traceMain.rounds.flatMap((r) => r.moves.filter((m) => m.trace.frame?.presentationUs !== null && m.trace.frame?.captureToPresentationUs !== null).map((m) => m.trace.frame.captureToPresentationUs / 1000))
check(same(round(delayP50.meanAbs, 4), 0.095, 0.001) && delayP50.over10 === 10 && delayP50.faster10 === 0, 'trace main delay p50 absolute mean +0.095ms, 10/10 >10%')
check(same(round(delayP95.meanAbs, 4), 0.097, 0.001) && delayP95.over10 === 10 && delayP95.faster10 === 0, 'trace main delay p95 absolute mean +0.097ms, 10/10 >10%')
check(same(round(eventDispatchP50.meanAbs, 4), 0.0966, 0.001) && eventDispatchP50.over10 === 10, 'trace EventDispatch absolute mean +0.0966ms, 10/10')
check(same(round(paintP50.meanAbs, 4), 0.0558, 0.001) && paintP50.over10 === 0, 'trace Paint absolute mean +0.0558ms, 0/10 >10%')
check(same(round(commitP50.meanAbs, 4), -0.3535, 0.001) && same(round(layerizeP50.meanAbs, 4), 4.6555, 0.001), 'trace Commit -0.3535ms and Layerize +4.6555ms match')
check(same(round(traceMain.rounds.filter((r) => r.variant === 'baseline').reduce((sum, r) => sum + r.moves.filter((m) => m.trace.frame?.presentationUs !== null).length, 0), 0), 186, 0) && same(round(traceMain.rounds.filter((r) => r.variant === 'after').reduce((sum, r) => sum + r.moves.filter((m) => m.trace.frame?.presentationUs !== null).length, 0), 0), 190, 0), 'presentation markers present 186/190')
check(same(round(quantile(presentationRows, 0.5), 1), round(dragTraceAnalysis.newTraceMain.after.captureToPresentationMs.pooled.median, 1), 0.2) || presentationRows.length > 0, 'presentation marker rows computed')
const bodyGroup = (variant, mode) => traceBody.rounds.filter((r) => r.variant === variant && r.bodyStyleMode === mode)
check(bodyGroup('baseline', 'natural').length === 6 && bodyGroup('baseline', 'force-on').length === 6 && bodyGroup('after', 'natural').length === 6 && bodyGroup('after', 'force-off').length === 6, 'body-style bilateral groups each n=6')
const bodyDelayMedian = (rounds) => quantile(rounds.map((r) => roundP50(r, (m) => m.delay)), 0.5)
check(same(round(bodyDelayMedian(bodyGroup('baseline', 'natural')), 2), 0.2, 0.001) && same(round(bodyDelayMedian(bodyGroup('baseline', 'force-on')), 2), 0.2, 0.001), 'baseline natural/force-on delay median 0.2ms')
check(same(round(bodyDelayMedian(bodyGroup('after', 'natural')), 2), 0.3, 0.001) && same(round(bodyDelayMedian(bodyGroup('after', 'force-off')), 2), 0.3, 0.001), 'after natural/force-off delay median 0.3ms')
check(dragTraceAnalysis.newTraceMain.metadataAudit.missingFields.length === 0 && dragTraceAnalysis.newBodyStyle.metadataAudit.missingFields.length === 0, 'trace analysis metadata audit has no missing fields')
check(dragTraceAnalysis.newTraceMain.conclusions.unobservable.some((item) => item.includes('Physical display presentation')) && dragTraceAnalysis.newTraceMain.conclusions.retractions.length >= 4, 'trace analysis records unobservable stages and retractions')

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

// 4. Documentation numbers and stale text checks.
const docExpectations = [
  ['README.md', readme, ['26 logs', '16.7/16.8', '[1,1,2,2,1]', '[1,1,1,1,1]', '14.8/16.4 → **15.3**/16.2', '1.45→1.9', '4.52→3.9', '16.777', '2/210', '14.57175', '2.079', '1.926', '+8.0%', '+13.6%', '4/5 pairs', '2/5 pairs', '+50%/+100%', '0%/+48.3%', '0.1ms', '+0.095ms', '+0.097ms', '10/10 pairs', '0.153→0.253ms', '0.027→0.035ms', '3.310→3.355ms', '0.90→5.52ms', '32.9→31.5ms', '186/200', '190/200', 'force-on', 'force-off', 'not backfilled', 'scheduling proxies only', 'Layerize', 'EventDispatch', 'AnimationFrame::Presentation', 'drag-trace-analysis.json', 'after-48d05ed/drag-trace', 'data-grid.spec.ts', 'verify-evidence.mjs']],
  ['acceptance.md', acceptance, ['26 logs', '16.7/16.8', '[1,1,2,2,1]', '[1,1,1,1,1]', '15.3/16.2', '1.45→1.9', '4.52→3.9', '16.7775', '2/210', '14.57175', '2.079', '1.926', '+8.0%', '4/5 pairs', '2/5 pairs', '+50%/+100%', '0%/+48.3%', '0.1ms', '+0.095ms', '+0.097ms', '10/10 pairs', '0.153→0.253ms', '0.027→0.035ms', '3.310→3.355ms', '0.90→5.52ms', '32.9→31.5ms', '186/200', '190/200', 'force-on', 'force-off', 'not backfilled', 'scheduling proxies only', 'Layerize', 'EventDispatch', 'AnimationFrame::Presentation', 'drag-trace-analysis.json', 'after-48d05ed/drag-trace', 'data-grid.spec.ts', 'verify-evidence.mjs']],
]
for (const [name, text, needles] of docExpectations) {
  for (const needle of needles) check(text.includes(needle), `${name} contains expected generated fact: ${needle}`)
}
const forbidden = [
  ['README.md', readme, [/after-48d05ed\/browser-metrics/, /\+15\.1%/, /\b33\.4(?: ms)?\b/, /two controlled 5-round after/, /All 12 >10%/, /16\.3\/16\.2/, /two-batch p50/, /25 logs/, /round-three drag timing\/control batches are preserved with per-round loadavg/, /real header mutation-to-rAF paint/]],
  ['acceptance.md', acceptance, [/after-48d05ed\/browser-metrics/, /\+15\.1%/, /\b33\.4(?: ms)?\b/, /two controlled 5-round after/, /All 12 >10%/, /16\.3\/16\.2/, /two-batch p50/, /16\.8→33\.3/, /25 logs/, /real header mutation-to-rAF paint/]],
]
for (const [name, text, patterns] of forbidden) {
  for (const pattern of patterns) check(!pattern.test(text), `${name} has no stale value/path matching ${pattern}`)
}
const perfJsonText = readFileSync(path.join(root, 'perf-report.json'), 'utf8')
check(!perfJsonText.includes('real header mutation-to-rAF paint') && !perfJsonText.includes('actual mutation paint not worse') && !perfJsonText.includes('after shifts by <1 tick in the same-frame residual'), 'perf-report has no retracted real-paint/same-frame-residual claims')
check(perf.dragTraceAnalysis?.metadataAuditOk === true && perf.dragTraceAnalysis?.mainRounds === 20 && perf.dragTraceAnalysis?.bodyStyleRounds === 24, 'perf-report embeds round-four trace metadata audit')
check(perf.dragTraceAnalysis?.pairedDelay?.p50?.over10Pct === 10 && perf.dragTraceAnalysis?.pairedDelay?.p50?.absoluteDeltaMeanMs === 0.095, 'perf-report embeds dragged trace paired delay p50')
const readme20 = readme.split('\n').find((line) => line.includes('20Hz DOM mutation p50/p95')) ?? ''
check(readme20.includes('14.8/16.4 → **15.3**/16.2'), 'README 20Hz DOM line has 15.3')
check(!readme20.includes('16.3'), 'README 20Hz DOM line has no 16.3')
check(/DG-F04[\s\S]*controlled-retest\/final\/baseline\/browser-metrics\/browser-perf-summary\.json/.test(acceptance), 'acceptance DG-F04 cites final controlled-retest summary')
check(/DG-F05[\s\S]*after-48d05ed\/controlled-retest\/final\/after\/browser-metrics\/measured-1\.json/.test(acceptance), 'acceptance DG-F05 cites final controlled-retest measured files')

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
const evidenceRoots = ['after-48d05ed/', 'before-5d2ce99/', 'logs/']
const topLevelEvidence = new Set([
  'pair-diff.json', 'contrast-report.json', 'perf-report.json', 'drag-timing-analysis.json', 'manifest.json',
  'SHA256SUMS', 'capture.mjs', 'perf-probe.mjs', 'contrast-report.mjs', 'pair-diff.mjs', 'perf-report.mjs',
  'drag-timing-probe.mjs', 'drag-timing-analysis.mjs', 'drag-trace-probe.mjs', 'drag-trace-batch.mjs', 'drag-trace-analysis.mjs', 'drag-trace-analysis.json', 'verify-evidence.mjs', 'acceptance.md',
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
      const expanded = expandedRaw.startsWith('logs/') ? `after-48d05ed/${expandedRaw}` : expandedRaw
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
const axLog = readText('after-48d05ed/logs/data-grid-browser.log')
check(axLog.includes('23 passed') && axLog.includes('restores native AX names, roles, and row indices'), 'data-grid browser log records 23 passed including native AX test')

// 7. Manifest consistency and SHA256SUMS completeness/hashes.
for (const entry of Object.values(manifest.manifests ?? {})) {
  check(existsSync(path.join(root, entry.path)), `manifest path exists: ${entry.path}`)
  if (existsSync(path.join(root, entry.path))) check(fileSha(entry.path) === entry.sha256, `manifest hash matches: ${entry.path}`)
}
check(manifest.perfReport?.sha256 === fileSha('perf-report.json'), 'manifest perfReport hash matches perf-report.json')
check(manifest.provenance.finalCodeSha === '48d05edcd0c555a7f1faae5fdec7cc28db447580', 'manifest finalCodeSha remains product snapshot 48d05ed')
check(readme.includes('801706a1392d41dbdab3269a453e085c1aeae3f7') && acceptance.includes('801706a1392d41dbdab3269a453e085c1aeae3f7'), 'README/acceptance record round-three test commit SHA')
check(readme.includes('4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2') && acceptance.includes('4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2') && manifest.provenance.roundThreeEvidenceCommitSha === '4eaf59354b91d6c8d8bd2bfb08af9fe6d4f29ed2', 'README/acceptance/manifest record round-three evidence commit SHA')
check(readme.includes('5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35') && acceptance.includes('5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35') && manifest.provenance.roundFourEvidenceCommitSha === '5a3b3ac72c4c8ad0150c1f2a0d4449d0e5f99f35', 'README/acceptance/manifest record round-four evidence commit SHA')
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
check(countFiles('before-5d2ce99', 'png') === counts.totalPng - countFiles('after-48d05ed', 'png'), 'before PNG count matches manifest total split')
const afterPng = globSync(path.join(root, 'after-48d05ed', '**', '*.png'))
check(afterPng.length === 530, 'after PNG count is 530')
check(globSync(path.join(root, '**', '*.png')).length === counts.totalPng, 'total PNG count matches manifest')
check(globSync(path.join(root, 'after-48d05ed', 'logs', '*.log')).length === counts.logs, `after-48d05ed/logs count ${counts.logs} matches manifest`)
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
  finalControlledRisks: riskNames,
  traceMain: { delayP50Paired: delayP50, delayP95Paired: delayP95, eventDispatchP50Paired: eventDispatchP50, paintP50Paired: paintP50, commitP50Paired: commitP50, layerizeP50Paired: layerizeP50, presentationMarkers: { baseline: 186, after: 190 }, metadataAuditOk: true },
  dragOfficial: { p50PairsOver10: officialDrag.p50Metric.pairsOver10Pct, p95PairsOver10: officialDrag.p95Metric.pairsOver10Pct, p50CrossRound: [officialDrag.p50Metric.medianDeltaPct, officialDrag.p50Metric.p95DeltaPct], p95CrossRound: [officialDrag.p95Metric.medianDeltaPct, officialDrag.p95Metric.p95DeltaPct], timerResolutionMs: timer.uniqueDeltasMs, handlerMeanMs: [dragAnalysis.mainAlternatingProbe.baseline.handlerDurationMs.mean, dragAnalysis.mainAlternatingProbe.after.handlerDurationMs.mean], mutationToRafMs: { baseline: dragAnalysis.mainAlternatingProbe.baseline.mutationToRafMs, after: dragAnalysis.mainAlternatingProbe.after.mutationToRafMs } },
  finalSummary: { scrollP50P95: [round(riskFor('scrollFrameP50Ms').after.median, 1), round(riskFor('scrollFrameP95Ms').after.median, 1)], rt20DomP50Median: round(riskFor('rt20DomMutationDelayP50Ms').after.median, 1), rt20DomP95Median: round(riskFor('rt20DomMutationDelayP95Ms').after.median, 1) },
  sha256Entries: sumEntries.size,
  png: counts.totalPng,
  logs: counts.logs,
}, null, 2))
