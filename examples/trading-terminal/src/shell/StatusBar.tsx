import { useQuote } from '../store/use-market-data.js'

export function StatusBar({ symbol }: { symbol: string }) {
  const quote = useQuote(symbol)
  const staticMode = new URLSearchParams(window.location.search).has('static')
  return (
    <footer
      className="terminal-status-bar flex shrink-0 items-center gap-4 px-3 py-1 text-xs"
      data-testid="status-bar"
    >
      <span className="terminal-symbol">{symbol}</span>
      <span className="tabular-nums">{quote.last.toFixed(2)}</span>
      <span className={quote.change >= 0 ? 'terminal-positive' : 'terminal-negative'}>
        {quote.change >= 0 ? '+' : ''}
        {quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
      </span>
      <span className="ml-auto">{staticMode ? 'Static snapshot' : 'Live · 250 ms'}</span>
      <span>Bid {quote.bid.toFixed(2)}</span>
      <span>Ask {quote.ask.toFixed(2)}</span>
    </footer>
  )
}
