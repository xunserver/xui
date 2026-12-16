import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DropdownMenu,
  Input,
  Popover,
  Progress,
  Select,
  Switch,
  Table,
  Tabs,
  Toast,
  useToast,
  type ToastTone,
} from '@xunserver/xui'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridState,
} from '@xunserver/xui/data-grid'
import { componentPath, manifest } from '../docs'
import { siteHref } from '../base'
import type { Lang } from '../router'
import { CodeBlock } from '../components/CodeBlock'
import { playgroundCopy, type PlaygroundCopy } from '../pages/brand/playground-copy'
import type { PlaygroundWidth } from '../pages/brand/PlaygroundControls'
import { PlaygroundButtonLab } from './PlaygroundButtonLab'
import buttonLabSource from './PlaygroundButtonLab.tsx?raw'

interface SampleLinks {
  docs: string | undefined
  source: string | undefined
}

function sampleLinks(slug: string, lang: Lang): SampleLinks {
  const component = manifest.components.find((entry) => entry.slug === slug)
  if (component === undefined) return { docs: undefined, source: undefined }
  const example = component.examples[0]
  return {
    docs: siteHref(componentPath(component, lang)),
    source: example === undefined ? undefined : siteHref(`/${example.publishedPath}`),
  }
}

function SampleCard({
  testKey,
  title,
  note,
  links,
  copy,
  children,
}: {
  testKey: string
  title: string
  note: string
  links: SampleLinks
  copy: PlaygroundCopy
  children: ReactNode
}) {
  return (
    <article className="x-playground-card" data-testid={`b03-sample-${testKey}`}>
      <header className="x-playground-card-head">
        <div className="x-playground-card-copy">
          <h3>{title}</h3>
          <p>{note}</p>
        </div>
        <div className="x-playground-card-links">
          {links.docs === undefined ? null : (
            <a data-testid={`b03-${testKey}-docs`} href={links.docs}>
              {copy.docsLabel}
            </a>
          )}
          {links.source === undefined ? null : (
            <a data-testid={`b03-${testKey}-source`} href={links.source}>
              {copy.sourceLabel}
            </a>
          )}
        </div>
      </header>
      {children}
    </article>
  )
}

function ButtonSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.button
  return (
    <SampleCard
      testKey="button"
      title={t.title}
      note={t.note}
      links={sampleLinks('button', lang)}
      copy={copy}
    >
      <PlaygroundButtonLab
        labels={{
          action: t.action,
          variantsLabel: t.variantsLabel,
          sizesLabel: t.sizesLabel,
          disabled: t.disabled,
          loading: t.loading,
          previewLabel: t.previewLabel,
          codeLabel: t.codeLabel,
        }}
      />
      <details className="x-playground-source" data-testid="b03-button-raw-source-details">
        <summary>{copy.rawSourceLabel}</summary>
        <CodeBlock
          code={buttonLabSource}
          label="PlaygroundButtonLab.tsx"
          copyLabel={copy.copyCode}
          copiedLabel={copy.copied}
          testId="b03-button-raw-source"
        />
      </details>
    </SampleCard>
  )
}

function InputSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.input
  const [invalid, setInvalid] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [readOnly, setReadOnly] = useState(false)
  return (
    <SampleCard
      testKey="input"
      title={t.title}
      note={t.note}
      links={sampleLinks('input', lang)}
      copy={copy}
    >
      <div className="x-playground-controls">
        <div className="x-playground-control-group x-playground-control-group--inline">
          <label className="x-playground-check">
            <Checkbox
              checked={invalid}
              onCheckedChange={(checked) => setInvalid(checked === true)}
              data-testid="b03-input-invalid"
              aria-label={t.invalid}
            />
            <span>{t.invalid}</span>
          </label>
          <label className="x-playground-check">
            <Checkbox
              checked={disabled}
              onCheckedChange={(checked) => setDisabled(checked === true)}
              data-testid="b03-input-disabled"
              aria-label={t.disabled}
            />
            <span>{t.disabled}</span>
          </label>
          <label className="x-playground-check">
            <Checkbox
              checked={readOnly}
              onCheckedChange={(checked) => setReadOnly(checked === true)}
              data-testid="b03-input-readonly"
              aria-label={t.readOnly}
            />
            <span>{t.readOnly}</span>
          </label>
        </div>
      </div>
      <div className="x-playground-preview">
        <Input
          className="x-playground-input"
          data-testid="b03-input-preview"
          aria-label={t.label}
          defaultValue="AAPL"
          aria-invalid={invalid ? true : undefined}
          disabled={disabled}
          readOnly={readOnly}
        />
      </div>
    </SampleCard>
  )
}

function SelectSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.select
  const options = [
    { value: 'nasdaq', label: 'NASDAQ' },
    { value: 'nyse', label: 'NYSE' },
    { value: 'arca', label: 'ARCA' },
  ] as const
  const [value, setValue] = useState<string>('nasdaq')
  const selected = options.find((option) => option.value === value)
  return (
    <SampleCard
      testKey="select"
      title={t.title}
      note={t.note}
      links={sampleLinks('select', lang)}
      copy={copy}
    >
      <div className="x-playground-controls">
        <div className="x-playground-control-group" role="group" aria-label={t.label}>
          <span className="x-playground-control-label">{t.label}</span>
          <div className="x-playground-control-options">
            {options.map((option) => (
              <Button
                key={option.value}
                size="xs"
                variant={value === option.value ? 'secondary' : 'outline'}
                aria-pressed={value === option.value}
                data-testid={`b03-select-value-${option.value}`}
                onClick={() => setValue(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="x-playground-preview">
        <Select.Root value={value} onValueChange={setValue}>
          <Select.Trigger aria-label={t.label} data-testid="b03-select-preview">
            <Select.Value placeholder={t.label}>{selected?.label ?? ''}</Select.Value>
          </Select.Trigger>
          <Select.Content>
            {options.map((option) => (
              <Select.Item key={option.value} value={option.value} textValue={option.label}>
                {option.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </div>
    </SampleCard>
  )
}

function TabsSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.tabs
  const [mode, setMode] = useState<'automatic' | 'manual'>('automatic')
  return (
    <SampleCard
      testKey="tabs"
      title={t.title}
      note={t.note}
      links={sampleLinks('tabs', lang)}
      copy={copy}
    >
      <div className="x-playground-controls">
        <div className="x-playground-control-group" role="group" aria-label={t.modeLabel}>
          <span className="x-playground-control-label">{t.modeLabel}</span>
          <div className="x-playground-control-options">
            {(['automatic', 'manual'] as const).map((value) => (
              <Button
                key={value}
                size="xs"
                variant={mode === value ? 'secondary' : 'outline'}
                aria-pressed={mode === value}
                data-testid={`b03-tabs-mode-${value}`}
                onClick={() => setMode(value)}
              >
                {value === 'automatic' ? t.automatic : t.manual}
              </Button>
            ))}
          </div>
        </div>
        <p className="x-playground-hint">{t.hint}</p>
      </div>
      <div className="x-playground-preview">
        <div className="x-playground-tabs" data-testid="b03-tabs-preview">
          <Tabs.Root defaultValue="overview" activationMode={mode}>
            <Tabs.List aria-label={t.title}>
              <Tabs.Trigger value="overview" data-testid="b03-tabs-trigger-overview">
                {t.overview}
              </Tabs.Trigger>
              <Tabs.Trigger value="orders" data-testid="b03-tabs-trigger-orders">
                {t.orders}
              </Tabs.Trigger>
              <Tabs.Trigger value="settings" data-testid="b03-tabs-trigger-settings">
                {t.settings}
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="overview" data-testid="b03-tabs-panel-overview">
              {t.overviewPanel}
            </Tabs.Content>
            <Tabs.Content value="orders" data-testid="b03-tabs-panel-orders">
              {t.ordersPanel}
            </Tabs.Content>
            <Tabs.Content value="settings" data-testid="b03-tabs-panel-settings">
              {t.settingsPanel}
            </Tabs.Content>
          </Tabs.Root>
        </div>
      </div>
    </SampleCard>
  )
}

function DialogSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.dialog
  return (
    <SampleCard
      testKey="dialog"
      title={t.title}
      note={t.note}
      links={sampleLinks('dialog', lang)}
      copy={copy}
    >
      <div className="x-playground-preview">
        <Dialog.Root>
          <Dialog.Trigger data-testid="b03-dialog-trigger">{t.open}</Dialog.Trigger>
          <Dialog.Content data-testid="b03-dialog-content">
            <Dialog.Header>
              <Dialog.Title>{t.dialogTitle}</Dialog.Title>
              <Dialog.Description>{t.dialogBody}</Dialog.Description>
            </Dialog.Header>
            <Dialog.Footer>
              <Dialog.Close data-testid="b03-dialog-close">{t.close}</Dialog.Close>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
      </div>
    </SampleCard>
  )
}

function PopoverSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.popover
  return (
    <SampleCard
      testKey="popover"
      title={t.title}
      note={t.note}
      links={sampleLinks('popover', lang)}
      copy={copy}
    >
      <div className="x-playground-preview">
        <Popover.Root>
          <Popover.Trigger data-testid="b03-popover-trigger">{t.open}</Popover.Trigger>
          <Popover.Content data-testid="b03-popover-content" aria-label={t.title}>
            <strong>{t.contentTitle}</strong>
            <p className="x-playground-body-text">{t.contentBody}</p>
          </Popover.Content>
        </Popover.Root>
      </div>
    </SampleCard>
  )
}

function DropdownSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.dropdown
  return (
    <SampleCard
      testKey="dropdown"
      title={t.title}
      note={t.note}
      links={sampleLinks('dropdown-menu', lang)}
      copy={copy}
    >
      <div className="x-playground-preview">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger
            render={
              <Button size="sm" variant="outline" data-testid="b03-dropdown-trigger">
                {t.open}
              </Button>
            }
          />
          <DropdownMenu.Content data-testid="b03-dropdown-menu">
            <DropdownMenu.Label>{t.menuLabel}</DropdownMenu.Label>
            <DropdownMenu.Item typeaheadText={t.duplicate}>{t.duplicate}</DropdownMenu.Item>
            <DropdownMenu.Item typeaheadText={t.exportRecord}>{t.exportRecord}</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>
    </SampleCard>
  )
}

const tableRows = [
  { id: 'aapl', symbol: 'AAPL', price: '101.25', status: 'running' },
  { id: 'msft', symbol: 'MSFT', price: '402.10', status: 'failed' },
  { id: 'nvda', symbol: 'NVDA', price: '121.40', status: 'running' },
] as const

function TableSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.table
  const [dataMode, setDataMode] = useState<'all' | 'failed'>('all')
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const visibleRows =
    dataMode === 'failed' ? tableRows.filter((row) => row.status === 'failed') : tableRows
  const toggleRow = (id: string, checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }
  return (
    <SampleCard
      testKey="table"
      title={t.title}
      note={t.note}
      links={sampleLinks('table', lang)}
      copy={copy}
    >
      <div className="x-playground-controls">
        <div className="x-playground-control-group" role="group" aria-label={t.title}>
          <div className="x-playground-control-options">
            <Button
              size="xs"
              variant={dataMode === 'all' ? 'secondary' : 'outline'}
              aria-pressed={dataMode === 'all'}
              data-testid="b03-table-data-all"
              onClick={() => setDataMode('all')}
            >
              {t.dataAll}
            </Button>
            <Button
              size="xs"
              variant={dataMode === 'failed' ? 'secondary' : 'outline'}
              aria-pressed={dataMode === 'failed'}
              data-testid="b03-table-data-failed"
              onClick={() => setDataMode('failed')}
            >
              {t.dataFailed}
            </Button>
          </div>
        </div>
        <p className="x-playground-hint" data-testid="b03-table-selection" aria-live="polite">
          {t.selection(selected.size)}
        </p>
      </div>
      <div className="x-playground-table" data-testid="b03-table-preview">
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.Head scope="col">
                <span className="docs-visually-hidden">{t.selectColumn}</span>
              </Table.Head>
              <Table.Head scope="col">{t.symbol}</Table.Head>
              <Table.Head scope="col">{t.price}</Table.Head>
              <Table.Head scope="col">{t.status}</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {visibleRows.map((row) => (
              <Table.Row key={row.id}>
                <Table.Cell>
                  <Checkbox
                    aria-label={`${t.selectColumn} ${row.symbol}`}
                    checked={selected.has(row.id)}
                    onCheckedChange={(checked) => toggleRow(row.id, checked === true)}
                    data-testid={`b03-table-select-${row.id}`}
                  />
                </Table.Cell>
                <Table.Cell>{row.symbol}</Table.Cell>
                <Table.Cell>{row.price}</Table.Cell>
                <Table.Cell>
                  <Badge tone={row.status === 'failed' ? 'danger' : 'primary'}>
                    {row.status === 'failed' ? t.failed : t.running}
                  </Badge>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </div>
    </SampleCard>
  )
}

interface GridRow {
  id: string
  symbol: string
  price: string
  venue: string
  updated: string
}

const gridRows: GridRow[] = [
  { id: 'row-1', symbol: 'AAPL', price: '101.25', venue: 'NASDAQ', updated: '09:31' },
  { id: 'row-2', symbol: 'MSFT', price: '402.10', venue: 'NASDAQ', updated: '09:32' },
  { id: 'row-3', symbol: 'NVDA', price: '121.40', venue: 'NYSE', updated: '09:33' },
  { id: 'row-4', symbol: 'AMZN', price: '178.05', venue: 'NASDAQ', updated: '09:34' },
  { id: 'row-5', symbol: 'GOOGL', price: '164.80', venue: 'NASDAQ', updated: '09:35' },
  { id: 'row-6', symbol: 'TSLA', price: '245.60', venue: 'NYSE', updated: '09:36' },
  { id: 'row-7', symbol: 'META', price: '512.30', venue: 'NASDAQ', updated: '09:37' },
  { id: 'row-8', symbol: 'AMD', price: '142.75', venue: 'ARCA', updated: '09:38' },
]

function DataGridSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.datagrid
  const [selectionMode, setSelectionMode] = useState<'none' | 'single' | 'multiple'>('multiple')
  const [dataMode, setDataMode] = useState<'all' | 'empty'>('all')
  const [selectedCount, setSelectedCount] = useState(0)
  const gridRef = useRef<DataGridHandle>(null)
  const columns: DataGridColumn<GridRow>[] = [
    { id: 'symbol', header: t.symbol, width: 100, sortable: true },
    { id: 'price', header: t.price, width: 100, align: 'end', sortable: true },
    { id: 'venue', header: t.venue, width: 96 },
    { id: 'updated', header: t.updated, width: 96 },
  ]
  const modes = [
    ['none', t.modeNone],
    ['single', t.modeSingle],
    ['multiple', t.modeMultiple],
  ] as const
  return (
    <SampleCard
      testKey="datagrid"
      title={t.title}
      note={t.note}
      links={sampleLinks('data-grid', lang)}
      copy={copy}
    >
      <div className="x-playground-controls">
        <div className="x-playground-control-group" role="group" aria-label={t.modesLabel}>
          <span className="x-playground-control-label">{t.modesLabel}</span>
          <div className="x-playground-control-options">
            {modes.map(([value, label]) => (
              <Button
                key={value}
                size="xs"
                variant={selectionMode === value ? 'secondary' : 'outline'}
                aria-pressed={selectionMode === value}
                data-testid={`b03-grid-selection-${value}`}
                onClick={() => setSelectionMode(value)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
        <div className="x-playground-control-group" role="group" aria-label={t.dataLabel}>
          <span className="x-playground-control-label">{t.dataLabel}</span>
          <div className="x-playground-control-options">
            <Button
              size="xs"
              variant={dataMode === 'all' ? 'secondary' : 'outline'}
              aria-pressed={dataMode === 'all'}
              data-testid="b03-grid-data-all"
              onClick={() => setDataMode('all')}
            >
              {t.dataAll}
            </Button>
            <Button
              size="xs"
              variant={dataMode === 'empty' ? 'secondary' : 'outline'}
              aria-pressed={dataMode === 'empty'}
              data-testid="b03-grid-data-empty"
              onClick={() => setDataMode('empty')}
            >
              {t.dataEmpty}
            </Button>
            <Button
              size="xs"
              variant="outline"
              data-testid="b03-grid-select-first"
              onClick={() => gridRef.current?.setRowSelection(['row-1'])}
            >
              {t.selectFirst}
            </Button>
            <Button
              size="xs"
              variant="ghost"
              data-testid="b03-grid-clear-selection"
              onClick={() => gridRef.current?.setRowSelection([])}
            >
              {t.clearSelection}
            </Button>
          </div>
        </div>
        <p className="x-playground-hint" data-testid="b03-grid-status" aria-live="polite">
          {t.selected(selectedCount)}
        </p>
      </div>
      <div className="x-playground-grid">
        <DataGrid
          ref={gridRef}
          data-testid="b03-grid-preview"
          aria-label={t.title}
          rows={dataMode === 'empty' ? [] : gridRows}
          columns={columns}
          getRowId={(row) => row.id}
          height={260}
          rowHeight={28}
          selectionMode={selectionMode}
          emptyMessage={<span data-testid="b03-grid-empty">{t.empty}</span>}
          onStateChange={(state: DataGridState) => setSelectedCount(state.rowSelection.length)}
        />
      </div>
    </SampleCard>
  )
}

function ProgressSample({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.progress
  const [value, setValue] = useState(60)
  const [indeterminate, setIndeterminate] = useState(false)
  return (
    <SampleCard
      testKey="progress"
      title={t.title}
      note={t.note}
      links={sampleLinks('progress', lang)}
      copy={copy}
    >
      <div className="x-playground-controls">
        <label className="x-playground-number">
          <span>{t.valueLabel}</span>
          <Input
            type="number"
            min={0}
            max={100}
            className="x-playground-number-input"
            data-testid="b03-progress-input"
            aria-label={t.valueLabel}
            value={String(value)}
            disabled={indeterminate}
            onChange={(event) => {
              const next = Math.max(0, Math.min(100, Number(event.target.value) || 0))
              setValue(next)
            }}
          />
        </label>
        <label className="x-playground-check">
          <Checkbox
            checked={indeterminate}
            onCheckedChange={(checked) => setIndeterminate(checked === true)}
            data-testid="b03-progress-indeterminate"
            aria-label={t.indeterminate}
          />
          <span>{t.indeterminate}</span>
        </label>
      </div>
      <div className="x-playground-preview x-playground-preview--stack">
        <Progress
          data-testid="b03-progress-preview"
          value={indeterminate ? undefined : value}
          max={100}
          label={t.label}
        />
      </div>
    </SampleCard>
  )
}

function ToastViewportGate() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  return mounted ? <Toast.Viewport /> : null
}

function ToastSampleInner({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.samples.toast
  const toast = useToast()
  const [tone, setTone] = useState<ToastTone>('neutral')
  const tones: ReadonlyArray<ToastTone> = ['neutral', 'info', 'success', 'warning', 'danger']
  return (
    <SampleCard
      testKey="toast"
      title={t.title}
      note={t.note}
      links={sampleLinks('toast', lang)}
      copy={copy}
    >
      <div className="x-playground-controls">
        <div className="x-playground-control-group" role="group" aria-label={t.toneLabel}>
          <span className="x-playground-control-label">{t.toneLabel}</span>
          <div className="x-playground-control-options">
            {tones.map((value) => (
              <Button
                key={value}
                size="xs"
                variant={tone === value ? 'secondary' : 'outline'}
                aria-pressed={tone === value}
                data-testid={`b03-toast-tone-${value}`}
                onClick={() => setTone(value)}
              >
                {t.tones[value]}
              </Button>
            ))}
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          data-testid="b03-toast-show"
          onClick={() =>
            toast.show({
              title: t.toastTitle,
              description: t.toastBody,
              tone,
              duration: 10000,
            })
          }
        >
          {t.show}
        </Button>
      </div>
      <div className="x-playground-preview">
        <Badge tone="neutral" data-testid="b03-toast-selected-tone">
          {t.tones[tone]}
        </Badge>
      </div>
    </SampleCard>
  )
}

function ToastSample({ lang }: { lang: Lang }) {
  return (
    <Toast.Provider
      max={5}
      duration={10000}
      label={lang === 'zh' ? '通知（Playground 样例）' : 'Notifications (playground sample)'}
    >
      <ToastSampleInner lang={lang} />
      <ToastViewportGate />
    </Toast.Provider>
  )
}

function ThemeCompare({ lang }: { lang: Lang }) {
  const copy = playgroundCopy[lang]
  const t = copy.themeCompare
  const scopes = [
    { key: 'dark', theme: 'trading-dark', label: t.darkLabel },
    { key: 'light', theme: 'trading-light', label: t.lightLabel },
  ] as const
  return (
    <section
      className="x-playground-compare"
      data-testid="theme-compare"
      aria-labelledby="theme-compare-title"
    >
      <header className="x-playground-compare-head">
        <h3 id="theme-compare-title">{t.title}</h3>
        <p data-testid="theme-compare-note">{t.note}</p>
      </header>
      <div className="x-playground-compare-grid">
        {scopes.map((scope) => (
          <div
            key={scope.key}
            className="x-playground-compare-scope"
            data-x-theme={scope.theme}
            data-testid={`theme-compare-${scope.key}`}
          >
            <div className="x-playground-compare-scope-head">
              <code>{scope.theme}</code>
              <span>{scope.label}</span>
            </div>
            <div className="x-playground-compare-sample">
              <Button data-testid="theme-compare-button" variant="primary" size="sm">
                {t.demoAction}
              </Button>
              <Badge tone="success" data-testid="theme-compare-badge">
                {t.demoBadge}
              </Badge>
              <label className="x-playground-compare-field">
                <span>{t.demoInputLabel}</span>
                <Input
                  data-testid="theme-compare-input"
                  className="x-playground-compare-input"
                  aria-label={t.demoInputLabel}
                  defaultValue={t.demoInputValue}
                  readOnly
                />
              </label>
              <label className="x-playground-check">
                <Switch defaultChecked aria-label={t.demoSwitch} />
                <span>{t.demoSwitch}</span>
              </label>
              <Progress
                data-testid="theme-compare-progress"
                className="x-playground-compare-progress"
                value={64}
                max={100}
                label={t.demoProgressLabel}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function PlaygroundStateLab({
  lang,
  previewWidth,
}: {
  lang: Lang
  previewWidth: PlaygroundWidth
}) {
  const copy = playgroundCopy[lang]
  return (
    <section
      className="ds-showcase-section x-playground-lab"
      id="playground-lab"
      data-testid="playground-lab"
      aria-labelledby="playground-lab-title"
    >
      <header className="ds-showcase-section-header">
        <h2 id="playground-lab-title">{copy.labTitle}</h2>
        <p>{copy.labLede}</p>
      </header>
      <div
        className="x-playground-lab-stage"
        data-testid="playground-lab-stage"
        data-x-width={previewWidth}
        style={previewWidth === 'full' ? undefined : { maxWidth: `${previewWidth}px` }}
      >
        <div className="x-playground-samples">
          <ButtonSample lang={lang} />
          <InputSample lang={lang} />
          <SelectSample lang={lang} />
          <TabsSample lang={lang} />
          <DialogSample lang={lang} />
          <PopoverSample lang={lang} />
          <DropdownSample lang={lang} />
          <TableSample lang={lang} />
          <DataGridSample lang={lang} />
          <ProgressSample lang={lang} />
          <ToastSample lang={lang} />
        </div>
        <ThemeCompare lang={lang} />
      </div>
    </section>
  )
}
