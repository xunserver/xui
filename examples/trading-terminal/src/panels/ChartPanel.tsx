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
  return (
    <PanelFrame title={`${symbol} · ${quote.name}`} testId="chart-panel">
      <div className="h-full p-2">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="terminal-sparkline h-full w-full"
          role="img"
          aria-label={`${symbol} intraday sparkline`}
        >
          <path d={sparkline(quote.last)} fill="none" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      </div>
    </PanelFrame>
  )
}
