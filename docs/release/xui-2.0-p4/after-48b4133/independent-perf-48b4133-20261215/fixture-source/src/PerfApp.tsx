import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
} from '@xunserver/xui/data-grid'
import { createRealtimeStore } from './realtime'

interface PerfRow {
  id: string
  symbol: string
  price: number
  mark: number
  quantity: number
  amount: number
  venue: string
  side: string
  c4: string
  c5: number
  c6: string
  updated: string
}

const params = new URLSearchParams(window.location.search)
const LOGICAL_ROWS = Number(params.get('rows') ?? 100000)
const ROW_HEIGHT = Number(params.get('rowHeight') ?? 28)
const OVERSCAN = Number(params.get('overscan') ?? 8)
const GRID_HEIGHT = Number(params.get('height') ?? 640)
const SEED = Number(params.get('seed') ?? 81)
const STREAM_SEED = Number(params.get('streamSeed') ?? 424242)
const THEME = params.get('theme') ?? 'trading-dark'
const DENSITY = params.get('density') ?? 'default'
const REALTIME_COLUMNS = ['price', 'mark'] as const

function buildPerfRows(count: number, seed: number): PerfRow[] {
  const rows = new Array<PerfRow>(count)
  for (let index = 0; index < count; index += 1) {
    const price = Number((20 + ((index * 7919 + seed) % 90000) / 100).toFixed(2))
    rows[index] = {
      id: `row-${String(index).padStart(5, '0')}`,
      symbol: `SYM${String(index % 100).padStart(3, '0')}`,
      price,
      mark: Number((price + 0.5).toFixed(2)),
      quantity: 10 + (index % 990),
      amount: Number((((index % 17) - 8) * 123.45).toFixed(2)),
      venue: index % 3 === 0 ? 'XNAS' : index % 3 === 1 ? 'XNYS' : 'ARCX',
      side: index % 2 === 0 ? 'Buy' : 'Sell',
      c4: `value-${index % 97}-4`,
      c5: (index * 7) % 100000,
      c6: `value-${index % 89}-6`,
      updated: `14:${String(10 + (index % 50)).padStart(2, '0')}:${String((index * 7) % 60).padStart(2, '0')}`,
    }
  }
  return rows
}

function formatNumber(value: unknown): string {
  const number = Number(value)
  return Number.isFinite(number) ? number.toFixed(2) : '—'
}

const columns: readonly DataGridColumn<PerfRow>[] = [
  { id: 'id', header: 'Trade ID', width: 140, sortable: true },
  { id: 'symbol', header: 'Symbol', width: 140, sortable: true },
  {
    id: 'price',
    header: 'Price',
    width: 160,
    align: 'end',
    sortable: true,
    cell: ({ value, realtimeValue }) => formatNumber(realtimeValue ?? value),
  },
  {
    id: 'mark',
    header: 'Mark',
    width: 160,
    align: 'end',
    sortable: true,
    cell: ({ value, realtimeValue }) => formatNumber(realtimeValue ?? value),
  },
  { id: 'quantity', header: 'Quantity', width: 130, align: 'end', sortable: true },
  { id: 'amount', header: 'Amount', width: 160, align: 'end', sortable: true, cell: ({ value }) => { const n = Number(value); return n > 0 ? `+${n.toFixed(2)}` : n.toFixed(2) } },
  { id: 'venue', header: 'Venue', width: 130, sortable: true },
  { id: 'side', header: 'Side', width: 110, sortable: true },
  { id: 'c4', header: 'Extra 4', width: 140, sortable: true },
  { id: 'c5', header: 'Extra 5', width: 140, align: 'end', sortable: true },
  { id: 'c6', header: 'Extra 6', width: 140, sortable: true },
  { id: 'updated', header: 'Updated', width: 140, sortable: true },
]

interface TickLogEntry {
  source: 'timer' | 'manual'
  tick: number
  startedAt: number
  storeDurationMs: number
  storePublishedAt: number
  domValue: string | null
  domReadAt: number | null
  publishToRafMs: number | null
}

interface PerfMetricsProbe {
  frames: Array<{ t: number; scrollTop: number; scrollLeft: number; range: unknown; rows: number; cells: number }>
  longTasks: Array<{ startTime: number; duration: number; name: string }>
  layoutShifts: Array<{ value: number; startTime: number }>
  domMutations: Array<{ at: number; paintAt: number | null; cells: number }>
  keyEvents: Array<{ key: string; downAt: number; nextRafAt: number | null; delay: number | null }>
}

