#!/usr/bin/env node
// Round-six alternating trace/control batch driver.
// Modes: main (baseline vs fixed alternating pairs, single drag trace on)
//        controls (blocks x 12 conditions: CV range, inline/CSS, old/fixed, warmup, trace on/off, 3 drags)
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(scriptDir, '..', '..', '..')
const probe = path.join(scriptDir, 'drag-trace-probe-r6.mjs')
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
const required = ['label', 'outDir', 'mode', 'baselineUrl', 'baselineFixture', 'afterUrl', 'afterFixture', 'fixtureSource', 'baselineSha', 'afterSha']
for (const key of required) if (args[key] === undefined) throw new Error(`missing --${key}`)
const mode = args.mode
if (!['main', 'controls'].includes(mode)) throw new Error(`unsupported --mode ${mode}`)
const mainPairs = Number(args.pairs ?? 10)
const controlBlocks = Number(args.blocks ?? 4)
const outDir = path.resolve(args.outDir)
const traceDir = path.join(outDir, 'traces')
mkdirSync(traceDir, { recursive: true })
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const fileHash = (file) => sha256(readFileSync(file))
const readLoadavg = () => readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/).slice(0, 3).map(Number)
const readGitHead = () => {
  const result = spawnSync('git', ['-C', workspace, 'rev-parse', 'HEAD'], { encoding: 'utf8' })
  return result.status === 0 ? result.stdout.trim() : null
}
const gitHead = readGitHead()
const targets = {
  baseline: {
    url: args.baselineUrl,
    fixture: args.baselineFixture,
    sha: args.baselineSha,
  },
  fixed: {
    url: args.afterUrl,
    fixture: args.afterFixture,
    sha: args.afterSha,
  },
  old: {
    url: args.oldUrl,
    fixture: args.oldFixture,
    sha: args.oldSha ?? '201d4d61ff62760d5207703643caf889e8c4814f',
  },
  current: {
    url: args.currentUrl,
    fixture: args.currentFixture,
    sha: args.currentSha ?? '48d05edcd0c555a7f1faae5fdec7cc28db447580',
  },
}
const fixtureHashes = Object.fromEntries(Object.entries(targets).map(([key, target]) => [key, {
  url: target.url ?? null,
  fixture: target.fixture ? path.resolve(target.fixture) : null,
  mainJsSha256: target.fixture && existsSync(path.join(target.fixture, 'main.js')) ? fileHash(path.join(target.fixture, 'main.js')) : null,
  mainCssSha256: target.fixture && existsSync(path.join(target.fixture, 'main.css')) ? fileHash(path.join(target.fixture, 'main.css')) : null,
  sourceSha: target.sha,
}]))
const startedAt = new Date().toISOString()
const order = []
let sequence = 0

