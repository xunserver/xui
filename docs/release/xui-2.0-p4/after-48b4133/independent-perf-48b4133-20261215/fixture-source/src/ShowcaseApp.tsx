import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridState,
} from '@xunserver/xui/data-grid'
import { COPY, makeRows, type GridRow, type Lang } from './data'
import { createRealtimeStore } from './realtime'

const params = new URLSearchParams(window.location.search)
const scene = params.get('scene') ?? 'basic'
const lang: Lang = params.get('lang') === 'en' ? 'en' : 'zh'
const theme = params.get('theme') ?? 'trading-dark'
const density = params.get('density') ?? 'default'
const width = Number(params.get('width') ?? (scene === 'states' || scene === 'pinned' ? 1280 : 960))
const gridHeight = Number(params.get('height') ?? (scene === 'pinned' || scene === 'states' ? 560 : 420))
const rowHeightParam = params.get('rowHeight')
const explicitRowHeight = rowHeightParam === null || rowHeightParam === 'default' ? undefined : Number(rowHeightParam)
const emptyNode = params.get('emptyNode') === '1'
const rtOff = params.get('rt') === 'off'
const scrollMode = params.get('scroll') ?? 'left'
const t = COPY[lang]

const numberFormatter = new Intl.NumberFormat('en-US')
function formatQuantity(value: number): string {
  return numberFormatter.format(value)
}
function formatPrice(value: number): string {
  return value.toFixed(2)
}
function formatAmount(value: number | null): string {
  if (value === null) return '—'
  if (value === 0) return '0.00'
  const formatted = Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return value > 0 ? `+${formatted}` : `-${formatted}`
}

function baseColumns(): DataGridColumn<GridRow>[] {
  return [
    { id: 'id', header: t.id, width: 100, sortable: true, align: 'start' },
    { id: 'name', header: t.name, width: 160, sortable: true, align: 'start' },
    { id: 'status', header: t.status, width: 100, sortable: true, align: 'center' },
    { id: 'quantity', header: t.quantity, width: 90, sortable: true, align: 'end', cell: ({ value }) => formatQuantity(Number(value)) },
    { id: 'price', header: t.price, width: 100, sortable: true, align: 'end', cell: ({ value }) => formatPrice(Number(value)) },
    { id: 'amount', header: t.amount, width: 130, sortable: true, align: 'end', cell: ({ value }) => formatAmount(value as number | null) },
    { id: 'updated', header: t.updated, width: 120, sortable: true, align: 'start' },
    {
      id: 'action',
      header: t.action,
      width: 80,
      align: 'center',
      sortable: false,
      resizable: false,
      cell: ({ row }) => (
        <button type="button" className="fixture-action" data-no-row-select data-testid={`row-action-${row.id}`}>
          {row.action}
        </button>
      ),
    },
  ]
}

function longColumns(): DataGridColumn<GridRow>[] {
  return [
    { id: 'id', header: t.id, width: 100, sortable: true },
    { id: 'name', header: t.name, width: 160, sortable: true },
    { id: 'longPrice', header: t.longHeader, accessor: (row) => row.price, width: 220, sortable: true, align: 'end', cell: ({ value }) => formatPrice(Number(value)) },
    { id: 'price', header: t.narrowHeader, width: 60, minWidth: 40, sortable: true, align: 'end', cell: ({ value }) => formatPrice(Number(value)) },
    { id: 'amount', header: t.amount, width: 130, sortable: true, align: 'end', cell: ({ value }) => formatAmount(value as number | null) },
    { id: 'updated', header: t.updated, width: 110, sortable: true },
  ]
}

