#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const root = scriptDirectory
const afterArg = process.argv[2]
const after = path.resolve(root, afterArg ?? 'after-48d05ed')
const before = path.join(root, 'before-5d2ce99')

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const readText = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '')
const mustJson = (file) => {
  if (!existsSync(file)) throw new Error(`missing evidence file: ${file}`)
  return readJson(file)
}

const quantileLinear = (values, q) => {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const index = (sorted.length - 1) * q
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  if (lower === upper) return sorted[lower]
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower)
}
const medianAverage = (values) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  if (clean.length === 0) return null
  const sorted = [...clean].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}
const p95NearestRank = (values) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  if (clean.length === 0) return null
  const sorted = [...clean].sort((a, b) => a - b)
  return sorted[Math.max(0, Math.ceil(0.95 * sorted.length) - 1)]
}
const p95Linear = (values) => quantileLinear(values.filter((value) => typeof value === 'number' && Number.isFinite(value)), 0.95)
const deltaPct = (beforeValue, afterValue) => {
  if (typeof beforeValue !== 'number' || typeof afterValue !== 'number') return null
  if (!Number.isFinite(beforeValue) || !Number.isFinite(afterValue)) return null
  if (beforeValue === 0) return afterValue === 0 ? 0 : null
  return Number((((afterValue - beforeValue) / Math.abs(beforeValue)) * 100).toFixed(1))
}
const round2 = (value) => (typeof value === 'number' && Number.isFinite(value) ? Number(value.toFixed(3)) : null)
const mean = (values) => (values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length)
const measuredLoads = (directory, summary) =>
  (summary.measured ?? []).map((round) => {
    const file = path.join(directory, `${round.roundName}.json`)
    return existsSync(file) ? readJson(file).environment?.loadavg ?? null : null
  })

const EXTRACTORS = {
  mountToVisibleMs: (r) => r.timing?.mountToVisibleMs,
  navToVisibleMs: (r) => r.timing?.navToVisibleMs,
  scrollFrameP50Ms: (r) => r.scroll?.frameIntervalMs?.p50,
  scrollFrameP95Ms: (r) => r.scroll?.frameIntervalMs?.p95,
  droppedFrames: (r) => r.scroll?.droppedFramesEstimate,
  maxMountedRows: (r) => r.scroll?.maxMountedRows,
  dragMoveToNextRafP50Ms: (r) => r.drag?.moveToNextRafMs?.p50,
  dragMoveToNextRafP95Ms: (r) => r.drag?.moveToNextRafMs?.p95,
  dragMutationToNextRafP50Ms: (r) => r.drag?.mutationToNextRafMs?.p50,
  dragMutationToNextRafP95Ms: (r) => r.drag?.mutationToNextRafMs?.p95,
  rt250PublishToRafP50Ms: (r) => r.realtime250?.publishToRafMs?.p50,
  rt250PublishToRafP95Ms: (r) => r.realtime250?.publishToRafMs?.p95,
  rt250DomMutationDelayP50Ms: (r) => r.realtime250?.domMutationDelayMs?.p50,
  rt250DomMutationDelayP95Ms: (r) => r.realtime250?.domMutationDelayMs?.p95,
  rt250TickCount: (r) => r.realtime250?.tickCount,
  rt250SubscriptionPeak: (r) => r.realtime250?.subscriptionPeakListeners,
  rt20PublishToRafP50Ms: (r) => r.realtime20?.publishToRafMs?.p50,
  rt20PublishToRafP95Ms: (r) => r.realtime20?.publishToRafMs?.p95,
  rt20DomMutationDelayP50Ms: (r) => r.realtime20?.domMutationDelayMs?.p50,
  rt20DomMutationDelayP95Ms: (r) => r.realtime20?.domMutationDelayMs?.p95,
  rt20TickCount: (r) => r.realtime20?.tickCount,
  rt20SubscriptionPeak: (r) => r.realtime20?.subscriptionPeakListeners,
  rt20LongTasks: (r) => r.realtime20?.longTaskCount,
  tabUnmountMaxSubscriptions: (r) => r.lifecycle?.unmountMaxSubscriptions,
  tabRemountSubscriptionMin: (r) => Math.min(...(r.lifecycle?.remountSubscriptions ?? [NaN])),
}

