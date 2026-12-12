import { useMemo, useState, type ReactNode } from 'react'
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  Field,
  IconButton,
  Input,
  Progress,
  Select,
  Switch,
  Tabs,
} from '@xunserver/xui'
import { DataGrid, type DataGridState } from '@xunserver/xui/data-grid'
import { demoColumns, demoRows } from '../showcase/showcase-data'
import { P1FormsShowcase } from '../showcase/P1FormsShowcase'
import type { Lang } from '../router'
import '../showcase/showcase.css'

const copy = {
  zh: {
    eyebrow: 'XUI 2.0 · P0',
    title: '设计系统',
    lede: '中性石墨表面、XUI 靛蓝信号与数据优先的工作台。组件外观来自公开包的真实 CSS，不是官网专用样式。',
    foundations: '基础',
    foundationsLede: '语义色、字体、密度与层级。切换页头主题和密度可验证真实 token。',
    surfaces: '表面层级',
    type: '字体',
    density: '密度',
    controls: '操作与表单',
    controlsLede: '真实 Button、Input、Field、Select、Checkbox、Switch 与 Tabs 状态。',
    actions: '操作',
    form: '表单',
    choice: '选择',
    tabs: '标签页',
    overlays: '浮层与反馈',
    overlaysLede: '真实 Dialog 与 Select 打开态；反馈组件以紧凑条带展示。',
    dialogTitle: '编辑策略',
    dialogBody: '修改将在保存后生效。',
    dialogCancel: '取消',
    dialogSave: '保存',
    openDialog: '打开对话框',
    selectLabel: '交易场所',
    disabled: '禁用',
    readonly: '只读',
    longLabel: '长文本字段',
    longValue: '这是一个用于窄屏换行与截断验证的非常长的中文交易场所名称',
    longVenue: '非常长的交易场所名称用于窄屏验证',
    longDialogText: '这是一段用于窄屏换行验证的较长中文说明，确保对话框正文不会撑破视口，也不会遮挡关闭与保存操作。',
    feedback: '反馈',
    workbench: '工作台组合',
    workbenchLede: 'XUI 自己的数据工作台：工具栏、筛选、真实 DataGrid 与详情面板。',
    filter: '筛选',
    allVenues: '全部场所',
    refresh: '刷新',
    positions: '持仓',
    inspector: '详情',
    symbol: '标的',
    quantity: '数量',
    note: '备注',
    notePlaceholder: '为这笔持仓添加备注',
    save: '保存更改',
    reset: '重置筛选',
    noResults: '没有匹配的持仓。',
    long: '多头',
    short: '空头',
    todayOnly: '仅今日',
    rowCount: (visible: number, total: number) => `显示 ${visible} / ${total} 条持仓`,
    selectedRows: (count: number) => `已选 ${count} 行`,
    statusNote: '筛选实时生效；刷新按钮仅为展示。',
    overlayNote: 'Dialog 与 Select 可从本页直接打开；筛选与选择在工作台内验证。',
    demo: 'DEMO',
    densityCompact: '紧凑',
    densityDefault: '默认',
    densityComfortable: '舒适',
  },
  en: {
    eyebrow: 'XUI 2.0 · P0',
    title: 'Design system',
    lede: 'Graphite surfaces, the XUI indigo signal, and a data-first workbench. Component appearance comes from the published package CSS, not docs-only styling.',
    foundations: 'Foundations',
    foundationsLede: 'Semantic color, type, density, and elevation. Use the header theme and density controls to verify the real tokens.',
    surfaces: 'Surface levels',
    type: 'Typography',
    density: 'Density',
    controls: 'Actions and forms',
    controlsLede: 'Real Button, Input, Field, Select, Checkbox, Switch, and Tabs states.',
    actions: 'Actions',
    form: 'Form',
    choice: 'Choice',
    tabs: 'Tabs',
    overlays: 'Overlay and feedback',
    overlaysLede: 'Real Dialog and Select open states; feedback components appear as a compact strip.',
    dialogTitle: 'Edit strategy',
    dialogBody: 'Changes take effect after saving.',
    dialogCancel: 'Cancel',
    dialogSave: 'Save',
    openDialog: 'Open dialog',
    selectLabel: 'Venue',
    disabled: 'Disabled',
    readonly: 'Read-only',
    longLabel: 'Long text field',
    longValue: 'A very long venue name used to verify wrapping and truncation on narrow screens',
    longVenue: 'A very long venue name used to verify the narrow viewport',
    longDialogText: 'This is a longer English description used to verify wrapping inside the dialog at a narrow viewport without hiding the close or save actions.',
    feedback: 'Feedback',
    workbench: 'Workbench composition',
    workbenchLede: 'XUI’s own data workbench: toolbar, filters, a real DataGrid, and an inspector.',
    filter: 'Filter',
    allVenues: 'All venues',
    refresh: 'Refresh',
    positions: 'Positions',
    inspector: 'Inspector',
    symbol: 'Symbol',
    quantity: 'Quantity',
    note: 'Note',
    notePlaceholder: 'Add a note to this position',
    save: 'Save changes',
    reset: 'Reset filters',
    noResults: 'No matching positions.',
    long: 'Long',
    short: 'Short',
    todayOnly: 'Today only',
    rowCount: (visible: number, total: number) => `${visible} of ${total} positions`,
    selectedRows: (count: number) => `${count} selected`,
    statusNote: 'Filters are live; refresh is display-only.',
    overlayNote: 'Dialog and Select open directly here; filtering and selection are verified in the workbench.',
    demo: 'DEMO',
    densityCompact: 'Compact',
    densityDefault: 'Default',
    densityComfortable: 'Comfortable',
  },
} as const

