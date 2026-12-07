import { useQuote } from '../store/use-market-data.js'

function depthRows(center: number, count: number, sizeBase: number) {
  return Array.from({ length: count }, (_, index) => ({
    price: center,
    size: sizeBase + index * 150,
    depth: 100 - index * 15,
  }))
}

export function OrderBook({ symbol }: { symbol: string }) {
  const quote = useQuote(symbol)
  const bids = depthRows(quote.bid, 5, quote.bidSize)
  const asks = depthRows(quote.ask, 5, quote.askSize)
  const spread = Number((quote.ask - quote.bid).toFixed(2))
  return (
    <div
      className="terminal-orderbook flex h-full flex-col overflow-auto"
      data-scroll-owner="orderbook"
      tabIndex={0}
      role="region"
      aria-label={`${symbol} order book`}
    >
      <div
        className="flex items-center justify-between px-2 py-1 font-medium"
        data-testid="orderbook-last"
      >
        <span className="terminal-symbol">{symbol}</span>
        <span>{quote.last.toFixed(2)}</span>
      </div>
      <ol aria-label={`${symbol} ask depth`}>
        {[...asks].reverse().map((row, index) => (
          <li
            key={`ask-${index}`}
            className="terminal-orderbook-row"
            data-side="ask"
            style={{ '--depth': row.depth } as React.CSSProperties}
          >
            <span>{(quote.ask + (4 - index) * 0.02).toFixed(2)}</span>
            <span className="text-right">{row.size}</span>
            <span className="text-right">{row.depth}</span>
          </li>
        ))}
      </ol>
      <div className="terminal-orderbook-spread flex items-center justify-between px-2 py-1 text-xs">
        <span>Spread</span>
        <span>{spread.toFixed(2)}</span>
      </div>
      <ol aria-label={`${symbol} bid depth`}>
        {bids.map((row, index) => (
          <li
            key={`bid-${index}`}
            className="terminal-orderbook-row"
            data-side="bid"
            style={{ '--depth': row.depth } as React.CSSProperties}
          >
            <span>{(quote.bid - index * 0.02).toFixed(2)}</span>
            <span className="text-right">{row.size}</span>
            <span className="text-right">{row.depth}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
