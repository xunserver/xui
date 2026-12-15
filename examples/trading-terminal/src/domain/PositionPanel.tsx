import { EmptyState } from '@xunserver/xui'
import { DataGrid, type DataGridColumn, type DataGridRealtimeStore } from '@xunserver/xui/data-grid'
import { marketData } from '../store/market-data-store.js'
import type { Position } from '../store/types.js'
import { PnLCell } from './PnLCell.js'

const realtime: DataGridRealtimeStore<number | string | undefined> = {
  subscribe: (key, listener) => marketData.subscribeCell(key, listener),
  getSnapshot: (key) => marketData.getCellSnapshot(key),
}

const columns: readonly DataGridColumn<Position>[] = [
  { id: 'symbol', header: 'Symbol', accessor: (row) => row.symbol, sortable: true, width: 100 },
  {
    id: 'quantity',
    header: 'Qty',
    accessor: (row) => row.quantity,
    sortable: true,
    align: 'end',
    width: 90,
  },
  {
    id: 'averagePrice',
    header: 'Avg',
    accessor: (row) => row.averagePrice,
    sortable: true,
    align: 'end',
    width: 100,
    cell: ({ value }) => Number(value).toFixed(2),
  },
  {
    id: 'market',
    header: 'Market',
    accessor: (row) => row.marketPrice,
    sortable: true,
    align: 'end',
    width: 100,
    cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
  },
  {
    id: 'pnl',
    header: 'Unrealized PnL',
    accessor: (row) => row.unrealizedPnl,
    sortable: true,
    align: 'end',
    width: 140,
    cell: ({ value, realtimeValue }) => <PnLCell value={Number(realtimeValue ?? value)} />,
  },
]

const emptyState = (
  <EmptyState.Root data-testid="positions-empty">
    <EmptyState.Title>No open positions</EmptyState.Title>
    <EmptyState.Description>
      This simulated portfolio has no holdings. Place a simulated order to see it here.
    </EmptyState.Description>
  </EmptyState.Root>
)

export function PositionPanel({
  rows,
  empty = false,
}: {
  rows: readonly Position[]
  empty?: boolean
}) {
  return (
    <DataGrid
      data-testid="positions-grid"
      aria-label="Positions"
      rows={empty ? [] : rows}
      columns={columns}
      getRowId={(row) => row.id}
      rowHeight={32}
      height="100%"
      selectionMode="single"
      realtime={{ store: realtime, columnIds: ['market', 'pnl'] }}
      emptyMessage={emptyState}
    />
  )
}