function stateColumns(): DataGridColumn<GridRow>[] {
  return [
    { id: 'id', header: t.id, width: 100, sortable: true },
    { id: 'name', header: t.name, width: 160, sortable: true },
    { id: 'status', header: t.status, width: 100, align: 'center', sortable: true },
    { id: 'quantity', header: t.quantity, width: 90, align: 'end', sortable: true, cell: ({ value }) => formatQuantity(Number(value)) },
    { id: 'price', header: t.price, width: 100, align: 'end', sortable: true, cell: ({ value }) => formatPrice(Number(value)) },
    { id: 'amount', header: t.amount, width: 120, align: 'end', sortable: true, cell: ({ value }) => formatAmount(value as number | null) },
    { id: 'updated', header: t.updated, width: 110, sortable: true },
    { id: 'venue', header: t.venue, width: 100, sortable: true },
    { id: 'side', header: t.side, width: 80, sortable: true },
    { id: 'pnl', header: t.pnl, width: 100, align: 'end', sortable: true, cell: ({ value }) => { const v = Number(value); return `${v > 0 ? '+' : ''}${v.toFixed(2)}` } },
    { id: 'score', header: t.score, width: 90, align: 'end', sortable: true },
    {
      id: 'action',
      header: t.action,
      width: 80,
      align: 'center',
      sortable: false,
      resizable: false,
      cell: ({ row }) => (
        <button type="button" className="fixture-action" data-no-row-select data-testid={`row-action-${row.id}`}>
          {row.action}
        </button>
      ),
    },
  ]
}

function pinnedColumns(): DataGridColumn<GridRow>[] {
  const columns: DataGridColumn<GridRow>[] = [
    { id: 'id', header: t.id, width: 100, sortable: true },
    { id: 'name', header: t.name, width: 160, sortable: true },
    { id: 'status', header: t.status, width: 100, sortable: true },
    { id: 'quantity', header: t.quantity, width: 90, align: 'end', sortable: true, cell: ({ value }) => formatQuantity(Number(value)) },
    { id: 'price', header: t.price, width: 100, align: 'end', sortable: true, cell: ({ value }) => formatPrice(Number(value)) },
    { id: 'amount', header: t.amount, width: 130, align: 'end', sortable: true, cell: ({ value }) => formatAmount(value as number | null) },
    { id: 'updated', header: t.updated, width: 120, sortable: true },
    { id: 'venue', header: t.venue, width: 100, sortable: true },
    { id: 'side', header: t.side, width: 90, sortable: true },
    { id: 'pnl', header: t.pnl, width: 110, align: 'end', sortable: true, cell: ({ value }) => { const v = Number(value); return `${v > 0 ? '+' : ''}${v.toFixed(2)}` } },
    { id: 'score', header: t.score, width: 100, align: 'end', sortable: true },
    { id: 'latency', header: t.latency, width: 100, align: 'end', sortable: true },
    { id: 'c4', header: t.column(4), width: 120, sortable: true },
    { id: 'c5', header: t.column(5), width: 120, align: 'end', sortable: true },
    { id: 'c6', header: t.column(6), width: 120, sortable: true },
    {
      id: 'action',
      header: t.action,
      width: 80,
      align: 'center',
      sortable: false,
      resizable: false,
      cell: ({ row }) => (
        <button type="button" className="fixture-action" data-no-row-select data-testid={`row-action-${row.id}`}>
          {row.action}
        </button>
      ),
    },
  ]
  return columns
}

function realtimeColumns(): DataGridColumn<GridRow>[] {
  return [
    { id: 'id', header: t.id, width: 100, sortable: true },
    { id: 'name', header: t.name, width: 160, sortable: true },
    { id: 'status', header: t.status, width: 100, sortable: true },
    { id: 'quantity', header: t.quantity, width: 90, align: 'end', sortable: true, cell: ({ value }) => formatQuantity(Number(value)) },
    {
      id: 'price',
      header: t.price,
      width: 120,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => formatPrice(Number(realtimeValue ?? value)),
    },
    {
      id: 'mark',
      header: t.mark,
      width: 120,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => formatPrice(Number(realtimeValue ?? value)),
    },
    { id: 'venue', header: t.venue, width: 110, sortable: true },
    { id: 'updated', header: t.updated, width: 120, sortable: true },
  ]
}

