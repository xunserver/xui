import { useEffect, useMemo, useState } from 'react'
import { Button, useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn, type DataGridCellKey, type DataGridRealtimeStore } from '@xunserver/xui/data-grid'

interface Quote {
  id: string
  symbol: string
  price: number
  mark: number
  venue: string
  status: string
}

const ROW_COUNT = 1_000
const PHASE = [0, 0.01, -0.01, -100, 900, 0.5, -0.02, 0]

function keyId(key: DataGridCellKey): string {
  return `${key.rowId}:${key.columnId}`
}

function baseValue(rowIndex: number, columnId: string): number {
  const base = 100 + (rowIndex % 37) * 0.25
  return columnId === 'mark' ? base + 0.5 : base
}

function createQuoteStore() {
  const values = new Map<string, number>()
  const listeners = new Map<string, Set<() => void>>()
  let ticks = 0

  const compute = (key: DataGridCellKey): number => {
    const rowIndex = Number(key.rowId.replace(/^rt-/, '')) || 0
    const delta = PHASE[ticks % PHASE.length] ?? 0
    const value = baseValue(rowIndex, key.columnId) + delta
    return Number(Math.max(0, value).toFixed(2))
  }

  const store: DataGridRealtimeStore<number | undefined> = {
    subscribe(key, listener) {
      const id = keyId(key)
      let set = listeners.get(id)
      if (set === undefined) {
        set = new Set()
        listeners.set(id, set)
        if (!values.has(id)) values.set(id, compute(key))
      }
      set.add(listener)
      return () => {
        set?.delete(listener)
      }
    },
    getSnapshot(key) {
      const id = keyId(key)
      if (!values.has(id)) values.set(id, compute(key))
      return values.get(id)
    },
    getServerSnapshot(key) {
      return Number(baseValue(Number(key.rowId.replace(/^rt-/, '')) || 0, key.columnId).toFixed(2))
    },
  }

  return {
    store,
    tick() {
      ticks += 1
      for (const [id, set] of listeners) {
        const [rowId, columnId] = id.split(':') as [string, string]
        values.set(id, compute({ rowId, columnId }))
        for (const listener of [...set]) listener()
      }
    },
    reset() {
      ticks = 0
      for (const [id, set] of listeners) {
        const [rowId, columnId] = id.split(':') as [string, string]
        values.set(id, compute({ rowId, columnId }))
        for (const listener of [...set]) listener()
      }
    },
    subscriptions() {
      return [...listeners.values()].reduce((sum, set) => sum + set.size, 0)
    },
    ticks() {
      return ticks
    },
  }
}

const copy = {
  zh: {
    label: '实时行情网格',
    id: '编号',
    symbol: '标的',
    price: '价格',
    mark: '标记价',
    venue: '交易场所',
    status: '状态',
    live: '实时 250ms',
    pause: '暂停',
    step: '单步',
    snapshot: '静态快照',
    running: '运行中',
    paused: '已暂停',
    staticMode: '静态快照',
    subscriptions: '订阅',
  },
  en: {
    label: 'Realtime quote grid',
    id: 'ID',
    symbol: 'Symbol',
    price: 'Price',
    mark: 'Mark',
    venue: 'Venue',
    status: 'Status',
    live: 'Live 250ms',
    pause: 'Pause',
    step: 'Step',
    snapshot: 'Static snapshot',
    running: 'Running',
    paused: 'Paused',
    staticMode: 'Static snapshot',
    subscriptions: 'Subscriptions',
  },
} as const

type Mode = 'live' | 'paused' | 'static'

export default function DataGridRealtime() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const data = useMemo(
    () =>
      Array.from({ length: ROW_COUNT }, (_, index): Quote => ({
        id: `rt-${String(index).padStart(4, '0')}`,
        symbol: `SYM${String(index % 100).padStart(3, '0')}`,
        price: Number(baseValue(index, 'price').toFixed(2)),
        mark: Number(baseValue(index, 'mark').toFixed(2)),
        venue: index % 3 === 0 ? 'XNAS' : index % 3 === 1 ? 'XNYS' : 'ARCX',
        status: index % 4 === 0 ? 'Auction' : 'Regular',
      })),
    [],
  )
  const quotes = useMemo(() => createQuoteStore(), [])
  const [mode, setMode] = useState<Mode>('live')
  const [version, setVersion] = useState(0)
  const columns: DataGridColumn<Quote>[] = [
    { id: 'id', header: t.id, width: 100 },
    { id: 'symbol', header: t.symbol, width: 110, sortable: true },
    {
      id: 'price',
      header: t.price,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
    },
    {
      id: 'mark',
      header: t.mark,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
    },
    { id: 'venue', header: t.venue, width: 100 },
    { id: 'status', header: t.status, width: 100 },
  ]

  useEffect(() => {
    if (mode !== 'live') return
    const timer = window.setInterval(() => {
      quotes.tick()
      setVersion((value) => value + 1)
    }, 250)
    return () => window.clearInterval(timer)
  }, [mode, quotes])

  return (
    <div data-testid="example-data-grid-realtime" style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        <Button size="xs" variant={mode === 'live' ? 'primary' : 'outline'} onClick={() => setMode('live')}>
          {t.live}
        </Button>
        <Button size="xs" variant={mode === 'paused' ? 'primary' : 'outline'} onClick={() => setMode('paused')}>
          {t.pause}
        </Button>
        <Button
          size="xs"
          variant="outline"
          disabled={mode === 'static'}
          onClick={() => {
            quotes.tick()
            setVersion((value) => value + 1)
          }}
        >
          {t.step}
        </Button>
        <Button
          size="xs"
          variant={mode === 'static' ? 'primary' : 'outline'}
          onClick={() => {
            quotes.reset()
            setMode('static')
            setVersion((value) => value + 1)
          }}
        >
          {t.snapshot}
        </Button>
        <output data-testid="example-grid-rt-status" style={{ fontSize: 12 }}>
          {mode === 'live' ? t.running : mode === 'paused' ? t.paused : t.staticMode} · {t.subscriptions}{' '}
          {quotes.subscriptions()} · {version}
        </output>
      </div>
      <div style={{ height: 260 }}>
        <DataGrid
          aria-label={t.label}
          rows={data}
          columns={columns}
          getRowId={(row) => row.id}
          height={240}
          rowHeight={32}
          realtime={{
            store: quotes.store,
            columnIds: ['price', 'mark'],
            active: mode !== 'paused',
          }}
        />
      </div>
    </div>
  )
}
