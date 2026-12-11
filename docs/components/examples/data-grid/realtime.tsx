import { DataGrid, type DataGridColumn, type DataGridRealtimeStore } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE' },
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

const listeners = new Map<string, Set<() => void>>()
const prices: Record<string, number> = {
  't-1:price': 101.5,
  't-2:price': 402.25,
  't-3:price': 121.75,
}

const store: DataGridRealtimeStore<number> = {
  subscribe(key, listener) {
    const id = key.rowId + ':' + key.columnId
    const listenersForCell = listeners.get(id) ?? new Set<() => void>()
    listenersForCell.add(listener)
    listeners.set(id, listenersForCell)
    return () => {
      listenersForCell.delete(listener)
    }
  },
  getSnapshot(key) {
    return prices[key.rowId + ':' + key.columnId] ?? 0
  },
}

const realtimeColumns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120 },
  {
    id: 'price',
    header: 'Price',
    width: 140,
    align: 'end',
    cell: ({ realtimeValue, value }) => String(realtimeValue ?? value),
  },
]

export default function DataGridRealtime() {
  return (
    <div data-testid="example-data-grid-realtime" style={{ height: 240 }}>
      <DataGrid
        aria-label="Realtime blotter"
        rows={rows}
        columns={realtimeColumns}
        getRowId={(row) => row.id}
        height={220}
        realtime={{ store, columnIds: ['price'] }}
      />
    </div>
  )
}
