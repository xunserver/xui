#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const dir = process.argv[2]
if (!dir) throw new Error('usage: analyze-official.mjs <batchDir>')
const manifest = JSON.parse(readFileSync(path.join(dir, 'paired-manifest.json'), 'utf8'))
const sha256 = (b) => createHash('sha256').update(b).digest('hex')
const fileSha = (f) => sha256(readFileSync(f))
const quantile = (values, q) => {
  const clean = values.filter((v) => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b)
  if (!clean.length) return null
  const idx = (clean.length - 1) * q
  const lo = Math.floor(idx), hi = Math.ceil(idx)
  return lo === hi ? clean[lo] : clean[lo] + (clean[hi] - clean[lo]) * (idx - lo)
}
const median = (v) => quantile(v, 0.5)
const p95 = (v) => quantile(v, 0.95)
const stats = (v) => { const c = v.filter((x) => typeof x === 'number' && Number.isFinite(x)); if (!c.length) return { n: 0 }; return { n: c.length, min: Math.min(...c), p50: median(c), p95: p95(c), max: Math.max(...c), mean: c.reduce((a, b) => a + b, 0) / c.length } }
const r4 = (v) => typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(4)) : null
const deltaPct = (b, a) => typeof b === 'number' && typeof a === 'number' && Number.isFinite(b) && Number.isFinite(a) && b !== 0 ? r4(((a - b) / Math.abs(b)) * 100) : (b === 0 && a === 0 ? 0 : null)

const derive = (raw) => {
  const scrollFrames = raw.scroll?.frames ?? []
  const deltas = scrollFrames.filter((f) => (f.label === 'vertical' || f.label === 'horizontal') && f.delta > 0).map((f) => f.delta)
  const dropped = deltas.reduce((sum, d) => sum + Math.max(0, Math.round(d / (1000 / 60)) - 1), 0)
  const rt20Mut = (raw.realtime20?.probe?.domMutations ?? []).map((m) => m.paintAt == null ? null : m.paintAt - m.at)
  const rt250Mut = (raw.realtime250?.probe?.domMutations ?? []).map((m) => m.paintAt == null ? null : m.paintAt - m.at)
  const tickP2R = (rt) => (rt?.ticks ?? []).map((t) => t.publishToRafMs)
  return {
    mountToVisibleMs: raw.timing?.mountToVisibleMs ?? null,
    scrollFrameCount: deltas.length,
    scrollFrameP50Ms: quantile(deltas, 0.5), scrollFrameP95Ms: quantile(deltas, 0.95), scrollFrameMaxMs: deltas.length ? Math.max(...deltas) : null,
    droppedFramesEstimate: dropped,
    scrollMountedRows: raw.scroll?.rowIntegrity?.mountedRowCount ?? null,
    scrollUniqueIds: raw.scroll?.rowIntegrity?.uniqueIds ?? null,
    scrollContiguous: raw.scroll?.rowIntegrity?.contiguous ?? null,
    rt20Ticks: raw.realtime20?.ticks?.length ?? 0,
    rt20PublishP50Ms: quantile(tickP2R(raw.realtime20), 0.5), rt20PublishP95Ms: quantile(tickP2R(raw.realtime20), 0.95),
    rt20DomMutationP50Ms: quantile(rt20Mut, 0.5), rt20DomMutationP95Ms: quantile(rt20Mut, 0.95),
    rt20MountedRows: raw.realtime20?.metrics?.rows ?? null,
    rt20SubscriptionPeak: raw.realtime20?.metrics?.store?.peakListeners ?? null,
    rt250Ticks: raw.realtime250?.ticks?.length ?? 0,
    rt250PublishP50Ms: quantile(tickP2R(raw.realtime250), 0.5), rt250PublishP95Ms: quantile(tickP2R(raw.realtime250), 0.95),
    rt250DomMutationP50Ms: quantile(rt250Mut, 0.5), rt250DomMutationP95Ms: quantile(rt250Mut, 0.95),
    rt250DomMutationN: rt250Mut.filter((x) => typeof x === 'number').length,
    rt250SubscriptionPeak: raw.realtime250?.metrics?.store?.peakListeners ?? null,
    rt20SubscriptionPeak: raw.realtime20?.metrics?.store?.peakListeners ?? null,
    dragMoves: raw.drag?.moves?.length ?? 0,
    dragMoveP50Ms: quantile((raw.drag?.moves ?? []).map((m) => m.delay), 0.5),
    dragMoveP95Ms: quantile((raw.drag?.moves ?? []).map((m) => m.delay), 0.95),
    dragMutationP50Ms: quantile((raw.drag?.mutations ?? []).map((m) => m.delay), 0.5),
    dragMutationP95Ms: quantile((raw.drag?.mutations ?? []).map((m) => m.delay), 0.95),
    pageErrors: raw.pageErrors?.length ?? 0, consoleErrors: raw.consoleErrors?.length ?? 0,
    error: raw.error ?? null,
  }
}
const phaseFromRaw = (raw) => {
  // Reconstruct per-run 250ms tick/mutation timing diagnostics from raw samples
  const rt = raw.realtime250
  const ticks = rt?.ticks ?? []
  const muts = rt?.probe?.domMutations ?? []
  const delays = muts.map((m) => m.paintAt - m.at)
  const startPhases = ticks.map((t) => t.startedAt)
  const firstTick = ticks[0]?.startedAt ?? null
  const paintAts = muts.map((m) => m.paintAt)
  const meanPaintMod = paintAts.length ? paintAts.reduce((a, b) => a + (((b % (1000 / 60)) + 1000 / 60) % (1000 / 60)), 0) / paintAts.length : null
  return {
    mutationDelay: stats(delays),
    mutationDelayIqr: delays.length ? quantile(delays, 0.75) - quantile(delays, 0.25) : null,
    publishToRaf: stats(ticks.map((t) => t.publishToRafMs)),
    startedToDomRead: stats(ticks.map((t) => t.domReadAt - t.startedAt)),
    storeDuration: stats(ticks.map((t) => t.storeDurationMs)),
    tickStartMod60Hz: firstTick === null ? null : firstTick % (1000 / 60),
    paintAtModMean60Hz: meanPaintMod,
    firstTickStartedAt: firstTick,
    lastTickStartedAt: ticks.length ? ticks[ticks.length - 1].startedAt : null,
    mutationCount: muts.length,
    cellsPerMutation: stats(muts.map((m) => m.cells)),
  }
}

