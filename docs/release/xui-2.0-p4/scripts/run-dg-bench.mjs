#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'
import { cpus, platform, release, totalmem, freemem, loadavg } from 'node:os'

const outDir = process.argv[2]
const rounds = Number(process.argv[3] ?? 7)
if (!outDir) throw new Error('usage: run-dg-bench.mjs <outDir> [rounds]')
mkdirSync(outDir, { recursive: true })
const cwd = process.cwd()
const logPath = `${outDir}/commands.log`
writeFileSync(logPath, '')
function run(label, args) {
  const started = new Date().toISOString()
  const result = { label, args, started, stdout: '', stderr: '', exitCode: 0 }
  try {
    result.stdout = execFileSync('pnpm', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  } catch (error) {
    result.exitCode = error.status ?? 1
    result.stdout = error.stdout?.toString?.() ?? ''
    result.stderr = error.stderr?.toString?.() ?? ''
  }
  result.ended = new Date().toISOString()
  appendFileSync(logPath, `### ${label} (${started} -> ${result.ended}) exit=${result.exitCode}\npnpm ${args.join(' ')}\n--- stdout ---\n${result.stdout}\n--- stderr ---\n${result.stderr}\n`)
  return result
}
const env = {
  generatedAt: new Date().toISOString(),
  platform: `${platform()} ${release()} ${process.arch}`,
  cpu: cpus().map((c) => c.model),
  cpuCount: cpus().length,
  totalMem: totalmem(),
  freeMem: freemem(),
  loadavg: loadavg(),
  node: process.version,
  pnpm: execFileSync('pnpm', ['--version'], { cwd, encoding: 'utf8' }).trim(),
  gitHead: execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim(),
}
writeFileSync(`${outDir}/environment.json`, JSON.stringify(env, null, 2))
const commandRun = run('bench:data-grid', ['bench:data-grid'])
writeFileSync(`${outDir}/bench-command-raw.txt`, commandRun.stdout)
const checkRun = run('bench:data-grid:check', ['bench:data-grid:check'])
writeFileSync(`${outDir}/bench-check-raw.txt`, checkRun.stdout + checkRun.stderr)
const roundsData = []
for (let i = 1; i <= rounds; i += 1) {
  const load = loadavg()
  const result = run(`round-${i}`, ['--filter', '@xunserver/xui', 'exec', 'node', 'bench/bench.mjs'])
  let parsed = null
  try { parsed = JSON.parse(result.stdout) } catch {}
  roundsData.push({ round: i, loadavg: load, exitCode: result.exitCode, stderr: result.stderr, report: parsed })
  writeFileSync(`${outDir}/bench-round-${i}.json`, result.stdout)
}
const timing = ['sortMs','sortedInteractionMs','columnModelMs','virtualizerMs','framePublishMs']
const structural = ['mountedRows','visibleCells','realtimeSubscriptions','frameSubscriptions','updatesPerKeyPerFrame']
function median(values) { const s = [...values].sort((a,b)=>a-b); const m = Math.floor(s.length/2); return s.length % 2 ? s[m] : (s[m-1]+s[m])/2 }
function p95(values) { const s = [...values].sort((a,b)=>a-b); const idx = Math.min(s.length-1, Math.ceil(0.95*s.length)-1); return s[idx] }
const summary = { rounds, timing: {}, normalized: {}, structural: {}, calibrationMs: [] }
for (const r of roundsData) if (r.report) summary.calibrationMs.push(r.report.calibrationMs)
for (const key of timing) {
  const raw = roundsData.map(r => r.report?.[key]).filter(v => typeof v === 'number')
  const norm = roundsData.map(r => r.report?.normalized?.[key]).filter(v => typeof v === 'number')
  summary.timing[key] = { values: raw, median: median(raw), min: Math.min(...raw), max: Math.max(...raw), p95: p95(raw) }
  summary.normalized[key] = { values: norm, median: median(norm), min: Math.min(...norm), max: Math.max(...norm), p95: p95(norm) }
}
for (const key of structural) {
  const raw = roundsData.map(r => r.report?.[key])
  summary.structural[key] = { values: raw, allEqual: raw.every(v => v === raw[0]), value: raw[0] }
}
summary.calibrationMs = { values: summary.calibrationMs, median: median(summary.calibrationMs), min: Math.min(...summary.calibrationMs), max: Math.max(...summary.calibrationMs) }
summary.commandExit = commandRun.exitCode
summary.checkExit = checkRun.exitCode
writeFileSync(`${outDir}/bench-summary.json`, JSON.stringify(summary, null, 2))
console.log(JSON.stringify(summary, null, 2))