function sizeColumns(): DataGridColumn<GridRow>[] {
  return [
    { id: 'id', header: t.id, width: 100, sortable: true },
    { id: 'name', header: t.name, width: 160, sortable: true },
    { id: 'status', header: t.status, width: 100, sortable: true },
    { id: 'quantity', header: t.quantity, width: 90, align: 'end', sortable: true, cell: ({ value }) => formatQuantity(Number(value)) },
    { id: 'price', header: t.price, width: 100, align: 'end', sortable: true, cell: ({ value }) => formatPrice(Number(value)) },
    { id: 'amount', header: t.amount, width: 130, align: 'end', sortable: true, cell: ({ value }) => formatAmount(value as number | null) },
    { id: 'updated', header: t.updated, width: 120, sortable: true },
    { id: 'venue', header: t.venue, width: 100, sortable: true },
    { id: 'side', header: t.side, width: 90, sortable: true },
    { id: 'pnl', header: t.pnl, width: 100, align: 'end', sortable: true, cell: ({ value }) => { const v = Number(value); return `${v > 0 ? '+' : ''}${v.toFixed(2)}` } },
    { id: 'score', header: t.score, width: 90, align: 'end', sortable: true },
    {
      id: 'action',
      header: t.action,
      width: 80,
      align: 'center',
      sortable: false,
      resizable: false,
      cell: ({ row }) => (
        <button type="button" className="fixture-action" data-no-row-select data-testid={`row-action-${row.id}`}>
          {row.action}
        </button>
      ),
    },
  ]
}

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (raw === null) return fallback
  const value = Number(raw)
  return Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback
}