const runRound = (spec) => {
  sequence += 1
  const target = targets[spec.fixtureKey]
  if (!target.url || !target.fixture) throw new Error(`missing target config for ${spec.fixtureKey}`)
  const fileName = `${spec.fileStem}.json`
  const outFile = path.join(outDir, fileName)
  const traceRel = spec.trace === false ? null : `traces/${spec.fileStem}.json.br`
  const traceFile = traceRel === null ? null : path.join(outDir, traceRel)
  const probeArgs = [
    probe,
    '--url', target.url,
    '--out', outFile,
    '--variant', spec.variant ?? spec.fixtureKey,
    '--productSha', target.sha,
    '--fixture', target.fixture,
    '--fixtureSource', args.fixtureSource,
    '--bodyStyle', spec.bodyStyle ?? 'natural',
    '--cssMode', spec.cssMode ?? 'natural',
    '--scheme', spec.scheme ?? args.label,
    '--sequence', String(sequence),
    '--pair', String(spec.pair),
    '--orderPosition', spec.orderPosition,
    '--drags', String(spec.drags ?? 1),
    '--dragGapMs', String(spec.dragGapMs ?? 150),
    '--trace', spec.trace === false ? 'off' : 'on',
    '--warmup', spec.warmup ?? 'none',
  ]
  if (traceFile !== null) probeArgs.push('--rawTrace', traceFile)
  const started = Date.now()
  const result = spawnSync('taskset', ['-c', '0-3', process.execPath, ...probeArgs], { encoding: 'utf8', timeout: 240000 })
  const elapsedMs = Date.now() - started
  if (result.status !== 0) throw new Error(`probe failed for ${fileName}: ${result.stderr || result.stdout}`)
  const roundData = JSON.parse(readFileSync(outFile, 'utf8'))
  const entry = {
    sequence,
    file: fileName,
    fileSha256: fileHash(outFile),
    traceFile: traceRel,
    traceFileSha256: traceFile !== null && existsSync(traceFile) ? fileHash(traceFile) : null,
    rawTrace: roundData.rawTrace,
    fixtureKey: spec.fixtureKey,
    variant: spec.variant ?? spec.fixtureKey,
    condition: spec.condition,
    cssMode: spec.cssMode ?? 'natural',
    scheme: spec.scheme ?? args.label,
    drags: spec.drags ?? 1,
    traceEnabled: spec.trace !== false,
    warmup: spec.warmup ?? 'none',
    pair: spec.pair,
    orderPosition: spec.orderPosition,
    startedAt: roundData.startedAt,
    endedAt: roundData.endedAt,
    elapsedMs,
    loadavgBefore: roundData.loadavgBefore,
    loadavgAfter: roundData.loadavgAfter,
    productSourceSha: roundData.productSourceSha,
    workspaceHeadSha: roundData.workspaceHeadSha,
    fixtureBuildHash: roundData.fixture.buildHash.sha256,
    targetSummary: (() => {
      const counts = {}
      for (const move of roundData.moves) {
        const key = `${move.target?.tag ?? 'null'}|${move.target?.className ?? ''}|${move.target?.depth ?? ''}`
        counts[key] = (counts[key] ?? 0) + 1
      }
      return counts
    })(),
  }
  order.push(entry)
  console.log(JSON.stringify({ sequence, file: fileName, fixtureKey: spec.fixtureKey, condition: spec.condition, drags: entry.drags, traceEnabled: entry.traceEnabled, elapsedMs, loadavgBefore: entry.loadavgBefore, rawTraceBytes: roundData.rawTrace?.compressedBytes ?? null }))
}

