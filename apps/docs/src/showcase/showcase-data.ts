import type { DataGridColumn } from '@xunserver/xui/data-grid'

export interface DemoPosition {
  id: string
  symbol: string
  side: 'Buy' | 'Sell'
  quantity: number
  price: number
  venue: string
  pnl: number
  today: boolean
}

const symbols = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'TSLA', 'META', 'GOOGL', 'AMD']
const venues = ['NASDAQ', 'NYSE', 'ARCA']

export const demoRows: DemoPosition[] = Array.from({ length: 24 }, (_, index) => {
  const symbol = symbols[index % symbols.length] ?? 'AAPL'
  const side = index % 3 === 0 ? 'Sell' : 'Buy'
  const price = Number((80 + ((index * 37) % 420) + index / 10).toFixed(2))
  const pnl = Number((((index * 53) % 240) - 80 + index / 7).toFixed(2))
  return {
    id: `pos-${index + 1}`,
    symbol,
    side,
    quantity: 10 + ((index * 13) % 190),
    price,
    venue: venues[index % venues.length] ?? 'NASDAQ',
    pnl,
    today: index % 2 === 0,
  }
})

export const demoColumns: DataGridColumn<DemoPosition>[] = [
  { id: 'symbol', header: 'Symbol', width: 96, sortable: true },
  { id: 'side', header: 'Side', width: 72 },
  { id: 'quantity', header: 'Qty', width: 80, align: 'end' },
  { id: 'price', header: 'Price', width: 96, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 96 },
  { id: 'pnl', header: 'P&L', width: 96, align: 'end', sortable: true },
]
