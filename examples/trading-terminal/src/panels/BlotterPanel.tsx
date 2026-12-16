import { useEffect, useRef, useState } from 'react'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridRealtimeStore,
} from '@xunserver/xui/data-grid'
import { Drawer, Tabs } from '@xunserver/xui'
import { marketData } from '../store/market-data-store.js'
import { useOrders, usePositions } from '../store/use-market-data.js'
import type { Order } from '../store/types.js'
import { PanelFrame } from '../shell/PanelFrame.js'
import { LogPanel } from './LogPanel.js'
import { PositionPanel } from '../domain/PositionPanel.js'

const realtime: DataGridRealtimeStore<number | string | undefined> = {
  subscribe: (key, listener) => marketData.subscribeCell(key, listener),
  getSnapshot: (key) => marketData.getCellSnapshot(key),
}

const orderColumns: readonly DataGridColumn<Order>[] = [
  { id: 'id', header: 'Order', accessor: (row) => row.id, sortable: true, width: 110 },
  { id: 'symbol', header: 'Symbol', accessor: (row) => row.symbol, sortable: true, width: 90 },
  { id: 'side', header: 'Side', accessor: (row) => row.side, sortable: true, width: 80 },
  {
    id: 'quantity',
    header: 'Qty',
    accessor: (row) => row.quantity,
    sortable: true,
    align: 'end',
    width: 80,
  },
  {
    id: 'price',
    header: 'Price',
    accessor: (row) => row.price,
    sortable: true,
    align: 'end',
    width: 100,
    cell: ({ value }) => Number(value).toFixed(2),
  },
  {
    id: 'mark',
    header: 'Mark',
    accessor: (row) => row.price,
    align: 'end',
    width: 100,
    cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
  },
  { id: 'status', header: 'Status', accessor: (row) => row.status, sortable: true, width: 100 },
]

export function BlotterPanel() {
  const orders = useOrders()
  const positions = usePositions()
  const [detail, setDetail] = useState<Order | null>(null)
  const gridRef = useRef<DataGridHandle>(null)
  const pendingFocusId = useRef<string | null>(null)
  const emptyPositions = new URLSearchParams(window.location.search).has('empty')

  useEffect(() => {
    if (detail !== null || pendingFocusId.current === null) return
    const rowId = pendingFocusId.current
    pendingFocusId.current = null
    const frame = requestAnimationFrame(() => {
      gridRef.current?.focusCell(rowId, 'id')
    })
    return () => cancelAnimationFrame(frame)
  }, [detail])

  function closeDetail() {
    pendingFocusId.current = detail?.id ?? null
    setDetail(null)
  }

  return (
    <PanelFrame
      title="Activity"
      testId="blotter-panel"
      bodyClassName="flex flex-col"
      actions={
        <output className="terminal-count" data-testid="order-count" aria-label="Order count">
          {orders.length}
        </output>
      }
    >
      <Tabs.Root defaultValue="positions" className="flex h-full min-h-0 flex-col">
        <Tabs.List className="shrink-0">
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
          <Tabs.Trigger value="positions">Positions</Tabs.Trigger>
          <Tabs.Trigger value="log">Log</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="orders" className="min-h-0 flex-1">
          <div className="h-full min-h-0 overflow-hidden" data-scroll-owner="blotter">
            <DataGrid
              ref={gridRef}
              data-testid="blotter-grid"
              aria-label="Orders"
              rows={orders}
              columns={orderColumns}
              getRowId={(row) => row.id}
              rowHeight={32}
              height="100%"
              selectionMode="multiple"
              realtime={{ store: realtime, columnIds: ['mark'] }}
              onRowActivate={(row) => setDetail(row)}
              emptyMessage={<span data-testid="orders-empty">No orders yet</span>}
            />
          </div>
        </Tabs.Content>
        <Tabs.Content value="positions" className="min-h-0 flex-1">
          <div className="h-full min-h-0 overflow-hidden" data-scroll-owner="positions">
            <PositionPanel rows={positions} empty={emptyPositions} />
          </div>
        </Tabs.Content>
        <Tabs.Content value="log" className="min-h-0 flex-1">
          <LogPanel />
        </Tabs.Content>
      </Tabs.Root>
      <Drawer.Root open={detail !== null} onOpenChange={(open) => !open && closeDetail()}>
        <Drawer.Content data-testid="order-detail-drawer">
          <Drawer.Header>
            <Drawer.Title className="break-all">Order {detail?.id}</Drawer.Title>
            <Drawer.Description>
              {detail?.side} {detail?.quantity} {detail?.symbol}
            </Drawer.Description>
          </Drawer.Header>
          <Drawer.Body className="flex flex-col gap-1">
            <dl className="terminal-order-detail">
              <dt>Order</dt>
              <dd className="break-all" data-testid="order-detail-id">
                {detail?.id}
              </dd>
              <dt>Symbol</dt>
              <dd data-testid="order-detail-symbol">{detail?.symbol}</dd>
              <dt>Side</dt>
              <dd data-testid="order-detail-side">{detail?.side}</dd>
              <dt>Quantity</dt>
              <dd className="tabular-nums" data-testid="order-detail-quantity">
                {detail?.quantity}
              </dd>
              <dt>Type</dt>
              <dd data-testid="order-detail-type">{detail?.type}</dd>
              <dt>Time in force</dt>
              <dd data-testid="order-detail-tif">{detail?.tif}</dd>
              <dt>Price</dt>
              <dd className="tabular-nums" data-testid="order-detail-price">
                {detail?.price.toFixed(2)}
              </dd>
              <dt>Status</dt>
              <dd data-testid="order-detail-status">{detail?.status}</dd>
            </dl>
          </Drawer.Body>
          <Drawer.Footer className="flex justify-end">
            <Drawer.Close>Close</Drawer.Close>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </PanelFrame>
  )
}
