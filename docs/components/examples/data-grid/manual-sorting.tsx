import { useState } from 'react'
import { DataGrid, type DataGridColumn, type DataGridSort } from '@xunserver/xui/data-grid'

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

export default function DataGridManualSorting() {
  const [sorting, setSorting] = useState<readonly DataGridSort[]>([])
  return (
    <div data-testid="example-data-grid-manual-sorting" style={{ height: 240 }}>
      <DataGrid
        aria-label="Server-sorted blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        manualSorting
        state={{ sorting }}
        onStateChange={(next) => setSorting(next.sorting)}
      />
    </div>
  )
}
