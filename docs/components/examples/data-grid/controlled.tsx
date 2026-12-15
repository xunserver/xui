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
    label: '受控状态网格',
    symbol: '标的',
    price: '价格',
    venue: '交易场所',
    updated: '更新时间',
    sort: '按价格排序',
    select: '选择前两行',
    hide: '切换交易场所列',
    pin: '固定/取消固定编号',
    resize: '切换价格列宽',
    move: '移动交易场所列',
    reset: '重置状态',
    state: '当前状态',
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
