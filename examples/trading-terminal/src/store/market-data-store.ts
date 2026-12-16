import type { DataGridCellKey } from '@xunserver/xui/data-grid'
import { createSeed } from './seed.js'
import { readFixture } from './fixture.js'
import type {
  ActivityEvent,
  NewOrder,
  Order,
  Position,
  Quote,
  SeedData,
} from './types.js'

type Listener = () => void

function lcg(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1103515245 + 12345) >>> 0
    return state / 0x100000000
  }
}

export class MarketDataStore {
  private readonly quotes = new Map<string, Quote>()
  private orders: Order[]
  private activity: ActivityEvent[]
  private readonly positions: Omit<Position, 'marketPrice' | 'unrealizedPnl'>[]
  private positionsCache: Position[] = []
  private readonly symbolListeners = new Map<string, Set<Listener>>()
  private readonly cellListeners = new Map<string, Set<Listener>>()
  private readonly fallbackQuotes = new Map<string, Quote>()
  private readonly orderListeners = new Set<Listener>()
  private readonly positionListeners = new Set<Listener>()
  private readonly activityListeners = new Set<Listener>()
  private readonly random = lcg(424242)
  private interval: ReturnType<typeof setInterval> | null = null
  private controlledClock = 0
  private activitySequence = 0

  constructor(seed: SeedData = createSeed()) {
    for (const quote of seed.quotes) this.quotes.set(quote.symbol, quote)
    this.orders = [...seed.orders]
    this.activity = [...seed.activity]
    this.positions = this.seedPositions(seed)
    this.recomputePositions()
  }

  private seedPositions(seed: SeedData): Omit<Position, 'marketPrice' | 'unrealizedPnl'>[] {
    const result: Omit<Position, 'marketPrice' | 'unrealizedPnl'>[] = []
    for (let index = 0; index < 12; index += 1) {
      const base = seed.positions[index % seed.positions.length]
      if (base === undefined) break
      result.push({
        id: `pos-${String(index + 1).padStart(2, '0')}`,
        symbol: base.symbol,
        name: base.name,
        quantity: base.quantity + (index >= seed.positions.length ? 5 : 0),
        averagePrice: base.averagePrice,
        realizedPnl: base.realizedPnl,
      })
    }
    return result
  }

  private recomputePositions(): void {
    this.positionsCache = this.positions.map((position) => {
      const quote = this.quotes.get(position.symbol)
      const marketPrice = quote?.last ?? position.averagePrice
      return {
        ...position,
        marketPrice,
        unrealizedPnl: Number(
          ((marketPrice - position.averagePrice) * position.quantity).toFixed(2),
        ),
      }
    })
  }

  private notifySymbol(symbol: string): void {
    for (const listener of this.symbolListeners.get(symbol) ?? []) listener()
  }

  private cellKey(key: DataGridCellKey): string {
    return `${key.rowId}\u0000${key.columnId}`
  }

  private notifyCell(rowId: string, columnId: string): void {
    for (const listener of this.cellListeners.get(`${rowId}\u0000${columnId}`) ?? []) listener()
  }

  private notifyQuoteCells(): void {
    for (const position of this.positionsCache) {
      this.notifyCell(position.id, 'market')
      this.notifyCell(position.id, 'pnl')
    }
    for (const order of this.orders) {
      this.notifyCell(order.id, 'mark')
    }
  }

  subscribeSymbol(symbol: string, listener: Listener): () => void {
    const listeners = this.symbolListeners.get(symbol) ?? new Set<Listener>()
    listeners.add(listener)
    this.symbolListeners.set(symbol, listeners)
    return () => {
      listeners.delete(listener)
      if (listeners.size === 0) this.symbolListeners.delete(symbol)
    }
  }

  getSnapshot(symbol: string): Quote {
    const quote = this.quotes.get(symbol)
    if (quote !== undefined) return quote
    const fallback = this.fallbackQuotes.get(symbol)
    if (fallback !== undefined) return fallback
    const created: Quote = {
      symbol,
      name: symbol,
      last: 0,
      change: 0,
      changePercent: 0,
      bid: 0,
      ask: 0,
      bidSize: 0,
      askSize: 0,
      updatedAt: 0,
    }
    this.fallbackQuotes.set(symbol, created)
    return created
  }

  subscribeCell(key: DataGridCellKey, listener: Listener): () => void {
    const id = this.cellKey(key)
    const listeners = this.cellListeners.get(id) ?? new Set<Listener>()
    listeners.add(listener)
    this.cellListeners.set(id, listeners)
    return () => {
      listeners.delete(listener)
      if (listeners.size === 0) this.cellListeners.delete(id)
    }
  }

  getCellSnapshot(key: DataGridCellKey): number | string | undefined {
    const position = this.positionsCache.find((item) => item.id === key.rowId)
    if (position !== undefined) {
      if (key.columnId === 'market') return position.marketPrice
      if (key.columnId === 'pnl') return position.unrealizedPnl
      return undefined
    }
    const order = this.orders.find((item) => item.id === key.rowId)
    if (order !== undefined && key.columnId === 'mark') {
      return this.quotes.get(order.symbol)?.last
    }
    return undefined
  }

