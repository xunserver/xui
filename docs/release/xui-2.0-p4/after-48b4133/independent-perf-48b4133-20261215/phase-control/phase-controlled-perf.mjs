#!/usr/bin/env node
// Extra controlled experiment (does NOT replace official paired results).
// Uses the same public-dist fixture, seed, load and Playwright Chromium.
// Adds a continuous rAF clock and schedules the fixture's own tick path at 8 evenly
// balanced phases relative to frame boundaries, cycling phases across ticks.
// Separates:
//   - official scheduling proxy: MutationObserver callback -> next rAF callback
//   - scheduling wait from tick call to next rAF frame boundary
//   - in-frame update work: frame boundary -> DOM MutationObserver callback
//   - tick->mutation total (scheduler wait + in-frame work)
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const WORKSPACE = process.env.X_WORKSPACE_ROOT ?? '/home/xun/orca/workspaces/xui/xui-p4-grid-terminal'
const require = createRequire(`${WORKSPACE}/package.json`)
const { chromium } = require('@playwright/test')
const args = {}
for (let i = 2; i < process.argv.length; i += 1) {
  const t = process.argv[i]
  if (!t.startsWith('--')) continue
  const k = t.slice(2)
  const n = process.argv[i + 1]
  if (n === undefined || n.startsWith('--')) args[k] = 'true'
  else { args[k] = n; i += 1 }
}
for (const req of ['label', 'outDir', 'baselineUrl', 'baselineFixture', 'baselineSha', 'afterUrl', 'afterFixture', 'afterSha']) {
  if (args[req] === undefined) throw new Error(`missing --${req}`)
}
const pairs = Number(args.pairs ?? 5)
const warmupTicks = Number(args.warmupTicks ?? 8)
const measuredTicks = Number(args.measuredTicks ?? 56)
const cycleFrames = Number(args.cycleFrames ?? 15)
const phasesMs = [0, 2.0833, 4.1667, 6.25, 8.3333, 10.4167, 12.5, 14.5833]
const outDir = path.resolve(args.outDir)
mkdirSync(path.join(outDir, 'runs'), { recursive: true })
const sha256 = (b) => createHash('sha256').update(b).digest('hex')
const fileSha = (f) => sha256(readFileSync(f))
const readLoadavg = () => readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/).slice(0, 3).map(Number)
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'))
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

