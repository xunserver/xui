#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const dir = process.argv[2]
const manifest = JSON.parse(readFileSync(path.join(dir, 'phase-control-manifest.json'), 'utf8'))
const quantile = (v, q) => { const c = v.filter((x) => typeof x === 'number' && Number.isFinite(x)).sort((a, b) => a - b); if (!c.length) return null; const i = (c.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return lo === hi ? c[lo] : c[lo] + (c[hi] - c[lo]) * (i - lo) }
const median = (v) => quantile(v, 0.5)
const p95 = (v) => quantile(v, 0.95)
const stats = (v) => { const c = v.filter((x) => typeof x === 'number' && Number.isFinite(x)); if (!c.length) return { n: 0 }; return { n: c.length, min: Math.min(...c), p50: median(c), p95: p95(c), max: Math.max(...c), mean: c.reduce((a, b) => a + b, 0) / c.length } }
const r4 = (v) => typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(4)) : null
const deltaPct = (b, a) => typeof b === 'number' && typeof a === 'number' && Number.isFinite(b) && Number.isFinite(a) && b !== 0 ? r4(((a - b) / Math.abs(b)) * 100) : (b === 0 && a === 0 ? 0 : null)
const lastAtOrBefore = (arr, t) => { let lo = 0, hi = arr.length - 1, ans = -1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (arr[mid] <= t) { ans = mid; lo = mid + 1 } else hi = mid - 1 } return ans < 0 ? null : arr[ans] }
const firstAfter = (arr, t) => { let lo = 0, hi = arr.length - 1, ans = -1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (arr[mid] > t) { ans = mid; hi = mid - 1 } else lo = mid + 1 } return ans < 0 ? null : arr[ans] }