  subscribeOrders(listener: Listener): () => void {
    this.orderListeners.add(listener)
    return () => this.orderListeners.delete(listener)
  }

  getSubscriptionCounts(): {
    cells: number
    symbols: number
    orders: number
    positions: number
    activity: number
  } {
    let cells = 0
    for (const listeners of this.cellListeners.values()) cells += listeners.size
    let symbols = 0
    for (const listeners of this.symbolListeners.values()) symbols += listeners.size
    return {
      cells,
      symbols,
      orders: this.orderListeners.size,
      positions: this.positionListeners.size,
      activity: this.activityListeners.size,
    }
  }

  getOrders(): readonly Order[] {
    return this.orders
  }

  subscribePositions(listener: Listener): () => void {
    this.positionListeners.add(listener)
    return () => this.positionListeners.delete(listener)
  }

  getPositions(): readonly Position[] {
    return this.positionsCache
  }

  subscribeActivity(listener: Listener): () => void {
    this.activityListeners.add(listener)
    return () => this.activityListeners.delete(listener)
  }

  getActivity(): readonly ActivityEvent[] {
    return this.activity
  }

  start(intervalMs = 250): () => void {
    if (this.interval !== null) return () => this.stop()
    this.interval = setInterval(() => this.tick(), intervalMs)
    return () => this.stop()
  }

  stop(): void {
    if (this.interval !== null) {
      clearInterval(this.interval)
      this.interval = null
    }
  }

  tick(): void {
    this.advanceQuotes()
  }

  /**
   * Shared manual-refresh entry point. Advances the simulated quotes exactly
   * once and appends exactly one refresh activity event. Automatic ticks and
   * the explicit Tick action deliberately do not log.
   */
  refresh(): ActivityEvent {
    this.advanceQuotes()
    return this.addActivity('Quotes refreshed', 'refresh')
  }

  private advanceQuotes(): void {
    this.controlledClock += 1
    for (const quote of this.quotes.values()) {
      const delta = (this.random() - 0.5) * quote.last * 0.0025
      const last = Math.max(0.01, Number((quote.last + delta).toFixed(2)))
      const change = Number((quote.change + delta).toFixed(2))
      this.quotes.set(quote.symbol, {
        ...quote,
        last,
        change,
        changePercent: Number(((change / (last - change || 1)) * 100).toFixed(2)),
        bid: Number((last - 0.02).toFixed(2)),
        ask: Number((last + 0.02).toFixed(2)),
        bidSize: 100 + Math.floor(this.random() * 900),
        askSize: 100 + Math.floor(this.random() * 900),
        updatedAt: 1_700_000_000_000 + this.controlledClock,
      })
      this.notifySymbol(quote.symbol)
    }
    this.recomputePositions()
    this.notifyQuoteCells()
    for (const listener of this.positionListeners) listener()
  }

  placeOrder(input: NewOrder): Order {
    const id = `ord-${String(this.orders.length + 1).padStart(4, '0')}`
    const order: Order = {
      ...input,
      id,
      status: 'working',
      filled: 0,
      createdAt: Date.now(),
    }
    this.orders = [order, ...this.orders]
    const position = this.positions.find((item) => item.symbol === input.symbol)
    const signed = input.side === 'buy' ? input.quantity : -input.quantity
    if (position !== undefined) {
      const nextQuantity = position.quantity + signed
      position.quantity = nextQuantity
      if (nextQuantity !== 0) {
        position.averagePrice = Number(
          (
            (position.averagePrice * (nextQuantity - signed) + input.price * signed) /
            nextQuantity
          ).toFixed(2),
        )
      }
    } else {
      this.positions.push({
        id: `pos-${String(this.positions.length + 1).padStart(2, '0')}`,
        symbol: input.symbol,
        name: this.quotes.get(input.symbol)?.name ?? input.symbol,
        quantity: signed,
        averagePrice: input.price,
        realizedPnl: 0,
      })
    }
    const event: ActivityEvent = {
      id: `evt-new-${id}`,
      at: Date.now(),
      kind: 'order',
      message: `${input.side === 'buy' ? 'Bought' : 'Sold'} ${input.quantity} ${input.symbol} @ ${input.price}`,
    }
    this.activity = [event, ...this.activity].slice(0, 100)
    this.recomputePositions()
    for (const listener of this.orderListeners) listener()
    for (const listener of this.positionListeners) listener()
    for (const listener of this.activityListeners) listener()
    this.notifyCell(order.id, 'mark')
    for (const positionItem of this.positionsCache) {
      if (positionItem.symbol === input.symbol) {
        this.notifyCell(positionItem.id, 'market')
        this.notifyCell(positionItem.id, 'pnl')
      }
    }
    return order
  }

  addActivity(message: string, kind: ActivityEvent['kind'] = 'system'): ActivityEvent {
    this.activitySequence += 1
    const event: ActivityEvent = {
      id: `evt-ui-${Date.now()}-${this.activitySequence}`,
      at: Date.now(),
      kind,
      message,
    }
    this.activity = [event, ...this.activity].slice(0, 100)
    for (const listener of this.activityListeners) listener()
    return event
  }
}

export const marketData = new MarketDataStore(
  createSeed({ emptyOrders: readFixture() !== null }),
)
