#!/usr/bin/env node
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { platform, release, cpus, totalmem, loadavg } from 'node:os'

const WORKSPACE = process.env.X_WORKSPACE_ROOT ?? '/home/xun/orca/workspaces/xui/xui-p4-grid-terminal'
const require = createRequire(`${WORKSPACE}/package.json`)
const { chromium } = require('@playwright/test')
const EVIDENCE_ROOT = process.env.X_EVIDENCE_DIR ?? '/var/tmp/xui-p4-81-baseline-5d2ce99-20261214'
const OUT = `${EVIDENCE_ROOT}/browser-metrics`
mkdirSync(OUT, { recursive: true })
const BASE = process.env.X_FIXTURE_BASE ?? 'http://127.0.0.1:4310'
const mode = process.argv[2] ?? 'all'
const sha = process.argv[3] ?? '5d2ce999990d53d77396937b6df602fb64682de9'
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const ROW_HEIGHT = 28
const EXPECTED_250_TICKS = 120
const EXPECTED_20HZ_TICKS = 600

function quantile(values, q) {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const index = (sorted.length - 1) * q
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  if (lower === upper) return sorted[lower]
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower)
}
function median(values) { return quantile(values, 0.5) }
function p95(values) { return quantile(values, 0.95) }
function stats(values) {
  const clean = values.filter((v) => typeof v === 'number' && Number.isFinite(v))
  if (clean.length === 0) return { count: 0, min: null, p50: null, p95: null, max: null, mean: null }
  const sum = clean.reduce((acc, v) => acc + v, 0)
  return { count: clean.length, min: Math.min(...clean), p50: median(clean), p95: p95(clean), max: Math.max(...clean), mean: sum / clean.length }
}

async function measureScroll(page) {
  return page.evaluate(async ({ rowHeight }) => {
    const viewport = document.querySelector('[data-testid="perf-grid"] .x-data-grid-viewport')
    const fixture = window.__xuiFixture
    if (!viewport || !fixture.handle()) throw new Error('missing perf grid viewport')
    const frames = []
    const start = performance.now()
    let lastTs = start
    const nextRaf = () => new Promise((resolve) => requestAnimationFrame(resolve))
    const record = (ts, label, leg, step) => {
      const grid = document.querySelector('[data-testid="perf-grid"]')
      const rows = grid?.querySelectorAll('.x-data-grid-row').length ?? 0
      const cells = grid?.querySelectorAll('[role="gridcell"]').length ?? 0
      const range = fixture.handle()?.getVisibleRange() ?? null
      const rowEls = grid?.querySelectorAll('.x-data-grid-row') ?? []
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
        range,
        rows,
        cells,
        firstRowId,
        lastRowId,
        expectedStart: Math.floor(viewport.scrollTop / rowHeight),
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
        const ts = await nextRaf()
        record(ts, 'vertical', leg, step)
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
        const ts = await nextRaf()
        record(ts, 'horizontal', leg, step)
      }
    }
    viewport.scrollTop = 0
    viewport.scrollLeft = 0
    await nextRaf()
    const mounted = [...document.querySelectorAll('[data-testid="perf-grid"] .x-data-grid-row')]
    const ids = mounted.map((el) => el.getAttribute('data-row-id'))
    const unique = new Set(ids)
    let contiguous = true
    for (let i = 1; i < ids.length; i += 1) {
      const prev = Number(ids[i - 1].split('-')[1])
      const cur = Number(ids[i].split('-')[1])
      if (cur !== prev + 1) contiguous = false
    }
    return {
      frames,
      durationMs: performance.now() - start,
      rowIntegrity: { mountedRowCount: ids.length, uniqueIds: unique.size, contiguous, firstId: ids[0] ?? null, lastId: ids[ids.length - 1] ?? null },
      finalRange: fixture.handle()?.getVisibleRange() ?? null,
      maxV,
      maxH,
    }
  }, { rowHeight: ROW_HEIGHT })
}

