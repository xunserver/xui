import { useState } from 'react'
import { DataGrid, type DataGridColumn, type DataGridState } from '@xunserver/xui/data-grid'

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

const initialState: DataGridState = {
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
}

export default function DataGridControlled() {
  const [state, setState] = useState<DataGridState>(initialState)
  return (
    <div data-testid="example-data-grid-controlled" style={{ height: 240 }}>
      <DataGrid
        aria-label="Controlled blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        state={state}
        onStateChange={setState}
      />
    </div>
  )
}
