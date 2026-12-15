import { useQuote } from '../store/use-market-data.js'

export interface StatusBarProps {
  symbol: string
  running: boolean
  staticMode: boolean
}

export function StatusBar({ symbol, running, staticMode }: StatusBarProps) {
  const quote = useQuote(symbol)
  const state = staticMode ? 'static' : running ? 'live' : 'paused'
  const stateLabel =
    state === 'static' ? 'Static snapshot' : state === 'paused' ? 'Paused' : 'Live · 250 ms'
  return (
    <footer
      className="terminal-status-bar flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 px-3 text-xs"
      data-testid="status-bar"
      data-stream-state={state}
    >
      <span className="terminal-symbol" data-testid="status-symbol">
        {symbol}
      </span>
      <span className="tabular-nums" data-testid="status-last">
        {quote.last.toFixed(2)}
      </span>
      <span
        className={[
          'tabular-nums',
          quote.change > 0
            ? 'terminal-positive'
            : quote.change < 0
              ? 'terminal-negative'
              : 'terminal-neutral',
        ].join(' ')}
        data-testid="status-change"
      >
        {quote.change > 0 ? '+' : quote.change < 0 ? '-' : ''}
        {Math.abs(quote.change).toFixed(2)} (
        {quote.changePercent > 0 ? '+' : quote.changePercent < 0 ? '-' : ''}
        {Math.abs(quote.changePercent).toFixed(2)}%)
      </span>
      <span className="ml-auto tabular-nums" data-testid="status-bid">
        Bid {quote.bid.toFixed(2)}
      </span>
      <span className="tabular-nums" data-testid="status-ask">
        Ask {quote.ask.toFixed(2)}
      </span>
      <span
        className="terminal-stream-state"
        data-testid="stream-state"
        data-stream-state={state}
      >
        {stateLabel}
      </span>
    </footer>
  )
}
