import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DataGrid,
  type DataGridCellKey,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridRealtimeStore,
  type DataGridState,
} from '@xunserver/xui/data-grid'

type TradeRow = {
  id: string
  symbol: string
  price: number
  change: number
  venue: string
  size: number
  side: string
  pnl: number
  latency: number
  status: string
  score: number
  rank: number
}

const ROWS: TradeRow[] = Array.from({ length: 1000 }, (_, index) => ({
  id: `trade-${String(index).padStart(4, '0')}`,
  symbol: `SYM${String(index % 100).padStart(3, '0')}`,
  price: 1000 - index,
  change: (index % 21) - 10,
  venue: index % 3 === 0 ? 'XNAS' : index % 3 === 1 ? 'XNYS' : 'ARCX',
  size: 100 + (index % 900),
  side: index % 2 === 0 ? 'buy' : 'sell',
  pnl: ((index * 7) % 500) - 250,
  latency: (index * 13) % 100,
  status: index % 5 === 0 ? 'stale' : 'live',
  score: (index * 17) % 1000,
  rank: (index * 31) % 100,
}))

const QUOTE_ROWS = ROWS.slice(0, 100)

const INITIAL_STATE: DataGridState = {
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
}

const quoteColumns: DataGridColumn<TradeRow>[] = [
  { id: 'symbol', header: 'Symbol', width: 110 },
  {
    id: 'price',
    header: 'Live price',
    width: 130,
    align: 'end',
    cell: ({ realtimeValue, value }) => String(realtimeValue ?? value),
  },
  {
    id: 'change',
    header: 'Live change',
    width: 130,
    align: 'end',
    cell: ({ realtimeValue, value }) => String(realtimeValue ?? value),
  },
]

function keyId(key: DataGridCellKey): string {
  return `${key.rowId}:${key.columnId}`
}

function createMarketStore() {
  const values = new Map<string, number>()
  const listeners = new Map<string, Set<() => void>>()
  let sequence = 0

  const store: DataGridRealtimeStore<number | undefined> = {
    subscribe(key, listener) {
      const id = keyId(key)
      let set = listeners.get(id)
      if (set === undefined) {
        set = new Set()
        listeners.set(id, set)
      }
      set.add(listener)
      return () => {
        set?.delete(listener)
      }
    },
    getSnapshot(key) {
      return values.get(keyId(key))
    },
  }

  return {
    store,
    tick() {
      sequence += 1
      for (const [id, set] of listeners) {
        values.set(id, id.endsWith(':price') ? 2000 + sequence : sequence)
        for (const listener of [...set]) listener()
      }
    },
    subscriptionCount() {
      return [...listeners.values()].filter((set) => set.size > 0).length
    },
  }
}

export function DataGridProbe() {
  const params = new URLSearchParams(window.location.search)
  const empty = params.has('empty')
  const overscanParam = Number(params.get('overscan') ?? 8)
  const overscan = Number.isFinite(overscanParam) && overscanParam >= 0 ? Math.floor(overscanParam) : 8
  const [state, setState] = useState<DataGridState>(INITIAL_STATE)
  const [activated, setActivated] = useState('none')
  const [actionCount, setActionCount] = useState(0)
  const [realtimeActive, setRealtimeActive] = useState(true)
  const [tickCount, setTickCount] = useState(0)
  const [subscriptionCount, setSubscriptionCount] = useState(0)
  const gridRef = useRef<DataGridHandle>(null)
  const market = useMemo(() => createMarketStore(), [])
  const columns = useMemo<DataGridColumn<TradeRow>[]>(
    () => [
      { id: 'symbol', header: 'Symbol', width: 110, sortable: true },
      { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
      { id: 'change', header: 'Change', width: 100, align: 'end', sortable: true },
      { id: 'venue', header: 'Venue', width: 100, sortable: true },
      { id: 'size', header: 'Size', width: 100, align: 'end', sortable: true },
      { id: 'side', header: 'Side', width: 90, sortable: true },
      { id: 'pnl', header: 'PnL', width: 110, align: 'end', sortable: true },
      { id: 'latency', header: 'Latency', width: 100, align: 'end', sortable: true },
      {
        id: 'status',
        header: 'Status',
        width: 120,
        sortable: true,
        cell: ({ row, value }) => (
          <span>
            {String(value)}{' '}
            <button
              type="button"
              data-testid={`row-action-${row.id}`}
              data-no-row-select
              onClick={() => {
                setActivated(`action:${row.id}`)
                setActionCount((count) => count + 1)
              }}
            >
              Act
            </button>
          </span>
        ),
      },
      { id: 'score', header: 'Score', width: 100, align: 'end', sortable: true },
      { id: 'rank', header: 'Rank', width: 90, align: 'end', sortable: true },
      { id: 'id', header: 'Trade ID', width: 140, sortable: true },
    ],
    [setActivated, setActionCount],
  )

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setSubscriptionCount(market.subscriptionCount())
    })
    return () => cancelAnimationFrame(handle)
  }, [market, realtimeActive, tickCount])

  return (
    <section aria-label="data grid probe" data-testid="data-grid-probe">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBlock: 12 }}>
        <button
          type="button"
          data-testid="grid-pin-symbol"
          onClick={() => gridRef.current?.setColumnPinned('symbol', 'left')}
        >
          Pin symbol
        </button>
        <button
          type="button"
          data-testid="grid-hide-venue"
          onClick={() => gridRef.current?.setColumnVisibility('venue', false)}
        >
          Hide venue
        </button>
        <button
          type="button"
          data-testid="grid-move-venue"
          onClick={() => gridRef.current?.moveColumn('venue', 0)}
        >
          Move venue
        </button>
        <button
          type="button"
          data-testid="grid-reset"
          onClick={() => setState(INITIAL_STATE)}
        >
          Reset
        </button>
      </div>

      <div style={{ width: 760, height: 320 }} data-testid="grid-frame">
        <DataGrid
          ref={gridRef}
          data-testid="data-grid"
          aria-label="Trade blotter"
          rows={empty ? [] : ROWS}
          columns={columns}
          getRowId={(row) => row.id}
          rowHeight={32}
          overscan={overscan}
          selectionMode="multiple"
          state={state}
          onStateChange={setState}
          onRowActivate={(row) => setActivated(row.id)}
          emptyMessage="No trades"
        />
      </div>

      <output data-testid="grid-state">{JSON.stringify(state)}</output>
      <output data-testid="grid-activated">{activated}</output>
      <output data-testid="grid-action-count">{actionCount}</output>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBlock: 12 }}>
        <button
          type="button"
          data-testid="realtime-tick"
          onClick={() => {
            market.tick()
            setTickCount((count) => count + 1)
          }}
        >
          Tick
        </button>
        <label>
          <input
            type="checkbox"
            data-testid="realtime-active"
            checked={realtimeActive}
            onChange={(event) => setRealtimeActive(event.target.checked)}
          />{' '}
          Realtime visuals
        </label>
        <output data-testid="subscription-count">{subscriptionCount}</output>
      </div>

      <div style={{ width: 520, height: 240 }} data-testid="realtime-frame">
        <DataGrid
          data-testid="realtime-grid"
          aria-label="Realtime quotes"
          rows={QUOTE_ROWS}
          columns={quoteColumns}
          getRowId={(row) => row.id}
          rowHeight={32}
          realtime={{ store: market.store, columnIds: ['price', 'change'] }}
          active={realtimeActive}
          emptyMessage="No quotes"
        />
      </div>
    </section>
  )
}