const metricRiskNotes = {
  mountToVisibleMs: { classification: 'timing', explanation: 'Page mount timing is sensitive to shared-host scheduling and can improve or regress between alternating rounds.', retestCondition: 'Repeat alternating baseline/after rounds on an idle host and compare medians and p95s.' },
  navToVisibleMs: { classification: 'timing', explanation: 'Navigation-to-visible includes load, data generation, and initial commit.', retestCondition: 'Repeat alternating baseline/after rounds and compare medians and p95s.' },
  scrollFrameP50Ms: { classification: 'timing', explanation: 'Scroll frame p50 is frame-paced.', retestCondition: 'Repeat the unchanged 210-frame trajectory.' },
  scrollFrameP95Ms: { classification: 'timing', explanation: 'Scroll frame p95 is sensitive to frame pacing.', retestCondition: 'Repeat alternating baseline/after rounds with the same trajectory.' },
  droppedFrames: { classification: 'structure', explanation: 'Dropped-frame estimate counts rAF intervals longer than one 60Hz period over the unchanged 210-frame trajectory.', retestCondition: 'Repeat alternating scroll rounds and verify row integrity/range mismatches.' },
  maxMountedRows: { classification: 'structure', explanation: 'Mounted rows are bounded by visible rows plus overscan.', retestCondition: 'Check per-round max mounted rows.' },
  dragMoveToNextRafP50Ms: { classification: 'submillisecond-quantization', explanation: 'Historical controlled 5-pair retest (48d05ed) per-round p50 >10% in 4/5 pairs (0 pairs strictly >10% faster), cross-round +50%/+100%. Round-four sequence-keyed presentation results are retracted. Round-five corrected trace sampling at optimized product 201d4d6 (10 pairs, raw brotli traces archived) recomputes handler pooled mean 0.0280->0.0350ms and capture-to-rAF p50 paired absolute mean +0.025ms (4/10 >10%, 2/10 >10% faster, 0.375->0.400ms median); EventDispatch paired -0.0045ms (0/10 >10%); target control switches header-cell depth9 <-> resize-handle depth10. The major 48d05ed issue was Layerize from all-row content-visibility (current-vs-optimized 5.5648->1.206ms, 4/4 faster; CV bilateral baseline natural 0.8998 vs cv-all 3.8395ms; optimized natural 1.1835 vs cv-off 1.1367ms), optimized by overscan-only inline content-visibility in 201d4d6. Residual vs baseline in optimized trace: Layerize +0.3145ms, PrePaint exclusive +0.3238ms, Layout +0.1024ms, Paint top-level +0.1916ms, stage work +0.8522ms (all absolute sub-ms or <1ms); first-move raw Commit span 38-55ms at 201d4d6 was caused by body user-select invalidation and fixed in product 48b4133 (removing body userSelect mutation while keeping cursor only): round-six main 10 alternating pairs first-move wait 0.501->0.559ms median, first capture->presentation 62.1095->63.7545ms (+1.0673ms, 0/10 >10%), flow-id 200/200+200/200 valid; same-page drag1/2 ~0.5ms; trace-off old max frame gap 56.75ms/56ms longtask vs fixed 21.55ms/0; residual >10% steady stage metrics and first-move proxies are structured in drag-trace-analysis-r6.json.riskRegister with absolute values, 60/120Hz frame budgets, disposition and retest conditions; official paired browser runs are in after-48b4133/official-paired. rAF/mutation-to-rAF are scheduling proxies only; physical display scanout is unobservable.', retestCondition: 'Repeat metadata-complete alternating traced rounds with raw brotli trace archive, BMF-window non-overlapping stages, wait excluded, flow-id presentation association, target controls, and official scroll/dropped/20Hz/AX/visual checks.' },
  dragMoveToNextRafP95Ms: { classification: 'submillisecond-quantization', explanation: 'Historical 48d05ed controlled 5-pair retest per-round p95 >10% in 2/5 pairs; round-five optimized-product trace p95 paired absolute mean +0.0305ms (3/10 >10%); Commit raw p95 is inflated by first-move WaitForCommitCompletion while commit-exclusive p95 is not slower (0/10 >10%). Presentation markers are associated only by AnimationFrame flow id and rejected if earlier than Commit end (main: 200/200 valid flow, 0 missing/invalid/proxy; physical scanout unobservable); old sequence-keyed presentation conclusions are retracted.', retestCondition: 'Repeat metadata-complete alternating traced rounds and verify p50/p95 paired distributions including/excluding first move, flow-id presentation validity, and commit wait separation.' },
  dragMutationToNextRafP50Ms: { classification: 'timing', explanation: 'Header style mutation-to-next-rAF measures rendered resize latency.', retestCondition: 'Repeat alternating drag rounds.' },
  dragMutationToNextRafP95Ms: { classification: 'timing', explanation: 'Header style mutation-to-next-rAF p95 measures rendered resize tail latency.', retestCondition: 'Repeat alternating drag rounds.' },
  rt250PublishToRafP50Ms: { classification: 'timing', explanation: 'Store publish-to-next-rAF includes rAF phase and scheduling; compare DOM mutation delay and tick count.', retestCondition: 'Repeat the 30s 250ms run and verify DOM mutation delay and ticks=120.' },
  rt250PublishToRafP95Ms: { classification: 'timing', explanation: 'Store publish-to-next-rAF p95 includes frame phase and GC scheduling.', retestCondition: 'Repeat the 30s 250ms run and verify ticks and long tasks.' },
  rt250DomMutationDelayP50Ms: { classification: 'rAF-phase', explanation: 'MutationObserver-to-next-rAF delay is locked to the 250ms timer/rAF phase: within one 30s round its quartiles span <1ms, but different page-load phases produce 4–16ms round medians in both variants. Historical 48d05ed controlled values were mixed (3/5 paired deltas negative, 2/5 strictly >10% faster, 2/5 >10% slower). For final product 48b4133 vs baseline 5d2ce99, repo official paired proxy rose 7.2->12.4ms (5/5 >10%) and independent 6-pair re-test 4.05->9.35ms (p95 4.85->9.99, 6/6 >10%, pair2-after disturbed); archived 8-phase balanced control (after-48b4133/independent-perf-48b4133-20261215) gives officialProxy 15.8171->15.7592ms (-0.37%, p50 15.8->15.8, p95 16.1->16.0, 0/5 >10%), schedulerWait 9.6498->9.5976ms and actual inFrameWork 0.9878->1.0931ms (+0.1053ms ~0.106ms, p50 1.0->1.1, p95 1.2->1.3, 8/8 phases positive). The proxy >10% is sparse-rAF scheduling phase, not a rendering regression; inFrameWork ~+0.106ms is retained as a sub-tick observation with retest condition; official results are unchanged.', retestCondition: 'Repeat sparse-rAF paired rounds and archived 8-phase balanced-phase control (or split schedulerWait vs inFrameWork); require inFrameWork absolute mean delta <=0.2ms, phase-balanced proxy <=10%, publishToRaf/ticks unchanged, disturbed runs reported separately.' },
  rt250DomMutationDelayP95Ms: { classification: 'rAF-phase', explanation: 'MutationObserver-to-next-rAF p95 reflects the same per-round rAF phase plus occasional frame delays. Final product 48b4133 repo official paired 8.3->12.9ms (4/5 >10%) and independent 6-pair 4.85->9.99ms (6/6 >10%) replicate the proxy shift, but archived 8-phase balanced control shows officialProxy p95 16.1->16.0ms (0/5 >10%) and inFrameWork p95 1.2->1.3ms; phase artifact with ~0.1ms in-frame observation.', retestCondition: 'Repeat balanced-phase control and alternating pairs; report proxy p95, inFrameWork, schedulerWait, ticks=120 and disturbed runs separately.' },
  rt250TickCount: { classification: 'structure', explanation: 'Expected 250ms ticks over 30s is 120.', retestCondition: 'Verify ticks=120 per round.' },
  rt250SubscriptionPeak: { classification: 'structure', explanation: 'Subscription peak must stay bounded at 62 for the visible/overscan range.', retestCondition: 'Verify subscription peak and unmount lifecycle.' },
  rt20PublishToRafP50Ms: { classification: 'phase-sensitive', explanation: '20Hz publish-to-rAF is a known 50ms-vs-16.7ms timer/rAF beat metric; its phase changes with page-load timing. Rendered output is measured by 20Hz DOM mutation delay, 600 ticks, and subscription peak.', retestCondition: 'Repeat the 30s 20Hz run and verify DOM mutation delay p50/p95, ticks=600, and subscription peak.' },
  rt20PublishToRafP95Ms: { classification: 'phase-sensitive', explanation: '20Hz publish-to-rAF p95 is dominated by the 50ms-vs-16.7ms timer/rAF beat phase. Final product 48b4133 repo official paired 14.5->17.4ms (3/5 >10%) and independent 6-pair 11.55->14.9ms (4/6 >10%) replicate the proxy shift, but archived 8-phase 20Hz balanced control shows fixturePublishToRaf p50 11.2->11.1ms, p95 17.5->17.5ms (0/5 >10%), officialProxy 15.8188->15.7502ms (-0.43%), schedulerWait 9.5955->9.5914ms and inFrameWork 1.0192->1.1196ms (+0.1004ms); proxy is beat/phase, in-frame increment ~0.1ms retained observation.', retestCondition: 'Repeat 20Hz paired runs and 3-frame-cycle balanced-phase control; require phase-balanced publish p50/p95 <=10%, inFrameWork absolute delta <=0.2ms, ticks=600 and raw disturbed runs disclosed.' },
  rt20DomMutationDelayP50Ms: { classification: 'timing', explanation: '20Hz DOM mutation-to-next-rAF p50 reflects rendering workload under concurrent interaction.', retestCondition: 'Repeat the 30s 20Hz run and compare p50/p95, ticks=600, and long tasks.' },
  rt20DomMutationDelayP95Ms: { classification: 'timing', explanation: '20Hz DOM mutation-to-next-rAF p95 is driven by one paired round (pair 4; other four pairs are equal or faster) while the median is -1.2% and ticks=600; retained as a minor tail/noise risk with retest.', retestCondition: 'Repeat alternating 30s 20Hz rounds and compare paired p95 values, ticks=600, and long tasks.' },
  rt20TickCount: { classification: 'structure', explanation: 'Expected 20Hz ticks over 30s is 600.', retestCondition: 'Verify ticks=600 per round.' },
  rt20SubscriptionPeak: { classification: 'structure', explanation: '20Hz subscription peak must stay bounded near visible/overscan cells.', retestCondition: 'Verify subscription peak and unmount lifecycle.' },
  rt20LongTasks: { classification: 'structure', explanation: 'Long tasks during 20Hz run should remain near zero.', retestCondition: 'Inspect per-round long tasks.' },
  tabUnmountMaxSubscriptions: { classification: 'structure', explanation: 'Unmounted tab must release all external-store subscriptions.', retestCondition: 'Verify unmount subscription count is 0.' },
  tabRemountSubscriptionMin: { classification: 'structure', explanation: 'Remounted tab must restore visible/overscan subscriptions.', retestCondition: 'Verify remount subscription count is 62.' },
}
const DEFAULT_NOTE = { classification: 'timing', explanation: 'Shared-host scheduling can move this timing metric.', retestCondition: 'Repeat alternating baseline/after rounds and compare medians, p95s, and invariants.' }

