#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { cpus, loadavg, platform, release } from 'node:os'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(scriptDirectory, '../../..')
const require = createRequire(path.join(workspace, 'package.json'))
const { chromium } = require('@playwright/test')

const sha = process.argv[2] ?? 'unknown'
const outDir = process.argv[3] ?? path.join(scriptDirectory, `after-${sha.slice(0, 7)}`, 'perf-probe')
const DOCS = process.env.X_DOCS_BASE ?? 'http://127.0.0.1:4290'
mkdirSync(outDir, { recursive: true })

function quantile(values, q) {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const index = (sorted.length - 1) * q
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  if (lower === upper) return sorted[lower]
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower)
}
function median(values) {
  return quantile(values, 0.5)
}
function stats(values) {
  const clean = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  if (clean.length === 0) return { count: 0, min: null, p50: null, p95: null, max: null, mean: null }
  return {
    count: clean.length,
    min: Math.min(...clean),
    p50: median(clean),
    p95: quantile(clean, 0.95),
    max: Math.max(...clean),
    mean: clean.reduce((sum, value) => sum + value, 0) / clean.length,
  }
}
function aggregate(rounds, extractor) {
  const values = rounds.map(extractor).filter((value) => typeof value === 'number' && Number.isFinite(value))
  return {
    values,
    median: median(values),
    min: Math.min(...values),
    max: Math.max(...values),
    p95: quantile(values, 0.95),
    spreadPct:
      median(values) === 0 ? null : ((Math.max(...values) - Math.min(...values)) / Math.abs(median(values))) * 100,
  }
}

