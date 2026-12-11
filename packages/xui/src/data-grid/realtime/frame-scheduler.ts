'use client'

import type { DataGridCellKey, DataGridRealtimeStore } from '../types.js'

export interface GridFrameSchedulerOptions {
  readonly requestFrame?: ((callback: () => void) => number) | undefined
  readonly cancelFrame?: ((handle: number) => void) | undefined
  readonly active?: boolean | undefined
}

function defaultRequestFrame(callback: () => void): number {
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(callback)
  return setTimeout(callback, 0) as unknown as number
}

function defaultCancelFrame(handle: number): void {
  if (typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(handle)
    return
  }
  clearTimeout(handle as unknown as ReturnType<typeof setTimeout>)
}

function keyId(key: DataGridCellKey): string {
  return `${key.rowId}\u0000${key.columnId}`
}

export class GridFrameScheduler {
  private readonly store: DataGridRealtimeStore
  private readonly requestFrame: (callback: () => void) => number
  private readonly cancelFrame: (handle: number) => void
  private readonly listeners = new Map<string, Set<() => void>>()
  private readonly unsubscribes = new Map<string, () => void>()
  private readonly keys = new Map<string, DataGridCellKey>()
  private readonly published = new Map<string, unknown>()
  private readonly dirty = new Set<string>()
  private scheduled: number | null = null
  private isActive: boolean

  constructor(
    store: DataGridRealtimeStore,
    options: GridFrameSchedulerOptions = {},
  ) {
    this.store = store
    this.requestFrame = options.requestFrame ?? defaultRequestFrame
    this.cancelFrame = options.cancelFrame ?? defaultCancelFrame
    this.isActive = options.active ?? true
  }

  get pendingCount(): number {
    return this.dirty.size
  }

  get subscriberCount(): number {
    return this.unsubscribes.size
  }

  get active(): boolean {
    return this.isActive
  }

  subscribe(key: DataGridCellKey, listener: () => void): () => void {
    const id = keyId(key)
    let set = this.listeners.get(id)
    if (set === undefined) {
      set = new Set()
      this.listeners.set(id, set)
      const cellKey: DataGridCellKey = { rowId: key.rowId, columnId: key.columnId }
      this.keys.set(id, cellKey)
      this.published.set(id, this.store.getSnapshot(cellKey))
      this.unsubscribes.set(
        id,
        this.store.subscribe(cellKey, () => this.markDirty(id)),
      )
    }
    set.add(listener)

    let subscribed = true
    return () => {
      if (!subscribed) return
      subscribed = false
      const current = this.listeners.get(id)
      if (current === undefined) return
      current.delete(listener)
      if (current.size > 0) return
      this.listeners.delete(id)
      this.dirty.delete(id)
      this.keys.delete(id)
      this.published.delete(id)
      const unsubscribe = this.unsubscribes.get(id)
      this.unsubscribes.delete(id)
      unsubscribe?.()
    }
  }

  getSnapshot(key: DataGridCellKey): unknown {
    const id = keyId(key)
    if (!this.isActive) return this.published.get(id)
    return this.store.getSnapshot(key)
  }

  getServerSnapshot(key: DataGridCellKey): unknown {
    return this.store.getServerSnapshot?.(key) ?? this.store.getSnapshot(key)
  }

  setActive(active: boolean): void {
    if (this.isActive === active) return
    this.isActive = active
    if (!active) {
      // Freeze the visible snapshot so parent renders cannot leak updates while paused.
      for (const [id, key] of this.keys) {
        this.published.set(id, this.store.getSnapshot(key))
      }
      if (this.scheduled !== null) {
        this.cancelFrame(this.scheduled)
        this.scheduled = null
      }
      return
    }
    this.schedule()
  }

  flushNow(): void {
    if (this.scheduled !== null) {
      this.cancelFrame(this.scheduled)
      this.scheduled = null
    }
    if (!this.isActive) return
    this.publish()
  }

  private markDirty(id: string): void {
    this.dirty.add(id)
    this.schedule()
  }

  private schedule(): void {
    if (!this.isActive || this.scheduled !== null || this.dirty.size === 0) return
    this.scheduled = this.requestFrame(() => {
      this.scheduled = null
      this.publish()
    })
  }

  private publish(): void {
    if (!this.isActive || this.dirty.size === 0) return
    const ids = [...this.dirty]
    this.dirty.clear()
    for (const id of ids) {
      const set = this.listeners.get(id)
      if (set === undefined) continue
      for (const listener of [...set]) listener()
    }
  }
}