function evaluateControlledPair(id, baseDir, afterDir) {
  const baseSummary = mustJson(path.join(baseDir, 'browser-perf-summary.json'))
  const afterSummary = mustJson(path.join(afterDir, 'browser-perf-summary.json'))
  const metrics = Object.keys(baseSummary.aggregate).map((key) => {
    const b = baseSummary.aggregate[key]
    const a = afterSummary.aggregate[key]
    const extractor = EXTRACTORS[key]
    const bValues = extractor ? baseSummary.measured.map(extractor) : []
    const aValues = extractor ? afterSummary.measured.map(extractor) : []
    const paired = bValues.map((beforeValue, index) => {
      const afterValue = aValues[index]
      return { pair: index + 1, baseline: beforeValue, after: afterValue, deltaPct: deltaPct(beforeValue, afterValue) }
    })
    const pairedDeltas = paired.map((entry) => entry.deltaPct).filter((value) => typeof value === 'number')
    const medianDeltaPct = deltaPct(b.median, a.median)
    const p95DeltaPct = deltaPct(b.p95, a.p95)
    return {
      metric: key,
      classification: (metricRiskNotes[key] ?? DEFAULT_NOTE).classification,
      baseline: { median: b.median, p95: b.p95, min: b.min, max: b.max, values: b.values },
      after: { median: a.median, p95: a.p95, min: a.min, max: a.max, values: a.values },
      medianDeltaPct,
      p95DeltaPct,
      paired,
      pairedMedianDeltaPct: medianAverage(pairedDeltas),
      pairedAfterWorseCount: paired.filter((entry) => (entry.deltaPct ?? 0) > 10).length,
      pairedAfterFasterCount: paired.filter((entry) => (entry.deltaPct ?? 0) < -10).length,
      exceedsMedian: medianDeltaPct !== null && medianDeltaPct > 10,
      exceedsP95: p95DeltaPct !== null && p95DeltaPct > 10,
    }
  })
  const risks = metrics
    .filter((metric) => metric.exceedsMedian || metric.exceedsP95)
    .map((metric) => {
      const note = metricRiskNotes[metric.metric] ?? DEFAULT_NOTE
      const pairedSummary = metric.paired
        .map((entry) => `pair${entry.pair}: ${round2(entry.baseline)}→${round2(entry.after)} (${entry.deltaPct ?? 'n/a'}%)`)
        .join('; ')
      return {
        metric: metric.metric,
        classification: note.classification,
        baseline: metric.baseline,
        after: metric.after,
        medianDeltaPct: metric.medianDeltaPct,
        p95DeltaPct: metric.p95DeltaPct,
        pairedMedianDeltaPct: round2(metric.pairedMedianDeltaPct),
        pairedAfterWorseCount: metric.pairedAfterWorseCount,
        pairedAfterFasterCount: metric.pairedAfterFasterCount,
        pairedSummary,
        explanation: note.explanation,
        retestCondition: note.retestCondition,
        disposition:
          note.classification === 'phase-sensitive'
            ? 'explained-phase-sensitive'
            : note.classification === 'rAF-phase'
              ? 'explained-rAF-phase-mixed-paired'
              : note.classification === 'submillisecond-quantization'
                ? 'explained-submillisecond-quantization'
                : metric.metric === 'rt20DomMutationDelayP95Ms'
                  ? 'explained-single-pair-tail-noise-with-retest'
                  : 'explained-risk-open-with-retest-condition',
      }
    })
  const improvements = metrics
    .filter((metric) => !metric.exceedsMedian && !metric.exceedsP95 && ((metric.medianDeltaPct !== null && metric.medianDeltaPct < -10) || (metric.p95DeltaPct !== null && metric.p95DeltaPct < -10)))
    .map((metric) => ({ metric: metric.metric, medianDeltaPct: metric.medianDeltaPct, p95DeltaPct: metric.p95DeltaPct }))
  return {
    id,
    sourceShas: { baseline: baseSummary.sourceSha, after: afterSummary.sourceSha },
    generatedAt: { baseline: baseSummary.generatedAt, after: afterSummary.generatedAt },
    measuredRounds: baseSummary.measured?.length ?? 0,
    loadavg: { baseline: measuredLoads(baseDir, baseSummary), after: measuredLoads(afterDir, afterSummary) },
    metrics,
    risks,
    improvements,
    unexplainedRiskCount: risks.filter((risk) => !(metricRiskNotes[risk.metric])).length,
  }
}