// Verify per-run metadata and hashes against manifest entries
const runChecks = []
for (const entry of [...manifest.warmups, ...manifest.order]) {
  const measured = path.join(dir, entry.measured)
  const log = path.join(dir, entry.log)
  const raw = JSON.parse(readFileSync(measured, 'utf8'))
  const derived = derive(raw)
  const phase = phaseFromRaw(raw)
  const mismatches = []
  for (const key of Object.keys(derived)) {
    const m = entry.summary[key]
    if (typeof m === 'number' && typeof derived[key] === 'number' && Math.abs(m - derived[key]) > 1e-6) mismatches.push(`${key}: wrapper=${m} recomputed=${derived[key]}`)
    if (m === null && derived[key] !== null && derived[key] !== undefined) mismatches.push(`${key}: wrapper=null recomputed=${derived[key]}`)
  }
  runChecks.push({
    runId: entry.runId, kind: entry.kind, pair: entry.pair, variant: entry.variant, sequencePosition: entry.orderPosition,
    productSourceSha: entry.productSourceSha, startedAt: entry.startedAt, endedAt: entry.endedAt,
    loadavgBefore: entry.loadavgBefore, loadavgAfter: entry.loadavgAfter,
    rawLoadavg: entry.rawEnvironmentLoadavg,
    measuredShaMatches: fileSha(measured) === entry.measuredSha256,
    logShaMatches: fileSha(log) === entry.logSha256,
    summaryMismatches: mismatches,
    derived, phase,
  })
}

