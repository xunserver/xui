import { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  DescriptionList,
  DropdownMenu,
  Field,
  IconButton,
  Input,
  Panel,
  Select,
  Switch,
  Table,
  Tabs,
} from '@xunserver/xui'
import type { Lang } from '../../router'
import { homeCopy } from './home-copy'

type StrategyStatus = 'running' | 'draft' | 'failed'
type StatusFilter = 'all' | StrategyStatus
type VenueFilter = 'all' | 'xnas' | 'xnys'
type DetailTab = 'overview' | 'runs' | 'settings'

interface StrategyRow {
  id: string
  name: string
  status: StrategyStatus
  amount: number
  frequency: string
  venue: 'XNAS' | 'XNYS'
  updated: string
}

interface StrategySeed {
  id: string
  status: StrategyStatus
  amount: number
  venue: 'XNAS' | 'XNYS'
  updated: string
}

const SEEDS: readonly StrategySeed[] = [
  { id: 'STR-01', status: 'running', amount: 12480, venue: 'XNAS', updated: '09:42' },
  { id: 'STR-02', status: 'draft', amount: 6480, venue: 'XNYS', updated: '09:18' },
  { id: 'STR-03', status: 'failed', amount: 3156, venue: 'XNAS', updated: '08:57' },
  { id: 'STR-04', status: 'running', amount: 22950, venue: 'XNYS', updated: '09:40' },
  { id: 'STR-05', status: 'running', amount: 8740, venue: 'XNAS', updated: '09:35' },
  { id: 'STR-06', status: 'failed', amount: 5120, venue: 'XNYS', updated: '08:44' },
]

const statusTone: Record<StrategyStatus, 'primary' | 'neutral' | 'danger'> = {
  running: 'primary',
  draft: 'neutral',
  failed: 'danger',
}

const runTone: Record<'success' | 'warning' | 'neutral', 'success' | 'warning' | 'neutral'> = {
  success: 'success',
  warning: 'warning',
  neutral: 'neutral',
}

const amountFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function RefreshIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path
        d="M11.5 5.5A4.8 4.8 0 1 0 12 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M12 2.5v3.2H8.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path
        d="M7 2.5v9M2.5 7h9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function rowsFor(lang: Lang): StrategyRow[] {
  const strings = homeCopy[lang].workbench
  return SEEDS.map((seed, index) => ({
    ...seed,
    name: strings.strategyNames[index] ?? seed.id,
    frequency: strings.frequencies[index] ?? '',
  }))
}

