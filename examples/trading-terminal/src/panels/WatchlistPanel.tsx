import { useRef, type KeyboardEvent } from 'react'
import { Popover, Table } from '@xunserver/xui'
import { useQuote } from '../store/use-market-data.js'
import { PanelFrame } from '../shell/PanelFrame.js'

const SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'TSLA', 'META', 'AMD'] as const

function WatchlistRow({
  symbol,
  selected,
  onSelect,
  onMove,
  rowRef,
}: {
  symbol: string
  selected: boolean
  onSelect: (symbol: string) => void
  onMove: (symbol: string, direction: 1 | -1 | 'first' | 'last') => void
  rowRef: (node: HTMLTableRowElement | null) => void
}) {
  const quote = useQuote(symbol)
  const tone = quote.change > 0 ? 'positive' : quote.change < 0 ? 'negative' : 'zero'

  function keyDown(event: KeyboardEvent<HTMLTableRowElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(symbol)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      onMove(symbol, event.key === 'ArrowDown' ? 1 : -1)
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      onMove(symbol, 'first')
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      onMove(symbol, 'last')
    }
  }

  return (
    <Table.Row
      ref={rowRef}
      data-testid={`watchlist-row-${symbol}`}
      data-selected={selected ? 'true' : 'false'}
      aria-current={selected ? 'true' : undefined}
      tabIndex={selected ? 0 : -1}
      className="terminal-watchlist-row"
      onClick={() => onSelect(symbol)}
      onKeyDown={keyDown}
    >
      <Table.Cell className="terminal-symbol">{symbol}</Table.Cell>
      <Table.Cell className="text-right tabular-nums" data-testid={`watchlist-last-${symbol}`}>
        {quote.last.toFixed(2)}
      </Table.Cell>
      <Table.Cell
        className={['text-right tabular-nums', `terminal-${tone}`].join(' ')}
        data-testid={`watchlist-change-${symbol}`}
      >
        {quote.change > 0 ? '+' : quote.change < 0 ? '-' : ''}
        {Math.abs(quote.change).toFixed(2)} (
        {quote.changePercent > 0 ? '+' : quote.changePercent < 0 ? '-' : ''}
        {Math.abs(quote.changePercent).toFixed(2)}%)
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
        className="x-button"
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
        <dl className="terminal-quote-details">
          <dt>Symbol</dt>
          <dd data-testid="watchlist-detail-symbol">{symbol}</dd>
          <dt>Name</dt>
          <dd data-testid="watchlist-detail-name">{quote.name}</dd>
          <dt>Last</dt>
          <dd className="tabular-nums">{quote.last.toFixed(2)}</dd>
          <dt>Bid</dt>
          <dd className="tabular-nums">{quote.bid.toFixed(2)}</dd>
          <dt>Ask</dt>
          <dd className="tabular-nums">{quote.ask.toFixed(2)}</dd>
        </dl>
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
  const rowRefs = useRef(new Map<string, HTMLTableRowElement>())

  function move(symbol: string, direction: 1 | -1 | 'first' | 'last') {
    const index = SYMBOLS.indexOf(symbol as (typeof SYMBOLS)[number])
    if (index < 0) return
    const nextIndex =
      direction === 'first'
        ? 0
        : direction === 'last'
          ? SYMBOLS.length - 1
          : Math.min(SYMBOLS.length - 1, Math.max(0, index + direction))
    const next = SYMBOLS[nextIndex]
    if (next === undefined) return
    onSelectSymbol(next)
    rowRefs.current.get(next)?.focus()
  }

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
        <Table.Root className="terminal-watchlist-table" aria-label="Watchlist">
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
                onMove={move}
                rowRef={(node) => {
                  if (node === null) rowRefs.current.delete(symbol)
                  else rowRefs.current.set(symbol, node)
                }}
              />
            ))}
          </Table.Body>
        </Table.Root>
      </div>
    </PanelFrame>
  )
}