async function measureRound(browser, roundName) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    locale: 'zh-CN',
    timezoneId: 'UTC',
  })
  await context.addInitScript(() => {
    localStorage.setItem('x-docs-theme', 'trading-dark')
    localStorage.setItem('x-docs-density', 'default')
    localStorage.setItem('x-docs-lang', 'zh')
  })
  const page = await context.newPage()
  const pageErrors = []
  const consoleErrors = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  const url = `${DOCS}/design-system/#grid-stress`
  try {
    await page.goto(url, { waitUntil: 'load' })
    await page.getByTestId('p4-stress-grid').waitFor({ state: 'visible', timeout: 20000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(250)
    const isolation = await page.evaluate(() => ({
      sceneABasic: document.querySelectorAll('[data-testid="p4-grid-basic"]').length,
      sceneARealtime: document.querySelectorAll('[data-testid="p4-grid-rt-status"]').length,
      sceneABlocks: document.querySelectorAll('[data-testid^="p4-grid-"]').length,
      stressGrid: document.querySelectorAll('[data-testid="p4-stress-grid"]').length,
    }))
    const data = await page.evaluate(async () => {
      const grid = document.querySelector('[data-testid="p4-stress-grid"]')
      const viewport = grid?.querySelector('.x-data-grid-viewport')
      if (!grid || !viewport) throw new Error('missing stress grid viewport')
      const nextRaf = () => new Promise((resolve) => requestAnimationFrame(resolve))
      const frames = []
      let lastTs = performance.now()
      const start = lastTs
      const record = (ts, label, leg, step) => {
        const rows = grid.querySelectorAll('.x-data-grid-row').length
        const cells = grid.querySelectorAll('[role="gridcell"]').length
        const rowEls = grid.querySelectorAll('.x-data-grid-row')
        const firstRowId = rowEls[0]?.getAttribute('data-row-id') ?? null
        const lastRowId = rowEls[rowEls.length - 1]?.getAttribute('data-row-id') ?? null
        frames.push({
          ts,
          delta: ts - lastTs,
          label,
          leg,
          step,
          scrollTop: viewport.scrollTop,
          scrollLeft: viewport.scrollLeft,
          rows,
          cells,
          firstRowId,
          lastRowId,
          expectedStart: Math.floor(viewport.scrollTop / 28),
        })
        lastTs = ts
      }
      const maxV = viewport.scrollHeight - viewport.clientHeight
      const maxH = viewport.scrollWidth - viewport.clientWidth
      viewport.scrollTop = 0
      viewport.scrollLeft = 0
      await nextRaf()
      const vTargets = [maxV / 2, maxV, 0]
      for (let leg = 0; leg < vTargets.length; leg += 1) {
        const from = viewport.scrollTop
        const to = vTargets[leg]
        for (let step = 1; step <= 40; step += 1) {
          const fraction = step / 40
          const eased = fraction < 0.5 ? 2 * fraction * fraction : 1 - ((-2 * fraction + 2) ** 2) / 2
          viewport.scrollTop = from + (to - from) * eased
          record(await nextRaf(), 'vertical', leg, step)
        }
      }
      viewport.scrollTop = 0
      await nextRaf()
      const hTargets = [maxH / 2, maxH, 0]
      for (let leg = 0; leg < hTargets.length; leg += 1) {
        const from = viewport.scrollLeft
        const to = hTargets[leg]
        for (let step = 1; step <= 30; step += 1) {
          const fraction = step / 30
          const eased = fraction < 0.5 ? 2 * fraction * fraction : 1 - ((-2 * fraction + 2) ** 2) / 2
          viewport.scrollLeft = from + (to - from) * eased
          record(await nextRaf(), 'horizontal', leg, step)
        }
      }
      viewport.scrollTop = 0
      viewport.scrollLeft = 0
      await nextRaf()
      const mounted = [...grid.querySelectorAll('.x-data-grid-row')]
      const ids = mounted.map((element) => element.getAttribute('data-row-id'))
      let contiguous = true
      for (let index = 1; index < ids.length; index += 1) {
        const previous = Number(ids[index - 1].split('-')[1])
        const current = Number(ids[index].split('-')[1])
        if (current !== previous + 1) contiguous = false
      }
      const readOutput = (testId) => document.querySelector(`[data-testid="${testId}"]`)?.textContent ?? ''
      return {
        frames,
        durationMs: performance.now() - start,
        maxV,
        maxH,
        rowIntegrity: {
          mountedRowCount: ids.length,
          uniqueIds: new Set(ids).size,
          contiguous,
          firstId: ids[0] ?? null,
          lastId: ids[ids.length - 1] ?? null,
        },
        status: {
          total: readOutput('p4-stress-total'),
          range: readOutput('p4-stress-range'),
          mounted: readOutput('p4-stress-mounted'),
          firstRow: readOutput('p4-stress-first-row'),
          lastRow: readOutput('p4-stress-last-row'),
          subscriptions: readOutput('p4-stress-subs'),
          ticks: readOutput('p4-stress-ticks'),
          mode: readOutput('p4-stress-mode'),
        },
      }
    })
    const frameIntervals = data.frames.map((frame) => frame.delta)
    const vertical = data.frames.filter((frame) => frame.label === 'vertical').map((frame) => frame.delta)
    const horizontal = data.frames.filter((frame) => frame.label === 'horizontal').map((frame) => frame.delta)
    const rangeMismatchFrames = data.frames.filter((frame) => frame.expectedStart > 0 && frame.rows === 0).length
    const firstRowMismatchFrames = data.frames.filter((frame) => {
      if (frame.rows === 0 || frame.firstRowId === null) return false
      const actual = Number(frame.firstRowId.split('-')[1])
      const expected = Math.max(0, frame.expectedStart - 8)
      return Math.abs(actual - expected) > 2
    }).length
    const droppedFramesEstimate = frameIntervals.reduce(
      (total, delta) => total + Math.max(0, Math.round(delta / (1000 / 60)) - 1),
      0,
    )
    const round = {
      roundName,
      url,
      frames: data.frames.length,
      frameIntervalMs: stats(frameIntervals),
      verticalFrameIntervalMs: stats(vertical),
      horizontalFrameIntervalMs: stats(horizontal),
      droppedFramesEstimate,
      maxMountedRows: Math.max(...data.frames.map((frame) => frame.rows)),
      maxMountedCells: Math.max(...data.frames.map((frame) => frame.cells)),
      rangeMismatchFrames,
      firstRowMismatchFrames,
      rowIntegrity: data.rowIntegrity,
      status: data.status,
      isolation,
      durationMs: data.durationMs,
      maxV: data.maxV,
      maxH: data.maxH,
      pageErrors,
      consoleErrors,
      loadavg: loadavg(),
    }
    await context.close()
    return round
  } catch (error) {
    await context.close()
    return { roundName, url, error: String(error?.stack ?? error), pageErrors, consoleErrors }
  }
}

const browser = await chromium.launch()
const browserLabel = `Playwright Chromium ${browser.version()}`
const warmups = []
const measured = []
for (let index = 1; index <= 2; index += 1) {
  warmups.push(await measureRound(browser, `warmup-${index}`))
}
for (let index = 1; index <= 5; index += 1) {
  const round = await measureRound(browser, `measured-${index}`)
  measured.push(round)
  writeFileSync(path.join(outDir, `measured-${index}.json`), JSON.stringify(round, null, 2))
  console.log(
    `[${round.roundName}] error=${round.error ? 'yes' : 'no'} p50=${round.frameIntervalMs?.p50?.toFixed?.(1)} p95=${round.frameIntervalMs?.p95?.toFixed?.(1)} rows=${round.maxMountedRows} sub=${round.status?.subscriptions}`,
  )
}
await browser.close()

const summary = {
  generatedAt: new Date().toISOString(),
  sourceSha: sha,
  fixture: {
    surface: 'docs /design-system/#grid-stress (scene B)',
    rows: 100000,
    columns: 12,
    rowHeight: 28,
    viewport: { width: 1440, height: 900 },
    gridHeight: 640,
    overscan: 8,
    realtime: '250ms app simulation running during scroll',
    trajectory: 'vertical top→middle→bottom→top 3×40 frames + horizontal left→middle→right→left 3×30 frames',
  },
  environment: {
    platform: `${platform()} ${release()}`,
    node: process.version,
    cpu: cpus()[0]?.model,
    cpuCount: cpus().length,
    browser: browserLabel,
    loadavg: loadavg(),
  },
  warmups: warmups.map((round) => ({
    roundName: round.roundName,
    frameIntervalMs: round.frameIntervalMs ?? null,
    frames: round.frames ?? 0,
  })),
  measured,
  aggregate: {
    frameIntervalP50Ms: aggregate(measured, (round) => round.frameIntervalMs?.p50),
    frameIntervalP95Ms: aggregate(measured, (round) => round.frameIntervalMs?.p95),
    verticalP95Ms: aggregate(measured, (round) => round.verticalFrameIntervalMs?.p95),
    horizontalP95Ms: aggregate(measured, (round) => round.horizontalFrameIntervalMs?.p95),
    droppedFrames: aggregate(measured, (round) => round.droppedFramesEstimate),
    maxMountedRows: aggregate(measured, (round) => round.maxMountedRows),
    maxMountedCells: aggregate(measured, (round) => round.maxMountedCells),
    rangeMismatchFrames: aggregate(measured, (round) => round.rangeMismatchFrames),
    firstRowMismatchFrames: aggregate(measured, (round) => round.firstRowMismatchFrames),
  },
  comparisonNote:
    'The scene B showcase is a different fixture from the baseline external perf fixture (documentation page with scene A and scene B, four shared-dataset ui controls, pinned columns, and a running 250ms simulation during scroll). Compare same-condition fixture before/after results separately; 33.4ms was a single 44-frame D1 sample, not a multi-round median.',
}
writeFileSync(path.join(outDir, 'perf-probe.json'), JSON.stringify(summary, null, 2))
console.log(
  JSON.stringify(
    {
      p50Median: summary.aggregate.frameIntervalP50Ms.median,
      p95Median: summary.aggregate.frameIntervalP95Ms.median,
      p95Values: summary.aggregate.frameIntervalP95Ms.values,
      rows: summary.aggregate.maxMountedRows.values,
    },
    null,
    2,
  ),
)