export function HomeWorkbench({ lang }: { lang: Lang }) {
  const copy = homeCopy[lang]
  const t = copy.workbench
  const modeLabel = usePreviewMode(lang)
  const initialRows = useMemo(() => rowsFor(lang), [lang])
  const [rows, setRows] = useState<StrategyRow[]>(initialRows)
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [venueFilter, setVenueFilter] = useState<VenueFilter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState('STR-01')
  const [tab, setTab] = useState<DetailTab>('overview')
  const [live, setLive] = useState(false)
  const [autoRestart, setAutoRestart] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    setRows(initialRows)
    setFilter('all')
    setVenueFilter('all')
    setQuery('')
    setSelectedId('STR-01')
    setTab('overview')
    setLive(false)
    setAutoRestart(false)
    setNotice('')
  }, [initialRows, lang])

  const visibleRows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return rows.filter((row) => {
      if (filter !== 'all' && row.status !== filter) return false
      if (venueFilter !== 'all' && row.venue.toLowerCase() !== venueFilter) return false
      if (needle.length === 0) return true
      return row.id.toLowerCase().includes(needle) || row.name.toLowerCase().includes(needle)
    })
  }, [filter, query, rows, venueFilter])

  useEffect(() => {
    if (visibleRows.length === 0) return
    if (!visibleRows.some((row) => row.id === selectedId)) {
      setSelectedId(visibleRows[0]!.id)
    }
  }, [selectedId, visibleRows])

  const selected = rows.find((row) => row.id === selectedId) ?? rows[0]!
  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: rows.length,
      running: 0,
      draft: 0,
      failed: 0,
    }
    for (const row of rows) counts[row.status] += 1
    return counts
  }, [rows])

  const venueLabel =
    venueFilter === 'all'
      ? t.venues.all
      : venueFilter === 'xnas'
        ? t.venues.xnas
        : t.venues.xnys

  const changeFilter = (next: StatusFilter) => {
    setFilter(next)
  }

  const resetView = () => {
    setFilter('all')
    setVenueFilter('all')
    setQuery('')
    setTab('overview')
    setLive(false)
    setAutoRestart(false)
    setSelectedId(rows[0]?.id ?? 'STR-01')
    setNotice(t.resetNotice)
  }

  const selectFailed = () => {
    const failed = rows.find((row) => row.status === 'failed')
    setFilter('all')
    setVenueFilter('all')
    setQuery('')
    setTab('overview')
    if (failed !== undefined) {
      setSelectedId(failed.id)
      setNotice(t.failedSelectedNotice)
    }
  }

  const createDraft = () => {
    const nextIndex = rows.length + 1
    const id = `STR-${String(nextIndex).padStart(2, '0')}`
    const draft: StrategyRow = {
      id,
      name: t.createdName(nextIndex),
      status: 'draft',
      amount: 4800,
      frequency: t.frequencies[nextIndex % t.frequencies.length] ?? '',
      venue: 'XNAS',
      updated: '10:00',
    }
    setRows((current) => [...current, draft])
    setFilter('all')
    setVenueFilter('all')
    setQuery('')
    setSelectedId(id)
    setNotice(t.createdNotice)
  }

  return (
    <div className="x-home-preview" data-testid="home-preview">
      <div className="x-home-preview-meta">
        <span className="x-home-preview-label">{copy.previewLabel}</span>
        <span className="x-home-preview-sim">{t.badge}</span>
        <span className="x-home-preview-note">{copy.previewNote}</span>
        <span className="x-home-preview-mode" data-testid="home-preview-mode">
          {modeLabel}
        </span>
      </div>
      <div className="x-home-preview-frame" data-testid="home-preview-frame">
        <Panel.Root className="x-home-workbench" data-testid="home-workbench">
          <Panel.Header className="x-home-workbench-bar" data-testid="home-workbench-bar">
            <div className="x-home-workbench-title">
              <strong>{t.title}</strong>
              <Badge tone="neutral">{t.badge}</Badge>
            </div>
            <div className="x-home-workbench-actions">
              <Input
                type="search"
                className="x-home-search"
                aria-label={t.searchLabel}
                placeholder={t.searchPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                data-testid="home-search"
              />
              <Select.Root
                value={venueFilter}
                onValueChange={(value) => setVenueFilter(value as VenueFilter)}
              >
                <Select.Trigger aria-label={t.venueLabel} data-testid="home-venue-select">
                  <Select.Value placeholder={t.venues.all}>{venueLabel}</Select.Value>
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="all" textValue={t.venues.all}>
                    {t.venues.all}
                  </Select.Item>
                  <Select.Item value="xnas" textValue={t.venues.xnas}>
                    {t.venues.xnas}
                  </Select.Item>
                  <Select.Item value="xnys" textValue={t.venues.xnys}>
                    {t.venues.xnys}
                  </Select.Item>
                </Select.Content>
              </Select.Root>
              <IconButton label={t.refresh} size="sm" variant="ghost" onClick={resetView} data-testid="home-use-reset">
                <RefreshIcon />
              </IconButton>
              <Button size="sm" variant="primary" onClick={createDraft} data-testid="home-use-create">
                <PlusIcon />
                {t.create}
              </Button>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger
                  render={
                    <Button size="sm" variant="outline" data-testid="home-more-trigger">
                      {t.more}
                    </Button>
                  }
                />
                <DropdownMenu.Content data-testid="home-more-menu" align="end">
                  <DropdownMenu.Label>{t.more}</DropdownMenu.Label>
                  <DropdownMenu.Item
                    typeaheadText={t.selectFailed}
                    data-testid="home-more-failed"
                    onActivate={selectFailed}
                  >
                    {t.selectFailed}
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator />
                  <DropdownMenu.Item
                    typeaheadText={t.resetView}
                    data-testid="home-more-reset"
                    onActivate={resetView}
                  >
                    {t.resetView}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Root>
            </div>
          </Panel.Header>

          <p className="x-home-workbench-notice" data-testid="home-workbench-notice" aria-live="polite">
            {notice}
          </p>

          <div className="x-home-workbench-grid">
            <div className="x-home-col x-home-col-nav" data-testid="home-workbench-nav">
              <Panel.Root className="x-home-panel">
                <Panel.Header>
                  <span>{t.navLabel}</span>
                  <Badge tone="neutral" aria-label={t.listCount(statusCounts.all)}>
                    {statusCounts.all}
                  </Badge>
                </Panel.Header>
                <Panel.Body>
                  <nav className="x-home-nav" aria-label={t.navLabel}>
                    <div className="x-home-nav-group">
                      <p className="x-home-nav-heading">{t.groups.views}</p>
                      {(['all', 'running'] as const).map((value) => (
                        <button
                          key={value}
                          type="button"
                          className="x-home-nav-item"
                          aria-pressed={filter === value}
                          data-testid={`home-nav-${value}`}
                          onClick={() => changeFilter(value)}
                        >
                          <span>{t.filters[value]}</span>
                          <span className="x-home-nav-count">{statusCounts[value]}</span>
                        </button>
                      ))}
                    </div>
                    <div className="x-home-nav-group">
                      <p className="x-home-nav-heading">{t.groups.queues}</p>
                      {(['draft', 'failed'] as const).map((value) => (
                        <button
                          key={value}
                          type="button"
                          className="x-home-nav-item"
                          aria-pressed={filter === value}
                          data-testid={`home-nav-${value}`}
                          onClick={() => changeFilter(value)}
                        >
                          <span>{t.filters[value]}</span>
                          <span className="x-home-nav-count">{statusCounts[value]}</span>
                        </button>
                      ))}
                    </div>
                  </nav>
                </Panel.Body>
              </Panel.Root>
            </div>

            <div className="x-home-col x-home-col-list" data-testid="home-workbench-list">
              <Panel.Root className="x-home-panel">
                <Panel.Header>
                  <span>{t.listTitle}</span>
                  <span className="x-home-count" data-testid="home-list-count">
                    {t.listCount(visibleRows.length)}
                  </span>
                </Panel.Header>
                <Panel.Body className="x-home-list-body">
                  <div className="x-home-table-scroll">
                    <Table.Root>
                      <Table.Caption className="docs-visually-hidden">{t.tableCaption}</Table.Caption>
                      <Table.Header>
                        <Table.Row>
                          <Table.Head scope="col">{t.columns.id}</Table.Head>
                          <Table.Head scope="col">{t.columns.name}</Table.Head>
                          <Table.Head scope="col">{t.columns.status}</Table.Head>
                          <Table.Head scope="col" className="x-home-col-amount x-home-num">
                            {t.columns.amount}
                          </Table.Head>
                          <Table.Head scope="col" className="x-home-col-freq">
                            {t.columns.frequency}
                          </Table.Head>
                          <Table.Head scope="col" className="x-home-col-updated">
                            {t.columns.updated}
                          </Table.Head>
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {visibleRows.map((row) => (
                          <Table.Row key={row.id}>
                            <Table.Cell className="x-home-mono">{row.id}</Table.Cell>
                            <Table.Head scope="row">
                              <button
                                type="button"
                                className="x-home-row-button"
                                aria-pressed={selected.id === row.id}
                                data-testid={`home-row-${row.id}`}
                                onClick={() => setSelectedId(row.id)}
                              >
                                {row.name}
                              </button>
                            </Table.Head>
                            <Table.Cell className="x-home-status-cell">
                              <Badge tone={statusTone[row.status]}>{t.statuses[row.status]}</Badge>
                            </Table.Cell>
                            <Table.Cell className="x-home-col-amount x-home-num">
                              {amountFormat.format(row.amount)}
                            </Table.Cell>
                            <Table.Cell className="x-home-col-freq">{row.frequency}</Table.Cell>
                            <Table.Cell className="x-home-col-updated x-home-mono">
                              {row.updated}
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                    {visibleRows.length === 0 ? (
                      <p className="x-home-empty">{t.empty}</p>
                    ) : null}
                  </div>
                </Panel.Body>
              </Panel.Root>
            </div>

            <div className="x-home-col x-home-col-detail" data-testid="home-workbench-detail">
              <Panel.Root className="x-home-panel">
                <Panel.Header>
                  <span className="x-home-detail-heading">{t.detailTitle}</span>
                  <Badge tone={statusTone[selected.status]} data-testid="home-detail-status">
                    {t.statuses[selected.status]}
                  </Badge>
                </Panel.Header>
                <Panel.Body className="x-home-detail-body">
                  <div className="x-home-identity">
                    <strong data-testid="home-detail-name">{selected.name}</strong>
                    <span className="x-home-mono" data-testid="home-detail-id">
                      {selected.id}
                    </span>
                  </div>
                  <Tabs.Root
                    value={tab}
                    onValueChange={(value) => setTab(value as DetailTab)}
                  >
                    <Tabs.List aria-label={t.tabsLabel}>
                      <Tabs.Trigger value="overview" data-testid="home-tab-overview">
                        {t.tabs.overview}
                      </Tabs.Trigger>
                      <Tabs.Trigger value="runs" data-testid="home-tab-runs">
                        {t.tabs.runs}
                      </Tabs.Trigger>
                      <Tabs.Trigger value="settings" data-testid="home-tab-settings">
                        {t.tabs.settings}
                      </Tabs.Trigger>
                    </Tabs.List>
                    <Tabs.Content value="overview" data-testid="home-detail-overview">
                      <DescriptionList.Root className="x-home-detail-list">
                        <DescriptionList.Term>{t.fields.id}</DescriptionList.Term>
                        <DescriptionList.Description className="x-home-mono">
                          {selected.id}
                        </DescriptionList.Description>
                        <DescriptionList.Term>{t.fields.status}</DescriptionList.Term>
                        <DescriptionList.Description>
                          {t.statuses[selected.status]}
                        </DescriptionList.Description>
                        <DescriptionList.Term>{t.fields.amount}</DescriptionList.Term>
                        <DescriptionList.Description>
                          {amountFormat.format(selected.amount)}
                        </DescriptionList.Description>
                        <DescriptionList.Term>{t.fields.frequency}</DescriptionList.Term>
                        <DescriptionList.Description>{selected.frequency}</DescriptionList.Description>
                        <DescriptionList.Term>{t.fields.updated}</DescriptionList.Term>
                        <DescriptionList.Description>{selected.updated}</DescriptionList.Description>
                      </DescriptionList.Root>
                    </Tabs.Content>
                    <Tabs.Content value="runs" data-testid="home-detail-runs">
                      <ul className="x-home-runs">
                        {t.runs.events.map((event) => (
                          <li key={event.time}>
                            <span className="x-home-mono">{event.time}</span>
                            <span className="x-home-run-text">{event.text}</span>
                            <Badge tone={runTone[event.tone]}>
                              {t.runs.labels[event.tone]}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </Tabs.Content>
                    <Tabs.Content value="settings" data-testid="home-detail-settings">
                      <div className="x-home-settings">
                        <label className="x-home-switch-row">
                          <Switch
                            checked={live}
                            onCheckedChange={setLive}
                            aria-label={t.settings.live}
                            data-testid="home-detail-live"
                          />
                          <span>{t.settings.live}</span>
                        </label>
                        <p className="x-home-live-state" data-testid="home-live-state" aria-live="polite">
                          {live ? t.settings.liveOn : t.settings.liveOff}
                        </p>
                        <label className="x-home-switch-row">
                          <Switch
                            checked={autoRestart}
                            onCheckedChange={setAutoRestart}
                            aria-label={t.settings.autoRestart}
                          />
                          <span>{t.settings.autoRestart}</span>
                        </label>
                        <p className="x-home-live-state" aria-live="polite">
                          {autoRestart ? t.settings.autoOn : t.settings.autoOff}
                        </p>
                        <Field.Root>
                          <Field.Label>{t.settings.notes}</Field.Label>
                          <Input
                            key={selected.id}
                            defaultValue=""
                            placeholder={t.settings.notesPlaceholder}
                          />
                        </Field.Root>
                        <p className="x-home-hint">{t.settings.hint}</p>
                      </div>
                    </Tabs.Content>
                  </Tabs.Root>
                </Panel.Body>
              </Panel.Root>
            </div>
          </div>
        </Panel.Root>
      </div>
    </div>
  )
}

export function usePreviewMode(lang: Lang): string {
  const copy = homeCopy[lang]
  const [mode, setMode] = useState(() => copy.previewMode('trading-dark', 'default'))
  useEffect(() => {
    const sync = () => {
      const root = document.documentElement
      const theme =
        root.dataset.xTheme === 'trading-light' ? 'trading-light' : 'trading-dark'
      const density =
        root.dataset.xDensity === 'compact' || root.dataset.xDensity === 'comfortable'
          ? root.dataset.xDensity
          : 'default'
      setMode(copy.previewMode(theme, density))
    }
    sync()
    window.addEventListener('x-docs-preferences', sync)
    return () => window.removeEventListener('x-docs-preferences', sync)
  }, [copy, lang])
  return mode
}