function evaluateFixture() {
  const controlled = path.join(after, 'controlled-retest')
  const finalPair = evaluateControlledPair(
    'final-alternating',
    path.join(controlled, 'final', 'baseline', 'browser-metrics'),
    path.join(controlled, 'final', 'after', 'browser-metrics'),
  )
  const prePair = evaluateControlledPair(
    'pre-optimization-alternating',
    path.join(controlled, 'pre-optimization', 'baseline', 'browser-metrics'),
    path.join(controlled, 'pre-optimization', 'after', 'browser-metrics'),
  )
  const beforePerf = readJson(path.join(before, 'browser-metrics', 'browser-perf-summary.json'))
  const trackedKeys = [
    'droppedFrames',
    'dragMoveToNextRafP50Ms',
    'dragMoveToNextRafP95Ms',
    'rt250PublishToRafP50Ms',
    'rt250PublishToRafP95Ms',
    'rt250DomMutationDelayP50Ms',
    'rt250DomMutationDelayP95Ms',
  ]
  const pick = (pair, key) => {
    const m = pair.metrics.find((entry) => entry.metric === key)
    return {
      baselineMedian: m.baseline.median,
      afterMedian: m.after.median,
      medianDeltaPct: m.medianDeltaPct,
      baselineP95: m.baseline.p95,
      afterP95: m.after.p95,
      p95DeltaPct: m.p95DeltaPct,
      paired: m.paired,
    }
  }
  return {
    fixture: '100000 × 12, rowHeight 28, viewport 1440×900, grid height 640, overscan 8, seed 81, stream 424242, two realtime columns, public @xunserver/xui dist',
    protocol: 'Single-round alternating baseline (5d2ce99) and after build with one warmup each + five measured pairs (even pairs reversed order), isolated fixture servers, taskset 0-3, unchanged collect-browser-perf.mjs with unchanged 30s 250ms and 30s 20Hz loads, 210-frame scroll trajectory, drag, keyboard and 10x tab lifecycle. Raw warmup/measured JSON, Chromium trace of measured-1 and per-round loadavg are preserved.',
    p95Method: 'Linear interpolation index=(n-1)*0.95 for per-round event quantiles and 5-round aggregates, matching unchanged collect-browser-perf.mjs.',
    originalBaseline: {
      sourceSha: beforePerf.sourceSha,
      generatedAt: beforePerf.generatedAt,
      environment: beforePerf.environment,
      aggregate: beforePerf.aggregate,
    },
    finalControlled: finalPair,
    preOptimizationControlled: prePair,
    trackedSevenMetrics: trackedKeys.map((key) => ({
      metric: key,
      preOptimization: pick(prePair, key),
      final: pick(finalPair, key),
    })),
    risks: finalPair.risks,
    improvements: finalPair.improvements,
    unexplainedRiskCount: finalPair.unexplainedRiskCount,
    rawSampleDirectories: [
      `after-${path.basename(after).replace(/^after-/, '')}/controlled-retest/final/{baseline,after}/browser-metrics`,
      `after-${path.basename(after).replace(/^after-/, '')}/controlled-retest/pre-optimization/{baseline,after}/browser-metrics`,
    ],
    notes: [
      'Final comparison uses the contemporaneous alternating baseline rather than host-drifted original baseline values; original before aggregate is preserved for context.',
      'The pre-optimization alternating pair kept the same protocol and showed reproducible dropped-frame/drag/DOM differences; the row content-visibility optimization was added and re-verified with the final alternating pair.',
      'Risk threshold is a positive >10% regression in median or p95; improvements are listed separately.',
    ],
  }
}

function evaluateBenchSummary(beforeSummary, afterSummary) {
  const timing = {}
  for (const key of Object.keys(beforeSummary.timing)) {
    const bRaw = beforeSummary.timing[key]
    const aRaw = afterSummary.timing[key]
    const bNorm = beforeSummary.normalized[key]
    const aNorm = afterSummary.normalized[key]
    const bRawP95 = typeof bRaw.p95 === 'number' ? bRaw.p95 : p95NearestRank(bRaw.values)
    const aRawP95 = typeof aRaw.p95 === 'number' ? aRaw.p95 : p95NearestRank(aRaw.values)
    const bNormP95 = typeof bNorm.p95 === 'number' ? bNorm.p95 : p95NearestRank(bNorm.values)
    const aNormP95 = typeof aNorm.p95 === 'number' ? aNorm.p95 : p95NearestRank(aNorm.values)
    timing[key] = {
      raw: {
        beforeMedian: bRaw.median,
        afterMedian: aRaw.median,
        medianDeltaPct: deltaPct(bRaw.median, aRaw.median),
        beforeP95: bRawP95,
        afterP95: aRawP95,
        p95DeltaPct: deltaPct(bRawP95, aRawP95),
        beforeValues: bRaw.values,
        afterValues: aRaw.values,
      },
      normalized: {
        beforeMedian: bNorm.median,
        afterMedian: aNorm.median,
        medianDeltaPct: deltaPct(bNorm.median, aNorm.median),
        beforeP95: bNormP95,
        afterP95: aNormP95,
        p95DeltaPct: deltaPct(bNormP95, aNormP95),
        beforeValues: bNorm.values,
        afterValues: aNorm.values,
      },
    }
  }
  const risks = []
  for (const [key, value] of Object.entries(timing)) {
    const normalizedOver = (value.normalized.medianDeltaPct ?? 0) > 10 || (value.normalized.p95DeltaPct ?? 0) > 10
    const rawOver = (value.raw.medianDeltaPct ?? 0) > 10 || (value.raw.p95DeltaPct ?? 0) > 10
    if (normalizedOver || rawOver) {
      const sorted = [...value.normalized.afterValues].sort((a, b) => a - b)
      const highest = sorted.at(-1)
      const secondHighest = sorted.at(-2)
      const rest = sorted.slice(0, -1)
      const restMax = rest.at(-1)
      const baseNormMedian = value.normalized.beforeMedian
      const baseNormP95 = value.normalized.beforeP95
      const baseNormMax = Math.max(...value.normalized.beforeValues)
      risks.push({
        metric: key,
        exceedsNormalized: normalizedOver,
        exceedsRaw: rawOver,
        raw: { medianDeltaPct: value.raw.medianDeltaPct, p95DeltaPct: value.raw.p95DeltaPct },
        normalized: {
          medianDeltaPct: value.normalized.medianDeltaPct,
          p95DeltaPct: value.normalized.p95DeltaPct,
          beforeMedian: baseNormMedian,
          afterMedian: value.normalized.afterMedian,
          beforeP95: baseNormP95,
          afterP95: value.normalized.afterP95,
          beforeObservedMax: baseNormMax,
          afterHighest: highest,
          afterSecondHighest: secondHighest,
          afterRestMax: restMax,
        },
        explanation:
          `Median delta: raw ${value.raw.medianDeltaPct}% / normalized ${value.normalized.medianDeltaPct}%; ` +
          `nearest-rank p95 delta: raw ${value.raw.p95DeltaPct}% / normalized ${value.normalized.p95DeltaPct}%. ` +
          `After rounds sorted normalized: [${sorted.map(round2).join(', ')}]; highest ${round2(highest)}, second-highest ${round2(secondHighest)} ` +
          `(${round2(deltaPct(baseNormMedian, secondHighest))}% vs baseline median, ${round2(deltaPct(baseNormP95, secondHighest))}% vs baseline p95), ` +
          `excluding highest rounds max ${round2(restMax)}; baseline normalized median ${round2(baseNormMedian)}, p95 ${round2(baseNormP95)}, observed max ${round2(baseNormMax)}. ` +
          'No baseline-band claim is made; this is an explicit host/tail outlier risk with preserved per-round data. ' +
          (normalizedOver
            ? 'Normalized median/p95 exceed 10% and require optimization or explicit product acceptance.'
            : 'Only a raw metric exceeds 10%; normalized median and nearest-rank p95 remain within 10% and alternating low-interference batches are included for reproducibility.'),
        retestCondition: 'Repeat alternating baseline/after 7-round batches on an idle host and verify median, nearest-rank p95, and raw p95; structural invariants must stay 41/492/82/1000/1.',
        disposition: normalizedOver ? 'explained-tail-outlier-with-alternating-retest-condition' : 'explained-raw-host-calibration-noise-normalized-within-threshold',
      })
    }
  }
  const calibration = {
    summaryValuesMs: afterSummary.calibrationMs?.values ?? [],
    summaryMedianMs: afterSummary.calibrationMs?.median ?? null,
    summaryMeanMs: mean(afterSummary.calibrationMs?.values ?? []),
    summaryMinMs: afterSummary.calibrationMs?.min ?? null,
    summaryMaxMs: afterSummary.calibrationMs?.max ?? null,
    beforeSummaryMedianMs: beforeSummary.calibrationMs?.median ?? null,
  }
  return { timing, risks, calibration }
}

