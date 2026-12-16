import { useQuote } from '../store/use-market-data.js'
import { PanelFrame } from '../shell/PanelFrame.js'

function sparkline(seed: number): string {
  let value = seed
  const points = Array.from({ length: 32 }, (_, index) => {
    value = Math.sin(value * 0.7 + index * 0.6) * 0.5 + Math.cos(index * 0.35) * 0.25
    return `${(index / 31) * 100},${50 - value * 32}`
  })
  return `M ${points.join(' L ')}`
}

export function ChartPanel({ symbol }: { symbol: string }) {
  const quote = useQuote(symbol)
  const tone = quote.change > 0 ? 'positive' : quote.change < 0 ? 'negative' : 'zero'
  const changeLabel = `${quote.change > 0 ? '+' : quote.change < 0 ? '-' : ''}${Math.abs(
    quote.change,
  ).toFixed(2)} (${quote.changePercent > 0 ? '+' : quote.changePercent < 0 ? '-' : ''}${Math.abs(
    quote.changePercent,
  ).toFixed(2)}%)`
  return (
    <PanelFrame title={`${symbol} · ${quote.name}`} testId="chart-panel">
      <div className="terminal-chart h-full p-2">
        <div className="terminal-chart-quote">
          <span className="terminal-chart-last tabular-nums" data-testid="chart-last">
            {quote.last.toFixed(2)}
          </span>
          <span
            className={['terminal-chart-change tabular-nums', `terminal-${tone}`].join(' ')}
            data-testid="chart-change"
          >
            {changeLabel}
          </span>
          <span className="terminal-chart-caption">Simulated intraday</span>
        </div>
        <div className="terminal-chart-plot">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="terminal-sparkline h-full w-full"
            role="img"
            aria-label={`${symbol} ${quote.name} simulated intraday sparkline. Last ${quote.last.toFixed(
              2,
            )}, change ${changeLabel}.`}
            data-testid="chart-sparkline"
          >
            <path d={sparkline(quote.last)} fill="none" stroke="currentColor" strokeWidth="0.8" />
          </svg>
        </div>
      </div>
    </PanelFrame>
  )
}
