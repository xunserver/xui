import type { DataGridCellKey, DataGridRealtimeStore } from '@xunserver/xui/data-grid'
import { lcg } from './data'

function keyId(key: DataGridCellKey): string {
  return `${key.rowId}\u0000${key.columnId}`
}

export interface RealtimeStats {
  activeKeys: number
  listenerCount: number
  peakListeners: number
  peakKeys: number
  ticks: number
  lastTickMs: number
  updatesPublished: number
}

export interface FixtureRealtimeStore extends DataGridRealtimeStore<number | undefined> {
  tick(): { tick: number; updatedKeys: number; durationMs: number; publishedAt: number }
  setSubscribedOnly(enabled: boolean): void
  stats(): RealtimeStats
  resetStats(): void
  snapshotSequence(rowId: string, columnId: string, count: number): Array<{ tick: number; value: number }>
  setFixedValues(map: Record<string, number>): void
  valuesForSubscribed(): Record<string, number>
}

export function createRealtimeStore(rows: number, seed = 81, streamSeed = 424242): FixtureRealtimeStore {
  const values = new Map<string, number | undefined>()
  const listeners = new Map<string, Set<() => void>>()
  const random = lcg(streamSeed)
  let ticks = 0
  let listenerCount = 0
  let peakListeners = 0
  let peakKeys = 0
  let lastTickMs = 0
  let updatesPublished = 0
  let subscribedOnly = true
  const trace = new Map<string, Array<{ tick: number; value: number }>>()
  let tracingKey: string | null = null
  let tracingLimit = 0

  function baseValue(rowIndex: number, columnId: string): number {
    const base = 100 + ((rowIndex * 7 + seed) % 37) * 0.25
    return Number((base + (columnId === 'mark' ? 0.5 : 0)).toFixed(2))
  }

  function rowIndexOf(rowId: string): number {
    const match = /(\d+)$/.exec(rowId)
    return match === null ? 0 : Number(match[1])
  }

  function computeValue(id: string, tickNumber: number): number {
    const [rowId, columnId] = id.split('\u0000')
    const rowIndex = rowIndexOf(rowId ?? '')
    if (columnId === 'price' || columnId === 'mark') {
      // Deterministic sequence that includes 100.00 -> 100.01 -> 99.99 style steps, zero and digit-width changes.
      const phase = tickNumber % 7
      const delta = [0, 0.01, -0.02, 0.01, 0.5, -50.5, 0][phase] ?? 0
      const base = baseValue(rowIndex, columnId)
      const magnitude = tickNumber % 53 === 0 ? 0 : base + delta
      const varied = tickNumber % 41 === 0 ? magnitude * 10 + 1234.56 : magnitude
      return Number(Math.max(0, varied).toFixed(2))
    }
    return Number((baseValue(rowIndex, columnId) + (random() - 0.5) * 0.1).toFixed(2))
  }

  const store: FixtureRealtimeStore = {
    subscribe(key, listener) {
      const id = keyId(key)
      let set = listeners.get(id)
      if (set === undefined) {
        set = new Set()
        listeners.set(id, set)
        if (!values.has(id)) values.set(id, computeValue(id, ticks))
      }
      set.add(listener)
      listenerCount += 1
      peakListeners = Math.max(peakListeners, listenerCount)
      peakKeys = Math.max(peakKeys, listeners.size)
      return () => {
        const current = listeners.get(id)
        if (current === undefined) return
        if (current.delete(listener)) listenerCount -= 1
        if (current.size === 0) listeners.delete(id)
      }
    },
    getSnapshot(key) {
      const id = keyId(key)
      if (!values.has(id)) values.set(id, computeValue(id, ticks))
      return values.get(id)
    },
    tick() {
      const t0 = performance.now()
      ticks += 1
      const targets = subscribedOnly
        ? [...listeners.keys()]
        : Array.from({ length: Math.min(rows, 1000) }, (_, index) => `row-${String(index).padStart(5, '0')}\u0000price`)
      let updated = 0
      for (const id of targets) {
        const set = listeners.get(id)
        if (subscribedOnly && (set === undefined || set.size === 0)) continue
        const value = computeValue(id, ticks)
        values.set(id, value)
        if (tracingKey !== null && id === tracingKey && (trace.get(id)?.length ?? 0) < tracingLimit) {
          trace.get(id)!.push({ tick: ticks, value })
        }
        if (set !== undefined) {
          for (const listener of [...set]) listener()
          updated += set.size
        }
      }
      updatesPublished += updated
      const durationMs = performance.now() - t0
      lastTickMs = durationMs
      const publishedAt = performance.now()
      return { tick: ticks, updatedKeys: targets.length, durationMs, publishedAt }
    },
    setSubscribedOnly(enabled: boolean) {
      subscribedOnly = enabled
    },
    stats() {
      return {
        activeKeys: listeners.size,
        listenerCount,
        peakListeners,
        peakKeys,
        ticks,
        lastTickMs,
        updatesPublished,
      }
    },
    resetStats() {
      peakListeners = listenerCount
      peakKeys = listeners.size
      updatesPublished = 0
    },
    snapshotSequence(rowId, columnId, count) {
      const id = `${rowId}\u0000${columnId}`
      tracingKey = id
      tracingLimit = count
      if (!trace.has(id)) trace.set(id, [])
      return trace.get(id)!
    },
    setFixedValues(map) {
      for (const [id, value] of Object.entries(map)) values.set(id, value)
      for (const [id, set] of listeners) {
        if (!(id in map)) continue
        for (const listener of [...set]) listener()
      }
    },
    valuesForSubscribed() {
      return Object.fromEntries([...listeners.keys()].map((id) => [id, values.get(id)]))
    },
  }
  return store
}
