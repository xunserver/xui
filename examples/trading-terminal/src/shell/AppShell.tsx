import { Resizable } from '@xunserver/xui'
import type { PersistedLayout, LayoutGroup } from './layout.js'
import { WatchlistPanel } from '../panels/WatchlistPanel.js'
import { ChartPanel } from '../panels/ChartPanel.js'
import { OrderBookPanel } from '../panels/OrderBookPanel.js'
import { OrderEntryPanel } from '../panels/OrderEntryPanel.js'
import { BlotterPanel } from '../panels/BlotterPanel.js'

export interface AppShellProps {
  layout: PersistedLayout
  selectedSymbol: string
  onSelectSymbol: (symbol: string) => void
  onCommit: (group: LayoutGroup, layout: Record<string, `${number}%`>) => void
}

export function AppShell({ layout, selectedSymbol, onSelectSymbol, onCommit }: AppShellProps) {
  return (
    <main className="min-h-0 flex-1" data-testid="app-shell">
      <Resizable.Root
        orientation="horizontal"
        initialLayout={layout.groups.main}
        onLayoutCommit={(next) => onCommit('main', next)}
        className="h-full"
        aria-label="Terminal columns"
      >
        <Resizable.Panel id="watchlist" initialSize={layout.groups.main.watchlist} minimum="200px">
          <WatchlistPanel selectedSymbol={selectedSymbol} onSelectSymbol={onSelectSymbol} />
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize watchlist" />
        <Resizable.Panel id="center" initialSize={layout.groups.main.center} minimum="420px">
          <Resizable.Root
            orientation="vertical"
            initialLayout={layout.groups.center}
            onLayoutCommit={(next) => onCommit('center', next)}
            className="h-full"
            aria-label="Center rows"
          >
            <Resizable.Panel id="chart" initialSize={layout.groups.center.chart} minimum="180px">
              <ChartPanel symbol={selectedSymbol} />
            </Resizable.Panel>
            <Resizable.Handle aria-label="Resize chart and blotter" />
            <Resizable.Panel id="blotter" initialSize={layout.groups.center.blotter} minimum="180px">
              <BlotterPanel />
            </Resizable.Panel>
          </Resizable.Root>
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize right column" />
        <Resizable.Panel id="right" initialSize={layout.groups.main.right} minimum="280px">
          <Resizable.Root
            orientation="vertical"
            initialLayout={layout.groups.right}
            onLayoutCommit={(next) => onCommit('right', next)}
            className="h-full"
            aria-label="Right column rows"
          >
            <Resizable.Panel id="orderbook" initialSize={layout.groups.right.orderbook} minimum="180px">
              <OrderBookPanel symbol={selectedSymbol} />
            </Resizable.Panel>
            <Resizable.Handle aria-label="Resize order book and order entry" />
            <Resizable.Panel
              id="orderentry"
              initialSize={layout.groups.right.orderentry}
              minimum="220px"
            >
              <OrderEntryPanel symbol={selectedSymbol} />
            </Resizable.Panel>
          </Resizable.Root>
        </Resizable.Panel>
      </Resizable.Root>
    </main>
  )
}
