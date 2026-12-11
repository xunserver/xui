'use client'

import { useEffect, useRef, useState } from 'react'
import { Panel, Resizable, Table, Tabs, Toolbar } from '@xunserver/xui'

declare global {
  interface Window {
    __xuiResizeRenderCount?: number
  }
}

function RenderCounter() {
  const renders = useRef(0)
  renders.current += 1
  useEffect(() => {
    window.__xuiResizeRenderCount = renders.current
  })
  return <output data-testid="render-count">{renders.current}</output>
}

function MeasuredHeavyChild() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const node = ref.current
    if (node === null) return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry !== undefined) setWidth(Math.round(entry.contentRect.width))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} data-testid="heavy-child" data-width={width} className="h-full">
      Chart viewport {width}px
    </div>
  )
}

function PositionsTable() {
  const rows = Array.from({ length: 30 }, (_, index) => ({
    symbol: `SYM${String(index + 1).padStart(3, '0')}`,
    qty: String((index + 1) * 10),
    pnl: String(((index % 7) - 3) * 10),
  }))
  return (
    <Table.Root data-testid="shell-table">
      <Table.Header>
        <Table.Row>
          <Table.Head scope="col">Symbol</Table.Head>
          <Table.Head scope="col">Qty</Table.Head>
          <Table.Head scope="col">P&amp;L</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={row.symbol}>
            <Table.Cell>{row.symbol}</Table.Cell>
            <Table.Cell>{row.qty}</Table.Cell>
            <Table.Cell>{row.pnl}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  )
}

export function DesktopShellProbe() {
  return (
    <div
      data-testid="desktop-shell"
      className="flex h-full flex-col gap-2"
      style={{ height: 720 }}
    >
      <Toolbar.Root aria-label="Desktop toolbar">
        <Toolbar.Item>New order</Toolbar.Item>
        <Toolbar.Item>Refresh</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Link href="#help">Help</Toolbar.Link>
      </Toolbar.Root>

      <Resizable.Root
        orientation="horizontal"
        data-testid="shell-resizable"
        style={{ flex: '1 1 auto', minHeight: 0 }}
      >
        <Resizable.Panel
          id="sidebar"
          data-testid="shell-sidebar"
          initialSize="24%"
          minimum="200px"
          maximum="40%"
        >
          <Panel.Root className="h-full">
            <Panel.Header>Navigator</Panel.Header>
            <Panel.Body>
              <Tabs.Root defaultValue="positions">
                <Tabs.List>
                  <Tabs.Trigger value="positions">Positions</Tabs.Trigger>
                  <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="positions">
                  <div data-scroll-owner="sidebar" className="overflow-auto">
                    <PositionsTable />
                  </div>
                </Tabs.Content>
                <Tabs.Content value="orders">No orders</Tabs.Content>
              </Tabs.Root>
            </Panel.Body>
          </Panel.Root>
        </Resizable.Panel>

        <Resizable.Handle aria-label="Resize sidebar" />

        <Resizable.Panel id="main">
          <Resizable.Root orientation="vertical" style={{ height: '100%' }}>
            <Resizable.Panel id="chart" data-testid="shell-chart" initialSize="60%">
              <Panel.Root className="h-full">
                <Panel.Header>Chart</Panel.Header>
                <Panel.Body>
                  <RenderCounter />
                  <MeasuredHeavyChild />
                </Panel.Body>
              </Panel.Root>
            </Resizable.Panel>

            <Resizable.Handle aria-label="Resize chart" />

            <Resizable.Panel id="positions" initialSize="40%">
              <Panel.Root className="h-full">
                <Panel.Header>Positions</Panel.Header>
                <Panel.Body>
                  <div data-scroll-owner="positions" className="overflow-auto">
                    <PositionsTable />
                  </div>
                </Panel.Body>
              </Panel.Root>
            </Resizable.Panel>
          </Resizable.Root>
        </Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