async function runDrag(page) {
  const handleLoc = page.locator('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"] .x-data-grid-resize-handle')
  const header = page.locator('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"]')
  const before = await header.boundingBox()
  const box = await handleLoc.boundingBox()
  if (!before || !box) throw new Error('missing resize handle')
  await page.evaluate(() => {
    const grid = document.querySelector('[data-testid="perf-grid"]')
    const getHeader = () => grid.querySelector('[role="columnheader"][data-column-id="price"]')
    const state = { active: true, moves: [], mutations: [], downAt: null, upAt: null, startWidth: getHeader().getBoundingClientRect().width, endWidth: null }
    window.__dragProbe = state
    const onDown = (event) => {
      if (event.target instanceof Element && event.target.closest('.x-data-grid-resize-handle')) state.downAt = performance.now()
    }
    const onMove = (event) => {
      if (!state.active || state.downAt === null) return
      const entry = { at: performance.now(), eventAt: event.timeStamp, x: event.clientX, paintAt: null, delay: null }
      state.moves.push(entry)
      requestAnimationFrame(() => { entry.paintAt = performance.now(); entry.delay = entry.paintAt - entry.at })
    }
    const onUp = () => {
      if (state.downAt === null) return
      state.upAt = performance.now()
      state.endWidth = getHeader().getBoundingClientRect().width
      state.active = false
    }
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('pointermove', onMove, true)
    window.addEventListener('pointerup', onUp, true)
    const observer = new MutationObserver((list) => {
      for (const mutation of list) {
        const target = mutation.target
        if (target instanceof HTMLElement && target.matches('[role="columnheader"][data-column-id="price"]')) {
          const entry = { at: performance.now(), width: target.getBoundingClientRect().width, paintAt: null, delay: null }
          state.mutations.push(entry)
          requestAnimationFrame(() => { entry.paintAt = performance.now(); entry.delay = entry.paintAt - entry.at })
        }
      }
    })
    observer.observe(grid, { subtree: true, attributes: true, attributeFilter: ['style'] })
  })
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  for (let step = 1; step <= 20; step += 1) {
    await page.mouse.move(cx + step * 3, cy)
    await sleep(16)
  }
  await page.mouse.up()
  await sleep(150)
  const probe = await page.evaluate(() => {
    const state = window.__dragProbe
    const header = document.querySelector('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"]')
    const stateInfo = window.__xuiFixture.getMetrics().state
    return {
      moves: state.moves.map(({ at, eventAt, x, paintAt, delay }) => ({ at, eventAt, x, paintAt, delay })),
      mutations: state.mutations.map(({ at, width, paintAt, delay }) => ({ at, width, paintAt, delay })),
      downAt: state.downAt,
      upAt: state.upAt,
      totalDragMs: state.downAt !== null && state.upAt !== null ? state.upAt - state.downAt : null,
      startWidth: state.startWidth,
      endWidth: header === null ? null : header.getBoundingClientRect().width,
      finalSizing: stateInfo.columnSizing,
    }
  })
  return { beforeWidth: before.width, handleAfterWidth: box.width, ...probe }
}

async function runKeyboard(page) {
  await page.evaluate(() => {
    window.__xuiFixture.resetProbe()
    window.__xuiFixture.scrollToTop()
  })
  await sleep(150)
  const cell = page.locator('[data-testid="perf-grid"] [data-row-id="row-00000"][data-column-id="price"]')
  await cell.click()
  const before = await page.evaluate(() => ({
    state: window.__xuiFixture.getMetrics().state,
    focused: document.querySelector('[data-testid="perf-grid"] [data-focused]')?.getAttribute('data-column-id') ?? null,
    focusedRow: document.querySelector('[data-testid="perf-grid"] [data-focused]')?.getAttribute('data-row-id') ?? null,
  }))
  const keys = ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'Space']
  for (const key of keys) {
    await page.keyboard.press(key)
    await sleep(20)
  }
  await sleep(120)
  const after = await page.evaluate(() => {
    const metrics = window.__xuiFixture.getMetrics()
    return {
      state: metrics.state,
      focused: document.querySelector('[data-testid="perf-grid"] [data-focused]')?.getAttribute('data-column-id') ?? null,
      focusedRow: document.querySelector('[data-testid="perf-grid"] [data-focused]')?.getAttribute('data-row-id') ?? null,
      selectedRows: document.querySelectorAll('[data-testid="perf-grid"] [data-selected]').length,
      keyEvents: window.__xuiFixture.probe.keyEvents,
      visibleRange: metrics.visibleRange,
    }
  })
  return { before, after, keys }
}