export function ShowcaseApp() {
  const gridRef = useRef<DataGridHandle>(null)
  const rowCount = useMemo(() => {
    if (scene === 'empty') return 0
    if (scene === 'pinned') return parsePositiveInt(params.get('rows'), 100)
    if (scene === 'realtime') return parsePositiveInt(params.get('rows'), 1000)
    if (scene === 'sizes') return parsePositiveInt(params.get('rows'), 10)
    return parsePositiveInt(params.get('rows'), 10)
  }, [])
  const rows = useMemo(() => makeRows(rowCount), [rowCount])
  const columns = useMemo(() => {
    if (scene === 'long') return longColumns()
    if (scene === 'states' || scene === 'resized') return stateColumns()
    if (scene === 'pinned') return pinnedColumns()
    if (scene === 'realtime') return realtimeColumns()
    if (scene === 'sizes') return sizeColumns()
    return baseColumns()
  }, [])
  const realtimeStore = useMemo(
    () => (scene === 'realtime' ? createRealtimeStore(rowCount) : null),
    [rowCount],
  )
  const [realtimeTicks, setRealtimeTicks] = useState(0)

  const initialState = useMemo<Partial<DataGridState> | undefined>(() => {
    if (scene === 'sorted') return { sorting: [{ id: 'price', desc: false }] }
    if (scene === 'states') return { rowSelection: ['row-00002', 'row-00005'] }
    if (scene === 'pinned') {
      return { columnPinning: { left: ['id', 'name'], right: ['action'] } }
    }
    if (scene === 'sizes') return { columnPinning: { left: ['id', 'name'], right: ['action'] } }
    return undefined
  }, [])

  useEffect(() => {
    if (scene === 'realtime' && realtimeStore !== null && !rtOff) {
      const timer = window.setInterval(() => realtimeStore.tick(), 250)
      return () => window.clearInterval(timer)
    }
    return undefined
  }, [realtimeStore])

  useEffect(() => {
    const expose = () => {
      ;(window as unknown as { __xuiFixture: unknown }).__xuiFixture = {
        handle: gridRef.current,
        store: realtimeStore,
        scene,
        params: Object.fromEntries(params.entries()),
        tick: () => {
          if (realtimeStore === null) return null
          const result = realtimeStore.tick()
          setRealtimeTicks((value) => value + 1)
          return result
        },
        setState: (updater: unknown) => gridRef.current?.setState(updater as DataGridState),
        getMetrics: () => {
          const grid = document.querySelector('[data-testid="fixture-grid"]')
          const viewport = grid?.querySelector<HTMLElement>('.x-data-grid-viewport') ?? null
          const header = grid?.querySelector<HTMLElement>('.x-data-grid-header') ?? null
          const firstRow = grid?.querySelector<HTMLElement>('.x-data-grid-row') ?? null
          const firstHeaderCell = grid?.querySelector<HTMLElement>('.x-data-grid-header-cell') ?? null
          const firstCell = grid?.querySelector<HTMLElement>('.x-data-grid-cell') ?? null
          const mountedRows = grid?.querySelectorAll('.x-data-grid-body [role="row"], .x-data-grid-row').length ?? 0
          const mountedCells = grid?.querySelectorAll('[role="gridcell"]').length ?? 0
          const rowHeightMeasured = firstRow === null ? null : firstRow.getBoundingClientRect().height
          const headerHeight = header === null ? null : header.getBoundingClientRect().height
          const gridRect = grid === null ? null : grid.getBoundingClientRect()
          const rootRect = document.querySelector('[data-testid="fixture-root"]')?.getBoundingClientRect() ?? null
          return {
            scene,
            lang,
            theme,
            density,
            rowCount,
            explicitRowHeight: explicitRowHeight ?? null,
            rowHeightMeasured,
            headerHeight,
            mountedRows,
            mountedCells,
            visibleRange: gridRef.current?.getVisibleRange() ?? null,
            state: gridRef.current?.getState() ?? null,
            pageOverflow: {
              scrollWidth: document.documentElement.scrollWidth,
              clientWidth: document.documentElement.clientWidth,
              overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth,
            },
            grid: gridRect === null ? null : { width: gridRect.width, height: gridRect.height, top: gridRect.top, left: gridRect.left },
            root: rootRect === null ? null : { width: rootRect.width, height: rootRect.height },
            viewport: viewport === null ? null : {
              scrollTop: viewport.scrollTop,
              scrollLeft: viewport.scrollLeft,
              scrollHeight: viewport.scrollHeight,
              scrollWidth: viewport.scrollWidth,
              clientHeight: viewport.clientHeight,
              clientWidth: viewport.clientWidth,
            },
            styles: {
              headerFontSize: firstHeaderCell === null ? null : getComputedStyle(firstHeaderCell).fontSize,
              headerFontWeight: firstHeaderCell === null ? null : getComputedStyle(firstHeaderCell).fontWeight,
              headerTextTransform: firstHeaderCell === null ? null : getComputedStyle(firstHeaderCell).textTransform,
              cellFontSize: firstCell === null ? null : getComputedStyle(firstCell).fontSize,
              cellHeight: firstCell === null ? null : getComputedStyle(firstCell).height,
            },
            firstVisibleRowId: grid?.querySelector<HTMLElement>('.x-data-grid-row')?.dataset.rowId ?? null,
            lastVisibleRowId: (() => {
              const all = grid?.querySelectorAll<HTMLElement>('.x-data-grid-row') ?? []
              return all.length === 0 ? null : all[all.length - 1]?.dataset.rowId ?? null
            })(),
            subscriptionStats: realtimeStore?.stats() ?? null,
            realtimeTicks,
            realtimeValues: scene === 'realtime' ? realtimeStore?.valuesForSubscribed() ?? {} : null,
          }
        },
      }
    }
    expose()
    const timer = window.setInterval(expose, 500)
    return () => window.clearInterval(timer)
  }, [realtimeStore, realtimeTicks])

  useEffect(() => {
    if (scene === 'states') {
      let frame2 = 0
      const frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          gridRef.current?.focusCell('row-00004', 'price')
        })
      })
      return () => {
        cancelAnimationFrame(frame1)
        cancelAnimationFrame(frame2)
      }
    }
    if (scene === 'pinned') {
      let frame = 0
      frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const viewport = document.querySelector<HTMLElement>('[data-testid="fixture-grid"] .x-data-grid-viewport')
          if (viewport === null) return
          if (scrollMode === 'middle') viewport.scrollLeft = Math.round((viewport.scrollWidth - viewport.clientWidth) / 2)
          else if (scrollMode === 'right') viewport.scrollLeft = viewport.scrollWidth
          else viewport.scrollLeft = 0
        })
      })
      return () => cancelAnimationFrame(frame)
    }
    return undefined
  }, [])

  return (
    <div
      data-x-theme={theme}
      data-x-density={density}
      data-testid="fixture-root"
      style={{ width: `${width}px`, height: `${gridHeight}px` }}
    >
      <DataGrid
        ref={gridRef}
        data-testid="fixture-grid"
        aria-label={`XUI P4 baseline grid ${scene}`}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        {...(explicitRowHeight === undefined ? {} : { rowHeight: explicitRowHeight })}
        height="100%"
        overscan={Number(params.get('overscan') ?? 8)}
        selectionMode={scene === 'states' || scene === 'basic' || scene === 'sorted' || scene === 'resized' || scene === 'long' ? 'multiple' : 'none'}
        defaultState={initialState}
        realtime={realtimeStore === null ? undefined : { store: realtimeStore, columnIds: ['price', 'mark'], active: !rtOff }}
        active={!rtOff}
        emptyMessage={emptyNode ? <span data-testid="custom-empty">{t.customEmpty}</span> : t.empty}
      />
    </div>
  )
}