if (mode === 'main') {
  for (let pair = 1; pair <= mainPairs; pair += 1) {
    const sequenceOrder = pair % 2 === 0 ? ['fixed', 'baseline'] : ['baseline', 'fixed']
    const orderPosition = sequenceOrder[0] === 'baseline' ? 'baseline-first' : 'fixed-first'
    for (const fixtureKey of sequenceOrder) {
      runRound({
        fixtureKey,
        variant: fixtureKey === 'baseline' ? 'baseline' : 'after',
        cssMode: 'natural',
        bodyStyle: 'natural',
        drags: 1,
        trace: true,
        warmup: 'none',
        pair,
        orderPosition,
        fileStem: `r6-main-pair-${String(pair).padStart(2, '0')}-${fixtureKey}`,
      })
    }
  }
} else {
  const conditions = [
    { condition: 'baseline-natural-d3-on', fixtureKey: 'baseline', variant: 'baseline', cssMode: 'natural', drags: 3, trace: true },
    { condition: 'baseline-cv-all-d3-on', fixtureKey: 'baseline', variant: 'baseline', cssMode: 'cv-all', drags: 3, trace: true },
    { condition: 'current-natural-d3-on', fixtureKey: 'current', variant: 'baseline', cssMode: 'natural', drags: 3, trace: true },
    { condition: 'current-cv-off-d3-on', fixtureKey: 'current', variant: 'baseline', cssMode: 'cv-off', drags: 3, trace: true },
    { condition: 'old-natural-d3-on', fixtureKey: 'old', variant: 'after', cssMode: 'natural', drags: 3, trace: true },
    { condition: 'old-natural-blank-d3-on', fixtureKey: 'old', variant: 'after', cssMode: 'natural', drags: 3, trace: true, warmup: 'blank' },
    { condition: 'fixed-natural-d3-on', fixtureKey: 'fixed', variant: 'after', cssMode: 'natural', drags: 3, trace: true },
    { condition: 'fixed-natural-blank-d3-on', fixtureKey: 'fixed', variant: 'after', cssMode: 'natural', drags: 3, trace: true, warmup: 'blank' },
    { condition: 'fixed-cv-all-d3-on', fixtureKey: 'fixed', variant: 'after', cssMode: 'cv-all', drags: 3, trace: true },
    { condition: 'fixed-cv-off-d3-on', fixtureKey: 'fixed', variant: 'after', cssMode: 'cv-off', drags: 3, trace: true },
    { condition: 'fixed-natural-d3-off', fixtureKey: 'fixed', variant: 'after', cssMode: 'natural', drags: 3, trace: false },
    { condition: 'old-natural-d3-off', fixtureKey: 'old', variant: 'after', cssMode: 'natural', drags: 3, trace: false },
  ]
  for (let block = 1; block <= controlBlocks; block += 1) {
    const rotated = block % 2 === 1 ? conditions : [...conditions].reverse()
    rotated.forEach((condition, index) => {
      runRound({
        ...condition,
        bodyStyle: 'natural',
        pair: block,
        orderPosition: `block-${block}-position-${index + 1}-of-${conditions.length}-${rotated[0].condition}-first`,
        fileStem: `r6-control-block-${String(block).padStart(2, '0')}-${String(index + 1)}-${condition.condition}`,
      })
    })
  }
}
const endedAt = new Date().toISOString()
const files = readdirSync(outDir)
  .filter((name) => name.endsWith('.json') && name !== 'batch-manifest.json')
  .sort()
  .map((name) => ({ name, sha256: fileHash(path.join(outDir, name)) }))
const traceFiles = readdirSync(traceDir)
  .filter((name) => name.endsWith('.json.br'))
  .sort()
  .map((name) => ({ name: `traces/${name}`, sha256: fileHash(path.join(traceDir, name)), bytes: readFileSync(path.join(traceDir, name)).length }))
const manifest = {
  schemaVersion: 3,
  kind: 'drag-trace-v6-batch',
  label: args.label,
  mode,
  startedAt,
  endedAt,
  gitHeadAtStart: gitHead,
  gitHeadAtEnd: readGitHead(),
  driver: { file: 'drag-trace-batch-r6.mjs', sha256: fileHash(fileURLToPath(import.meta.url)) },
  probe: { file: 'drag-trace-probe-r6.mjs', sha256: fileHash(probe) },
  command: { argv: process.argv.slice(2), taskset: '0-3', rawTrace: 'brotli(JSON.stringify({traceEvents})) per trace-on round; trace-off rounds record liveness/frame/longtask proxies only' },
  sourceShas: { baseline: args.baselineSha, after: args.afterSha },
  fixture: {
    baselineDist: path.resolve(args.baselineFixture),
    afterDist: path.resolve(args.afterFixture),
    source: path.resolve(args.fixtureSource),
    ...fixtureHashes,
  },
  baselineUrl: args.baselineUrl,
  afterUrl: args.afterUrl,
  expectedRounds: mode === 'main' ? mainPairs * 2 : controlBlocks * 12,
  order,
  files,
  traceFiles,
  endedLoadavg: readLoadavg(),
}
writeFileSync(path.join(outDir, 'batch-manifest.json'), JSON.stringify(manifest, null, 2))
console.log(JSON.stringify({ manifest: path.join(outDir, 'batch-manifest.json'), rounds: order.length, traceFiles: traceFiles.length, label: args.label, mode }))