const probe: PerfMetricsProbe = {
  frames: [],
  longTasks: [],
  layoutShifts: [],
  domMutations: [],
  keyEvents: [],
}

export function PerfApp() {
  const gridRef = useRef<DataGridHandle>(null)
  const timingRef = useRef<{ rootRenderStart: number; gridMountedAt: number }>({ rootRenderStart: 0, gridMountedAt: 0 })
  if (timingRef.current.rootRenderStart === 0) timingRef.current.rootRenderStart = performance.now()
  const rows = useMemo(() => {
    const t0 = performance.now()
    const built = buildPerfRows(LOGICAL_ROWS, SEED)
    const t1 = performance.now()
    const timing = (window as unknown as { __fixtureTiming: Record<string, unknown> }).__fixtureTiming ?? {}
    timing.dataGenerateStart = t0
    timing.dataGenerateEnd = t1
    timing.dataGenerateMs = t1 - t0
    timing.rootRenderStart = timingRef.current.rootRenderStart
    ;(window as unknown as { __fixtureTiming: Record<string, unknown> }).__fixtureTiming = timing
    return built
  }, [])
  const store = useMemo(() => createRealtimeStore(LOGICAL_ROWS, SEED, STREAM_SEED), [])
  const [tab, setTab] = useState<'grid' | 'other'>('grid')
  const [running, setRunning] = useState(false)
  const [rateHz, setRateHz] = useState<4 | 20>(4)
  const [tickCount, setTickCount] = useState(0)
  const tickLogRef = useRef<TickLogEntry[]>([])
  const timerRef = useRef<number | null>(null)
  const runTickRef = useRef<(source: 'timer' | 'manual') => unknown>(() => null)
  const mountedAtRef = useRef<number>(0)
  const [mountedKey, setMountedKey] = useState(0)

  const runTick = (source: 'timer' | 'manual') => {
    const startedAt = performance.now()
    const result = store.tick()
    const entry: TickLogEntry = {
      source,
      tick: result.tick,
      startedAt,
      storeDurationMs: result.durationMs,
      storePublishedAt: result.publishedAt,
      domValue: null,
      domReadAt: null,
      publishToRafMs: null,
    }
    tickLogRef.current.push(entry)
    if (tickLogRef.current.length > 4000) tickLogRef.current.shift()
    requestAnimationFrame(() => {
      const cell = document.querySelector<HTMLElement>('[data-testid="perf-grid"] [role="gridcell"][data-column-id="price"]')
      entry.domValue = cell?.textContent ?? null
      entry.domReadAt = performance.now()
      entry.publishToRafMs = entry.domReadAt - result.publishedAt
    })
    if (source === 'manual') setTickCount((value) => value + 1)
    return result
  }
  runTickRef.current = runTick

  useEffect(() => {
    if (!running || tab !== 'grid') return undefined
    const interval = window.setInterval(() => runTickRef.current('timer'), rateHz === 4 ? 250 : 50)
    timerRef.current = interval
    return () => {
      window.clearInterval(interval)
      timerRef.current = null
    }
  }, [running, rateHz, tab])

  useEffect(() => {
    const longTaskObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        probe.longTasks.push({ startTime: entry.startTime, duration: entry.duration, name: entry.name })
      }
    })
    try { longTaskObserver.observe({ entryTypes: ['longtask'] }) } catch {}
    const shiftObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value?: number }
        probe.layoutShifts.push({ value: shift.value ?? 0, startTime: entry.startTime })
      }
    })
    try { shiftObserver.observe({ type: 'layout-shift', buffered: true }) } catch {}
    let pendingMutations = 0
    let mutationAt = 0
    let pendingPaint = false
    const gridRoot = () => document.querySelector('[data-testid="perf-grid"]')
    const recordMutation = (mutations: MutationRecord[]) => {
      let cells = 0
      for (const mutation of mutations) {
        const rawTarget = mutation.target
        const target = rawTarget.nodeType === Node.TEXT_NODE ? rawTarget.parentElement : (rawTarget as Element | null)
        const cell = target?.closest?.('[role="gridcell"]') ?? null
        if (cell !== null) cells += 1
        else if (mutation.type === 'childList') cells += mutation.addedNodes.length
      }
      if (cells === 0) return
      if (!pendingPaint) {
        mutationAt = performance.now()
        pendingMutations += cells
        pendingPaint = true
        const record = { at: mutationAt, paintAt: null as number | null, cells: pendingMutations }
        probe.domMutations.push(record)
        requestAnimationFrame(() => {
          record.paintAt = performance.now()
          pendingMutations = 0
          pendingPaint = false
        })
      } else {
        pendingMutations += cells
        const last = probe.domMutations[probe.domMutations.length - 1]
        if (last !== undefined) last.cells = pendingMutations
      }
    }
    const observer = new MutationObserver((mutations) => {
      if (gridRoot() !== null) recordMutation(mutations)
    })
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'data-focused', 'data-selected', 'aria-selected'] })
    const keyListener = (event: KeyboardEvent) => {
      if (!(event.target instanceof Element) || event.target.closest('[data-testid="perf-grid"]') === null) return
      const entry = { key: event.key, downAt: event.timeStamp, nextRafAt: null as number | null, delay: null as number | null }
      probe.keyEvents.push(entry)
      requestAnimationFrame(() => {
        entry.nextRafAt = performance.now()
        entry.delay = entry.nextRafAt - event.timeStamp
      })
    }
    document.addEventListener('keydown', keyListener, true)
    return () => {
      longTaskObserver.disconnect()
      shiftObserver.disconnect()
      observer.disconnect()
      document.removeEventListener('keydown', keyListener, true)
    }
  }, [])

  useLayoutEffect(() => {
    if (tab !== 'grid') return
    mountedAtRef.current = performance.now()
    let raf = 0
    const check = () => {
      const grid = document.querySelector('[data-testid="perf-grid"]')
      const row = grid?.querySelector<HTMLElement>('.x-data-grid-row')
      const cell = row?.querySelector<HTMLElement>('[role="gridcell"]')
      const text = cell?.textContent ?? ''
      if (row !== undefined && row !== null && text.trim().length > 0) {
        const now = performance.now()
        const timing = (window as unknown as { __fixtureTiming: Record<string, unknown> }).__fixtureTiming ?? {}
        timing.gridMountedAt = mountedAtRef.current
        timing.firstDataVisibleAt = now
        timing.mountToVisibleMs = now - mountedAtRef.current
        timing.navToVisibleMs = now
        timing.firstCellText = text
        timing.firstRowId = row.dataset.rowId ?? null
        ;(window as unknown as { __fixtureTiming: Record<string, unknown> }).__fixtureTiming = timing
        return
      }
      raf = requestAnimationFrame(check)
    }
    raf = requestAnimationFrame(check)
    return () => cancelAnimationFrame(raf)
  }, [tab, mountedKey])

  useEffect(() => {
    const resetProbe = () => {
      probe.frames.length = 0
      probe.longTasks.length = 0
      probe.layoutShifts.length = 0
      probe.domMutations.length = 0
      probe.keyEvents.length = 0
    }
    const readDomMetrics = () => {
      const grid = document.querySelector('[data-testid="perf-grid"]')
      const viewport = grid?.querySelector<HTMLElement>('.x-data-grid-viewport') ?? null
      const rows = grid?.querySelectorAll('.x-data-grid-row').length ?? 0
      const cells = grid?.querySelectorAll('[role="gridcell"]').length ?? 0
      return {
        gridPresent: grid !== null,
        rows,
        cells,
        visibleRange: gridRef.current?.getVisibleRange() ?? null,
        state: gridRef.current?.getState() ?? null,
        scrollTop: viewport?.scrollTop ?? null,
        scrollLeft: viewport?.scrollLeft ?? null,
        scrollHeight: viewport?.scrollHeight ?? null,
        clientHeight: viewport?.clientHeight ?? null,
        scrollWidth: viewport?.scrollWidth ?? null,
        clientWidth: viewport?.clientWidth ?? null,
        focusedCells: grid?.querySelectorAll('[data-focused]').length ?? 0,
        selectedRows: grid?.querySelectorAll('[data-selected]').length ?? 0,
        store: store.stats(),
        tickCount,
        tab,
        running,
        rateHz,
      }
    }
    const api = {
      handle: () => gridRef.current,
      store,
      probe,
      getTiming: () => (window as unknown as { __fixtureTiming: Record<string, unknown> }).__fixtureTiming ?? {},
      getMetrics: readDomMetrics,
      getTickLog: () => tickLogRef.current,
      clearTickLog: () => { tickLogRef.current.length = 0 },
      resetProbe,
      runTick: (source: 'timer' | 'manual' = 'manual') => runTickRef.current(source),
      startRealtime: (hz: 4 | 20 = 4) => {
        setRateHz(hz)
        setRunning(true)
      },
      stopRealtime: () => setRunning(false),
      resetStats: () => { store.resetStats(); tickLogRef.current.length = 0; resetProbe() },
      setTab: (next: 'grid' | 'other') => setTab(next),
      remount: () => setMountedKey((value) => value + 1),
      scrollToIndex: (index: number, align: 'start' | 'center' | 'end' | 'auto' = 'auto') => gridRef.current?.scrollToIndex(index, { align }),
      scrollToTop: () => {
        const viewport = document.querySelector<HTMLElement>('[data-testid="perf-grid"] .x-data-grid-viewport')
        if (viewport !== null) viewport.scrollTop = 0
      },
      fixture: { rows: LOGICAL_ROWS, rowHeight: ROW_HEIGHT, overscan: OVERSCAN, seed: SEED, streamSeed: STREAM_SEED, realtimeColumns: REALTIME_COLUMNS },
    }
    ;(window as unknown as { __xuiFixture: unknown }).__xuiFixture = api
    const timer = window.setInterval(() => {
      ;(window as unknown as { __xuiFixture: unknown }).__xuiFixture = api
    }, 250)
    return () => window.clearInterval(timer)
  }, [store, tab, tickCount, running, rateHz])

  const buttonStyle = {
    font: 'inherit',
    fontSize: 12,
    padding: '4px 8px',
    border: '1px solid var(--x-border)',
    background: 'var(--x-surface)',
    color: 'var(--x-foreground)',
    borderRadius: 4,
    cursor: 'pointer',
  } as const

  return (
    <div
      data-x-theme={THEME}
      data-x-density={DENSITY}
      data-testid="perf-root"
      data-fixture-seed={SEED}
      data-fixture-rows={LOGICAL_ROWS}
      data-fixture-row-height={ROW_HEIGHT}
      data-fixture-overscan={OVERSCAN}
      style={{
        width: '1440px',
        height: '900px',
        overflow: 'hidden',
        background: 'var(--x-background)',
        color: 'var(--x-foreground)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, height: 36, boxSizing: 'border-box', borderBottom: '1px solid var(--x-border)' }}>
        <span data-testid="perf-fixture-label" style={{ fontSize: 12 }}>
          XUI P4 baseline fixture · seed {SEED} · {LOGICAL_ROWS.toLocaleString('en-US')} × 12 · rowHeight {ROW_HEIGHT}
        </span>
        <button type="button" style={buttonStyle} data-testid="perf-tab-grid" onClick={() => setTab('grid')}>Grid</button>
        <button type="button" style={buttonStyle} data-testid="perf-tab-other" onClick={() => setTab('other')}>Activity</button>
        <button type="button" style={buttonStyle} data-testid="perf-toggle-run" onClick={() => setRunning((value) => !value)}>
          {running ? 'Pause' : 'Run'}
        </button>
        <button type="button" style={buttonStyle} data-testid="perf-tick" onClick={() => runTickRef.current('manual')}>Tick</button>
        <button type="button" style={buttonStyle} data-testid="perf-rate-250" onClick={() => setRateHz(4)}>250ms</button>
        <button type="button" style={buttonStyle} data-testid="perf-rate-20hz" onClick={() => setRateHz(20)}>20Hz</button>
        <span style={{ fontSize: 12 }}>rate {rateHz === 4 ? '250ms' : '20Hz'} · ticks {tickCount} · subs {store.stats().listenerCount}</span>
      </div>
      <div style={{ height: `${GRID_HEIGHT}px`, width: '1440px', flex: '0 0 auto' }} data-testid="perf-grid-frame">
        {tab === 'grid' ? (
          <DataGrid
            key={mountedKey}
            ref={gridRef}
            data-testid="perf-grid"
            aria-label="XUI P4 pressure grid"
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            rowHeight={ROW_HEIGHT}
            overscan={OVERSCAN}
            height="100%"
            selectionMode="multiple"
            defaultState={{ columnPinning: { left: ['id', 'symbol'], right: ['updated'] } }}
            realtime={{ store, columnIds: REALTIME_COLUMNS }}
          />
        ) : (
          <div data-testid="perf-other-panel" style={{ padding: 16, fontSize: 13 }}>
            Activity panel placeholder for tab switch / unmount lifecycle measurements.
          </div>
        )}
      </div>
      <div data-testid="perf-meta" style={{ padding: 8, fontSize: 12, color: 'var(--x-muted-foreground)' }}>
        External consumer fixture built from public @xunserver/xui dist. Realtime updates are synthetic (not market data).
      </div>
    </div>
  )
}
