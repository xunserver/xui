import type { DataGridCellKey, DataGridRealtimeStore } from '@xunserver/xui/data-grid'

export type P4StatusKey = '' | 'working' | 'filled' | 'pending' | 'partial'
export type P4ActionKey = 'open' | 'view'

export interface P4GridRow {
  readonly id: string
  readonly name: string
  readonly status: P4StatusKey
  readonly quantity: number
  readonly price: number
  readonly mark: number
  readonly amount: number | null
  readonly updated: string
  readonly venue: string
  readonly side: string
  readonly pnl: number
  readonly score: number
  readonly latency: number
  readonly action: P4ActionKey
  readonly c1?: string
  readonly c2?: number
  readonly c3?: string
  readonly c4?: number
  readonly c5?: string
  readonly c6?: number
  readonly c7?: string
  readonly c8?: number
  readonly c9?: string
  readonly c10?: number
  readonly c11?: string
  readonly c12?: number
}

export interface P4StressRow {
  readonly id: string
  readonly name: string
  readonly status: P4StatusKey
  readonly quantity: number
  readonly price: number
  readonly mark: number
  readonly amount: number | null
  readonly updated: string
  readonly venue: string
  readonly side: string
  readonly pnl: number
  readonly action: P4ActionKey
}

export function lcg(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x1_0000_0000
  }
}

export function p4BaseValue(rowIndex: number, columnId: string): number {
  const base = 100 + (rowIndex % 37) * 0.25
  return Number((base + (columnId === 'mark' ? 0.5 : 0)).toFixed(2))
}

const P4_COMMON_NAMES = [
  'Apple Inc.',
  'Microsoft Corporation',
  'NVIDIA Corporation',
  'Amazon.com, Inc.',
  'Alphabet Inc.',
  'Tesla, Inc.',
  'Meta Platforms, Inc.',
] as const

export const P4_NAMES_ZH: readonly string[] = [
  ...P4_COMMON_NAMES,
  '超威半导体公司',
  '高级执行参数与风险控制长名称策略',
  '超长执行参数与风险控制策略名称',
]

export const P4_NAMES_EN: readonly string[] = [
  ...P4_COMMON_NAMES,
  'Advanced Micro Devices, Inc.',
  'Advanced Execution and Risk Control Strategy',
  'Volume-weighted Execution and Risk Control Strategy',
]

export const P4_NAMES = P4_NAMES_EN

export const P4_STATUSES: readonly P4StatusKey[] = ['working', 'filled', 'pending', 'partial', '']
export const P4_VENUES = ['NASDAQ', 'NYSE', 'ARCA', 'IEX', 'BATS'] as const

function statusFor(index: number): P4StatusKey {
  return P4_STATUSES[index % P4_STATUSES.length] ?? ''
}

function amountFor(index: number): number | null {
  if (index % 23 === 0) return null
  if (index % 19 === 0) return 0
  return Number((((index % 11) - 5) * 1234.567 + (index % 3) * 0.01).toFixed(2))
}

function quantityFor(index: number): number {
  if (index % 13 === 0) return 0
  if (index % 7 === 0) return -10 - (index % 9)
  return 10 + (index % 990)
}

function updatedFor(index: number): string {
  return `14:${String(10 + (index % 50)).padStart(2, '0')}:${String((index * 7) % 60).padStart(2, '0')}`
}

function actionFor(index: number): P4ActionKey {
  return index % 3 === 0 ? 'open' : 'view'
}

export function makeGridRows(
  count: number,
  seed = 81,
  names: readonly string[] = P4_NAMES,
): P4GridRow[] {
  const random = lcg(seed)
  const rows: P4GridRow[] = []
  for (let index = 0; index < count; index += 1) {
    const r = random()
    const price = p4BaseValue(index, 'price')
    const mark = p4BaseValue(index, 'mark')
    rows.push({
      id: `row-${String(index).padStart(5, '0')}`,
      name: names[index % names.length] ?? names[0] ?? '',
      status: statusFor(index),
      quantity: quantityFor(index),
      price,
      mark,
      amount: amountFor(index),
      updated: updatedFor(index),
      venue: P4_VENUES[index % P4_VENUES.length] ?? 'NASDAQ',
      side: index % 3 === 0 ? 'Sell' : 'Buy',
      pnl: Number((((index % 17) - 8) * 12.5 + r).toFixed(2)),
      score: (index * 17) % 1000,
      latency: (index * 13) % 100,
      action: actionFor(index),
      c1: `v-${index % 97}-1`,
      c2: (index * 3) % 100_000,
      c3: `v-${index % 89}-3`,
      c4: (index * 5) % 100_000,
      c5: `v-${index % 83}-5`,
      c6: (index * 7) % 100_000,
      c7: `v-${index % 79}-7`,
      c8: (index * 11) % 100_000,
      c9: `v-${index % 73}-9`,
      c10: (index * 13) % 100_000,
      c11: `v-${index % 71}-11`,
      c12: (index * 17) % 100_000,
    })
  }
  return rows
}

