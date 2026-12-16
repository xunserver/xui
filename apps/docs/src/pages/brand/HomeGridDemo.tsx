import { useEffect, useMemo, useRef, useState } from 'react'
import { Badge, Button, DropdownMenu } from '@xunserver/xui'
import {
  DataGrid,
  type DataGridCellKey,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridRealtimeStore,
} from '@xunserver/xui/data-grid'
import { siteHref } from '../../base'
import type { Lang } from '../../router'
import { homeCopy } from './home-copy'

interface QuoteRow {
  id: string
  symbol: string
  venue: string
  price: number
  note: string
}

const ROW_COUNT = 240

function basePrice(index: number): number {
  return Math.round((100 + (index % 37) * 0.5) * 100) / 100
}

function quoteRow(index: number, lang: Lang): QuoteRow {
  const strings = homeCopy[lang].grid.values
  const venues = strings.venues
  const notes = strings.notes
  const id = `q-${String(index).padStart(4, '0')}`
  return {
    id,
    symbol: `SYM-${String(index % 100).padStart(3, '0')}`,
    venue: venues[index % venues.length] ?? 'XNAS',
    price: basePrice(index),
    note: notes[index % notes.length] ?? '',
  }
}

function createQuoteStore() {
  const values = new Map<string, number>()
  const listeners = new Map<string, Set<() => void>>()
  let ticks = 0

  const valueAt = (rowId: string, columnId: string, tick: number): number => {
    const index = Number(rowId.replace(/^q-/, '')) || 0
    if (columnId !== 'price' || tick === 0) return basePrice(index)
    const delta = (((tick + index) % 5) - 2) * 0.25
    return Math.round((basePrice(index) + delta) * 100) / 100
  }

  const compute = (key: DataGridCellKey): number => {
    const value = valueAt(String(key.rowId), key.columnId, ticks)
    values.set(`${key.rowId}:${key.columnId}`, value)
    return value
  }

  const notifyAll = () => {
    for (const [id, set] of listeners) {
      const [rowId, columnId] = id.split(':')
      if (rowId === undefined || columnId === undefined) continue
      values.set(id, valueAt(rowId, columnId, ticks))
      for (const listener of [...set]) listener()
    }
  }

  const store: DataGridRealtimeStore<number | undefined> = {
    subscribe(key, listener) {
      const id = `${key.rowId}:${key.columnId}`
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
      const id = `${key.rowId}:${key.columnId}`
      if (!values.has(id)) values.set(id, compute(key))
      return values.get(id)
    },
    getServerSnapshot(key) {
      const index = Number(String(key.rowId).replace(/^q-/, '')) || 0
      return key.columnId === 'price' ? basePrice(index) : undefined
    },
  }

  return {
    store,
    step() {
      ticks += 1
      notifyAll()
    },
    reset() {
      ticks = 0
      notifyAll()
    },
    ticks() {
      return ticks
    },
  }
}