const metricNames = ['mountToVisibleMs','scrollFrameP50Ms','scrollFrameP95Ms','scrollFrameMaxMs','droppedFramesEstimate','rt20Ticks','rt20PublishP50Ms','rt20PublishP95Ms','rt20DomMutationP50Ms','rt20DomMutationP95Ms','rt20MountedRows','rt20SubscriptionPeak','rt250Ticks','rt250PublishP50Ms','rt250PublishP95Ms','rt250DomMutationP50Ms','rt250DomMutationP95Ms','rt250SubscriptionPeak','dragMoves','dragMoveP50Ms','dragMoveP95Ms','dragMutationP50Ms','dragMutationP95Ms','pageErrors','consoleErrors']
const paired = {}
for (const metric of metricNames) {
  const rows = []
  for (let pair = 1; pair <= manifest.pairs; pair += 1) {
    const b = runChecks.find((r) => r.kind === 'measured' && r.pair === pair && r.variant === 'baseline')
    const a = runChecks.find((r) => r.kind === 'measured' && r.pair === pair && r.variant === 'after')
    if (!b || !a) continue
    const bv = b.derived[metric], av = a.derived[metric]
    rows.push({ pair, baseline: r4(bv), after: r4(av), absoluteDelta: r4(av - bv), deltaPct: deltaPct(bv, av), order: manifest.order.find((o) => o.pair === pair)?.orderPosition ?? null })
  }
  const d = rows.map((r) => r.absoluteDelta)
  paired[metric] = {
    rows,
    medianDeltaPct: deltaPct(median(rows.map((r) => r.baseline)), median(rows.map((r) => r.after))),
    p95DeltaPct: deltaPct(p95(rows.map((r) => r.baseline)), p95(rows.map((r) => r.after))),
    pairedMedianDeltaPct: r4(median(rows.map((r) => r.deltaPct).filter((x) => x !== null))),
    over10Count: rows.filter((r) => r.deltaPct !== null && r.deltaPct > 10).length,
    fasterOver10Count: rows.filter((r) => r.deltaPct !== null && r.deltaPct < -10).length,
    absoluteDeltaMean: r4(d.reduce((a, b) => a + b, 0) / d.length),
    absoluteDeltaMedian: r4(median(d)),
    baselineMedian: r4(median(rows.map((r) => r.baseline))),
    afterMedian: r4(median(rows.map((r) => r.after))),
    baselineP95AcrossRounds: r4(p95(rows.map((r) => r.baseline))),
    afterP95AcrossRounds: r4(p95(rows.map((r) => r.after))),
  }
}
const aggregate = {}
for (const variant of ['baseline', 'after']) {
  const entries = runChecks.filter((r) => r.kind === 'measured' && r.variant === variant)
  aggregate[variant] = Object.fromEntries(metricNames.map((m) => [m, stats(entries.map((e) => e.derived[m]))]))
}