async function readRealtimeCapture(page) {
  return page.evaluate(() => {
    const fixture = window.__xuiFixture
    const metrics = fixture.getMetrics()
    const ticks = fixture.getTickLog()
    return {
      metrics,
      ticks,
      probe: {
        longTasks: fixture.probe.longTasks,
        layoutShifts: fixture.probe.layoutShifts,
        domMutations: fixture.probe.domMutations,
        keyEvents: fixture.probe.keyEvents,
      },
    }
  })
}

async function runTabSwitches(page) {
  const baseline = await page.evaluate(() => window.__xuiFixture.getMetrics())
  const switches = []
  for (let index = 1; index <= 10; index += 1) {
    await page.getByTestId('perf-tab-other').click()
    await page.getByTestId('perf-grid').waitFor({ state: 'detached', timeout: 5000 })
    await sleep(60)
    const unmounted = await page.evaluate(() => {
      const metrics = window.__xuiFixture.getMetrics()
      return { store: metrics.store, gridPresent: metrics.gridPresent, rows: metrics.rows, cells: metrics.cells, focusedCells: metrics.focusedCells }
    })
    await page.getByTestId('perf-tab-grid').click()
    await page.getByTestId('perf-grid').waitFor({ state: 'visible', timeout: 5000 })
    await page.waitForFunction(() => {
      const fixture = window.__xuiFixture
      return fixture && fixture.getMetrics().rows > 0 && fixture.getMetrics().store.listenerCount > 0
    }, null, { timeout: 5000 })
    await sleep(80)
    const remounted = await page.evaluate(() => {
      const metrics = window.__xuiFixture.getMetrics()
      return {
        store: metrics.store,
        rows: metrics.rows,
        cells: metrics.cells,
        visibleRange: metrics.visibleRange,
        scrollTop: metrics.scrollTop,
        focusedCells: metrics.focusedCells,
        selectedRows: metrics.selectedRows,
      }
    })
    switches.push({ index, unmounted, remounted })
  }
  return { baselineSubscriptions: baseline.store, switches }
}