export function HomeGridDemo({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const t = copy.grid
  const rows = useMemo(
    () => Array.from({ length: ROW_COUNT }, (_, index) => quoteRow(index, lang)),
    [lang],
  )
  const sim = useMemo(() => createQuoteStore(), [])
  const gridRef = useRef<DataGridHandle>(null)
  const [running, setRunning] = useState(false)
  const [ticks, setTicks] = useState(0)
  const [showVenue, setShowVenue] = useState(true)
  const [showNote, setShowNote] = useState(true)

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      sim.step()
      setTicks(sim.ticks())
    }, 600)
    return () => window.clearInterval(timer)
  }, [running, sim])

  const columns: DataGridColumn<QuoteRow>[] = [
    { id: 'id', header: t.columns.id, width: 86 },
    { id: 'symbol', header: t.columns.symbol, width: 96, sortable: true },
    { id: 'venue', header: t.columns.venue, width: 86, sortable: true },
    {
      id: 'price',
      header: t.columns.price,
      width: 96,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
    },
    { id: 'note', header: t.columns.note, width: 132 },
  ]

  const step = () => {
    sim.step()
    setTicks(sim.ticks())
  }

  const reset = () => {
    setRunning(false)
    sim.reset()
    setTicks(0)
  }

  const detailHref = siteHref(lang === 'en' ? '/en/components/data-grid/' : '/components/data-grid/')
  const terminalHref = siteHref(lang === 'en' ? '/en/live-demo/' : '/live-demo/')

  return (
    <section className="x-home-section x-home-grid-section" data-testid="home-grid">
      <header className="x-home-section-head">
        <div>
          <h2>{t.heading}</h2>
          <p className="x-home-section-lede">{t.lede}</p>
        </div>
        <div className="x-home-section-links">
          <a data-testid="home-grid-detail" href={detailHref}>
            {t.detailLink} <span aria-hidden="true">↗</span>
          </a>
          <a data-testid="home-grid-terminal" href={terminalHref}>
            {t.terminalLink} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <div className="x-home-grid-frame">
        <div className="x-home-grid-bar">
          <div className="x-home-grid-title">
            <Badge tone="warning">beta</Badge>
            <span>{t.previewLabel}</span>
            <span className="x-home-preview-sim">{t.simulated}</span>
          </div>
          <div className="x-home-grid-actions" role="group" aria-label={t.toolbarLabel}>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger
                render={
                  <Button size="sm" variant="outline" data-testid="home-grid-cols-trigger">
                    {t.columnsMenu}
                  </Button>
                }
              />
              <DropdownMenu.Content data-testid="home-grid-menu" align="end">
                <DropdownMenu.Label>{t.columnsMenu}</DropdownMenu.Label>
                <DropdownMenu.CheckboxItem
                  checked={showVenue}
                  typeaheadText={t.columnVenue}
                  data-testid="home-grid-col-venue"
                  onCheckedChange={(checked) => {
                    const next = checked === true
                    setShowVenue(next)
                    gridRef.current?.setColumnVisibility('venue', next)
                  }}
                >
                  {t.columnVenue}
                </DropdownMenu.CheckboxItem>
                <DropdownMenu.CheckboxItem
                  checked={showNote}
                  typeaheadText={t.columnNote}
                  data-testid="home-grid-col-note"
                  onCheckedChange={(checked) => {
                    const next = checked === true
                    setShowNote(next)
                    gridRef.current?.setColumnVisibility('note', next)
                  }}
                >
                  {t.columnNote}
                </DropdownMenu.CheckboxItem>
              </DropdownMenu.Content>
            </DropdownMenu.Root>
            <Button
              size="sm"
              variant={running ? 'primary' : 'outline'}
              aria-pressed={running}
              data-testid="home-grid-start"
              onClick={() => setRunning((value) => !value)}
            >
              {running ? t.pause : t.start}
            </Button>
            <Button size="sm" variant="outline" data-testid="home-grid-step" onClick={step}>
              {t.step}
            </Button>
            <Button size="sm" variant="ghost" data-testid="home-grid-reset" onClick={reset}>
              {t.reset}
            </Button>
          </div>
        </div>
        <div className="x-home-grid-body">
          <DataGrid
            ref={gridRef}
            aria-label={t.caption}
            data-testid="home-grid-data"
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            height={236}
            rowHeight={28}
            selectionMode="single"
            realtime={{ store: sim.store, columnIds: ['price'], active: true }}
          />
        </div>
        <div className="x-home-grid-foot">
          <p className="x-home-grid-status" data-testid="home-grid-status" aria-live="polite">
            {t.status(running ? t.modeRunning : t.modePaused, ticks)}
          </p>
          <p className="x-home-grid-hint">{t.keyboardHint}</p>
          <a
            data-testid="home-grid-full-terminal"
            href={siteHref('/demo/')}
            target="_blank"
            rel="noreferrer"
          >
            {t.fullTerminalLink} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  )
}
