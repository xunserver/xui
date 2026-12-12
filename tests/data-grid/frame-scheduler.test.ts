import { describe, expect, it, vi } from 'vitest'
import {
  GridFrameScheduler,
  type GridFrameSchedulerOptions,
} from '../../packages/xui/src/data-grid/realtime/frame-scheduler.ts'
import type {
  DataGridCellKey,
  DataGridRealtimeStore,
} from '../../packages/xui/src/data-grid/types.ts'

function keyId(key: DataGridCellKey): string {
  return `${key.rowId}:${key.columnId}`
}

function createStore() {
  const values = new Map<string, unknown>()
  const listeners = new Map<string, Set<() => void>>()
  const subscribed = new Map<string, number>()

  const store: DataGridRealtimeStore = {
    subscribe(key, listener) {
      const id = keyId(key)
      subscribed.set(id, (subscribed.get(id) ?? 0) + 1)
      let set = listeners.get(id)
      if (set === undefined) {
        set = new Set()
        listeners.set(id, set)
      }
      set.add(listener)
      return () => {
        const current = listeners.get(id)
        current?.delete(listener)
        subscribed.set(id, (subscribed.get(id) ?? 1) - 1)
        if (current !== undefined && current.size === 0) listeners.delete(id)
      }
    },
    getSnapshot(key) {
      return values.get(keyId(key))
    },
  }

  return {
    store,
    set(key: DataGridCellKey, value: unknown) {
      values.set(keyId(key), value)
      const set = listeners.get(keyId(key))
      if (set === undefined) return
      for (const listener of [...set]) listener()
    },
    subscriptionCount(id: string): number {
      return subscribed.get(id) ?? 0
    },
  }
}

function createFrames() {
  const frames = new Map<number, () => void>()
  let next = 1
  return {
    options: {
      requestFrame: (callback: () => void) => {
        const id = next
        next += 1
        frames.set(id, callback)
        return id
      },
      cancelFrame: (id: number) => {
        frames.delete(id)
      },
      active: true,
    } satisfies GridFrameSchedulerOptions,
    pending(): number {
      return frames.size
    },
    run(): void {
      const callbacks = [...frames.values()]
      frames.clear()
      for (const callback of callbacks) callback()
    },
  }
}

const priceKey: DataGridCellKey = { rowId: 'row-1', columnId: 'price' }
const sizeKey: DataGridCellKey = { rowId: 'row-1', columnId: 'size' }

describe('GridFrameScheduler', () => {
  it('notifies once per key per frame and publishes the latest snapshot', () => {
    const source = createStore()
    const frames = createFrames()
    const scheduler = new GridFrameScheduler(source.store, frames.options)
    const listener = vi.fn()

    const unsubscribe = scheduler.subscribe(priceKey, listener)
    source.set(priceKey, 10)
    source.set(priceKey, 11)
    source.set(priceKey, 12)

    expect(listener).not.toHaveBeenCalled()
    expect(scheduler.pendingCount).toBe(1)
    expect(frames.pending()).toBe(1)

    frames.run()

    expect(listener).toHaveBeenCalledTimes(1)
    expect(scheduler.getSnapshot(priceKey)).toBe(12)
    expect(scheduler.pendingCount).toBe(0)

    unsubscribe()
  })

  it('publishes each dirty key independently', () => {
    const source = createStore()
    const frames = createFrames()
    const scheduler = new GridFrameScheduler(source.store, frames.options)
    const priceListener = vi.fn()
    const sizeListener = vi.fn()

    scheduler.subscribe(priceKey, priceListener)
    scheduler.subscribe(sizeKey, sizeListener)
    source.set(priceKey, 10)
    source.set(sizeKey, 20)

    frames.run()

    expect(priceListener).toHaveBeenCalledTimes(1)
    expect(sizeListener).toHaveBeenCalledTimes(1)

    scheduler.subscribe(priceKey, () => {})
  })

  it('subscribes to the app store once per cell key', () => {
    const source = createStore()
    const frames = createFrames()
    const scheduler = new GridFrameScheduler(source.store, frames.options)

    const first = scheduler.subscribe(priceKey, () => {})
    const second = scheduler.subscribe(priceKey, () => {})

    expect(source.subscriptionCount('row-1:price')).toBe(1)
    expect(scheduler.subscriberCount).toBe(1)

    first()
    expect(source.subscriptionCount('row-1:price')).toBe(1)
    second()
    expect(source.subscriptionCount('row-1:price')).toBe(0)
    expect(scheduler.subscriberCount).toBe(0)
  })

  it('pauses publication while inactive without unsubscribing the app store', () => {
    const source = createStore()
    const frames = createFrames()
    const scheduler = new GridFrameScheduler(source.store, frames.options)
    const listener = vi.fn()

    scheduler.subscribe(priceKey, listener)
    scheduler.setActive(false)
    source.set(priceKey, 99)

    expect(frames.pending()).toBe(0)
    expect(listener).not.toHaveBeenCalled()
    expect(source.subscriptionCount('row-1:price')).toBe(1)
    expect(scheduler.pendingCount).toBe(1)

    scheduler.setActive(true)
    expect(frames.pending()).toBe(1)
    frames.run()

    expect(listener).toHaveBeenCalledTimes(1)
    expect(scheduler.getSnapshot(priceKey)).toBe(99)
    expect(source.subscriptionCount('row-1:price')).toBe(1)
  })

  it('freezes snapshots while inactive even when a parent reads them', () => {
    const source = createStore()
    const frames = createFrames()
    const scheduler = new GridFrameScheduler(source.store, frames.options)

    scheduler.subscribe(priceKey, () => {})
    source.set(priceKey, 5)
    frames.run()
    expect(scheduler.getSnapshot(priceKey)).toBe(5)

    scheduler.setActive(false)
    source.set(priceKey, 99)
    expect(scheduler.getSnapshot(priceKey)).toBe(5)

    scheduler.setActive(true)
    frames.run()
    expect(scheduler.getSnapshot(priceKey)).toBe(99)
  })

  it('cancels a scheduled frame when it becomes inactive', () => {
    const source = createStore()
    const frames = createFrames()
    const scheduler = new GridFrameScheduler(source.store, frames.options)
    const listener = vi.fn()

    scheduler.subscribe(priceKey, listener)
    source.set(priceKey, 1)
    expect(frames.pending()).toBe(1)

    scheduler.setActive(false)
    expect(frames.pending()).toBe(0)
    expect(listener).not.toHaveBeenCalled()

    scheduler.setActive(true)
    frames.run()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('keeps dirty state until a frame publishes it', () => {
    const source = createStore()
    const frames = createFrames()
    const scheduler = new GridFrameScheduler(source.store, frames.options)
    const listener = vi.fn()

    scheduler.subscribe(priceKey, listener)
    source.set(priceKey, 5)
    frames.run()
    expect(listener).toHaveBeenCalledTimes(1)
    expect(scheduler.pendingCount).toBe(0)

    source.set(priceKey, 6)
    expect(scheduler.pendingCount).toBe(1)
    frames.run()
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('flushNow publishes immediately and clears the scheduled frame', () => {
    const source = createStore()
    const frames = createFrames()
    const scheduler = new GridFrameScheduler(source.store, frames.options)
    const listener = vi.fn()

    scheduler.subscribe(priceKey, listener)
    source.set(priceKey, 7)
    scheduler.flushNow()

    expect(listener).toHaveBeenCalledTimes(1)
    expect(frames.pending()).toBe(0)
    expect(scheduler.pendingCount).toBe(0)
  })
})