async function runRound(roundName, roundIndex, recordTrace) {
  const browser = await chromium.launch()
  const browserVersion = `Playwright Chromium ${browser.version()}`
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC',
  })
  const page = await context.newPage()
  const pageErrors = []
  const consoleErrors = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  const url = `${BASE}/?mode=perf&rows=100000&seed=81&rowHeight=28&height=640&overscan=8&streamSeed=424242`
  const startedAt = new Date().toISOString()
  const result = { roundName, roundIndex, startedAt, url, browser: browserVersion, environment: { loadavg: loadavg(), cpuCount: cpus().length } }

  // optional Chromium trace for a representative segment
  let cdp = null
  let traceChunks = []
  const traceCategories = 'devtools.timeline,disabled-by-default-devtools.timeline.frame,blink.user_timing'
  if (recordTrace) {
    cdp = await context.newCDPSession(page)
    cdp.on('Tracing.dataCollected', ({ value }) => { traceChunks.push(...value) })
  }

  try {
    await page.goto(url, { waitUntil: 'load' })
    await page.getByTestId('perf-grid').waitFor({ state: 'visible', timeout: 15000 })
    await page.waitForFunction(() => window.__fixtureTiming?.firstDataVisibleAt !== undefined, null, { timeout: 15000 })
    await page.evaluate(() => document.fonts.ready)
    await sleep(200)
    result.timing = await page.evaluate(() => window.__fixtureTiming)
    result.initialMetrics = await page.evaluate(() => window.__xuiFixture.getMetrics())

    if (recordTrace) {
      await cdp.send('Tracing.start', { categories: traceCategories, transferMode: 'ReportEvents' })
    }

    // Scroll trajectory
    result.scroll = await measureScroll(page)
    result.scrollProbe = await page.evaluate(() => ({ longTasks: window.__xuiFixture.probe.longTasks.slice(), layoutShifts: window.__xuiFixture.probe.layoutShifts.slice() }))

    // Drag resize
    result.drag = await runDrag(page)

    // Keyboard selection
    result.keyboard = await runKeyboard(page)

    if (recordTrace) {
      // keep trace running through first 5s of 250ms realtime below
    }

    // 250ms realtime 30 seconds
    await page.evaluate(() => {
      const fixture = window.__xuiFixture
      fixture.scrollToTop()
      fixture.resetProbe()
      fixture.clearTickLog()
      fixture.resetStats()
      fixture.startRealtime(4)
    })
    const start250 = await page.evaluate(() => performance.now())
    if (recordTrace) {
      await sleep(5000)
      try {
        const complete = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve))
        await cdp.send('Tracing.end')
        await complete
        const tracePath = `${OUT}/${roundName}-chromium-trace.json.gz`
        writeFileSync(tracePath, gzipSync(Buffer.from(JSON.stringify(traceChunks))))
        result.chromiumTrace = { path: tracePath, events: traceChunks.length, categories: traceCategories, capturedSegment: 'initial load tail + scroll + drag + keyboard + first 5s of 250ms realtime' }
      } catch (error) {
        result.chromiumTraceError = String(error?.message ?? error)
      }
      traceChunks = []
      await sleep(25000)
    } else {
      await sleep(30000)
    }
    await page.evaluate(() => window.__xuiFixture.stopRealtime())
    await sleep(300)
    const end250 = await page.evaluate(() => performance.now())
    result.realtime250 = { ...(await readRealtimeCapture(page)), startAt: start250, endAt: end250 }

    // 20Hz realtime 30 seconds with concurrent interactions
    await page.evaluate(() => {
      const fixture = window.__xuiFixture
      fixture.resetProbe()
      fixture.clearTickLog()
      fixture.resetStats()
      fixture.startRealtime(20)
    })
    const start20 = await page.evaluate(() => performance.now())
    const wallStart20 = Date.now()
    await sleep(3000)
    const interactionStart = await page.evaluate(() => performance.now())
    await page.evaluate(() => window.__xuiFixture.scrollToIndex(50000, 'center'))
    await sleep(400)
    const visibleCell = page.locator('[data-testid="perf-grid"] [role="gridcell"]').nth(3)
    await visibleCell.click()
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'ArrowDown']) {
      await page.keyboard.press(key)
      await sleep(40)
    }
    const h2 = page.locator('[data-testid="perf-grid"] [role="columnheader"][data-column-id="price"] .x-data-grid-resize-handle')
    const hb2 = await h2.boundingBox()
    if (hb2) {
      const x2 = hb2.x + hb2.width / 2
      const y2 = hb2.y + hb2.height / 2
      await page.mouse.move(x2, y2)
      await page.mouse.down()
      for (let step = 1; step <= 10; step += 1) {
        await page.mouse.move(x2 + step * 3, y2)
        await sleep(16)
      }
      await page.mouse.up()
    }
    await page.evaluate(() => {
      const row = document.querySelector('[data-testid="perf-grid"] .x-data-grid-row')
      row?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await sleep(300)
    const interactionEnd = await page.evaluate(() => performance.now())
    const remaining20 = Math.max(0, 30000 - (Date.now() - wallStart20))
    await sleep(remaining20)
    await page.evaluate(() => window.__xuiFixture.stopRealtime())
    await sleep(300)
    const end20 = await page.evaluate(() => performance.now())
    result.realtime20 = { ...(await readRealtimeCapture(page)), startAt: start20, endAt: end20, interactionWindow: { startAt: interactionStart, endAt: interactionEnd } }
    result.afterRealtimeMetrics = await page.evaluate(() => window.__xuiFixture.getMetrics())

    // Tab switch / unmount lifecycle 10x
    result.tabSwitches = await runTabSwitches(page)
    result.finalMetrics = await page.evaluate(() => window.__xuiFixture.getMetrics())
    result.endedAt = new Date().toISOString()
    result.pageErrors = pageErrors
    result.consoleErrors = consoleErrors
  } catch (error) {
    result.error = String(error?.stack ?? error)
    result.pageErrors = pageErrors
    result.consoleErrors = consoleErrors
  } finally {
    await context.close()
    await browser.close()
  }
  writeFileSync(`${OUT}/${roundName}.json`, JSON.stringify(result, null, 2))
  const s = result.realtime250
  console.log(`[${roundName}] error=${result.error ? 'yes' : 'no'} mount=${result.timing?.mountToVisibleMs?.toFixed?.(2)}ms scrollFrames=${result.scroll?.frames?.length} ticks250=${s?.ticks?.length} dragMoveP50=${result.drag?.moves?.length}`)
  return result
}

