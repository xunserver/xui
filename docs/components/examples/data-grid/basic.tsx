import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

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

export default function DataGridBasic() {
  return (
    <div data-testid="example-data-grid-basic" style={{ height: 240 }}>
      <DataGrid
        aria-label="Trade blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        selectionMode="multiple"
      />
    </div>
  )
}