const runs = []
for (const entry of manifest.order) {
  const runDir = path.join(dir, 'runs', entry.runId)
  const data = JSON.parse(readFileSync(path.join(runDir, 'run.json'), 'utf8'))
  const raw = data.raw
  const frames = raw.frameTimes
  const calls = raw.measuredCalls
  const ticks = raw.tickLog
  const muts = raw.domMutations
  const tickByNumber = new Map(ticks.map((t) => [t.tick, t]))
  const samples = []
  const tickSamples = []
  for (const call of calls) {
    const tick = tickByNumber.get(call.tick)
    const next = calls[calls.findIndex((c) => c.tickIndex === call.tickIndex) + 1]
    const limit = next ? next.calledAt : call.calledAt + 300
    const mut = muts.find((m) => m.at >= call.calledAt && m.at < limit)
    const frameBefore = lastAtOrBefore(frames, call.calledAt)
    const nextFrame = firstAfter(frames, call.calledAt)
    const tickRecord = tick ? {
      tickIndex: call.tickIndex,
      phaseTarget: call.phaseTarget,
      calledAt: call.calledAt,
      actualPhaseMs: frameBefore === null ? null : call.calledAt - frameBefore,
      storeDurationMs: tick.storeDurationMs,
      storePublishMs: tick.storePublishedAt - call.calledAt,
      delete: undefined,
      domReadAt: tick.domReadAt,
      publishToRafMs: tick.publishToRafMs,
      hasMutation: Boolean(mut),
    } : null
    if (tickRecord) tickSamples.push(tickRecord)
    if (mut) {
      const mutationFrame = lastAtOrBefore(frames, mut.at)
      const frameGap = nextFrame !== null && frameBefore !== null ? nextFrame - frameBefore : null
      samples.push({
        tickIndex: call.tickIndex,
        phaseTarget: call.phaseTarget,
        calledAt: call.calledAt,
        actualPhaseMs: frameBefore === null ? null : call.calledAt - frameBefore,
        mutationAt: mut.at,
        mutationFromCallMs: mut.at - call.calledAt,
        schedulerWaitMs: nextFrame === null ? null : nextFrame - call.calledAt,
        mutationFrameStart: mutationFrame,
        inFrameWorkMs: mutationFrame === null ? null : mut.at - mutationFrame,
        framesBetweenCallAndMutation: (nextFrame !== null && mutationFrame !== null) ? Math.round((mutationFrame - nextFrame) / (frameGap || 16.67)) : null,
        officialProxyMs: mut.paintAt - mut.at,
        nextRafFromCallMs: mut.paintAt - call.calledAt,
        frameGapMs: frameGap,
        storeDurationMs: tick?.storeDurationMs ?? null,
        storePublishMs: tick ? tick.storePublishedAt - call.calledAt : null,
        domReadMinusMutationMs: tick ? tick.domReadAt - mut.at : null,
        domReadMinusCallMs: tick ? tick.domReadAt - call.calledAt : null,
        fixturePublishToRafMs: tick?.publishToRafMs ?? null,
        cells: mut.cells,
      })
    }
  }
  const frameDeltas = []
  for (let i = 1; i < frames.length; i += 1) frameDeltas.push(frames[i] - frames[i - 1])
  const phaseGroups = {}
  for (const s of samples) {
    const key = String(s.phaseTarget)
    if (!phaseGroups[key]) phaseGroups[key] = []
    phaseGroups[key].push(s)
  }
  const perPhase = Object.fromEntries(Object.entries(phaseGroups).map(([k, arr]) => [k, {
    n: arr.length,
    actualPhaseMs: stats(arr.map((s) => s.actualPhaseMs)),
    officialProxyMs: stats(arr.map((s) => s.officialProxyMs)),
    inFrameWorkMs: stats(arr.map((s) => s.inFrameWorkMs)),
    schedulerWaitMs: stats(arr.map((s) => s.schedulerWaitMs)),
    mutationFromCallMs: stats(arr.map((s) => s.mutationFromCallMs)),
    framesBetweenCallAndMutation: stats(arr.map((s) => s.framesBetweenCallAndMutation)),
  }]))
  const runSummary = {
    runId: data.runId, pair: data.pair, variant: data.variant, kind: data.kind, sequencePosition: data.sequencePosition,
    productSourceSha: data.productSourceSha, startedAt: data.startedAt, endedAt: data.endedAt,
    loadavgBefore: data.loadavgBefore, loadavgAfter: data.loadavgAfter,
    fixture: data.fixture, pageErrors: data.pageErrors, consoleErrors: data.consoleErrors, error: data.error,
    tickCount: tickSamples.length,
    mutatedTickCount: samples.length,
    missingMutationTicks: tickSamples.length - samples.length,
    frameCount: frames.length,
    frameIntervalMs: stats(frameDeltas),
    frameJankOver25Count: frameDeltas.filter((d) => d > 25).length,
    longTaskCount: raw.longTasks.length,
    officialProxyMs: stats(samples.map((s) => s.officialProxyMs)),
    inFrameWorkMs: stats(samples.map((s) => s.inFrameWorkMs)),
    schedulerWaitMs: stats(samples.map((s) => s.schedulerWaitMs)),
    mutationFromCallMs: stats(samples.map((s) => s.mutationFromCallMs)),
    nextRafFromCallMs: stats(samples.map((s) => s.nextRafFromCallMs)),
    storeDurationMs: stats(samples.map((s) => s.storeDurationMs)),
    storePublishMs: stats(samples.map((s) => s.storePublishMs)),
    domReadMinusMutationMs: stats(samples.map((s) => s.domReadMinusMutationMs)),
    domReadMinusCallMs: stats(samples.map((s) => s.domReadMinusCallMs)),
    fixturePublishToRafMs: stats(samples.map((s) => s.fixturePublishToRafMs)),
    actualPhaseMs: stats(samples.map((s) => s.actualPhaseMs)),
    framesBetweenCallAndMutation: stats(samples.map((s) => s.framesBetweenCallAndMutation)),
    perPhase,
    samples,
  }
  runs.push(runSummary)
}
const measured = runs.filter((r) => r.kind === 'measured')
const metricKeys = ['officialProxyMs','inFrameWorkMs','schedulerWaitMs','mutationFromCallMs','nextRafFromCallMs','storeDurationMs','storePublishMs','domReadMinusMutationMs','domReadMinusCallMs','fixturePublishToRafMs','actualPhaseMs','framesBetweenCallAndMutation']
const paired = {}
for (const key of metricKeys) {
  const rows = []
  for (let pair = 1; pair <= manifest.pairs; pair += 1) {
    const b = measured.find((r) => r.pair === pair && r.variant === 'baseline')
    const a = measured.find((r) => r.pair === pair && r.variant === 'after')
    if (!b || !a) continue
    const pick = (r) => key === 'actualPhaseMs' ? r[key].p50 : key === 'schedulerWaitMs' || key === 'inFrameWorkMs' ? r[key].p50 : key === 'framesBetweenCallAndMutation' ? r[key].p50 : r[key].p50
    const bv = pick(b), av = pick(a)
    rows.push({ pair, baseline: r4(bv), after: r4(av), absoluteDelta: r4(av - bv), deltaPct: deltaPct(bv, av) })
  }
  paired[key + '_p50'] = {
    rows,
    baselineMedian: r4(median(rows.map((r) => r.baseline))), afterMedian: r4(median(rows.map((r) => r.after))),
    medianDeltaPct: deltaPct(median(rows.map((r) => r.baseline)), median(rows.map((r) => r.after))),
    pairedMedianDeltaPct: r4(median(rows.map((r) => r.deltaPct).filter((x) => x !== null))),
    absoluteDeltaMedian: r4(median(rows.map((r) => r.absoluteDelta))),
    over10Count: rows.filter((r) => r.deltaPct !== null && r.deltaPct > 10).length,
    fasterOver10Count: rows.filter((r) => r.deltaPct !== null && r.deltaPct < -10).length,
  }
  // p95 paired per-round p95
  const rows95 = []
  for (let pair = 1; pair <= manifest.pairs; pair += 1) {
    const b = measured.find((r) => r.pair === pair && r.variant === 'baseline')
    const a = measured.find((r) => r.pair === pair && r.variant === 'after')
    if (!b || !a) continue
    const bv = b[key].p95, av = a[key].p95
    rows95.push({ pair, baseline: r4(bv), after: r4(av), absoluteDelta: r4(av - bv), deltaPct: deltaPct(bv, av) })
  }
  paired[key + '_p95'] = {
    rows: rows95,
    baselineMedian: r4(median(rows95.map((r) => r.baseline))), afterMedian: r4(median(rows95.map((r) => r.after))),
    medianDeltaPct: deltaPct(median(rows95.map((r) => r.baseline)), median(rows95.map((r) => r.after))),
    pairedMedianDeltaPct: r4(median(rows95.map((r) => r.deltaPct).filter((x) => x !== null))),
    absoluteDeltaMedian: r4(median(rows95.map((r) => r.absoluteDelta))),
    over10Count: rows95.filter((r) => r.deltaPct !== null && r.deltaPct > 10).length,
    fasterOver10Count: rows95.filter((r) => r.deltaPct !== null && r.deltaPct < -10).length,
  }
}
// phase-balanced pooled comparison over measured runs
const pooled = {}
for (const variant of ['baseline', 'after']) {
  const runsV = measured.filter((r) => r.variant === variant)
  const allSamples = runsV.flatMap((r) => r.samples)
  pooled[variant] = {
    runs: runsV.length,
    samples: allSamples.length,
    metrics: Object.fromEntries(metricKeys.map((k) => {
      const vals = k === 'framesBetweenCallAndMutation' ? allSamples.map((s) => s[k]) : allSamples.map((s) => s[k])
      return [k, stats(vals)]
    })),
    perPhaseTarget: {},
  }
  for (const phase of manifest.phasesMs) {
    const arr = allSamples.filter((s) => s.phaseTarget === phase)
    pooled[variant].perPhaseTarget[String(phase)] = {
      n: arr.length,
      actualPhaseMs: stats(arr.map((s) => s.actualPhaseMs)),
      officialProxyMs: stats(arr.map((s) => s.officialProxyMs)),
      inFrameWorkMs: stats(arr.map((s) => s.inFrameWorkMs)),
      schedulerWaitMs: stats(arr.map((s) => s.schedulerWaitMs)),
      mutationFromCallMs: stats(arr.map((s) => s.mutationFromCallMs)),
    }
  }
}
const balancedDiff = {}
for (const k of metricKeys) {
  if (k === 'actualPhaseMs' || k === 'framesBetweenCallAndMutation') continue
  const b = pooled.baseline.metrics[k], a = pooled.after.metrics[k]
  balancedDiff[k] = { baselineP50: r4(b.p50), afterP50: r4(a.p50), p50DeltaPct: deltaPct(b.p50, a.p50), baselineP95: r4(b.p95), afterP95: r4(a.p95), p95DeltaPct: deltaPct(b.p95, a.p95), baselineMean: r4(b.mean), afterMean: r4(a.mean), meanDelta: r4(a.mean - b.mean), meanDeltaPct: deltaPct(b.mean, a.mean) }
}
// phase-dependent spread of official proxy vs in-frame work
const phaseSpread = {}
for (const variant of ['baseline', 'after']) {
  const per = pooled[variant].perPhaseTarget
  const vals = Object.values(per).filter((p) => p.n > 0)
  phaseSpread[variant] = {
    officialProxyP50Range: [r4(Math.min(...vals.map((p) => p.officialProxyMs.p50))), r4(Math.max(...vals.map((p) => p.officialProxyMs.p50)))],
    inFrameWorkP50Range: [r4(Math.min(...vals.map((p) => p.inFrameWorkMs.p50))), r4(Math.max(...vals.map((p) => p.inFrameWorkMs.p50)))],
    schedulerWaitP50Range: [r4(Math.min(...vals.map((p) => p.schedulerWaitMs.p50))), r4(Math.max(...vals.map((p) => p.schedulerWaitMs.p50)))],
    actualPhaseP50Range: [r4(Math.min(...vals.map((p) => p.actualPhaseMs.p50))), r4(Math.max(...vals.map((p) => p.actualPhaseMs.p50)))],
  }
}
const out = { generatedAt: new Date().toISOString(), dir, label: manifest.label, pairs: manifest.pairs, phasesMs: manifest.phasesMs, warmupTicks: manifest.warmupTicks, measuredTicks: manifest.measuredTicks, targets: manifest.targets, script: manifest.script, runs: runs.map((r) => ({ ...r, samples: undefined })), paired, pooled, balancedDiff, phaseSpread }
writeFileSync(path.join(dir, 'phase-control-analysis.json'), JSON.stringify(out, null, 2))
const lines = []
lines.push(`# Phase-controlled 250ms DOM update control — ${manifest.label}`)
lines.push('')
lines.push('Extra control only; official paired numbers are unchanged.')
lines.push('')
lines.push('## Balanced-phase pooled metrics')
lines.push('| Metric | Baseline p50 | After p50 | Δ% | Baseline p95 | After p95 | Δ% | Baseline mean | After mean | Δ mean |')
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for (const [k, d] of Object.entries(balancedDiff)) lines.push(`| ${k} | ${d.baselineP50} | ${d.afterP50} | ${d.p50DeltaPct} | ${d.baselineP95} | ${d.afterP95} | ${d.p95DeltaPct} | ${d.baselineMean} | ${d.afterMean} | ${d.meanDelta} (${d.meanDeltaPct}%) |`)
lines.push('')
lines.push('## Per-round paired p50/p95')
lines.push('| Metric | Baseline median | After median | Median Δ% | Paired median Δ% | >10% pairs | Abs median Δ |')
lines.push('| --- | --- | --- | --- | --- | --- | --- |')
for (const [k, p] of Object.entries(paired)) lines.push(`| ${k} | ${p.baselineMedian} | ${p.afterMedian} | ${p.medianDeltaPct} | ${p.pairedMedianDeltaPct} | ${p.over10Count}/${p.rows.length} | ${p.absoluteDeltaMedian} |`)
lines.push('')
lines.push('## Phase spread')
lines.push('```json'); lines.push(JSON.stringify(phaseSpread, null, 2)); lines.push('```')
lines.push('')
lines.push('## Runs')
lines.push('| Run | Pair | Variant | Order | Ticks/Mut | Load before/after | Proxy p50/p95 | InFrame p50/p95 | SchedWait p50/p95 | ActualPhase p50 |')
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for (const r of runs) lines.push(`| ${r.runId} | ${r.pair} | ${r.variant} | ${r.sequencePosition} | ${r.tickCount}/${r.mutatedTickCount} | ${r.loadavgBefore.join('/')} → ${r.loadavgAfter.join('/')} | ${r4(r.officialProxyMs.p50)}/${r4(r.officialProxyMs.p95)} | ${r4(r.inFrameWorkMs.p50)}/${r4(r.inFrameWorkMs.p95)} | ${r4(r.schedulerWaitMs.p50)}/${r4(r.schedulerWaitMs.p95)} | ${r4(r.actualPhaseMs.p50)} |`)
writeFileSync(path.join(dir, 'phase-control-analysis.md'), lines.join('\n'))
console.log(JSON.stringify({ out: path.join(dir, 'phase-control-analysis.json'), runs: runs.length, balancedDiff, phaseSpread }, null, 2))
