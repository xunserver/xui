#!/usr/bin/env node
// Paired same-environment browser perf runner around the unchanged collect-browser-perf.mjs single mode.
// Records source SHA, fixture build/source hashes, run id, timestamps, loadavg, command, raw measured JSON and log per run.
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(scriptDir, '..', '..', '..')
const args = {}
for (let index = 2; index < process.argv.length; index += 1) {
  const token = process.argv[index]
  if (!token.startsWith('--')) continue
  const key = token.slice(2)
  const next = process.argv[index + 1]
  if (next === undefined || next.startsWith('--')) args[key] = 'true'
  else {
    args[key] = next
    index += 1
  }
}
const required = ['label', 'outDir', 'baselineUrl', 'baselineFixture', 'baselineSha', 'afterUrl', 'afterFixture', 'afterSha']
for (const key of required) if (args[key] === undefined) throw new Error(`missing --${key}`)
const pairs = Number(args.pairs ?? 5)
const warmups = Number(args.warmups ?? 1)
const outDir = path.resolve(args.outDir)
const collector = path.join(scriptDir, 'scripts', 'collect-browser-perf.mjs')
const fixtureSource = path.resolve(args.fixtureSource ?? '/var/tmp/xui-p4-after-48d05ed/fixture-source')
mkdirSync(outDir, { recursive: true })
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const fileSha = (file) => sha256(readFileSync(file))
const readLoadavg = () => readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/).slice(0, 3).map(Number)
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const quantile = (values, q) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b)
  if (!clean.length) return null
  const index = (clean.length - 1) * q
  const lo = Math.floor(index)
  const hi = Math.ceil(index)
  return lo === hi ? clean[lo] : clean[lo] + (clean[hi] - clean[lo]) * (index - lo)
}
const mean = (values) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  return clean.length ? clean.reduce((a, b) => a + b, 0) / clean.length : null
}
const r4 = (value) => (typeof value === 'number' && Number.isFinite(value) ? Number(value.toFixed(4)) : null)
const deltaPct = (before, after) => {
  if (typeof before !== 'number' || typeof after !== 'number' || !Number.isFinite(before) || !Number.isFinite(after)) return null
  if (before === 0) return after === 0 ? 0 : null
  return r4(((after - before) / Math.abs(before)) * 100)
}
const summarize = (values) => {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  if (!clean.length) return { n: 0, mean: null, median: null, p95: null, min: null, max: null }
  return { n: clean.length, mean: r4(mean(clean)), median: r4(quantile(clean, 0.5)), p95: r4(quantile(clean, 0.95)), min: r4(Math.min(...clean)), max: r4(Math.max(...clean)) }
}
const targets = {
  baseline: { url: args.baselineUrl, fixture: path.resolve(args.baselineFixture), sha: args.baselineSha },
  after: { url: args.afterUrl, fixture: path.resolve(args.afterFixture), sha: args.afterSha },
}
const fixtureInfo = (fixture) => {
  const files = {}
  for (const name of ['index.html', 'main.js', 'main.css', 'build-manifest.json']) {
    const full = path.join(fixture, name)
    if (existsSync(full)) files[name] = { bytes: readFileSync(full).length, sha256: fileSha(full) }
  }
  return { path: fixture, files, mainJsSha256: files['main.js']?.sha256 ?? null, buildManifestSha256: files['build-manifest.json']?.sha256 ?? null }
}
const sourceHash = (() => {
  const entries = []
  for (const name of ['index.html', 'src/main.tsx', 'src/PerfApp.tsx', 'src/ShowcaseApp.tsx', 'src/fixture.css', 'src/data.ts', 'src/realtime.ts']) {
    const full = path.join(fixtureSource, name)
    if (existsSync(full)) entries.push(`${fileSha(full)}  ${name}`)
  }
  return { path: fixtureSource, files: entries.length, sha256: sha256(entries.join('\n')) }
})()
const derive = (raw) => {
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
    scrollMountedRows: raw.scroll?.rowIntegrity?.mountedRowCount ?? null,
    scrollUniqueIds: raw.scroll?.rowIntegrity?.uniqueIds ?? null,
    scrollContiguous: raw.scroll?.rowIntegrity?.contiguous ?? null,
    rt20Ticks: raw.realtime20?.ticks?.length ?? 0,
    rt20PublishP50Ms: quantile(tickValues(raw.realtime20), 0.5),
    rt20PublishP95Ms: quantile(tickValues(raw.realtime20), 0.95),
    rt20DomMutationP50Ms: quantile(rt20Mutations, 0.5),
    rt20DomMutationP95Ms: quantile(rt20Mutations, 0.95),
    rt20MountedRows: raw.realtime20?.metrics?.rows ?? null,
    rt20SubscriptionPeak: raw.realtime20?.metrics?.store?.peakListeners ?? null,
    rt250Ticks: raw.realtime250?.ticks?.length ?? 0,
    rt250PublishP50Ms: quantile(tickValues(raw.realtime250), 0.5),
    rt250PublishP95Ms: quantile(tickValues(raw.realtime250), 0.95),
    rt250DomMutationP50Ms: quantile(rt250Mutations, 0.5),
    rt250DomMutationP95Ms: quantile(rt250Mutations, 0.95),
    dragMoves: raw.drag?.moves?.length ?? 0,
    dragMoveP50Ms: quantile((raw.drag?.moves ?? []).map((move) => move.delay), 0.5),
    dragMutationP50Ms: quantile((raw.drag?.mutations ?? []).map((entry) => entry.delay), 0.5),
    pageErrors: raw.pageErrors?.length ?? 0,
    consoleErrors: raw.consoleErrors?.length ?? 0,
    error: raw.error ?? null,
  }
}
const order = []
const warmupEntries = []
const runOne = (pair, variant, kind, orderPosition, warmup = 0) => {
  const target = targets[variant]
  const runId = `${args.label}-${kind}-${kind === 'warmup' ? 'warmup-' + warmup : 'pair-' + String(pair).padStart(2, '0')}-${variant}`
  const runDir = path.join(outDir, 'runs', runId)
  const metricsDir = path.join(runDir, 'browser-metrics')
  mkdirSync(metricsDir, { recursive: true })
  const logPath = path.join(runDir, 'run.log')
  const startedAt = new Date().toISOString()
  const loadavgBefore = readLoadavg()
  const collectorArgs = ['-c', '0-3', process.execPath, collector, 'single', target.sha, 'measured-1', '1']
  const result = spawnSync('taskset', collectorArgs, {
    encoding: 'utf8',
    timeout: 300000,
    env: { ...process.env, X_WORKSPACE_ROOT: workspace, X_EVIDENCE_DIR: runDir, X_FIXTURE_BASE: target.url },
  })
  const log = `# runId=${runId}\n# command=taskset ${collectorArgs.join(' ')}\n# env X_FIXTURE_BASE=${target.url} X_EVIDENCE_DIR=${runDir}\n# sourceSha=${target.sha}\n# fixture=${target.fixture}\n# startedAt=${startedAt}\n# loadavgBefore=${loadavgBefore.join(' ')}\n${result.stdout ?? ''}${result.stderr ?? ''}`
  writeFileSync(logPath, log)
  const endedAt = new Date().toISOString()
  const loadavgAfter = readLoadavg()
  const measuredPath = path.join(metricsDir, 'measured-1.json')
  if (!existsSync(measuredPath)) throw new Error(`missing measured JSON for ${runId}: ${result.stderr || result.stdout}`)
  const raw = readJson(measuredPath)
  const summary = derive(raw)
  const entry = {
    runId,
    kind,
    pair,
    variant,
    orderPosition,
    productSourceSha: target.sha,
    fixture: fixtureInfo(target.fixture),
    fixtureSource: sourceHash,
    url: target.url,
    command: ['taskset', ...collectorArgs],
    env: { X_FIXTURE_BASE: target.url, X_EVIDENCE_DIR: runDir },
    collector: { file: 'scripts/collect-browser-perf.mjs', sha256: fileSha(collector) },
    startedAt,
    endedAt,
    rawStartedAt: raw.startedAt ?? null,
    rawEndedAt: raw.endedAt ?? null,
    loadavgBefore,
    loadavgAfter,
    rawEnvironmentLoadavg: raw.environment?.loadavg ?? null,
    browser: raw.browser ?? null,
    exitCode: result.status,
    log: path.relative(outDir, logPath),
    logSha256: fileSha(logPath),
    measured: path.relative(outDir, measuredPath),
    measuredSha256: fileSha(measuredPath),
    summary,
  }
  writeFileSync(path.join(runDir, 'run-meta.json'), JSON.stringify(entry, null, 2))
  console.log(JSON.stringify({ runId, variant, pair, kind, exitCode: result.status, mountMs: summary.mountToVisibleMs, scrollP50: summary.scrollFrameP50Ms, scrollP95: summary.scrollFrameP95Ms, dropped: summary.droppedFramesEstimate, rt20Ticks: summary.rt20Ticks, rt20DomP95: summary.rt20DomMutationP95Ms, loadavgBefore, loadavgAfter }))
  if (result.status !== 0) throw new Error(`collector failed for ${runId}`)
  return entry
}
for (let warmup = 1; warmup <= warmups; warmup += 1) {
  for (const variant of ['baseline', 'after']) {
    warmupEntries.push(runOne(warmup, variant, 'warmup', `${variant}-warmup`, warmup))
  }
}
for (let pair = 1; pair <= pairs; pair += 1) {
  const sequenceOrder = pair % 2 === 0 ? ['after', 'baseline'] : ['baseline', 'after']
  const orderPosition = sequenceOrder[0] === 'baseline' ? 'baseline-first' : 'after-first'
  for (const variant of sequenceOrder) order.push(runOne(pair, variant, 'measured', orderPosition))
}
const measuredByVariant = (variant) => order.filter((entry) => entry.variant === variant)
const metricNames = ['mountToVisibleMs', 'scrollFrameP50Ms', 'scrollFrameP95Ms', 'scrollFrameMaxMs', 'droppedFramesEstimate', 'rt20Ticks', 'rt20PublishP50Ms', 'rt20PublishP95Ms', 'rt20DomMutationP50Ms', 'rt20DomMutationP95Ms', 'rt20MountedRows', 'rt20SubscriptionPeak', 'rt250Ticks', 'rt250PublishP50Ms', 'rt250PublishP95Ms', 'rt250DomMutationP50Ms', 'rt250DomMutationP95Ms', 'dragMoves', 'dragMoveP50Ms', 'dragMutationP50Ms', 'pageErrors', 'consoleErrors']
const variantAggregate = {}
for (const variant of ['baseline', 'after']) {
  const entries = measuredByVariant(variant)
  variantAggregate[variant] = {
    rounds: entries.length,
    metrics: Object.fromEntries(metricNames.map((metric) => [metric, summarize(entries.map((entry) => entry.summary[metric]))])),
    rawTraceBytes: 0,
  }
}
const paired = {}
for (const metric of metricNames) {
  const rows = []
  for (let pair = 1; pair <= pairs; pair += 1) {
    const base = order.find((entry) => entry.kind === 'measured' && entry.pair === pair && entry.variant === 'baseline')
    const after = order.find((entry) => entry.kind === 'measured' && entry.pair === pair && entry.variant === 'after')
    if (!base || !after) continue
    const b = base.summary[metric]
    const a = after.summary[metric]
    if (typeof b !== 'number' || typeof a !== 'number') continue
    rows.push({ pair, baseline: r4(b), after: r4(a), absoluteDelta: r4(a - b), deltaPct: deltaPct(b, a) })
  }
  const deltas = rows.map((row) => row.absoluteDelta)
  paired[metric] = {
    rows,
    denominator: rows.length,
    over10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct > 10).length,
    strictlyFasterOver10Pct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < -10).length,
    negativeDeltaPct: rows.filter((row) => row.deltaPct !== null && row.deltaPct < 0).length,
    absoluteDeltaMean: r4(mean(deltas)),
    absoluteDeltaMedian: r4(quantile(deltas, 0.5)),
    baselineMedian: r4(quantile(rows.map((row) => row.baseline), 0.5)),
    afterMedian: r4(quantile(rows.map((row) => row.after), 0.5)),
    medianDeltaPct: deltaPct(quantile(rows.map((row) => row.baseline), 0.5), quantile(rows.map((row) => row.after), 0.5)),
  }
}
const manifest = {
  schemaVersion: 1,
  kind: 'browser-perf-paired-v1',
  label: args.label,
  generatedAt: new Date().toISOString(),
  pairs,
  warmups,
  protocol: 'Fresh Chromium per run via unchanged scripts/collect-browser-perf.mjs single <sha> measured-1 1; alternating baseline/after pairs (even pairs reversed); taskset 0-3; unchanged 30s 250ms and 30s 20Hz loads, 210-frame scroll trajectory, drag, keyboard, 10x tab lifecycle; per-run source SHA, fixture build/source hashes, run id, timestamps, loadavg before/after, raw measured JSON and log hashes recorded.',
  collector: { file: 'scripts/collect-browser-perf.mjs', sha256: fileSha(collector) },
  wrapper: { file: 'browser-perf-paired.mjs', sha256: fileSha(fileURLToPath(import.meta.url)) },
  fixtureSource: sourceHash,
  targets: {
    baseline: { sha: args.baselineSha, fixture: fixtureInfo(targets.baseline.fixture), url: args.baselineUrl },
    after: { sha: args.afterSha, fixture: fixtureInfo(targets.after.fixture), url: args.afterUrl },
  },
  fixtureHashes: { baselineMainJsSha256: fixtureInfo(targets.baseline.fixture).mainJsSha256, afterMainJsSha256: fixtureInfo(targets.after.fixture).mainJsSha256 },
  warmups: warmupEntries,
  order,
  variantAggregate,
  paired,
  notes: {
    screening: 'Paired same-environment evidence; carry loadavg per round. 20Hz publish p50 remains phase-sensitive; dropped frame definition matches collector sum(max(0, round(delta/(1000/60))-1)).',
    sourceBinding: 'Each run has run-meta.json and run.log beside raw browser-metrics/measured-1.json with matching SHA-256 hashes recorded in this manifest; raw collector JSON is preserved unchanged.',
  },
}
writeFileSync(path.join(outDir, 'paired-manifest.json'), JSON.stringify(manifest, null, 2))
console.log(JSON.stringify({ manifest: path.join(outDir, 'paired-manifest.json'), pairs, warmups, runs: order.length, variants: variantAggregate, paired }, null, 2))
