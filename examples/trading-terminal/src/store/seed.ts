import type { ActivityEvent, Order, Position, Quote, SeedData } from './types.js'

const INSTRUMENTS = [
  { symbol: 'AAPL', name: 'Apple', price: 190.2 },
  { symbol: 'MSFT', name: 'Microsoft', price: 421.4 },
  { symbol: 'NVDA', name: 'NVIDIA', price: 124.8 },
  { symbol: 'AMZN', name: 'Amazon', price: 186.3 },
  { symbol: 'GOOGL', name: 'Alphabet', price: 178.9 },
  { symbol: 'TSLA', name: 'Tesla', price: 252.6 },
  { symbol: 'META', name: 'Meta', price: 502.1 },
  { symbol: 'AMD', name: 'AMD', price: 162.7 },
] as const

function lcg(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

export interface SeedOptions {
  /**
   * Demo-only fixture: start the blotter with zero simulated orders while
   * keeping the deterministic quotes, positions, and activity untouched.
   */
  emptyOrders?: boolean
}

export function createSeed(options: SeedOptions = {}): SeedData {
  const random = lcg(20261207)
  const quotes: Quote[] = INSTRUMENTS.map((instrument, index) => {
    const change = Number(((random() - 0.5) * instrument.price * 0.02).toFixed(2))
    const last = Number((instrument.price + change).toFixed(2))
    return {
      symbol: instrument.symbol,
      name: instrument.name,
      last,
      change,
      changePercent: Number(((change / instrument.price) * 100).toFixed(2)),
      bid: Number((last - 0.02).toFixed(2)),
      ask: Number((last + 0.02).toFixed(2)),
      bidSize: 100 + Math.floor(random() * 900),
      askSize: 100 + Math.floor(random() * 900),
      updatedAt: 1_700_000_000_000 + index,
    }
  })

  const positions: Omit<Position, 'marketPrice' | 'unrealizedPnl'>[] = Array.from(
    { length: 12 },
    (_, index) => {
      const quote = quotes[index % quotes.length]!
      const quantity = (index % 2 === 0 ? 1 : -1) * (10 + Math.floor(random() * 40) * 5)
      return {
        id: `pos-${String(index + 1).padStart(2, '0')}`,
        symbol: quote.symbol,
        name: quote.name,
        quantity,
        averagePrice: Number((quote.last * (1 + (random() - 0.5) * 0.03)).toFixed(2)),
        realizedPnl: Number(((random() - 0.5) * 500).toFixed(2)),
      }
    },
  )

  const orders: Order[] = (options.emptyOrders === true ? [] : Array.from({ length: 200 }, (_, index) => {
    const quote = quotes[index % quotes.length]!
    const side = index % 3 === 0 ? 'sell' : 'buy'
    const quantity = 10 + (index % 9) * 10
    return {
      id: `ord-${String(index + 1).padStart(4, '0')}`,
      symbol: quote.symbol,
      side,
      quantity,
      price: Number((quote.last * (1 + (random() - 0.5) * 0.01)).toFixed(2)),
      type: index % 4 === 0 ? 'market' : 'limit',
      tif: index % 5 === 0 ? 'ioc' : index % 3 === 0 ? 'gtc' : 'day',
      status: index % 11 === 0 ? 'filled' : index % 17 === 0 ? 'cancelled' : 'working',
      filled: index % 11 === 0 ? quantity : index % 7 === 0 ? Math.floor(quantity / 2) : 0,
      createdAt: 1_700_000_000_000 + index * 60_000,
    }
  }))

  const activity: ActivityEvent[] = Array.from({ length: 40 }, (_, index) => {
    const quote = quotes[index % quotes.length]!
    const kind: ActivityEvent['kind'] =
      index % 3 === 0 ? 'strategy' : index % 5 === 0 ? 'system' : 'order'
    return {
      id: `evt-${String(index + 1).padStart(3, '0')}`,
      at: 1_700_000_000_000 + index * 45_000,
      kind,
      message:
        kind === 'order'
          ? `${index % 2 === 0 ? 'Bought' : 'Sold'} ${10 + index * 5} ${quote.symbol} @ ${quote.last}`
          : kind === 'strategy'
            ? `Strategy momentum-${index % 4} evaluated ${quote.symbol}`
            : `Market data heartbeat ${index + 1}`,
    }
  }).reverse()

  return { quotes, positions, orders, activity }
}