// Compare with repository official paired manifest if reachable relative to workspace
let repoCompare = null
const repoPairedPath = process.argv[3]
if (repoPairedPath && existsSync(repoPairedPath)) {
  const repo = JSON.parse(readFileSync(repoPairedPath, 'utf8'))
  repoCompare = {}
  for (const m of ['rt250DomMutationP50Ms','rt250DomMutationP95Ms','rt250PublishP50Ms','rt250PublishP95Ms','droppedFramesEstimate','scrollFrameP50Ms','scrollFrameP95Ms','rt20DomMutationP50Ms','rt20DomMutationP95Ms','rt20PublishP50Ms','rt20PublishP95Ms','dragMoveP50Ms','dragMutationP50Ms']) {
    repoCompare[m] = {
      officialPaired: repo.paired?.[m] ? { baselineMedian: repo.paired[m].baselineMedian, afterMedian: repo.paired[m].afterMedian, medianDeltaPct: repo.paired[m].medianDeltaPct, pairedMedianDeltaPct: repo.paired[m].pairedMedianDeltaPct, over10: repo.paired[m].over10Pct, absoluteDeltaMedian: repo.paired[m].absoluteDeltaMedian } : null,
      independent: paired[m] ? { baselineMedian: paired[m].baselineMedian, afterMedian: paired[m].afterMedian, medianDeltaPct: paired[m].medianDeltaPct, pairedMedianDeltaPct: paired[m].pairedMedianDeltaPct, over10: paired[m].over10Count, absoluteDeltaMedian: paired[m].absoluteDeltaMedian } : null,
    }
  }
}
// Parse system monitor if provided
let monitorSamples = []
const monitorPath = process.argv[4]
if (monitorPath && existsSync(monitorPath)) {
  for (const line of readFileSync(monitorPath, 'utf8').split('\n')) {
    const m = /^(\S+) load=\[([^\]]+)\]/.exec(line)
    if (!m) continue
    const [l1, l5, l15] = m[2].trim().split(/\s+/).map(Number)
    monitorSamples.push({ at: m[1], l1, l5, l15, line })
  }
}
for (const r of runChecks) {
  if (monitorSamples.length === 0) continue
  const t0 = Date.parse(r.startedAt), t1 = Date.parse(r.endedAt)
  const inRun = monitorSamples.filter((s) => { const t = Date.parse(s.at); return t >= t0 - 5000 && t <= t1 + 5000 })
  r.monitor = inRun.length ? { samples: inRun.length, maxL1: Math.max(...inRun.map((s) => s.l1)), meanL1: inRun.reduce((a, s) => a + s.l1, 0) / inRun.length, minL1: Math.min(...inRun.map((s) => s.l1)) } : null
  r.disturbed = (r.monitor?.maxL1 ?? 0) > 2.0 || Math.max(...r.loadavgBefore, ...r.loadavgAfter) > 2.0
}
const out = {
  generatedAt: new Date().toISOString(),
  batchDir: dir,
  label: manifest.label,
  pairs: manifest.pairs,
  warmups: manifest.warmups,
  protocol: manifest.protocol,
  collector: manifest.collector,
  wrapper: manifest.wrapper,
  fixtureHashes: manifest.fixtureHashes,
  runChecks,
  paired,
  aggregate,
  repoCompare,
  monitor: monitorSamples.length ? { samples: monitorSamples.length, maxL1: Math.max(...monitorSamples.map((s) => s.l1)), meanL1: monitorSamples.reduce((a, s) => a + s.l1, 0) / monitorSamples.length, minL1: Math.min(...monitorSamples.map((s) => s.l1)) } : null,
  disturbedRuns: runChecks.filter((r) => r.disturbed).map((r) => r.runId),
  note: 'All raw runs preserved; disturbed classification uses monitor max 1-min loadavg > 2.0 or wrapper before/after loadavg > 2.0; no run is deleted.',
}
writeFileSync(path.join(path.dirname(dir), 'official-paired-analysis.json'), JSON.stringify(out, null, 2))
const lines = []
lines.push(`# Independent official paired analysis — ${manifest.label}`)
lines.push('')
lines.push(`Batch: \`${dir}\` · pairs ${manifest.pairs} · warmups ${manifest.warmups.length} · disturbed runs: ${out.disturbedRuns.length ? out.disturbedRuns.join(', ') : 'none'}`)
lines.push('')
lines.push('| Metric | Baseline median | After median | Median Δ% | Paired median Δ% | >10% pairs | Abs median Δ |')
lines.push('| --- | --- | --- | --- | --- | --- | --- |')
for (const m of metricNames) {
  const p = paired[m]
  lines.push(`| ${m} | ${p.baselineMedian ?? 'n/a'} | ${p.afterMedian ?? 'n/a'} | ${p.medianDeltaPct ?? 'n/a'} | ${p.pairedMedianDeltaPct ?? 'n/a'} | ${p.over10Count}/${p.rows.length} | ${p.absoluteDeltaMedian ?? 'n/a'} |`)
}
lines.push('')
lines.push('Per-run load avg (monitor max/mean) and order:')
lines.push('| Run | Pair | Variant | Order | Start | End | load before | load after | monitor max L1 / mean | disturbed |')
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for (const r of runChecks) lines.push(`| ${r.runId} | ${r.pair} | ${r.variant} | ${r.sequencePosition} | ${r.startedAt} | ${r.endedAt} | ${r.loadavgBefore.join('/')} | ${r.loadavgAfter.join('/')} | ${r.monitor ? r.monitor.maxL1.toFixed(2) + ' / ' + r.monitor.meanL1.toFixed(2) : 'n/a'} | ${r.disturbed ? 'YES' : 'no'} |`)
lines.push('')
lines.push('Metadata checks: ' + runChecks.map((r) => `${r.runId}: sha=${r.measuredShaMatches && r.logShaMatches ? 'ok' : 'FAIL'}, summaryDiff=${r.summaryMismatches.length}`).join('; '))
writeFileSync(path.join(path.dirname(dir), 'official-paired-analysis.md'), lines.join('\n'))
console.log(JSON.stringify({ out: path.join(path.dirname(dir), 'official-paired-analysis.json'), runs: runChecks.length, disturbedRuns: out.disturbedRuns, key: Object.fromEntries(['rt250DomMutationP50Ms','rt250DomMutationP95Ms','rt250PublishP50Ms','rt250PublishP95Ms','droppedFramesEstimate','scrollFrameP50Ms','scrollFrameP95Ms','rt20DomMutationP50Ms','rt20DomMutationP95Ms','rt20PublishP50Ms','rt20PublishP95Ms','dragMoveP50Ms','dragMutationP50Ms'].map((m) => [m, { b: paired[m].baselineMedian, a: paired[m].afterMedian, d: paired[m].medianDeltaPct, pd: paired[m].pairedMedianDeltaPct, over10: paired[m].over10Count }])) }, null, 2))
