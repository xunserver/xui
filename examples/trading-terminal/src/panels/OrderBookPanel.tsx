import { OrderBook } from '../domain/OrderBook.js'
import { PanelFrame } from '../shell/PanelFrame.js'

export function OrderBookPanel({ symbol }: { symbol: string }) {
  return (
    <PanelFrame title="Order book" testId="orderbook-panel">
      <OrderBook symbol={symbol} />
    </PanelFrame>
  )
}
