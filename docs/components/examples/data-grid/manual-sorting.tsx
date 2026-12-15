import { useMemo, useState } from 'react'
import { useLocale } from '@xunserver/xui'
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
  { id: 't-4', symbol: 'AMZN', price: 178.05, venue: 'NASDAQ' },
  { id: 't-5', symbol: 'GOOGL', price: 164.8, venue: 'NASDAQ' },
  { id: 't-6', symbol: 'TSLA', price: 245.6, venue: 'NYSE' },
]

const copy = {
  zh: {
    label: '手动排序网格',
    symbol: '标的',
    price: '价格',
    venue: '交易场所',
    apply: '启用应用层排序',
    order: '显示顺序',
  },
  en: {
    label: 'Manual sorting grid',
    symbol: 'Symbol',
    price: 'Price',
    venue: 'Venue',
    apply: 'Apply application sorting',
    order: 'Visible order',
  },
} as const

export default function DataGridManualSorting() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const [sorting, setSorting] = useState<readonly DataGridSort[]>([])
  const [applySorting, setApplySorting] = useState(true)
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 120, sortable: true },
    { id: 'price', header: t.price, width: 120, align: 'end', sortable: true },
    { id: 'venue', header: t.venue, width: 120, sortable: true },
  ]
  const visibleRows = useMemo(() => {
    if (!applySorting || sorting.length === 0) return rows
    return [...rows].sort((left, right) => {
      for (const sort of sorting) {
        const leftValue = left[sort.id as keyof Trade]
        const rightValue = right[sort.id as keyof Trade]
        if (leftValue === rightValue) continue
        const direction = leftValue < rightValue ? -1 : 1
        return sort.desc ? -direction : direction
      }
      return 0
    })
  }, [applySorting, sorting])

  return (
    <div data-testid="example-data-grid-manual-sorting" style={{ display: 'grid', gap: 8 }}>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
        <input
          type="checkbox"
          checked={applySorting}
          onChange={(event) => setApplySorting(event.target.checked)}
        />
        {t.apply}
      </label>
      <div style={{ height: 240 }}>
        <DataGrid
          aria-label={t.label}
          rows={visibleRows}
          columns={columns}
          getRowId={(row) => row.id}
          height={220}
          manualSorting
          state={{ sorting }}
          onStateChange={(next) => setSorting(next.sorting)}
        />
      </div>
      <output data-testid="example-grid-manual-order" style={{ fontSize: 12 }}>
        {t.order}: {visibleRows.map((row) => row.symbol).join(' → ')}
      </output>
    </div>
  )
}