const semanticSwatches = [
  ['background', '--x-background'],
  ['surface', '--x-surface'],
  ['surface raised', '--x-surface-raised'],
  ['surface sunken', '--x-surface-sunken'],
  ['muted', '--x-muted'],
  ['foreground', '--x-foreground'],
  ['muted foreground', '--x-muted-foreground'],
  ['border', '--x-border'],
  ['border strong', '--x-border-strong'],
  ['divider', '--x-divider'],
  ['primary', '--x-primary'],
  ['danger', '--x-danger'],
  ['success', '--x-success'],
  ['warning', '--x-warning'],
  ['info', '--x-info'],
  ['focus ring', '--x-focus-ring'],
] as const

function Section({
  id,
  title,
  lede,
  children,
}: {
  id: string
  title: string
  lede: string
  children: ReactNode
}) {
  return (
    <section className="ds-showcase-section" id={id} aria-labelledby={`${id}-title`}>
      <header className="ds-showcase-section-header">
        <h2 id={`${id}-title`}>{title}</h2>
        <p>{lede}</p>
      </header>
      {children}
    </section>
  )
}

export function DesignSystemPage({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const [venue, setVenue] = useState('all')
  const [watch, setWatch] = useState(true)
  const [query, setQuery] = useState('')
  const [workbenchVenue, setWorkbenchVenue] = useState('all')
  const [showLong, setShowLong] = useState(true)
  const [showShort, setShowShort] = useState(true)
  const [todayOnly, setTodayOnly] = useState(false)
  const [selectedRows, setSelectedRows] = useState(0)
  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return demoRows.filter((row) => {
      if (normalized.length > 0) {
        const haystack = `${row.symbol} ${row.venue} ${row.side}`.toLowerCase()
        if (!haystack.includes(normalized)) return false
      }
      if (workbenchVenue !== 'all' && row.venue.toLowerCase() !== workbenchVenue) return false
      if (row.side === 'Buy' && !showLong) return false
      if (row.side === 'Sell' && !showShort) return false
      if (todayOnly && !row.today) return false
      return true
    })
  }, [query, workbenchVenue, showLong, showShort, todayOnly])
  const resetFilters = () => {
    setQuery('')
    setWorkbenchVenue('all')
    setShowLong(true)
    setShowShort(true)
    setTodayOnly(false)
  }

  return (
    <article className="docs-page ds-showcase" data-testid="design-system-page">
      <header className="ds-showcase-intro">
        <div>
          <p className="docs-eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className="docs-lede">{t.lede}</p>
        </div>
        <span className="ds-showcase-demo-tag">{t.demo}</span>
      </header>

      <Section id="foundations" title={t.foundations} lede={t.foundationsLede}>
        <div className="ds-showcase-foundations">
          <div className="ds-showcase-panel">
            <h3>{t.surfaces}</h3>
            <div className="ds-swatch-grid">
              {semanticSwatches.map(([label, token]) => (
                <div className="ds-swatch" key={token}>
                  <span className="ds-swatch-chip" style={{ background: `var(${token})` }} />
                  <code>{token}</code>
                  <small>{label}</small>
                </div>
              ))}
            </div>
          </div>
          <div className="ds-showcase-panel">
            <h3>{t.type}</h3>
            <div className="ds-type-stack">
              <p className="ds-type-18">XUI 18px / 600</p>
              <p className="ds-type-16">XUI 16px / 600</p>
              <p className="ds-type-13">XUI 13px / 500 body</p>
              <p className="ds-type-12">XUI 12px secondary</p>
              <p className="ds-type-11">XUI 11px metadata</p>
              <p className="ds-type-num">1,248,930.42</p>
            </div>
            <h3>{t.density}</h3>
            <div className="ds-density-matrix">
              {[
                ['compact', t.densityCompact],
                ['default', t.densityDefault],
                ['comfortable', t.densityComfortable],
              ].map(([density, label]) => (
                <div className="ds-density-sample" data-x-density={density} key={density}>
                  <small>{label}</small>
                  <Button>Save</Button>
                  <Input aria-label={`${label} input`} placeholder="0.00" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section id="controls" title={t.controls} lede={t.controlsLede}>
        <div className="ds-showcase-grid">
          <div className="ds-showcase-panel">
            <h3>{t.actions}</h3>
            <div className="ds-inline">
              <Button data-testid="primary-button" variant="primary">Primary</Button>
              <Button>Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
            </div>
            <div className="ds-inline">
              <IconButton label={t.refresh}>
                <span aria-hidden="true">↻</span>
              </IconButton>
              <Button data-testid="loading-button" loading>{t.save}</Button>
              <Button data-testid="disabled-button" disabled>{t.save}</Button>
            </div>
          </div>

          <div className="ds-showcase-panel">
            <h3>{t.form}</h3>
            <Field.Root>
              <Field.Label>{t.symbol}</Field.Label>
              <Input defaultValue="AAPL" />
              <Field.Description>{t.notePlaceholder}</Field.Description>
            </Field.Root>
            <Field.Root invalid hasError>
              <Field.Label>{t.quantity}</Field.Label>
              <Input data-testid="invalid-input" defaultValue="0" aria-invalid="true" />
              <Field.Error>{lang === 'zh' ? '数量必须大于 0。' : 'Quantity must be greater than 0.'}</Field.Error>
            </Field.Root>
            <Field.Root disabled>
              <Field.Label>{t.disabled}</Field.Label>
              <Input data-testid="disabled-input" disabled defaultValue={t.longValue} />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.readonly}</Field.Label>
              <Input data-testid="readonly-input" readOnly defaultValue={t.longValue} />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.longLabel}</Field.Label>
              <Input data-testid="long-input" defaultValue={t.longValue} />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.selectLabel}</Field.Label>
              <Select.Root value={venue} onValueChange={setVenue}>
                <Select.Trigger aria-label={t.selectLabel}>
                  <Select.Value placeholder={t.allVenues} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="all" textValue={t.allVenues}>{t.allVenues}</Select.Item>
                  <Select.Item value="nasdaq" textValue="NASDAQ">NASDAQ</Select.Item>
                  <Select.Item value="nyse" textValue="NYSE">NYSE</Select.Item>
                  <Select.Item value="arca" textValue="ARCA">ARCA</Select.Item>
                  <Select.Item value="long" textValue={t.longVenue}>{t.longVenue}</Select.Item>
                </Select.Content>
              </Select.Root>
            </Field.Root>
          </div>

          <div className="ds-showcase-panel">
            <h3>{t.choice}</h3>
            <label className="ds-check-row">
              <Checkbox defaultChecked />
              <span>{lang === 'zh' ? '显示已完成' : 'Show completed'}</span>
            </label>
            <label className="ds-check-row">
              <Checkbox defaultChecked="indeterminate" />
              <span>{lang === 'zh' ? '部分选中' : 'Partially selected'}</span>
            </label>
            <label className="ds-check-row">
              <Switch checked={watch} onCheckedChange={setWatch} />
              <span>{lang === 'zh' ? '自动刷新' : 'Auto refresh'}</span>
            </label>
            <label className="ds-check-row">
              <Checkbox data-testid="disabled-checkbox" disabled />
              <span>{t.disabled}</span>
            </label>
            <label className="ds-check-row">
              <Switch defaultChecked disabled />
              <span>{lang === 'zh' ? '禁用开启' : 'Disabled on'}</span>
            </label>
            <h3>{t.tabs}</h3>
            <Tabs.Root defaultValue="overview">
              <Tabs.List>
                <Tabs.Trigger value="overview">{lang === 'zh' ? '概览' : 'Overview'}</Tabs.Trigger>
                <Tabs.Trigger value="activity">{lang === 'zh' ? '活动' : 'Activity'}</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value="overview">{lang === 'zh' ? '持仓与敞口。' : 'Positions and exposure.'}</Tabs.Content>
              <Tabs.Content value="activity">{lang === 'zh' ? '最近成交。' : 'Recent fills.'}</Tabs.Content>
            </Tabs.Root>
          </div>
        </div>
      </Section>

      <P1FormsShowcase lang={lang} />

      <Section id="overlays" title={t.overlays} lede={t.overlaysLede}>
        <div className="ds-showcase-grid">
          <div className="ds-showcase-panel">
            <Dialog.Root>
              <Dialog.Trigger>{t.openDialog}</Dialog.Trigger>
              <Dialog.Content>
                <Dialog.Header>
                  <Dialog.Title>{t.dialogTitle}</Dialog.Title>
                  <Dialog.Description>{t.dialogBody}</Dialog.Description>
                </Dialog.Header>
                <Dialog.Body>
                  <Field.Root>
                    <Field.Label>{t.symbol}</Field.Label>
                    <Input defaultValue="AAPL" />
                  </Field.Root>
                  <p data-testid="dialog-long-text" style={{ marginBlock: 'var(--x-space-2) 0' }}>
                    {t.longDialogText}
                  </p>
                </Dialog.Body>
                <Dialog.Footer>
                  <Dialog.Close>{t.dialogCancel}</Dialog.Close>
                  <Button variant="primary">{t.dialogSave}</Button>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Root>
            <p className="docs-muted">{t.overlayNote}</p>
          </div>
          <div className="ds-showcase-panel">
            <h3>{t.feedback}</h3>
            <Alert.Root tone="info">
              <Alert.Title>{lang === 'zh' ? '会话将在 5 分钟后过期' : 'Session expires in 5 minutes'}</Alert.Title>
              <Alert.Description>{lang === 'zh' ? '保存工作或继续登录。' : 'Save your work or stay signed in.'}</Alert.Description>
            </Alert.Root>
            <Progress value={62} max={100} label={lang === 'zh' ? '加载进度' : 'Loading progress'} />
            <Progress label={lang === 'zh' ? '不确定进度' : 'Indeterminate progress'} />
          </div>
        </div>
      </Section>

      <Section id="workbench" title={t.workbench} lede={t.workbenchLede}>
        <div className="ds-workbench" data-testid="workbench">
          <div className="ds-workbench-toolbar">
            <strong>{t.positions}</strong>
            <div className="ds-workbench-tools">
              <Input
                data-testid="workbench-filter"
                aria-label={t.filter}
                placeholder={t.filter}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <Select.Root value={workbenchVenue} onValueChange={setWorkbenchVenue}>
                <Select.Trigger data-testid="workbench-venue" aria-label={t.selectLabel}>
                  <Select.Value placeholder={t.allVenues} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="all" textValue={t.allVenues}>{t.allVenues}</Select.Item>
                  <Select.Item value="nasdaq" textValue="NASDAQ">NASDAQ</Select.Item>
                  <Select.Item value="nyse" textValue="NYSE">NYSE</Select.Item>
                  <Select.Item value="arca" textValue="ARCA">ARCA</Select.Item>
                </Select.Content>
              </Select.Root>
              <Button data-testid="workbench-reset" variant="outline" onClick={resetFilters}>
                {t.reset}
              </Button>
              <IconButton label={t.refresh}><span aria-hidden="true">↻</span></IconButton>
            </div>
          </div>
          <div className="ds-workbench-body">
            <aside className="ds-workbench-rail" aria-label={t.filter}>
              <p>{t.filter}</p>
              <label className="ds-check-row"><Checkbox checked={showLong} onCheckedChange={(value) => setShowLong(value === true)} /><span>{t.long}</span></label>
              <label className="ds-check-row"><Checkbox checked={showShort} onCheckedChange={(value) => setShowShort(value === true)} /><span>{t.short}</span></label>
              <label className="ds-check-row"><Checkbox checked={todayOnly} onCheckedChange={(value) => setTodayOnly(value === true)} /><span>{t.todayOnly}</span></label>
            </aside>
            <div className="ds-workbench-grid">
              {filteredRows.length === 0 ? (
                <p className="ds-workbench-empty" role="status" data-testid="workbench-empty">
                  {t.noResults}
                </p>
              ) : null}
              <DataGrid
                aria-label={t.positions}
                rows={filteredRows}
                columns={demoColumns}
                getRowId={(row) => row.id}
                height={360}
                selectionMode="multiple"
                onStateChange={(state: DataGridState) => setSelectedRows(state.rowSelection.length)}
              />
            </div>
            <aside className="ds-workbench-inspector" aria-label={t.inspector}>
              <h3>{t.inspector}</h3>
              <Field.Root>
                <Field.Label>{t.symbol}</Field.Label>
                <Input defaultValue="AAPL" />
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.quantity}</Field.Label>
                <Input defaultValue="120" />
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.note}</Field.Label>
                <Input placeholder={t.notePlaceholder} />
              </Field.Root>
              <label className="ds-check-row"><Switch defaultChecked /><span>{lang === 'zh' ? '监控告警' : 'Monitor alerts'}</span></label>
              <Button variant="primary">{t.save}</Button>
            </aside>
          </div>
          <footer className="ds-workbench-status">
            <span data-testid="workbench-rowcount">{t.rowCount(filteredRows.length, demoRows.length)}</span>
            <span data-testid="workbench-selection-summary">{t.selectedRows(selectedRows)}</span>
            <span className="ds-workbench-note">{t.statusNote}</span>
          </footer>
        </div>
      </Section>
    </article>
  )
}
