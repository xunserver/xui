import { useRef, useState } from 'react'
import { Button, useLocale } from '@xunserver/xui'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridState,
} from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
  updated: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ', updated: '09:31' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ', updated: '09:32' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE', updated: '09:33' },
  { id: 't-4', symbol: 'AMZN', price: 178.05, venue: 'NASDAQ', updated: '09:34' },
  { id: 't-5', symbol: 'GOOGL', price: 164.8, venue: 'NASDAQ', updated: '09:35' },
  { id: 't-6', symbol: 'TSLA', price: 245.6, venue: 'NYSE', updated: '09:36' },
  { id: 't-7', symbol: 'META', price: 512.3, venue: 'NASDAQ', updated: '09:37' },
  { id: 't-8', symbol: 'AMD', price: 142.75, venue: 'ARCA', updated: '09:38' },
]

const initialState: DataGridState = {
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
}

const copy = {
  zh: {
    label: '\u53d7\u63a7\u72b6\u6001\u7f51\u683c',
    symbol: '\u6807\u7684',
    price: '\u4ef7\u683c',
    venue: '\u4ea4\u6613\u573a\u6240',
    updated: '\u66f4\u65b0\u65f6\u95f4',
    sort: '\u6309\u4ef7\u683c\u6392\u5e8f',
    select: '\u9009\u62e9\u524d\u4e24\u884c',
    hide: '\u5207\u6362\u4ea4\u6613\u573a\u6240\u5217',
    pin: '\u56fa\u5b9a/\u53d6\u6d88\u56fa\u5b9a\u7f16\u53f7',
    resize: '\u5207\u6362\u4ef7\u683c\u5217\u5bbd',
    move: '\u79fb\u52a8\u4ea4\u6613\u573a\u6240\u5217',
    reset: '\u91cd\u7f6e\u72b6\u6001',
    state: '\u5f53\u524d\u72b6\u6001',
  },
  en: {
    label: 'Controlled state grid',
    symbol: 'Symbol',
    price: 'Price',
    venue: 'Venue',
    updated: 'Updated',
    sort: 'Sort by price',
    select: 'Select first two',
    hide: 'Toggle venue column',
    pin: 'Pin / unpin symbol',
    resize: 'Toggle price width',
    move: 'Move venue column',
    reset: 'Reset state',
    state: 'Current state',
  },
} as const

export default function DataGridControlled() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const [state, setState] = useState<DataGridState>(initialState)
  const ref = useRef<DataGridHandle>(null)
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 110, sortable: true },
    { id: 'price', header: t.price, width: 120, align: 'end', sortable: true },
    { id: 'venue', header: t.venue, width: 120, sortable: true },
    { id: 'updated', header: t.updated, width: 120 },
  ]
  const priceSorted = state.sorting.some((entry) => entry.id === 'price')
  const priceDesc = state.sorting.some((entry) => entry.id === 'price' && entry.desc)
  const venueVisible = state.columnVisibility.venue !== false
  const symbolPinned = state.columnPinning.left.includes('symbol')
  const priceWidth = state.columnSizing.price ?? 120

  return (
    <div data-testid="example-data-grid-controlled" style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            ref.current?.setSorting(priceSorted ? (priceDesc ? [] : [{ id: 'price', desc: true }]) : [{ id: 'price', desc: false }])
          }
        >
          {t.sort}
        </Button>
        <Button size="xs" variant="outline" onClick={() => ref.current?.setRowSelection(['t-1', 't-2'])}>
          {t.select}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnVisibility('venue', !venueVisible)}
        >
          {t.hide}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnPinned('symbol', symbolPinned ? false : 'left')}
        >
          {t.pin}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnSize('price', priceWidth === 120 ? 180 : 120)}
        >
          {t.resize}
        </Button>
        <Button size="xs" variant="outline" onClick={() => ref.current?.moveColumn('venue', 0)}>
          {t.move}
        </Button>
        <Button size="xs" variant="ghost" onClick={() => setState(initialState)}>
          {t.reset}
        </Button>
      </div>
      <div style={{ height: 260 }}>
        <DataGrid
          ref={ref}
          aria-label={t.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          height={240}
          selectionMode="multiple"
          state={state}
          onStateChange={setState}
        />
      </div>
      <output data-testid="example-grid-controlled-state" style={{ fontSize: 12 }}>
        {t.state}: {JSON.stringify(state)}
      </output>
    </div>
  )
}