function summarizeRound(data) {
  if (!data || data.error) return { roundName: data?.roundName, error: data?.error ?? 'missing' }
  const scrollFrames = data.scroll?.frames ?? []
  const verticalDeltas = scrollFrames.filter((f) => f.label === 'vertical' && f.delta > 0).map((f) => f.delta)
  const horizontalDeltas = scrollFrames.filter((f) => f.label === 'horizontal' && f.delta > 0).map((f) => f.delta)
  const allDeltas = [...verticalDeltas, ...horizontalDeltas]
  const droppedFrames = allDeltas.reduce((sum, delta) => sum + Math.max(0, Math.round(delta / (1000 / 60)) - 1), 0)
  const scrollFirstTs = scrollFrames[0]?.ts ?? null
  const scrollLastTs = scrollFrames[scrollFrames.length - 1]?.ts ?? null
  const scrollLongTasks = (data.scrollProbe?.longTasks ?? []).filter((t) => scrollFirstTs !== null && scrollLastTs !== null && t.startTime + t.duration >= scrollFirstTs && t.startTime <= scrollLastTs)
  const initialLongTasks = (data.scrollProbe?.longTasks ?? []).filter((t) => scrollFirstTs !== null && (t.startTime + t.duration < scrollFirstTs || t.startTime > scrollLastTs))
  const mismatches = scrollFrames.filter((f) => f.range !== null && Math.abs(f.range.startIndex - f.expectedStart) > 2).length
  const firstRowMismatches = scrollFrames.filter((f) => {
    if (f.range === null || f.rows === 0 || !f.firstRowId) return false
    const actual = Number(f.firstRowId.split('-')[1])
    return actual !== Math.max(0, f.range.startIndex - 8)
  }).length
  const blankFrames = scrollFrames.filter((f) => f.rows === 0).length

  function summarizeRealtime(rt, expectedTicks) {
    if (!rt) return null
    const ticks = rt.ticks ?? []
    const tickIntervals = []
    for (let i = 1; i < ticks.length; i += 1) tickIntervals.push(ticks[i].startedAt - ticks[i - 1].startedAt)
    const values = ticks.map((t) => t.domValue).filter((v) => v !== null)
    const mutations = rt.probe?.domMutations ?? []
    return {
      tickCount: ticks.length,
      expectedTicks,
      tickIntervalMs: stats(tickIntervals),
      storeDurationMs: stats(ticks.map((t) => t.storeDurationMs)),
      publishToRafMs: stats(ticks.map((t) => t.publishToRafMs)),
      domMutationCount: mutations.length,
      domMutationDelayMs: stats(mutations.map((m) => m.paintAt === null ? null : m.paintAt - m.at)),
      longTaskCount: (rt.probe?.longTasks ?? []).length,
      longTaskDurationMs: stats((rt.probe?.longTasks ?? []).map((t) => t.duration)),
      layoutShiftCount: (rt.probe?.layoutShifts ?? []).length,
      layoutShiftValue: (rt.probe?.layoutShifts ?? []).reduce((sum, item) => sum + item.value, 0),
      subscriptionPeakListeners: rt.metrics?.store?.peakListeners ?? null,
      subscriptionPeakKeys: rt.metrics?.store?.peakKeys ?? null,
      subscriptionActiveListeners: rt.metrics?.store?.listenerCount ?? null,
      mountedRows: rt.metrics?.rows ?? null,
      mountedCells: rt.metrics?.cells ?? null,
      visibleRange: rt.metrics?.visibleRange ?? null,
      distinctDomValues: new Set(values).size,
      firstDomValues: values.slice(0, 12),
      updatesPublished: rt.metrics?.store?.updatesPublished ?? null,
    }
  }

  const rt250 = summarizeRealtime(data.realtime250, EXPECTED_250_TICKS)
  const rt20 = summarizeRealtime(data.realtime20, EXPECTED_20HZ_TICKS)
  let ticksDuringInteraction = 0
  if (data.realtime20?.interactionWindow && data.realtime20.ticks) {
    const { startAt, endAt } = data.realtime20.interactionWindow
    ticksDuringInteraction = data.realtime20.ticks.filter((t) => t.startedAt >= startAt && t.startedAt <= endAt).length
  }
  const tabUnmountMaxSubs = Math.max(...(data.tabSwitches?.switches ?? []).map((s) => s.unmounted.store.listenerCount))
  const tabRemountSubs = (data.tabSwitches?.switches ?? []).map((s) => s.remounted.store.listenerCount)
  const tabBaselineSubs = data.tabSwitches?.baselineSubscriptions?.listenerCount ?? null

  return {
    roundName: data.roundName,
    timing: {
      dataGenerateMs: data.timing?.dataGenerateMs ?? null,
      gridMountedAt: data.timing?.gridMountedAt ?? null,
      firstDataVisibleAt: data.timing?.firstDataVisibleAt ?? null,
      mountToVisibleMs: data.timing?.mountToVisibleMs ?? null,
      navToVisibleMs: data.timing?.navToVisibleMs ?? null,
    },
    initial: {
      mountedRows: data.initialMetrics?.rows ?? null,
      mountedCells: data.initialMetrics?.cells ?? null,
      subscriptions: data.initialMetrics?.store?.listenerCount ?? null,
      visibleRange: data.initialMetrics?.visibleRange ?? null,
      scrollHeight: data.initialMetrics?.scrollHeight ?? null,
      scrollWidth: data.initialMetrics?.scrollWidth ?? null,
    },
    scroll: {
      frameCount: allDeltas.length,
      frameIntervalMs: stats(allDeltas),
      verticalFrameIntervalMs: stats(verticalDeltas),
      horizontalFrameIntervalMs: stats(horizontalDeltas),
      droppedFramesEstimate: droppedFrames,
      maxMountedRows: Math.max(...scrollFrames.map((f) => f.rows)),
      maxMountedCells: Math.max(...scrollFrames.map((f) => f.cells)),
      rangeMismatchFrames: mismatches,
      firstRowIdMismatchFrames: firstRowMismatches,
      blankFrames,
      rowIntegrity: data.scroll?.rowIntegrity ?? null,
      durationMs: data.scroll?.durationMs ?? null,
      longTaskCount: scrollLongTasks.length,
      longTaskDurationMs: stats(scrollLongTasks.map((t) => t.duration)),
      initialLoadLongTaskCount: initialLongTasks.length,
      initialLoadLongTaskDurationMs: stats(initialLongTasks.map((t) => t.duration)),
    },
    drag: {
      startWidth: data.drag?.startWidth ?? null,
      endWidth: data.drag?.endWidth ?? null,
      widthDelta: (data.drag?.endWidth ?? 0) - (data.drag?.startWidth ?? 0),
      totalDragMs: data.drag?.totalDragMs ?? null,
      moveCount: data.drag?.moves?.length ?? 0,
      moveToNextRafMs: stats((data.drag?.moves ?? []).map((m) => m.delay)),
      mutationCount: data.drag?.mutations?.length ?? 0,
      mutationToNextRafMs: stats((data.drag?.mutations ?? []).map((m) => m.delay)),
      finalSizing: data.drag?.finalSizing ?? null,
    },
    keyboard: {
      keyCount: data.keyboard?.after?.keyEvents?.length ?? 0,
      keyToNextRafMs: stats((data.keyboard?.after?.keyEvents ?? []).map((k) => k.delay)),
      beforeSelected: data.keyboard?.before?.state?.rowSelection ?? null,
      afterSelected: data.keyboard?.after?.state?.rowSelection ?? null,
      beforeFocus: { rowId: data.keyboard?.before?.focusedRow, columnId: data.keyboard?.before?.focused },
      afterFocus: { rowId: data.keyboard?.after?.focusedRow, columnId: data.keyboard?.after?.focused },
      selectedRowsDom: data.keyboard?.after?.selectedRows ?? null,
    },
    realtime250: rt250,
    realtime20: { ...rt20, ticksDuringInteraction },
    lifecycle: {
      tabBaselineSubscriptions: tabBaselineSubs,
      tabSwitchCount: data.tabSwitches?.switches?.length ?? 0,
      unmountMaxSubscriptions: tabUnmountMaxSubs,
      remountSubscriptions: tabRemountSubs,
      remountRanges: (data.tabSwitches?.switches ?? []).map((s) => s.remounted.visibleRange),
      remountFocusedCells: (data.tabSwitches?.switches ?? []).map((s) => s.remounted.focusedCells),
      remountScrollTop: (data.tabSwitches?.switches ?? []).map((s) => s.remounted.scrollTop),
    },
    errors: { pageErrors: data.pageErrors, consoleErrors: data.consoleErrors },
    chromiumTrace: data.chromiumTrace ?? null,
  }
}

