// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { MarketDataStore } from '../../examples/trading-terminal/src/store/market-data-store.js'
import { createSeed } from '../../examples/trading-terminal/src/store/seed.js'
import {
  EMPTY_ORDERS_FIXTURE,
  resolveFixture,
} from '../../examples/trading-terminal/src/store/fixture.js'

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

  it('refresh advances quotes once and appends exactly one refresh event', () => {
    const market = store()
    const before = market.getSnapshot('AAPL')
    const activityBefore = market.getActivity().length
    const listener = vi.fn()
    market.subscribeActivity(listener)

    const event = market.refresh()

    expect(event.kind).toBe('refresh')
    expect(event.message).toBe('Quotes refreshed')
    expect(market.getSnapshot('AAPL')).not.toBe(before)
    expect(market.getSnapshot('AAPL').last).not.toBe(before.last)
    expect(market.getActivity().length).toBe(activityBefore + 1)
    expect(market.getActivity()[0]).toBe(event)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('tick and the automatic stream do not write refresh events', () => {
    const market = store()
    const activityBefore = market.getActivity().length
    market.tick()
    market.tick()
    expect(market.getActivity().length).toBe(activityBefore)
    expect(market.getActivity().some((event) => event.kind === 'refresh')).toBe(false)
  })

  it('caps activity at 100 events and keeps ids unique across rapid writes', () => {
    const market = store()
    for (let index = 0; index < 75; index += 1) market.refresh()
    const activity = market.getActivity()
    expect(activity.length).toBe(100)
    expect(new Set(activity.map((event) => event.id)).size).toBe(100)
    expect(activity.every((event) => event.kind === 'refresh')).toBe(false)
    expect(activity.filter((event) => event.kind === 'refresh').length).toBe(75)
  })

  it('resolves only the empty-orders demo fixture', () => {
    expect(resolveFixture(EMPTY_ORDERS_FIXTURE)).toBe(EMPTY_ORDERS_FIXTURE)
    expect(resolveFixture('empty')).toBeNull()
    expect(resolveFixture(null)).toBeNull()
  })

  it('starts the empty-orders fixture with real positions and zero orders', () => {
    const seed = createSeed({ emptyOrders: true })
    expect(seed.orders).toEqual([])
    expect(seed.quotes.length).toBe(8)
    expect(seed.positions.length).toBe(12)
    expect(seed.activity.length).toBe(40)

    const market = new MarketDataStore(seed)
    expect(market.getOrders().length).toBe(0)
    const order = market.placeOrder({
      symbol: 'AAPL',
      side: 'buy',
      quantity: 1,
      price: 190,
      type: 'limit',
      tif: 'day',
    })
    expect(order.id).toBe('ord-0001')
    expect(market.getOrders().length).toBe(1)
  })
})
