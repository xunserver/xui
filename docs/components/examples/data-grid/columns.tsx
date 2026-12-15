import { useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  venue: string
  price: number
  change: number
  note: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', venue: 'NASDAQ', price: 101.25, change: 1.4, note: 'Regular session' },
  { id: 't-2', symbol: 'MSFT', venue: 'NASDAQ', price: 402.1, change: -0.6, note: 'Regular session' },
  { id: 't-3', symbol: 'NVDA', venue: 'NYSE', price: 121.4, change: 2.1, note: 'Extended hours' },
  { id: 't-4', symbol: 'AMZN', venue: 'NASDAQ', price: 178.05, change: 0, note: '' },
  { id: 't-5', symbol: 'GOOGL', venue: 'NASDAQ', price: 164.8, change: -1.25, note: 'Long venue description for truncation' },
  { id: 't-6', symbol: 'TSLA', venue: 'NYSE', price: 245.6, change: 3.75, note: 'Regular session' },
  { id: 't-7', symbol: 'META', venue: 'NASDAQ', price: 512.3, change: -0.04, note: 'Auction' },
  { id: 't-8', symbol: 'AMD', venue: 'ARCA', price: 142.75, change: 0.35, note: 'Regular session' },
]

const copy = {
  zh: {
    label: '\u5217\u5b9a\u4e49',
    symbol: '\u6807\u7684',
    venue: '\u4ea4\u6613\u573a\u6240',
    price: '\u4ef7\u683c',
    change: '\u6da8\u8dcc',
    amount: '\u6210\u4ea4\u989d',
    note: '\u5907\u6ce8',
    customHeader: '\u81ea\u5b9a\u4e49\u8868\u5934',
  },
  en: {
    label: 'Column definitions',
    symbol: 'Symbol',
    venue: 'Venue',
    price: 'Price',
    change: 'Change',
    amount: 'Notional',
    note: 'Note',
    customHeader: 'Custom header',
  },
} as const

export default function DataGridColumns() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 100, minWidth: 80, sortable: true },
    {
      id: 'venue',
      header: t.venue,
      width: 120,
      sortable: false,
      resizable: false,
    },
    {
      id: 'price',
      header: ({ sortDirection }) => (
        <span data-sort-direction={sortDirection || 'none'}>
          <span aria-hidden="true">◆ </span>
          {t.price}
        </span>
      ),
      width: 120,
      minWidth: 90,
      maxWidth: 180,
      align: 'end',
      resizable: true,
      accessor: (row) => row.price,
      sortable: true,
      cell: ({ value }) => Number(value).toFixed(2),
    },
    {
      id: 'change',
      header: t.change,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value }) => {
        const change = Number(value)
        const label = `${change > 0 ? '+' : ''}${change.toFixed(2)}%`
        return change > 0 ? `${label} ▲` : change < 0 ? `${label} ▼` : `${label} •`
      },
    },
    {
      id: 'amount',
      header: t.amount,
      width: 140,
      align: 'end',
      cell: ({ row }) => (row.price * 100).toLocaleString('en-US', { maximumFractionDigits: 2 }),
    },
    {
      id: 'note',
      header: t.note,
      width: 150,
      minWidth: 70,
      cell: ({ value }) => String(value ?? ''),
    },
  ]

  return (
    <div data-testid="example-data-grid-columns" style={{ height: 320 }}>
      <DataGrid
        aria-label={t.label}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={300}
        selectionMode="single"
      />
    </div>
  )
}
