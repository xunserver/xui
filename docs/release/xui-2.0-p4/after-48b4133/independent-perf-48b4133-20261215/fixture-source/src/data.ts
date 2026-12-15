export interface GridRow {
  id: string
  name: string
  status: string
  quantity: number
  price: number
  amount: number | null
  updated: string
  action: string
  venue: string
  side: string
  pnl: number
  score: number
  latency: number
  c4: string
  c5: number
  c6: string
  c7: number
  c8: string
  c9: number
  c10: string
  c11: number
}

export function lcg(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

const NAMES = [
  'Apple Inc.',
  'Microsoft Corporation',
  'NVIDIA Corporation',
  'Amazon.com, Inc.',
  'Alphabet Inc.',
  'Tesla, Inc.',
  'Meta Platforms, Inc.',
  'Advanced Micro Devices, Inc.',
  'Advanced Execution and Risk Control Strategy',
  '高级执行参数与风险控制长名称策略',
]

const VENUES = ['NASDAQ', 'NYSE', 'ARCA', 'IEX', 'BATS']
const STATUSES = ['Working', 'Filled', 'Pending', 'Partial', '']

export function makeRows(count: number, seed = 81): GridRow[] {
  const random = lcg(seed)
  const rows: GridRow[] = []
  for (let index = 0; index < count; index += 1) {
    const r = random()
    const priceBase = (index % 37) * 17.25 + (index % 5) * 0.01
    const price = index % 19 === 0 ? 0 : priceBase
    const amount =
      index % 23 === 0
        ? null
        : Number((((index % 11) - 5) * 1234.567 + (index % 3) * 0.01).toFixed(2))
    const quantity = index % 13 === 0 ? 0 : (index % 7 === 0 ? -10 - (index % 9) : 10 + (index % 990))
    rows.push({
      id: `row-${String(index).padStart(5, '0')}`,
      name: NAMES[index % NAMES.length] ?? NAMES[0]!,
      status: STATUSES[index % STATUSES.length] ?? '',
      quantity,
      price: Number(price.toFixed(2)),
      amount,
      updated: `14:${String(10 + (index % 50)).padStart(2, '0')}:${String((index * 7) % 60).padStart(2, '0')}`,
      action: index % 4 === 0 ? 'Open' : 'View',
      venue: VENUES[index % VENUES.length] ?? 'NASDAQ',
      side: index % 3 === 0 ? 'Sell' : 'Buy',
      pnl: Number((((index % 17) - 8) * 12.5 + r).toFixed(2)),
      score: (index * 17) % 1000,
      latency: (index * 13) % 100,
      c4: `v-${index % 97}-4`,
      c5: (index * 7) % 100000,
      c6: `v-${index % 89}-6`,
      c7: (index * 11) % 100000,
      c8: `v-${index % 83}-8`,
      c9: (index * 13) % 100000,
      c10: `v-${index % 79}-10`,
      c11: (index * 17) % 100000,
    })
  }
  return rows
}

export const COPY = {
  zh: {
    id: '交易编号',
    name: '名称',
    status: '状态',
    quantity: '数量',
    price: '价格',
    amount: '金额',
    updated: '更新时间',
    action: '操作',
    longHeader: '执行成交加权平均价格（模拟）',
    narrowHeader: '价格',
    venue: '交易场所',
    side: '方向',
    pnl: '盈亏',
    score: '评分',
    mark: '标记价格',
    latency: '延迟',
    empty: '暂无交易记录',
    customEmpty: '自定义空态：没有符合当前筛选条件的行。',
    column: (n: number) => `扩展列 ${n}`,
    emptyTable: '空表',
  },
  en: {
    id: 'Trade ID',
    name: 'Name',
    status: 'Status',
    quantity: 'Quantity',
    price: 'Price',
    amount: 'Amount',
    updated: 'Updated',
    action: 'Action',
    longHeader: 'Volume-weighted average execution price',
    narrowHeader: 'Price',
    venue: 'Venue',
    side: 'Side',
    pnl: 'PnL',
    score: 'Score',
    mark: 'Mark',
    latency: 'Latency',
    empty: 'No trades',
    customEmpty: 'Custom empty state: no rows match the current filter.',
    column: (n: number) => `Extra column ${n}`,
    emptyTable: 'Empty table',
  },
} as const

export type Lang = keyof typeof COPY