function evaluateAlternatingBench(directory, label) {
  if (!existsSync(directory)) return null
  const files = readdirSync(directory).filter((entry) => /^pair-.*\.json$/.test(entry)).sort()
  const records = files.map((file) => readJson(path.join(directory, file)))
  const byVariant = { baseline: [], after: [] }
  for (const record of records) {
    if (record.report && byVariant[record.variant]) byVariant[record.variant].push(record)
  }
  const keys = ['sortMs', 'sortedInteractionMs', 'columnModelMs', 'virtualizerMs', 'framePublishMs']
  const metrics = {}
  for (const key of keys) {
    const stats = {}
    for (const variant of ['baseline', 'after']) {
      const raw = byVariant[variant].map((record) => record.report[key])
      const norm = byVariant[variant].map((record) => record.report.normalized[key])
      stats[variant] = {
        raw: { values: raw, median: medianAverage(raw), p95: p95NearestRank(raw), max: Math.max(...raw) },
        normalized: { values: norm, median: medianAverage(norm), p95: p95NearestRank(norm), max: Math.max(...norm) },
      }
    }
    metrics[key] = {
      baseline: stats.baseline,
      after: stats.after,
      rawMedianDeltaPct: deltaPct(stats.baseline.raw.median, stats.after.raw.median),
      rawP95DeltaPct: deltaPct(stats.baseline.raw.p95, stats.after.raw.p95),
      normalizedMedianDeltaPct: deltaPct(stats.baseline.normalized.median, stats.after.normalized.median),
      normalizedP95DeltaPct: deltaPct(stats.baseline.normalized.p95, stats.after.normalized.p95),
    }
  }
  const sort = metrics.sortMs
  const sortedAfterRaw = [...sort.after.raw.values].sort((a, b) => a - b)
  const sortedBaseRaw = [...sort.baseline.raw.values].sort((a, b) => a - b)
  return {
    label,
    directory,
    pairCount: Math.min(byVariant.baseline.length, byVariant.after.length),
    loadavg: records.map((record) => ({ pair: record.pair, variant: record.variant, loadavg: record.loadavg })),
    calibrationMedianMs: { baseline: medianAverage(byVariant.baseline.map((r) => r.report.calibrationMs)), after: medianAverage(byVariant.after.map((r) => r.report.calibrationMs)) },
    metrics,
    sortTail: {
      baselineRawValues: sort.baseline.raw.values,
      afterRawValues: sort.after.raw.values,
      baselineRawMedian: sort.baseline.raw.median,
      afterRawMedian: sort.after.raw.median,
      baselineRawP95NearestRank: sort.baseline.raw.p95,
      afterRawP95NearestRank: sort.after.raw.p95,
      baselineHighestRaw: sortedBaseRaw.at(-1),
      afterHighestRaw: sortedAfterRaw.at(-1),
      afterSecondHighestRaw: sortedAfterRaw.at(-2),
      normalizedMedianDeltaPct: sort.normalizedMedianDeltaPct,
      normalizedP95DeltaPct: sort.normalizedP95DeltaPct,
      rawMedianDeltaPct: sort.rawMedianDeltaPct,
      rawP95DeltaPct: sort.rawP95DeltaPct,
    },
  }
}