function aggregate(roundSummaries, metricExtractor, label) {
  const values = roundSummaries.map(metricExtractor).filter((v) => typeof v === 'number' && Number.isFinite(v))
  if (values.length === 0) return null
  return { values, median: median(values), min: Math.min(...values), max: Math.max(...values), p95: p95(values), spreadPct: median(values) === 0 ? null : ((Math.max(...values) - Math.min(...values)) / Math.abs(median(values))) * 100 }
}

async function main() {
  if (mode === 'summarize') {
    const files = readdirSync(OUT).filter((f) => /^(warmup|measured)-\d+\.json$/.test(f)).sort()
    const raw = files.map((f) => JSON.parse(readFileSync(`${OUT}/${f}`, 'utf8')))
    const warmups = raw.filter((r) => r.roundName.startsWith('warmup')).map(summarizeRound)
    const measured = raw.filter((r) => r.roundName.startsWith('measured')).map(summarizeRound)
    const summary = {
      generatedAt: new Date().toISOString(),
      sourceSha: sha,
      fixture: { seed: 81, streamSeed: 424242, rows: 100000, columns: 12, rowHeight: ROW_HEIGHT, viewport: { width: 1440, height: 900 }, gridHeight: 640, overscan: 8, updateRates: ['250ms', '20Hz'] },
      environment: { platform: `${platform()} ${release()}`, node: process.version, cpu: cpus()[0]?.model, cpuCount: cpus().length, totalmem, loadavg: loadavg() },
      warmups,
      measured,
      aggregate: {
        mountToVisibleMs: aggregate(measured, (r) => r.timing?.mountToVisibleMs, 'mount'),
        navToVisibleMs: aggregate(measured, (r) => r.timing?.navToVisibleMs, 'nav'),
        scrollFrameP50Ms: aggregate(measured, (r) => r.scroll?.frameIntervalMs?.p50, 'scroll p50'),
        scrollFrameP95Ms: aggregate(measured, (r) => r.scroll?.frameIntervalMs?.p95, 'scroll p95'),
        droppedFrames: aggregate(measured, (r) => r.scroll?.droppedFramesEstimate, 'dropped'),
        maxMountedRows: aggregate(measured, (r) => r.scroll?.maxMountedRows, 'rows'),
        dragMoveToNextRafP50Ms: aggregate(measured, (r) => r.drag?.moveToNextRafMs?.p50, 'drag p50'),
        dragMoveToNextRafP95Ms: aggregate(measured, (r) => r.drag?.moveToNextRafMs?.p95, 'drag p95'),
        dragMutationToNextRafP50Ms: aggregate(measured, (r) => r.drag?.mutationToNextRafMs?.p50, 'drag mut p50'),
        dragMutationToNextRafP95Ms: aggregate(measured, (r) => r.drag?.mutationToNextRafMs?.p95, 'drag mut p95'),
        rt250PublishToRafP50Ms: aggregate(measured, (r) => r.realtime250?.publishToRafMs?.p50, 'rt250 p50'),
        rt250PublishToRafP95Ms: aggregate(measured, (r) => r.realtime250?.publishToRafMs?.p95, 'rt250 p95'),
        rt250DomMutationDelayP50Ms: aggregate(measured, (r) => r.realtime250?.domMutationDelayMs?.p50, 'rt250 dom p50'),
        rt250DomMutationDelayP95Ms: aggregate(measured, (r) => r.realtime250?.domMutationDelayMs?.p95, 'rt250 dom p95'),
        rt250TickCount: aggregate(measured, (r) => r.realtime250?.tickCount, 'ticks250'),
        rt250SubscriptionPeak: aggregate(measured, (r) => r.realtime250?.subscriptionPeakListeners, 'subs250'),
        rt20PublishToRafP50Ms: aggregate(measured, (r) => r.realtime20?.publishToRafMs?.p50, 'rt20 p50'),
        rt20PublishToRafP95Ms: aggregate(measured, (r) => r.realtime20?.publishToRafMs?.p95, 'rt20 p95'),
        rt20DomMutationDelayP50Ms: aggregate(measured, (r) => r.realtime20?.domMutationDelayMs?.p50, 'rt20 dom p50'),
        rt20DomMutationDelayP95Ms: aggregate(measured, (r) => r.realtime20?.domMutationDelayMs?.p95, 'rt20 dom p95'),
        rt20TickCount: aggregate(measured, (r) => r.realtime20?.tickCount, 'ticks20'),
        rt20SubscriptionPeak: aggregate(measured, (r) => r.realtime20?.subscriptionPeakListeners, 'subs20'),
        rt20LongTasks: aggregate(measured, (r) => r.realtime20?.longTaskCount, 'longtasks20'),
        tabUnmountMaxSubscriptions: aggregate(measured, (r) => r.lifecycle?.unmountMaxSubscriptions, 'unmount subs'),
        tabRemountSubscriptionMin: aggregate(measured, (r) => Math.min(...(r.lifecycle?.remountSubscriptions ?? [NaN])), 'remount subs'),
      },
      standards: {
        riskRule: 'Before/after key timing median or p95 regression >10% is a product risk requiring explanation and retest; this file is baseline only.',
        droppedFrameDefinition: 'sum(max(0, round(delta / (1000/60)) - 1)) over recorded rAF intervals',
        updateLatencyDefinitions: {
          publishToRafMs: 'tick store publish completion (performance.now) to rAF callback that reads DOM value after scheduler rAF',
          domMutationDelayMs: 'MutationObserver callback timestamp on gridcell child/text change to next rAF callback timestamp (paint approximation)',
          dragMoveToNextRafMs: 'pointermove handler timestamp to next rAF callback',
          dragMutationToNextRafMs: 'header style MutationObserver callback timestamp to next rAF callback',
        },
      },
    }
    writeFileSync(`${OUT}/browser-perf-summary.json`, JSON.stringify(summary, null, 2))
    const lines = []
    lines.push('# Browser DG-G baseline summary')
    lines.push('')
    lines.push(`Source SHA: \`${sha}\``)
    lines.push(`Fixture: seed 81, stream 424242, 100000 × 12, rowHeight 28px, viewport 1440×900, grid height 640, overscan 8.`)
    lines.push('')
    lines.push('| Metric | Measured median (5 rounds) | Min | Max | Spread % |')
    lines.push('| --- | --- | --- | --- | --- |')
    for (const [key, value] of Object.entries(summary.aggregate)) {
      if (!value) { lines.push(`| ${key} | n/a | n/a | n/a | n/a |`); continue }
      lines.push(`| ${key} | ${value.median.toFixed?.(3) ?? value.median} | ${value.min.toFixed?.(3) ?? value.min} | ${value.max.toFixed?.(3) ?? value.max} | ${value.spreadPct?.toFixed?.(1) ?? 'n/a'} |`)
    }
    lines.push('')
    lines.push('Per-round detail: `measured-1.json` … `measured-5.json`, `warmup-1.json`, `warmup-2.json`.')
    writeFileSync(`${OUT}/browser-perf-summary.md`, lines.join('\n'))
    console.log(`SUMMARY written measured=${measured.length} warmups=${warmups.length}`)
    return
  }

  if (mode === 'warmup') {
    for (let i = 1; i <= 2; i += 1) {
      await runRound(`warmup-${i}`, i, false)
    }
  } else if (mode === 'measured') {
    for (let i = 1; i <= 5; i += 1) {
      await runRound(`measured-${i}`, i, i === 1)
    }
  } else if (mode === 'single') {
    const name = process.argv[4] ?? 'single-1'
    const idx = Number(process.argv[5] ?? 1)
    const trace = process.argv.includes('--trace')
    await runRound(name, idx, trace)
  } else {
    throw new Error(`unknown mode ${mode}`)
  }
}

await main()