async function runOne(pair, variant, kind, sequencePosition) {
  const target = targets[variant]
  const runId = `${args.label}-${kind}-pair-${String(pair).padStart(2, '0')}-${variant}`
  const runDir = path.join(outDir, 'runs', runId)
  mkdirSync(runDir, { recursive: true })
  const startedAt = new Date().toISOString()
  const loadavgBefore = readLoadavg()
  const browser = await chromium.launch()
  const browserVersion = `Playwright Chromium ${browser.version()}`
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-US', timezoneId: 'UTC' })
  const page = await context.newPage()
  const pageErrors = []
  const consoleErrors = []
  page.on('pageerror', (e) => pageErrors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  const url = `${target.url}/?mode=perf&rows=100000&seed=81&rowHeight=28&height=640&overscan=8&streamSeed=424242`
  let raw = null
  let error = null
  try {
    await page.goto(url, { waitUntil: 'load' })
    await page.getByTestId('perf-grid').waitFor({ state: 'visible', timeout: 15000 })
    await page.waitForFunction(() => window.__fixtureTiming?.firstDataVisibleAt !== undefined, null, { timeout: 15000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(200)
    raw = await page.evaluate(async ({ phasesMs, warmupTicks, measuredTicks, cycleFrames }) => {
      const fixture = window.__xuiFixture
      if (!fixture || typeof fixture.runTick !== 'function') throw new Error('fixture runTick unavailable')
      fixture.resetProbe()
      fixture.clearTickLog()
      fixture.resetStats()
      const frameTimes = []
      const tickCalls = []
      let clockRunning = true
      let frameCount = 0
      let nextTickFrame = 30 // ~0.5s settle
      let tickIndex = 0
      const totalTicks = warmupTicks + measuredTicks
      const waitFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()))
      const clock = () => {
        const now = performance.now()
        frameTimes.push(now)
        if (clockRunning && tickIndex < totalTicks && frameCount >= nextTickFrame) {
          const phaseTarget = phasesMs[tickIndex % phasesMs.length]
          const frameAtSchedule = now
          nextTickFrame = frameCount + cycleFrames
          const thisIndex = tickIndex
          tickIndex += 1
          setTimeout(() => {
            const calledAt = performance.now()
            const result = fixture.runTick('timer')
            tickCalls.push({
              tickIndex: thisIndex,
              phaseTarget,
              frameAtSchedule,
              calledAt,
              actualPhaseMs: calledAt - frameAtSchedule,
              tick: result.tick,
              storeTickDurationMs: result.durationMs,
              storePublishedAt: result.publishedAt,
            })
          }, phaseTarget)
        }
        frameCount += 1
        if (clockRunning) requestAnimationFrame(clock)
      }
      requestAnimationFrame(clock)
      while (tickIndex < totalTicks) await waitFrame()
      // wait for final tick's frames/mutations to settle
      await new Promise((resolve) => setTimeout(resolve, 350))
      clockRunning = false
      await waitFrame()
      const tickLog = fixture.getTickLog()
      const probe = fixture.probe
      const metrics = fixture.getMetrics()
      return {
        frameTimes,
        tickCalls,
        tickLog,
        domMutations: probe.domMutations,
        longTasks: probe.longTasks,
        layoutShifts: probe.layoutShifts,
        finalMetrics: metrics,
        timing: fixture.getTiming(),
      }
    }, { phasesMs, warmupTicks, measuredTicks, cycleFrames })
  } catch (e) {
    error = String(e?.stack ?? e)
  } finally {
    await context.close()
    await browser.close()
  }
  const endedAt = new Date().toISOString()
  const loadavgAfter = readLoadavg()
  const measuredStartTick = warmupTicks
  const measuredCalls = raw ? raw.tickCalls.filter((c) => c.tickIndex >= measuredStartTick) : []
  const measuredStartAt = measuredCalls[0]?.calledAt ?? null
  const measuredEndAt = measuredCalls[measuredCalls.length - 1]?.calledAt ?? null
  const measuredMutations = raw && measuredStartAt !== null ? raw.domMutations.filter((m) => m.at >= measuredStartAt && (measuredEndAt === null || m.at <= measuredEndAt + 400)) : []
  const measuredTickRecords = raw && measuredStartAt !== null ? raw.tickLog.filter((t) => t.startedAt >= measuredStartAt && (measuredEndAt === null || t.startedAt <= measuredEndAt + 400)) : []
  const result = {
    runId, pair, variant, kind, sequencePosition, productSourceSha: target.sha, url,
    fixture: fixtureInfo(target.fixture),
    command: ['taskset', '-c', '0-3', process.execPath, process.argv[1]],
    script: { file: path.basename(process.argv[1]), sha256: fileSha(process.argv[1]), phasesMs, warmupTicks, measuredTicks },
    browser: browserVersion,
    startedAt, endedAt, loadavgBefore, loadavgAfter,
    pageErrors, consoleErrors, error,
    raw: raw ? {
      frameTimes: raw.frameTimes,
      tickCalls: raw.tickCalls,
      measuredCalls,
      tickLog: measuredTickRecords,
      domMutations: measuredMutations,
      allTickLog: raw.tickLog,
      allDomMutations: raw.domMutations,
      longTasks: raw.longTasks,
      layoutShifts: raw.layoutShifts,
      finalMetrics: raw.finalMetrics,
      timing: raw.timing,
    } : null,
  }
  writeFileSync(path.join(runDir, 'run.json'), JSON.stringify(result, null, 2))
  const log = `# runId=${runId}\n# sourceSha=${target.sha}\n# fixture=${target.fixture}\n# startedAt=${startedAt}\n# endedAt=${endedAt}\n# loadavgBefore=${loadavgBefore.join(' ')}\n# loadavgAfter=${loadavgAfter.join(' ')}\n# browser=${browserVersion}\n# error=${error ?? ''}\n`
  writeFileSync(path.join(runDir, 'run.log'), log)
  console.log(JSON.stringify({ runId, variant, pair, kind, error: error ? 'yes' : 'no', measuredTicks: measuredTickRecords.length, mutations: measuredMutations.length, loadavgBefore, loadavgAfter }))
  if (error) throw new Error(`phase control run failed: ${runId}: ${error}`)
  return result
}

const order = []
// one warmup pair (baseline+after) then alternating measured pairs (even pairs reversed)
for (const variant of ['baseline', 'after']) {
  await runOne(0, variant, 'warmup', `warmup-${variant}`)
}
for (let pair = 1; pair <= pairs; pair += 1) {
  const seq = pair % 2 === 0 ? ['after', 'baseline'] : ['baseline', 'after']
  for (const variant of seq) {
    const res = await runOne(pair, variant, 'measured', seq[0] === variant ? `${variant}-first` : `${seq[0]}-first`)
    order.push({ runId: res.runId, pair: res.pair, variant: res.variant, kind: res.kind, sequencePosition: res.sequencePosition, productSourceSha: res.productSourceSha, startedAt: res.startedAt, endedAt: res.endedAt, loadavgBefore: res.loadavgBefore, loadavgAfter: res.loadavgAfter, fixture: res.fixture, error: res.error })
  }
}
const manifest = {
  schemaVersion: 1,
  kind: 'phase-controlled-browser-perf',
  note: 'Extra control experiment; not a replacement for official paired results. Uses the fixture own runTick path with a continuous rAF clock and 8 balanced tick start phases.',
  label: args.label,
  generatedAt: new Date().toISOString(),
  pairs,
  warmupTicks,
  measuredTicks,
  phasesMs,
  cycleFrames,
  targets: {
    baseline: { sha: args.baselineSha, fixture: fixtureInfo(targets.baseline.fixture), url: args.baselineUrl },
    after: { sha: args.afterSha, fixture: fixtureInfo(targets.after.fixture), url: args.afterUrl },
  },
  script: { file: path.basename(process.argv[1]), sha256: fileSha(process.argv[1]) },
  order,
}
writeFileSync(path.join(outDir, 'phase-control-manifest.json'), JSON.stringify(manifest, null, 2))
console.log(JSON.stringify({ manifest: path.join(outDir, 'phase-control-manifest.json'), pairs, runs: order.length }, null, 2))