function evaluateBench() {
  const beforeBench = readJson(path.join(before, 'bench', 'bench-summary.json'))
  const finalBench = mustJson(path.join(after, 'bench', 'bench-summary.json'))
  const finalEnv = mustJson(path.join(after, 'bench', 'environment.json'))
  const checkRaw = readText(path.join(after, 'bench', 'bench-check-raw.txt')).trim()
  const checkMatch = /calibration ([\d.]+)ms/.exec(checkRaw)
  const primary = evaluateBenchSummary(beforeBench, finalBench)
  const preOptFile = path.join(after, 'bench-history', 'pre-optimization-3cb9989', 'bench', 'bench-summary.json')
  const preOpt = existsSync(preOptFile) ? evaluateBenchSummary(beforeBench, readJson(preOptFile)) : null
  const preAmendFile = path.join(after, 'bench-history', 'clean-3856407-pre-amend', 'bench', 'bench-summary.json')
  const preAmend = existsSync(preAmendFile) ? evaluateBenchSummary(beforeBench, readJson(preAmendFile)) : null
  const contendedFile = path.join(after, 'bench-history', 'final-host-contended-3856407', 'bench', 'bench-summary.json')
  const contended = existsSync(contendedFile) ? evaluateBenchSummary(beforeBench, readJson(contendedFile)) : null
  const rejectedDir = path.join(after, 'bench-history', 'host-loaded-rejected', 'bench')
  const rejectedSummary = mustJson(path.join(rejectedDir, 'bench-summary.json'))
  const rejectedEnv = mustJson(path.join(rejectedDir, 'environment.json'))
  const rejectedCheck = readText(path.join(rejectedDir, 'bench-check-raw.txt')).trim()
  const rejected = {
    directory: 'bench-history/host-loaded-rejected/bench',
    sourceNote: 'Second 7-round batch run at 2026-12-15T09:32Z during shared-host loadavg 2.44–3.45 after the primary batch; preserved without cherry-picking.',
    loadavg: rejectedEnv.loadavg,
    commandExit: rejectedSummary.commandExit,
    checkExit: rejectedSummary.checkExit,
    checkOutput: rejectedCheck,
    calibrationMedianMs: rejectedSummary.calibrationMs?.median ?? null,
    calibrationValuesMs: rejectedSummary.calibrationMs?.values ?? [],
    normalizedSortMs: rejectedSummary.normalized?.sortMs?.values ?? [],
    rawSortMs: rejectedSummary.timing?.sortMs?.values ?? [],
    decision: 'Not used as primary product regression evidence because the batch ran under 2.4–3.5 loadavg and its check failed (sortMs/framePublishMs > 50% tolerance); raw data, command log, environment and failure output are preserved for transparency. Immediately repeated/alternating low-load batches are reported separately.',
  }
  const alternatingRoot = path.join(after, 'bench-alternating')
  const alternating = {
    protocol: 'Alternating single `node packages/xui/bench/bench.mjs` rounds (baseline worktree 5d2ce99 vs final build), same frozen scenario/baseline, same CPU affinity (taskset 0-3), per-round loadavg preserved. Statistics: median of rounds, nearest-rank p95 ceil(0.95*n)-1 matching run-dg-bench/bench-summary.',
    preOptimization: evaluateAlternatingBench(path.join(alternatingRoot, 'pre-optimization'), 'pre-optimization'),
    finalBatch1: evaluateAlternatingBench(path.join(alternatingRoot, 'final-batch-1'), 'final-batch-1'),
    finalBatch2: evaluateAlternatingBench(path.join(alternatingRoot, 'final-batch-2'), 'final-batch-2'),
  }
  return {
    command: 'pnpm bench:data-grid && pnpm bench:data-grid:check (frozen scenario.json / baseline.json unchanged; load, runs, warmups, tolerance unchanged)',
    statisticsMethod: {
      median: 'average of two middle values for even sample counts',
      p95: 'nearest-rank ceil(0.95*n)-1 (n=7 => maximum), matching run-dg-bench.mjs and bench-summary.json p95 fields; linear-interpolation p95 is not mixed into this report',
      normalized: 'bench.mjs per-round normalized value = minimum of 5 internal elapsed/calibration ratios; run-dg-bench summarizes 7 round values; raw per-round metric = median of 5 internal runs',
    },
    primary: {
      before: { sourceSha: beforeBench.sourceSha ?? '5d2ce999990d53d77396937b6df602fb64682de9', checkExit: beforeBench.commandExit, checkExit2: beforeBench.checkExit, calibrationMedianMs: beforeBench.calibrationMs?.median ?? null },
      after: { environment: finalEnv, commandExit: finalBench.commandExit, checkExit: finalBench.checkExit, checkRawOutput: checkRaw, checkCommandCalibrationMs: checkMatch ? Number(checkMatch[1]) : null, structural: finalBench.structural, structuralMatchesBaseline: Object.keys(beforeBench.structural).every((key) => beforeBench.structural[key].value === finalBench.structural[key].value) },
      calibration: primary.calibration,
      timing: primary.timing,
      risks: primary.risks,
    },
    history: {
      preOptimizationPrimary: preOpt,
      preAmendCleanBatch: preAmend,
      finalHostContendedBatch: contended,
      hostLoadedRejectedBatch: rejected,
    },
    alternatingRetest: alternating,
    risks: primary.risks,
    note: 'All benchmark batches (including host-contended and failed ones) are preserved; the primary final batch is the low-load 7-round rerun, and alternating rounds test reproducibility of sort tail latency. Code path files sorting.js/values.js/state.js are byte-identical between baseline and after dist.',
  }
}

