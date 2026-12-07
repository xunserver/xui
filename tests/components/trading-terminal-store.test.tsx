// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { MarketDataStore } from '../../examples/trading-terminal/src/store/market-data-store.js'
import { createSeed } from '../../examples/trading-terminal/src/store/seed.js'

function store(): MarketDataStore {
  return new MarketDataStore(createSeed())
}

describe('trading terminal market store', () => {
  it('keeps quote snapshots stable between ticks and replaces them on tick', () => {
    const market = store()
    const first = market.getSnapshot('AAPL')
    expect(market.getSnapshot('AAPL')).toBe(first)
    market.tick()
    expect(market.getSnapshot('AAPL')).not.toBe(first)
    expect(market.getSnapshot('AAPL').last).not.toBe(first.last)
  })

  it('returns a stable fallback for unknown symbols', () => {
    const market = store()
    expect(market.getSnapshot('ZZZ')).toBe(market.getSnapshot('ZZZ'))
    expect(market.getSnapshot('ZZZ').last).toBe(0)
  })

  it('notifies symbol listeners on tick', () => {
    const market = store()
    const listener = vi.fn()
    const unsubscribe = market.subscribeSymbol('AAPL', listener)
    market.tick()
    expect(listener).toHaveBeenCalled()
    unsubscribe()
    listener.mockClear()
    market.tick()
    expect(listener).not.toHaveBeenCalled()
  })

  it('subscribes cells per key and only notifies matching keys', () => {
    const market = store()
    const matching = vi.fn()
    const unrelated = vi.fn()
    const stopMatching = market.subscribeCell({ rowId: 'pos-01', columnId: 'market' }, matching)
    const stopUnrelated = market.subscribeCell({ rowId: 'missing', columnId: 'market' }, unrelated)
    market.tick()
    expect(matching).toHaveBeenCalled()
    expect(unrelated).not.toHaveBeenCalled()
    stopMatching()
    stopUnrelated()
  })

  it('updates orders, positions, activity, and the new order mark on placeOrder', () => {
    const market = store()
    const ordersBefore = market.getOrders().length
    const positionsBefore = market.getPositions().find((row) => row.symbol === 'AAPL')?.quantity ?? 0
    const orderListener = vi.fn()
    const positionListener = vi.fn()
    const activityListener = vi.fn()
    const markListener = vi.fn()
    market.subscribeOrders(orderListener)
    market.subscribePositions(positionListener)
    market.subscribeActivity(activityListener)
    market.subscribeCell({ rowId: 'ord-0201', columnId: 'mark' }, markListener)

    const order = market.placeOrder({
      symbol: 'AAPL',
      side: 'buy',
      quantity: 5,
      price: 190,
      type: 'limit',
      tif: 'day',
    })
    expect(order.id).toBe('ord-0201')
    expect(market.getOrders().length).toBe(ordersBefore + 1)
    expect(
      market.getPositions().find((row) => row.symbol === 'AAPL')?.quantity,
    ).toBe(positionsBefore + 5)
    expect(market.getActivity()[0]?.message).toContain('Bought 5 AAPL')
    expect(orderListener).toHaveBeenCalled()
    expect(positionListener).toHaveBeenCalled()
    expect(activityListener).toHaveBeenCalled()
    expect(markListener).toHaveBeenCalled()
  })

  it('makes duplicate unsubscribe safe and stops notifications', () => {
    const market = store()
    const listener = vi.fn()
    const unsubscribe = market.subscribeCell({ rowId: 'pos-01', columnId: 'market' }, listener)
    unsubscribe()
    expect(() => unsubscribe()).not.toThrow()
    market.tick()
    expect(listener).not.toHaveBeenCalled()
  })
})
