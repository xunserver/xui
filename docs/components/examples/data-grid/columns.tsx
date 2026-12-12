import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  change: number
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, change: 1.4 },
  { id: 't-2', symbol: 'MSFT', price: 402.1, change: -0.6 },
  { id: 't-3', symbol: 'NVDA', price: 121.4, change: 2.1 },
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 110, sortable: true },
  {
    id: 'price',
    header: 'Price',
    width: 120,
    minWidth: 90,
    maxWidth: 180,
    align: 'end',
    resizable: true,
    accessor: (row) => row.price,
    sortable: true,
  },
  {
    id: 'change',
    header: 'Change',
    width: 110,
    align: 'end',
    cell: ({ value }) => {
      const change = Number(value)
      return `${change > 0 ? '+' : ''}${change}%`
    },
  },
]

export default function DataGridColumns() {
  return (
    <div data-testid="example-data-grid-columns" style={{ height: 220 }}>
      <DataGrid
        aria-label="Column shapes"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={200}
      />
    </div>
  )
}