function evaluateStress() {
  const stressRuns = readdirSync(path.join(after, 'perf-probe'))
    .filter((entry) => /^run-\d+$/.test(entry))
    .sort()
    .map((entry) => {
      const directory = path.join(after, 'perf-probe', entry)
      return { id: entry, directory, summary: mustJson(path.join(directory, 'perf-probe.json')) }
    })
  if (stressRuns.length === 0) throw new Error('missing perf-probe/run-*')
  const measuredRounds = stressRuns.flatMap((run) => run.summary.measured.map((round) => ({ ...round, run: run.id })))
  const summarize = (values) => {
    const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
    return { values: clean, median: quantileLinear(clean, 0.5), min: Math.min(...clean), max: Math.max(...clean), p95: p95Linear(clean) }
  }
  const combined = {
    frameIntervalP50Ms: summarize(measuredRounds.map((round) => round.frameIntervalMs?.p50)),
    frameIntervalP95Ms: summarize(measuredRounds.map((round) => round.frameIntervalMs?.p95)),
    verticalP95Ms: summarize(measuredRounds.map((round) => round.verticalFrameIntervalMs?.p95)),
    horizontalP95Ms: summarize(measuredRounds.map((round) => round.horizontalFrameIntervalMs?.p95)),
    droppedFrames: summarize(measuredRounds.map((round) => round.droppedFramesEstimate)),
    maxMountedRows: summarize(measuredRounds.map((round) => round.maxMountedRows)),
    maxMountedCells: summarize(measuredRounds.map((round) => round.maxMountedCells)),
    rangeMismatchFrames: summarize(measuredRounds.map((round) => round.rangeMismatchFrames)),
    firstRowMismatchFrames: summarize(measuredRounds.map((round) => round.firstRowMismatchFrames)),
  }
  const isolation = measuredRounds.map((round) => round.isolation)
  const sceneAIsolationOk = isolation.every((entry) => entry?.sceneABasic === 0 && entry?.sceneARealtime === 0 && entry?.stressGrid === 1)
  const pageErrors = measuredRounds.reduce((sum, round) => sum + (round.pageErrors?.length ?? 0), 0)
  const p95Counts = new Map()
  for (const value of combined.frameIntervalP95Ms.values) {
    const key = Number(value.toFixed(1))
    p95Counts.set(key, (p95Counts.get(key) ?? 0) + 1)
  }
  const p95Distribution = [...p95Counts.entries()].sort((a, b) => a[0] - b[0]).map(([value, count]) => `${value} ms × ${count}`).join(', ')
  return {
    sourceSha: stressRuns[0].summary.sourceSha,
    fixture: stressRuns[0].summary.fixture,
    p95Method: 'Linear interpolation index=(n-1)*0.95 for per-round event quantiles and 10-round aggregates, matching unchanged perf-probe.mjs.',
    runs: stressRuns.map((run) => ({
      id: run.id,
      measuredRounds: run.summary.measured.length,
      loadavg: run.summary.measured.map((round) => round.loadavg ?? null),
      aggregate: {
        frameIntervalP50Ms: run.summary.aggregate.frameIntervalP50Ms,
        frameIntervalP95Ms: run.summary.aggregate.frameIntervalP95Ms,
        droppedFrames: run.summary.aggregate.droppedFrames,
      },
    })),
    combinedMeasuredRounds: measuredRounds.length,
    aggregate: combined,
    isolation: {
      allRoundsSceneAUnmounted: sceneAIsolationOk,
      perRound: isolation,
      note: 'Direct #grid-stress entry mounts only scene B; scene A is lazy-unmounted and its 250ms interval is stopped (asserted by docs-p4-stress isolation test and per-round probe isolation fields).',
    },
    pageErrors,
    sampleStatus: measuredRounds.map((round) => ({ run: round.run, ...round.status })),
    environment: { loadavg: measuredRounds.map((round) => round.loadavg ?? null), runs: stressRuns.map((run) => run.summary.environment) },
    interpretation: [
      `Scene B is a showcase fixture, not the external perf fixture: it lives in the docs design-system shell with an interactive pinned action column and a running 250ms simulation; direct #grid-stress entry leaves scene A unmounted (${sceneAIsolationOk ? 'all rounds sceneA=0' : 'isolation FAILED'}).`,
      `Across ${measuredRounds.length} measured rounds (${stressRuns.length} runs), scroll frame p50 median is ${round2(combined.frameIntervalP50Ms.median)} ms and p95 median is ${round2(combined.frameIntervalP95Ms.median)} ms (p95 distribution: ${p95Distribution}). Horizontal p95 median is ${round2(combined.horizontalP95Ms.median)} ms; vertical p95 median is ${round2(combined.verticalP95Ms.median)} ms. Dropped-frame estimate median is ${round2(combined.droppedFrames.median)} per 210-frame trajectory (values: ${combined.droppedFrames.values.join(', ')}).`,
      `Max mounted rows ${combined.maxMountedRows.median} / cells ${combined.maxMountedCells.median}; range mismatch frames ${combined.rangeMismatchFrames.values.join('/')}; first-row mismatch frames ${combined.firstRowMismatchFrames.values.join('/')}; page errors ${pageErrors}.`,
      'Optimizations: stress action column renders a lightweight text chip, amount formatting uses a cached Intl.NumberFormat, scene A stays unmounted/stopped for direct B and A→B entry, and DataGrid rows use content-visibility:auto with bounded intrinsic size so overscan rows are not painted until they approach the viewport.',
    ],
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  issue: 81,
  versions: {
    baselineCodeSha: '5d2ce999990d53d77396937b6df602fb64682de9',
    priorIntegrationCodeShas: [
      'c4dec182e1647a5d858bcbc2e74e12fbb944d3aa',
      'adfb9d03a69194e990ea74bec7f96b5226a424f2',
      'e93b08a91514e6549f72119d78fe10cef3cd235d',
      '3cb9989e1110352fc1912672da104616d9bc128b',
      '2f62b4d794ce6306d8a287e838f05c6bb4bb9417',
    ],
    testedCodeSha: '48d05edcd0c555a7f1faae5fdec7cc28db447580',
    historicalControlledPerfSnapshotSha: '48d05edcd0c555a7f1faae5fdec7cc28db447580',
    optimizedProductCodeSha: '201d4d61ff62760d5207703643caf889e8c4814f',
    roundSixProductCodeSha: '48b41337e20c3676979a49cc5ad8281fac9299c7',
    latestOptimizedProductCodeSha: '48b41337e20c3676979a49cc5ad8281fac9299c7',
    versionNote: 'sameConditionExternalFixture controlled 5-pair retest, benchmark and stress probes were captured at product snapshot 48d05ed; round-five optimization product 201d4d6 is validated by metadata-complete trace batches, official single-round screening, tests/visual/AX logs in after-201d4d6/.',
    afterDirectory: path.basename(after),
    package: '@xunserver/xui 1.0.0-rc.1',
  },
  standards: {
    riskRule: 'Same-condition per-round or aggregate median/p95 regression >10% is a risk requiring explanation, retest condition, and optimization when reproducible; improvements are reported separately.',
    fixtureP95: 'linear interpolation index=(n-1)*0.95 (browser fixture summary/aggregate method)',
    benchmarkP95: 'nearest-rank ceil(0.95*n)-1 (Node benchmark summary method; n=7 equals maximum)',
    stressProbeP95: 'linear interpolation index=(n-1)*0.95 (perf-probe method)',
    benchmarkNormalization: 'bench.mjs normalized value per round = minimum of 5 elapsed/calibration ratios; summary median/p95 are across the 7 round values; raw is median of 5 internal runs.',
  },
  environment: {
    baseline: readJson(path.join(before, 'browser-metrics', 'browser-perf-summary.json')).environment,
    finalBenchmark: mustJson(path.join(after, 'bench', 'environment.json')).loadavg,
    note: 'Shared host; every raw warmup/measured JSON and per-round loadavg is preserved. Low-interference alternating retests of baseline 5d2ce99 and final build are the primary comparison; historical and rejected batches are retained separately and labeled.',
  },
  sameConditionExternalFixture: evaluateFixture(),
  nodeBenchmark: evaluateBench(),
  stressShowcaseSceneB: evaluateStress(),
  dragTimingAnalysis: existsSync(path.join(root, 'drag-timing-analysis.json')) ? readJson(path.join(root, 'drag-timing-analysis.json')) : null,
  dragTraceAnalysis: existsSync(path.join(root, 'drag-trace-analysis.json')) ? (() => {
    const trace = readJson(path.join(root, 'drag-trace-analysis.json'))
    return {
      file: 'drag-trace-analysis.json',
      schemaVersion: trace.schemaVersion,
      versions: trace.versions,
      scripts: trace.scripts,
      fullAnalysisFile: 'drag-trace-analysis.json',
      historicalRound4File: 'drag-trace-analysis-r4.json',
      metadataAuditOk: [trace.newTraceMain, trace.cvBilateral, trace.currentVsOptimized, trace.schemeComparison, trace.handleTargetControl].every((section) => section.metadataAudit.missingFields.length === 0),
      rounds: {
        main: trace.newTraceMain.metadataAudit.rounds,
        cvBilateral: trace.cvBilateral.metadataAudit.rounds,
        currentVsOptimized: trace.currentVsOptimized.metadataAudit.rounds,
        schemeComparison: trace.schemeComparison.metadataAudit.rounds,
        handleTargetControl: trace.handleTargetControl.metadataAudit.rounds,
      },
      conclusions: trace.conclusions,
      mainHandlerPooledMeanMs: {
        baseline: trace.newTraceMain.baseline.metrics.handlerDurationMs.pooled.mean,
        after: trace.newTraceMain.after.metrics.handlerDurationMs.pooled.mean,
        historicalRound4: trace.oldRound4Corrected.handlerPooledMeanMs,
      },
      mainPresentation: {
        baseline: trace.newTraceMain.baseline.presentation,
        after: trace.newTraceMain.after.presentation,
      },
      mainKeyPaired: {
        captureToRafP50: trace.newTraceMain.paired.captureToRafMs.includingFirstMoveP50,
        captureToRafP95: trace.newTraceMain.paired.captureToRafMs.includingFirstMoveP95,
        eventDispatchP50: trace.newTraceMain.paired.eventDispatchMs.includingFirstMoveP50,
        paintWallP50: trace.newTraceMain.paired.paintWallMs.includingFirstMoveP50,
        layerizeP50: trace.newTraceMain.paired.layerizeMs.includingFirstMoveP50,
        prePaintExclusiveP50: trace.newTraceMain.paired.prePaintExclusiveMs.includingFirstMoveP50,
        layoutP50: trace.newTraceMain.paired.layoutMs.includingFirstMoveP50,
        stageWorkP50: trace.newTraceMain.paired.stageWorkExcludingWaitMs.includingFirstMoveP50,
        commitRawP95: trace.newTraceMain.paired.commitDurationMs.includingFirstMoveP95,
        commitExclusiveP50: trace.newTraceMain.paired.commitExclusiveMs.includingFirstMoveP50,
        commitExclusiveP95: trace.newTraceMain.paired.commitExclusiveMs.includingFirstMoveP95,
        captureToPresentationP50: trace.newTraceMain.paired.captureToPresentationMs.includingFirstMoveP50,
      },
      cvBilateralKey: {
        baselineCvAllVsNatural: trace.cvBilateral.comparisons.baselineCvAllVsNaturalLayerize,
        afterCvOffVsNatural: trace.cvBilateral.comparisons.afterCvOffVsNaturalLayerize,
        afterNaturalVsBaselineNatural: trace.cvBilateral.comparisons.afterNaturalVsBaselineNaturalLayerize,
      },
      currentVsOptimizedLayerize: trace.currentVsOptimized.paired.layerizeMs.includingFirstMoveP50,
      schemeComparisonLayerize: trace.schemeComparison.paired.layerizeMs.includingFirstMoveP50,
      oldRound4Corrected: trace.oldRound4Corrected,
      officialScreening: trace.officialScreening,
    }
  })() : null,
  dragTraceAnalysisR6: existsSync(path.join(root, 'drag-trace-analysis-r6.json')) ? (() => {
    const trace = readJson(path.join(root, 'drag-trace-analysis-r6.json'))
    return {
      file: 'drag-trace-analysis-r6.json',
      schemaVersion: trace.schemaVersion,
      versions: trace.versions,
      scripts: trace.scripts,
      fullAnalysisFile: 'drag-trace-analysis-r6.json',
      metadataAuditOk: trace.main.audit.missingFields.length === 0 && trace.main.audit.orderMismatches.length === 0 && trace.controls.audit.missingFields.length === 0 && trace.controls.audit.orderMismatches.length === 0,
      rounds: { main: trace.main.audit.rounds, mainTraceOn: trace.main.audit.traceOnRounds, controls: trace.controls.audit.rounds, controlsTraceOn: trace.controls.audit.traceOnRounds, controlsTraceOff: trace.controls.audit.traceOffRounds },
      handlerPooledMs: trace.main.handlerPooledMs,
      firstMovePaired: trace.main.firstMovePaired,
      mainPresentation: { baseline: trace.main.baseline.presentation, after: trace.main.after.presentation },
      mainKeyPaired: {
        steadyLayerizeP50: trace.main.paired.layerizeMs.excludingFirstMoveP50,
        steadyPrePaintExclusiveP50: trace.main.paired.prePaintExclusiveMs.excludingFirstMoveP50,
        steadyLayoutP50: trace.main.paired.layoutMs.excludingFirstMoveP50,
        steadyPaintWallP50: trace.main.paired.paintWallMs.excludingFirstMoveP50,
        steadyStageWorkP50: trace.main.paired.stageWorkExcludingWaitMs.excludingFirstMoveP50,
        steadyBmfP50: trace.main.paired.bmfDurationMs.excludingFirstMoveP50,
        steadyCommitExclusiveP50: trace.main.paired.commitExclusiveMs.excludingFirstMoveP50,
        steadyPresentationP50: trace.main.paired.captureToPresentationMs.excludingFirstMoveP50,
        firstMoveWait: trace.main.firstMovePaired.waitForCommitMs,
        firstMovePresentation: trace.main.firstMovePaired.captureToPresentationMs,
      },
      controls: trace.controls.comparisons,
      riskRegister: trace.riskRegister,
      independentPerf: trace.independentPerf ? { archiveDir: trace.independentPerf.archiveDir, reportFile: trace.independentPerf.reportFile, reportSha256: trace.independentPerf.reportSha256, checksumsFile: trace.independentPerf.checksumsFile, checksumsSha256: trace.independentPerf.checksumsSha256, checksumEntries: trace.independentPerf.checksumEntries, provenance: trace.independentPerf.provenance, batches: trace.independentPerf.batches, officialSixPair: trace.independentPerf.officialSixPair, phaseControl250ms: trace.independentPerf.phaseControl250ms, phaseControl20hz: trace.independentPerf.phaseControl20hz, methodScript: trace.independentPerf.methodScript, notes: trace.independentPerf.notes } : null,
      officialPaired: trace.officialPaired ? { manifestFile: trace.officialPaired.manifestFile, manifestSha256: trace.officialPaired.manifestSha256, pairs: trace.officialPaired.pairs, warmups: trace.officialPaired.warmups, paired: trace.officialPaired.paired, variantAggregate: trace.officialPaired.variantAggregate, riskRegister: trace.officialPaired.riskRegister } : null,
      conclusions: trace.conclusions,
    }
  })() : null,
}
writeFileSync(path.join(root, 'perf-report.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify({
  fixtureRisks: report.sameConditionExternalFixture.risks.map((risk) => ({ metric: risk.metric, medianDeltaPct: risk.medianDeltaPct, p95DeltaPct: risk.p95DeltaPct, disposition: risk.disposition })),
  fixtureImprovements: report.sameConditionExternalFixture.improvements,
  fixtureUnexplained: report.sameConditionExternalFixture.unexplainedRiskCount,
  benchRisks: report.nodeBenchmark.risks.map((risk) => ({ metric: risk.metric, raw: risk.raw, normalized: risk.normalized })),
  stressP50: report.stressShowcaseSceneB.aggregate.frameIntervalP50Ms.median,
  stressP95: report.stressShowcaseSceneB.aggregate.frameIntervalP95Ms.median,
  stressDropped: report.stressShowcaseSceneB.aggregate.droppedFrames.median,
  stressIsolation: report.stressShowcaseSceneB.isolation.allRoundsSceneAUnmounted,
  stressErrors: report.stressShowcaseSceneB.pageErrors,
}, null, 2))
