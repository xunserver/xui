import { Popover, Table } from '@xunserver/xui'
import { useQuote } from '../store/use-market-data.js'
import { PanelFrame } from '../shell/PanelFrame.js'

const SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'TSLA', 'META', 'AMD'] as const

function WatchlistRow({
  symbol,
  selected,
  onSelect,
}: {
  symbol: string
  selected: boolean
  onSelect: (symbol: string) => void
}) {
  const quote = useQuote(symbol)
  const tone = quote.change > 0 ? 'positive' : quote.change < 0 ? 'negative' : 'zero'
  return (
    <Table.Row
      data-testid={`watchlist-row-${symbol}`}
      data-selected={selected ? 'true' : 'false'}
      className="terminal-watchlist-row"
      onClick={() => onSelect(symbol)}
    >
      <Table.Cell className="terminal-symbol">{symbol}</Table.Cell>
      <Table.Cell className="text-right tabular-nums">{quote.last.toFixed(2)}</Table.Cell>
      <Table.Cell className={['text-right tabular-nums', `terminal-${tone}`].join(' ')}>
        {quote.change >= 0 ? '+' : ''}
        {quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
      </Table.Cell>
    </Table.Row>
  )
}

function WatchlistDetails({ symbol }: { symbol: string }) {
  const quote = useQuote(symbol)
  return (
    <Popover.Root>
      <Popover.Trigger
        data-testid="watchlist-popover-trigger"
        type="button"
        className="xui-button"
        data-variant="ghost"
        data-size="sm"
      >
        Details
      </Popover.Trigger>
      <Popover.Content
        data-testid="watchlist-popover"
        side="bottom"
        align="end"
        aria-label={`${symbol} details`}
      >
        <p className="font-medium">{symbol}</p>
        <p className="text-sm text-xui-muted-foreground">{quote.name}</p>
        <p className="tabular-nums">
          Last {quote.last.toFixed(2)} · Bid {quote.bid.toFixed(2)} · Ask {quote.ask.toFixed(2)}
        </p>
      </Popover.Content>
    </Popover.Root>
  )
}

export function WatchlistPanel({
  selectedSymbol,
  onSelectSymbol,
}: {
  selectedSymbol: string
  onSelectSymbol: (symbol: string) => void
}) {
  return (
    <PanelFrame
      title="Watchlist"
      testId="watchlist-panel"
      actions={<WatchlistDetails symbol={selectedSymbol} />}
    >
      <div
        className="h-full overflow-auto"
        data-scroll-owner="watchlist"
        role="region"
        aria-label="Watchlist"
        tabIndex={0}
      >
        <Table.Root aria-label="Watchlist">
          <Table.Header>
            <Table.Row>
              <Table.Head scope="col">Symbol</Table.Head>
              <Table.Head scope="col" className="text-right">
                Last
              </Table.Head>
              <Table.Head scope="col" className="text-right">
                Change
              </Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {SYMBOLS.map((symbol) => (
              <WatchlistRow
                key={symbol}
                symbol={symbol}
                selected={symbol === selectedSymbol}
                onSelect={onSelectSymbol}
              />
            ))}
          </Table.Body>
        </Table.Root>
      </div>
    </PanelFrame>
  )
}
