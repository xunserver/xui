#!/usr/bin/env node
// Low-interference alternating batch driver for drag-trace-probe.mjs.
// Records complete execution order, per-round timestamps/loadavg, source SHAs and fixture hashes in batch-manifest.json.
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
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
const required = ['label', 'outDir', 'baselineUrl', 'afterUrl', 'baselineFixture', 'afterFixture', 'fixtureSource', 'baselineSha', 'afterSha']
for (const key of required) if (args[key] === undefined) throw new Error(`missing --${key}`)
const mainPairs = Number(args.mainPairs ?? 10)
const controlBlocks = Number(args.controlBlocks ?? 6)
const mode = args.mode ?? 'both'
const outDir = path.resolve(args.outDir)
mkdirSync(outDir, { recursive: true })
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

const runRound = (round) => {
  sequence += 1
  const fileName = round.fileName ?? `round-${String(sequence).padStart(2, '0')}-${round.variant}-${round.bodyStyle}.json`
  const outFile = path.join(outDir, fileName)
  const productSha = round.variant === 'baseline' ? args.baselineSha : args.afterSha
  const fixture = round.variant === 'baseline' ? args.baselineFixture : args.afterFixture
  const url = round.variant === 'baseline' ? args.baselineUrl : args.afterUrl
  const probeArgs = [
    probe,
    '--url', url,
    '--out', outFile,
    '--variant', round.variant,
    '--productSha', productSha,
    '--fixture', fixture,
    '--fixtureSource', args.fixtureSource,
    '--bodyStyle', round.bodyStyle,
    '--sequence', String(sequence),
    '--pair', String(round.pair),
    '--orderPosition', round.orderPosition,
  ]
  const started = Date.now()
  const result = spawnSync('taskset', ['-c', '0-3', process.execPath, ...probeArgs], { encoding: 'utf8', timeout: 120000 })
  const elapsedMs = Date.now() - started
  if (result.status !== 0) {
    throw new Error(`probe failed for ${fileName}: ${result.stderr || result.stdout}`)
  }
  const roundData = JSON.parse(readFileSync(outFile, 'utf8'))
  const entry = {
    sequence,
    fileName,
    fileSha256: fileHash(outFile),
    variant: round.variant,
    bodyStyle: round.bodyStyle,
    pair: round.pair,
    orderPosition: round.orderPosition,
    startedAt: roundData.startedAt,
    endedAt: roundData.endedAt,
    elapsedMs,
    loadavgBefore: roundData.loadavgBefore,
    loadavgAfter: roundData.loadavgAfter,
    productSourceSha: roundData.productSourceSha,
    fixtureBuildHash: roundData.fixture.buildHash.sha256,
  }
  order.push(entry)
  console.log(JSON.stringify({ sequence, fileName, variant: round.variant, bodyStyle: round.bodyStyle, elapsedMs, loadavgBefore: entry.loadavgBefore, loadavgAfter: entry.loadavgAfter }))
}

if (mode === 'main' || mode === 'both') {
  for (let pair = 1; pair <= mainPairs; pair += 1) {
    const orderNames = pair % 2 === 0 ? ['after', 'baseline'] : ['baseline', 'after']
    const orderPosition = orderNames[0] === 'baseline' ? 'baseline-first' : 'after-first'
    for (const variant of orderNames) {
      runRound({ variant, bodyStyle: 'natural', pair, orderPosition, fileName: `main-pair-${String(pair).padStart(2, '0')}-${variant}.json` })
    }
  }
}
if (mode === 'body-style' || mode === 'both') {
  const conditions = [
    { variant: 'baseline', bodyStyle: 'natural' },
    { variant: 'baseline', bodyStyle: 'force-on' },
    { variant: 'after', bodyStyle: 'natural' },
    { variant: 'after', bodyStyle: 'force-off' },
  ]
  for (let block = 1; block <= controlBlocks; block += 1) {
    const rotated = block % 2 === 1 ? conditions : [...conditions].reverse()
    rotated.forEach((condition, index) => {
      const orderPosition = `block-${block}-position-${index + 1}-of-4-${rotated[0].variant}-${rotated[0].bodyStyle}-first`
      runRound({
        variant: condition.variant,
        bodyStyle: condition.bodyStyle,
        pair: block,
        orderPosition,
        fileName: `body-style-block-${String(block).padStart(2, '0')}-${String(index + 1)}-${condition.variant}-${condition.bodyStyle}.json`,
      })
    })
  }
}
const endedAt = new Date().toISOString()
const manifest = {
  schemaVersion: 1,
  kind: 'drag-trace-batch',
  label: args.label,
  startedAt,
  endedAt,
  gitHeadAtStart: gitHead,
  gitHeadAtEnd: readGitHead(),
  driver: { file: 'drag-trace-batch.mjs', sha256: fileHash(fileURLToPath(import.meta.url)) },
  probe: { file: 'drag-trace-probe.mjs', sha256: fileHash(probe) },
  command: { argv: process.argv.slice(2), taskset: '0-3' },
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
  order,
  files: readdirSync(outDir).filter((name) => name.endsWith('.json') && name !== 'batch-manifest.json').sort().map((name) => ({ name, sha256: fileHash(path.join(outDir, name)) })),
  endedLoadavg: readLoadavg(),
}
writeFileSync(path.join(outDir, 'batch-manifest.json'), JSON.stringify(manifest, null, 2))
console.log(JSON.stringify({ manifest: path.join(outDir, 'batch-manifest.json'), rounds: order.length, label: args.label }))