export function makeStressRows(
  count: number,
  seed = 81,
  names: readonly string[] = P4_NAMES,
): P4StressRow[] {
  const rows: P4StressRow[] = new Array(count)
  for (let index = 0; index < count; index += 1) {
    rows[index] = {
      id: `row-${String(index).padStart(5, '0')}`,
      name: names[index % names.length] ?? names[0] ?? '',
      status: statusFor(index),
      quantity: quantityFor(index),
      price: p4BaseValue(index, 'price'),
      mark: p4BaseValue(index, 'mark'),
      amount: amountFor(index),
      updated: updatedFor(index),
      venue: P4_VENUES[index % P4_VENUES.length] ?? 'NASDAQ',
      side: index % 3 === 0 ? 'Sell' : 'Buy',
      pnl: Number((((index % 17) - 8) * 12.5 + ((index * 37 + seed) % 100) / 100).toFixed(2)),
      action: actionFor(index),
    }
  }
  return rows
}

export const P4_BASIC_ROWS: readonly P4GridRow[] = [
  {
    id: 'ORD-1001',
    name: 'Apple Inc.',
    status: 'filled',
    quantity: 120,
    price: 101.25,
    mark: 101.3,
    amount: 1250.5,
    updated: '09:31:02',
    venue: 'NASDAQ',
    side: 'Buy',
    pnl: 40.5,
    score: 120,
    latency: 4,
    action: 'open',
  },
  {
    id: 'ORD-1002',
    name: 'Microsoft Corporation',
    status: 'working',
    quantity: 2_450,
    price: 402.1,
    mark: 402.15,
    amount: 987_654.32,
    updated: '09:31:07',
    venue: 'NASDAQ',
    side: 'Sell',
    pnl: -220.25,
    score: 310,
    latency: 6,
    action: 'view',
  },
  {
    id: 'ORD-1003',
    name: 'Advanced Execution and Risk Control Strategy',
    status: 'pending',
    quantity: 0,
    price: 0,
    mark: 0,
    amount: 0,
    updated: '09:31:12',
    venue: 'NYSE',
    side: 'Buy',
    pnl: 0,
    score: 0,
    latency: 0,
    action: 'open',
  },
  {
    id: 'ORD-1004',
    name: '高级执行参数与风险控制长名称策略',
    status: 'filled',
    quantity: -35,
    price: 98.5,
    mark: 98.55,
    amount: -890.25,
    updated: '09:31:18',
    venue: 'ARCA',
    side: 'Sell',
    pnl: 12.75,
    score: 512,
    latency: 9,
    action: 'view',
  },
  {
    id: 'ORD-1005',
    name: 'NVIDIA Corporation',
    status: 'working',
    quantity: 9,
    price: 121.4,
    mark: 121.45,
    amount: null,
    updated: '09:31:23',
    venue: 'NYSE',
    side: 'Buy',
    pnl: -8,
    score: 88,
    latency: 12,
    action: 'open',
  },
  {
    id: 'ORD-1006',
    name: 'Amazon.com, Inc.',
    status: '',
    quantity: 100_000,
    price: 1_234.56,
    mark: 1_234.6,
    amount: 123_456_000.5,
    updated: '09:31:29',
    venue: 'NASDAQ',
    side: 'Sell',
    pnl: 1_234.5,
    score: 999,
    latency: 3,
    action: 'view',
  },
  {
    id: 'ORD-1007',
    name: 'Tesla, Inc.',
    status: 'pending',
    quantity: 42,
    price: 0.01,
    mark: 0.02,
    amount: -12,
    updated: '09:31:34',
    venue: 'IEX',
    side: 'Buy',
    pnl: 0.5,
    score: 41,
    latency: 15,
    action: 'open',
  },
  {
    id: 'ORD-1008',
    name: 'Meta Platforms, Inc.',
    status: 'filled',
    quantity: 7,
    price: 999.99,
    mark: 1_000.04,
    amount: 6_999.93,
    updated: '09:31:40',
    venue: 'NASDAQ',
    side: 'Sell',
    pnl: -75.5,
    score: 700,
    latency: 5,
    action: 'view',
  },
  {
    id: 'ORD-1009',
    name: 'Alphabet Inc.',
    status: '',
    quantity: 0,
    price: 0,
    mark: 0,
    amount: null,
    updated: '09:31:45',
    venue: 'BATS',
    side: 'Buy',
    pnl: 0,
    score: 0,
    latency: 0,
    action: 'open',
  },
  {
    id: 'ORD-1010',
    name: 'Broadcom Inc.',
    status: 'working',
    quantity: 3,
    price: 1_250.5,
    mark: 1_250.55,
    amount: 3_751.5,
    updated: '09:31:52',
    venue: 'ARCA',
    side: 'Sell',
    pnl: 55.25,
    score: 450,
    latency: 7,
    action: 'view',
  },
]

