#!/usr/bin/env node
// Round-five low-interference traced drag batch driver.
// Modes:
//   main           alternating baseline/after natural pairs (default 10)
//   cv-bilateral   blocks x 4 conditions: baseline natural, baseline cv-all, after natural, after cv-off
//                  (after fixture is the optimized product; use --blocks for number of blocks, default 10)
//   handle-bilateral blocks x 4 conditions: baseline natural, baseline handle-after, after natural, after handle-baseline
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(scriptDir, '..', '..', '..')
const probe = path.join(scriptDir, 'drag-trace-probe.mjs')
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
const required = ['label', 'outDir', 'mode', 'baselineUrl', 'afterUrl', 'baselineFixture', 'afterFixture', 'fixtureSource', 'baselineSha', 'afterSha']
for (const key of required) if (args[key] === undefined) throw new Error(`missing --${key}`)
const mode = args.mode
if (!['main', 'cv-bilateral', 'handle-bilateral'].includes(mode)) throw new Error(`unsupported --mode ${mode}`)
const mainPairs = Number(args.pairs ?? 10)
const controlBlocks = Number(args.blocks ?? (mode === 'handle-bilateral' ? 6 : 10))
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
const baselineFixtureHash = fileHash(path.join(args.baselineFixture, 'main.js'))
const afterFixtureHash = fileHash(path.join(args.afterFixture, 'main.js'))
const startedAt = new Date().toISOString()
const order = []
let sequence = 0

const runRound = (spec) => {
  sequence += 1
  const fileName = `${spec.fileStem}.json`
  const outFile = path.join(outDir, fileName)
  const traceRel = `traces/${spec.fileStem}.json.br`
  const traceFile = path.join(outDir, traceRel)
  const productSha = spec.variant === 'baseline' ? args.baselineSha : args.afterSha
  const fixture = spec.variant === 'baseline' ? args.baselineFixture : args.afterFixture
  const url = spec.variant === 'baseline' ? args.baselineUrl : args.afterUrl
  const probeArgs = [
    probe,
    '--url', url,
    '--out', outFile,
    '--variant', spec.variant,
    '--productSha', productSha,
    '--fixture', fixture,
    '--fixtureSource', args.fixtureSource,
    '--bodyStyle', spec.bodyStyle ?? 'natural',
    '--cssMode', spec.cssMode ?? 'natural',
    '--scheme', spec.scheme ?? args.label,
    '--sequence', String(sequence),
    '--pair', String(spec.pair),
    '--orderPosition', spec.orderPosition,
    '--rawTrace', traceFile,
  ]
  const started = Date.now()
  const result = spawnSync('taskset', ['-c', '0-3', process.execPath, ...probeArgs], { encoding: 'utf8', timeout: 180000 })
  const elapsedMs = Date.now() - started
  if (result.status !== 0) throw new Error(`probe failed for ${fileName}: ${result.stderr || result.stdout}`)
  const roundData = JSON.parse(readFileSync(outFile, 'utf8'))
  const entry = {
    sequence,
    file: fileName,
    fileSha256: fileHash(outFile),
    traceFile: traceRel,
    traceFileSha256: existsSync(traceFile) ? fileHash(traceFile) : null,
    rawTrace: roundData.rawTrace,
    variant: spec.variant,
    condition: `${spec.variant}-${spec.cssMode ?? 'natural'}`,
    cssMode: spec.cssMode ?? 'natural',
    scheme: spec.scheme ?? args.label,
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
  console.log(JSON.stringify({ sequence, file: fileName, variant: spec.variant, cssMode: entry.cssMode, elapsedMs, loadavgBefore: entry.loadavgBefore, rawTraceBytes: roundData.rawTrace?.compressedBytes ?? null }))
}

if (mode === 'main') {
  for (let pair = 1; pair <= mainPairs; pair += 1) {
    const sequenceOrder = pair % 2 === 0 ? ['after', 'baseline'] : ['baseline', 'after']
    const orderPosition = sequenceOrder[0] === 'baseline' ? 'baseline-first' : 'after-first'
    for (const variant of sequenceOrder) {
      runRound({
        variant,
        cssMode: 'natural',
        bodyStyle: 'natural',
        pair,
        orderPosition,
        fileStem: `main-pair-${String(pair).padStart(2, '0')}-${variant}`,
      })
    }
  }
} else {
  const isHandle = mode === 'handle-bilateral'
  const conditions = isHandle
    ? [
        { variant: 'baseline', cssMode: 'natural' },
        { variant: 'baseline', cssMode: 'handle-after' },
        { variant: 'after', cssMode: 'natural' },
        { variant: 'after', cssMode: 'handle-baseline' },
      ]
    : [
        { variant: 'baseline', cssMode: 'natural' },
        { variant: 'baseline', cssMode: 'cv-all' },
        { variant: 'after', cssMode: 'natural' },
        { variant: 'after', cssMode: 'cv-off' },
      ]
  for (let block = 1; block <= controlBlocks; block += 1) {
    const rotated = block % 2 === 1 ? conditions : [...conditions].reverse()
    rotated.forEach((condition, index) => {
      runRound({
        variant: condition.variant,
        cssMode: condition.cssMode,
        bodyStyle: 'natural',
        pair: block,
        orderPosition: `block-${block}-position-${index + 1}-of-4-${rotated[0].variant}-${rotated[0].cssMode}-first`,
        fileStem: `${isHandle ? 'handle' : 'cv'}-block-${String(block).padStart(2, '0')}-${String(index + 1)}-${condition.variant}-${condition.cssMode}`,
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
  schemaVersion: 2,
  kind: 'drag-trace-v5-batch',
  label: args.label,
  mode,
  startedAt,
  endedAt,
  gitHeadAtStart: gitHead,
  gitHeadAtEnd: readGitHead(),
  driver: { file: 'drag-trace-batch.mjs', sha256: fileHash(fileURLToPath(import.meta.url)) },
  probe: { file: 'drag-trace-probe.mjs', sha256: fileHash(probe) },
  command: { argv: process.argv.slice(2), taskset: '0-3', rawTrace: 'brotli(JSON.stringify({traceEvents})) per round' },
  sourceShas: { baseline: args.baselineSha, after: args.afterSha },
  fixture: {
    baselineDist: path.resolve(args.baselineFixture),
    afterDist: path.resolve(args.afterFixture),
    source: path.resolve(args.fixtureSource),
    baselineMainJsSha256: baselineFixtureHash,
    afterMainJsSha256: afterFixtureHash,
  },
  baselineUrl: args.baselineUrl,
  afterUrl: args.afterUrl,
  expectedRounds: mode === 'main' ? mainPairs * 2 : controlBlocks * 4,
  order,
  files,
  traceFiles,
  endedLoadavg: readLoadavg(),
}
writeFileSync(path.join(outDir, 'batch-manifest.json'), JSON.stringify(manifest, null, 2))
console.log(JSON.stringify({ manifest: path.join(outDir, 'batch-manifest.json'), rounds: order.length, traceFiles: traceFiles.length, label: args.label, mode }))
