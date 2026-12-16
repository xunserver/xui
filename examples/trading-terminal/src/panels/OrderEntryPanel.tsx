import { OrderEntry } from '../domain/OrderEntry.js'
import { PanelFrame } from '../shell/PanelFrame.js'

export function OrderEntryPanel({ symbol }: { symbol: string }) {
  return (
    <PanelFrame title={`Order entry · ${symbol}`} testId="order-entry-panel">
      <OrderEntry symbol={symbol} />
    </PanelFrame>
  )
}