export interface P4RealtimeStats {
  readonly activeKeys: number
  readonly listenerCount: number
  readonly peakListeners: number
  readonly peakKeys: number
  readonly ticks: number
  readonly lastTickMs: number
  readonly updatesPublished: number
}

export interface P4RealtimeStore extends DataGridRealtimeStore<number | undefined> {
  tick(): { tick: number; updatedKeys: number; durationMs: number; publishedAt: number }
  reset(): void
  stats(): P4RealtimeStats
  resetStats(): void
  peek(rowId: string, columnId: string): number
}

const P4_PHASE = [0, 0.01, -0.01, -100, 900, 0.5, -0.02, 0.03]

export function createP4RealtimeStore(seed = 81, streamSeed = 424242): P4RealtimeStore {
  const values = new Map<string, number | undefined>()
  const listeners = new Map<string, Set<() => void>>()
  const random = lcg(streamSeed)
  let ticks = 0
  let listenerCount = 0
  let peakListeners = 0
  let peakKeys = 0
  let lastTickMs = 0
  let updatesPublished = 0

  const keyId = (key: DataGridCellKey) => `${key.rowId}\u0000${key.columnId}`

  const rowIndexOf = (rowId: string): number => {
    const match = /(\d+)$/.exec(rowId)
    return match === null ? 0 : Number(match[1])
  }

  const compute = (rowId: string, columnId: string, tickNumber: number): number => {
    const rowIndex = rowIndexOf(rowId)
    const base = p4BaseValue(rowIndex, columnId)
    if (columnId === 'price' || columnId === 'mark') {
      const delta = P4_PHASE[tickNumber % P4_PHASE.length] ?? 0
      return Number(Math.max(0, base + delta).toFixed(2))
    }
    return Number((base + (random() - 0.5) * 0.1).toFixed(2))
  }

  const store: P4RealtimeStore = {
    subscribe(key, listener) {
      const id = keyId(key)
      let set = listeners.get(id)
      if (set === undefined) {
        set = new Set()
        listeners.set(id, set)
        if (!values.has(id)) values.set(id, compute(key.rowId, key.columnId, ticks))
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
      if (!values.has(id)) values.set(id, compute(key.rowId, key.columnId, ticks))
      return values.get(id)
    },
    getServerSnapshot(key) {
      return p4BaseValue(rowIndexOf(key.rowId), key.columnId)
    },
    tick() {
      const started = performance.now()
      ticks += 1
      let updated = 0
      for (const [id, set] of listeners) {
        const separator = id.indexOf('\u0000')
        const rowId = id.slice(0, separator)
        const columnId = id.slice(separator + 1)
        values.set(id, compute(rowId, columnId, ticks))
        for (const listener of [...set]) listener()
        updated += set.size
      }
      updatesPublished += updated
      const durationMs = performance.now() - started
      lastTickMs = durationMs
      return { tick: ticks, updatedKeys: listeners.size, durationMs, publishedAt: performance.now() }
    },
    reset() {
      ticks = 0
      for (const [id] of values) {
        const separator = id.indexOf('\u0000')
        const rowId = id.slice(0, separator)
        const columnId = id.slice(separator + 1)
        values.set(id, compute(rowId, columnId, 0))
      }
      for (const [, set] of listeners) {
        for (const listener of [...set]) listener()
      }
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
    peek(rowId, columnId) {
      const id = `${rowId}\u0000${columnId}`
      if (!values.has(id)) values.set(id, compute(rowId, columnId, ticks))
      return values.get(id) ?? 0
    },
  }

  return store
}
