import { useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Button,
  ButtonGroup,
  Calendar,
  Checkbox,
  Combobox,
  DatePicker,
  Field,
  IconButton,
  Input,
  InputGroup,
  LocaleProvider,
  NativeSelect,
  NumberField,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Textarea,
  Toggle,
  ToggleGroup,
  type XDate,
} from '@xunserver/xui'
import type { Lang } from '../router'

type Copy = (typeof copy)[Lang]

const copy = {
  zh: {
    matrixTitle: 'P1 基础操作与表单',
    matrixLede:
      '18 个组件在同一页真实渲染。每组都展示适用的变体、尺寸、密度与状态；下方三个组合示例直接使用同一批公开组件。',
    actions: '动作',
    inputs: '输入',
    selection: '选择与日历',
    longText: '长文本：这是一个用于窄屏换行与截断验证的非常长的中文字段名称',
    comboboxEmpty: '没有匹配的标的。',
    toolbarTitle: '紧凑工具栏',
    toolbarLede: 'Button Group、Icon Button、Toggle Group、Combobox 与 Select 同一行，检查高度、基线、图标与接缝。',
    split: '拆分',
    merge: '合并',
    refresh: '刷新',
    layoutSplit: '布局：拆分',
    layoutMerged: '布局：合并',
    refreshed: (count: number) => `刷新 ${count} 次`,
    todayOn: '仅今日',
    todayOff: '全部日期',
    symbolAll: '全部标的',
    notApplied: '尚未应用',
    appliedSnapshot: (view: string, venue: string, today: string, symbol: string) =>
      `已应用：${view} · ${venue} · ${today} · ${symbol}`,
    viewTable: '表格',
    viewList: '列表',
    viewBoard: '看板',
    symbol: '标的',
    symbolPlaceholder: '搜索标的',
    venue: '交易场所',
    allVenues: '全部场所',
    apply: '应用',
    applied: '已应用筛选',
    settingsTitle: '设置面板',
    settingsLede: 'Field、Input、Textarea、Number Field、Checkbox、Radio Group 与 Switch 组成一张真实表单，包含默认、已填写、错误、只读和禁用。',
    displayName: '显示名称',
    displayNameHelp: '用于工作台标题与导出文件。',
    nameRequired: '名称不能为空。',
    notes: '备注',
    notesPlaceholder: '为这个策略添加说明',
    quantity: '数量',
    quantityHelp: '范围 1–1000，允许小数。',
    quantityError: '请输入 1–1000 之间且符合 0.5 步进的数值。',
    readonlyValue: '只读值',
    readonlyHelp: '只读字段仍可聚焦和复制。',
    disabledValue: '禁用字段',
    alerts: '价格提醒',
    compactRows: '紧凑行高',
    orderType: '订单类型',
    market: '市价',
    limit: '限价',
    stop: '止损',
    autoRefresh: '自动刷新',
    save: '保存设置',
    reset: '重置',
    saved: '设置已保存',
    timeTitle: '时间筛选',
    timeLede: 'Date Picker、Calendar 与 Select 组合，包含长中文和英文内容、打开浮层、键盘选择和错误状态。',
    startDate: '开始日期',
    endDate: '结束日期',
    timezone: '时区',
    timezoneLong: 'Asia/Shanghai（中国标准时间）',
    invalidDate: '结束日期不能早于开始日期。',
    rangeInvalid: '日期范围无效：开始日期晚于结束日期。',
    dateHelp: '结束日期需不早于开始日期；可输入或从日历选择。',
    calendar: '快速选择',
    clear: '清除',
    dateRange: (start: string, end: string) => `范围 ${start || '未选择'} → ${end || '未选择'}`,
    demosTitle: '组合使用体验',
    demosLede: '三个真实可交互的双语组合示例；不依赖官网专属样式，组件外观来自发布包 CSS。',
  },
  en: {
    matrixTitle: 'P1 actions and forms',
    matrixLede:
      'All 18 components render here from the published package. Each group shows its applicable variants, sizes, densities, and states; the three compositions below reuse the same public components.',
    actions: 'Actions',
    inputs: 'Inputs',
    selection: 'Selection and calendar',
    longText: 'Long text: a very long field name used to verify wrapping and truncation on narrow screens',
    comboboxEmpty: 'No matching symbols.',
    toolbarTitle: 'Compact toolbar',
    toolbarLede: 'Button Group, Icon Button, Toggle Group, Combobox, and Select in one row to check height, baseline, icons, and seams.',
    split: 'Split',
    merge: 'Merge',
    refresh: 'Refresh',
    layoutSplit: 'Layout: split',
    layoutMerged: 'Layout: merged',
    refreshed: (count: number) => `Refreshed ${count}×`,
    todayOn: 'Today only',
    todayOff: 'All dates',
    symbolAll: 'All symbols',
    notApplied: 'Not applied',
    appliedSnapshot: (view: string, venue: string, today: string, symbol: string) =>
      `Applied: ${view} · ${venue} · ${today} · ${symbol}`,
    viewTable: 'Table',
    viewList: 'List',
    viewBoard: 'Board',
    symbol: 'Symbol',
    symbolPlaceholder: 'Search symbols',
    venue: 'Venue',
    allVenues: 'All venues',
    apply: 'Apply',
    applied: 'Filters applied',
    settingsTitle: 'Settings panel',
    settingsLede: 'Field, Input, Textarea, Number Field, Checkbox, Radio Group, and Switch form a real panel with default, filled, error, read-only, and disabled states.',
    displayName: 'Display name',
    displayNameHelp: 'Used for the workbench title and exported files.',
    nameRequired: 'Name is required.',
    notes: 'Notes',
    notesPlaceholder: 'Add a note for this strategy',
    quantity: 'Quantity',
    quantityHelp: 'Range 1–1000, decimals allowed.',
    quantityError: 'Enter a value from 1–1000 in 0.5 steps.',
    readonlyValue: 'Read-only value',
    readonlyHelp: 'Read-only fields stay focusable and copyable.',
    disabledValue: 'Disabled field',
    alerts: 'Price alerts',
    compactRows: 'Compact rows',
    orderType: 'Order type',
    market: 'Market',
    limit: 'Limit',
    stop: 'Stop',
    autoRefresh: 'Auto refresh',
    save: 'Save settings',
    reset: 'Reset',
    saved: 'Settings saved',
    timeTitle: 'Time filter',
    timeLede: 'Date Picker, Calendar, and Select together with long Chinese and English content, an open overlay, keyboard selection, and an error state.',
    startDate: 'Start date',
    endDate: 'End date',
    timezone: 'Time zone',
    timezoneLong: 'Asia/Shanghai (China Standard Time)',
    invalidDate: 'The end date cannot be earlier than the start date.',
    rangeInvalid: 'Invalid range: the start date is after the end date.',
    dateHelp: 'The end date must not be earlier than the start date; type it or pick it from the calendar.',
    calendar: 'Quick select',
    clear: 'Clear',
    dateRange: (start: string, end: string) =>
      `Range ${start || 'not set'} → ${end || 'not set'}`,
    demosTitle: 'Compositions',
    demosLede: 'Three real interactive bilingual examples. They use the published package CSS, not docs-only component styling.',
  },
} as const

function Group({
  title,
  children,
  testId,
}: {
  title: string
  children: ReactNode
  testId?: string | undefined
}) {
  return (
    <div className="ds-p1-group" data-testid={testId}>
      <h3>{title}</h3>
      <div className="ds-p1-blocks">{children}</div>
    </div>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ds-p1-block">
      <p className="ds-p1-block-title">{title}</p>
      <div className="ds-p1-row">{children}</div>
    </div>
  )
}

function keepFocusRingVisible(container: HTMLElement) {
  const active = document.activeElement
  if (!(active instanceof HTMLElement) || !container.contains(active)) return
  const targetBox = active.getBoundingClientRect()
  const containerBox = container.getBoundingClientRect()
  // 2px outline + 2px offset, with one extra pixel for subpixel rounding.
  const ring = 5
  let delta = 0
  if (targetBox.left - ring < containerBox.left) {
    delta = targetBox.left - ring - containerBox.left
  } else if (targetBox.right + ring > containerBox.right) {
    delta = targetBox.right + ring - containerBox.right
  }
  if (delta !== 0) container.scrollLeft += delta
}

function ToolbarDemo({ t, lang }: { t: Copy; lang: Lang }) {
  const [view, setView] = useState('table')
  const [pressed, setPressed] = useState(true)
  const [venue, setVenue] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('')
  const [layout, setLayout] = useState<'split' | 'merged'>('split')
  const [refreshCount, setRefreshCount] = useState(0)
  const [appliedSnapshot, setAppliedSnapshot] = useState<{
    view: string
    venue: string
    today: boolean
    symbol: string
  } | null>(null)
  const scrollFrame = useRef(0)
  const scheduleRingCheck = (container: HTMLElement) => {
    cancelAnimationFrame(scrollFrame.current)
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = requestAnimationFrame(() => keepFocusRingVisible(container))
    })
  }
  const symbols = useMemo<Array<readonly [string, string]>>(
    () => [
      ['aapl', 'AAPL · Apple Inc.'],
      ['msft', 'MSFT · Microsoft Corp.'],
      ['nvda', 'NVDA · NVIDIA Corp.'],
      ['long', lang === 'zh' ? '非常长的标的名称为窄屏验证' : 'A very long symbol name for narrow verification'],
    ],
    [lang],
  )
  const matched = symbols.filter(([, label]) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  )

  const viewLabel =
    view === 'table' ? t.viewTable : view === 'list' ? t.viewList : t.viewBoard
  const venueLabel =
    venue === 'all' ? t.allVenues : venue === 'long' ? t.longText : venue.toUpperCase()
  const symbolLabel = symbols.find(([value]) => value === selected)?.[1] ?? t.symbolAll
  const todayLabel = pressed ? t.todayOn : t.todayOff
  const appliedView = appliedSnapshot
    ? appliedSnapshot.view === 'table'
      ? t.viewTable
      : appliedSnapshot.view === 'list'
        ? t.viewList
        : t.viewBoard
    : ''
  const appliedVenue = appliedSnapshot
    ? appliedSnapshot.venue === 'all'
      ? t.allVenues
      : appliedSnapshot.venue === 'long'
        ? t.longText
        : appliedSnapshot.venue.toUpperCase()
    : ''
  const appliedSymbol = appliedSnapshot
    ? (symbols.find(([value]) => value === appliedSnapshot.symbol)?.[1] ?? t.symbolAll)
    : ''

  return (
    <div className="ds-demo-block" data-testid="p1-compact-toolbar">
      <header className="ds-demo-header">
        <h3>{t.toolbarTitle}</h3>
        <p>{t.toolbarLede}</p>
      </header>
      <div
        className="ds-demo-toolbar-scroll"
        data-testid="p1-toolbar-scroll"
        onFocus={(event) => {
          keepFocusRingVisible(event.currentTarget)
          scheduleRingCheck(event.currentTarget)
        }}
        onKeyUp={(event) => scheduleRingCheck(event.currentTarget)}
      >
        <div className="ds-demo-toolbar" role="toolbar" aria-label={t.toolbarTitle}>
          <ButtonGroup aria-label={lang === 'zh' ? '布局' : 'Layout'}>
            <Button
              variant="outline"
              aria-pressed={layout === 'split'}
              onClick={() => setLayout('split')}
            >
              {t.split}
            </Button>
            <Button
              variant="outline"
              aria-pressed={layout === 'merged'}
              onClick={() => setLayout('merged')}
            >
              {t.merge}
            </Button>
          </ButtonGroup>
          <IconButton
            label={t.refresh}
            variant="ghost"
            onClick={() => setRefreshCount((count) => count + 1)}
          >
            <span aria-hidden="true">↻</span>
          </IconButton>
          <Toggle pressed={pressed} onPressedChange={setPressed} variant="ghost">
            {todayLabel}
          </Toggle>
          <ToggleGroup.Root
            type="single"
            value={view}
            onValueChange={(value) => {
              if (value !== '') setView(value)
            }}
            aria-label={lang === 'zh' ? '视图' : 'View'}
          >
            <ToggleGroup.Item value="table">
              {t.viewTable}
            </ToggleGroup.Item>
            <ToggleGroup.Item value="list">
              {t.viewList}
            </ToggleGroup.Item>
            <ToggleGroup.Item value="board">
              {t.viewBoard}
            </ToggleGroup.Item>
          </ToggleGroup.Root>
          <Combobox.Root
            value={selected}
            onValueChange={setSelected}
            inputValue={query}
            onInputValueChange={setQuery}
          >
            <Combobox.Input aria-label={t.symbol} placeholder={t.symbolPlaceholder} />
            <Combobox.Content>
              {matched.length === 0 ? (
                <div className="x-combobox-empty" role="status">
                  {t.comboboxEmpty}
                </div>
              ) : (
                matched.map(([value, label]) => (
                  <Combobox.Item key={value} value={value}>
                    {label}
                  </Combobox.Item>
                ))
              )}
            </Combobox.Content>
          </Combobox.Root>
          <Select.Root value={venue} onValueChange={setVenue}>
            <Select.Trigger aria-label={t.venue}>
              <Select.Value placeholder={t.allVenues} />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="all" textValue={t.allVenues}>
                {t.allVenues}
              </Select.Item>
              <Select.Item value="nasdaq" textValue="NASDAQ">
                NASDAQ
              </Select.Item>
              <Select.Item value="nyse" textValue="NYSE">
                NYSE
              </Select.Item>
              <Select.Item value="long" textValue={t.longText}>
                {t.longText}
              </Select.Item>
            </Select.Content>
          </Select.Root>
          <Button
            variant="primary"
            onClick={() =>
              setAppliedSnapshot({ view, venue, today: pressed, symbol: selected })
            }
          >
            {t.apply}
          </Button>
        </div>
      </div>
      <p className="ds-demo-status" role="status" data-testid="p1-toolbar-status">
        <span>{`${viewLabel} · ${venueLabel} · ${todayLabel} · ${symbolLabel}`}</span>
        <span data-testid="p1-toolbar-applied">
          {appliedSnapshot
            ? t.appliedSnapshot(
                appliedView,
                appliedVenue,
                appliedSnapshot.today ? t.todayOn : t.todayOff,
                appliedSymbol,
              )
            : t.notApplied}
        </span>
        <span>
          {layout === 'split' ? t.layoutSplit : t.layoutMerged} · {t.refreshed(refreshCount)}
        </span>
      </p>
    </div>
  )
}

function SettingsDemo({ t, lang }: { t: Copy; lang: Lang }) {
  const defaults = {
    name: 'Momentum',
    notes: '',
    quantity: '120' as number | string,
    alerts: true,
    compact: false,
    mode: 'limit',
    refresh: true,
  }
  const [name, setName] = useState(defaults.name)
  const [notes, setNotes] = useState(defaults.notes)
  const [quantity, setQuantity] = useState<number | string>(defaults.quantity)
  const [alerts, setAlerts] = useState(defaults.alerts)
  const [compact, setCompact] = useState(defaults.compact)
  const [mode, setMode] = useState(defaults.mode)
  const [refresh, setRefresh] = useState(defaults.refresh)
  const [saved, setSaved] = useState(false)
  const [attempted, setAttempted] = useState(false)

  const quantityNumber = Number(quantity)
  const invalidName = attempted && name.trim() === ''
  const invalidQuantity =
    attempted &&
    (!Number.isFinite(quantityNumber) ||
      quantityNumber < 1 ||
      quantityNumber > 1000 ||
      Math.abs(quantityNumber * 2 - Math.round(quantityNumber * 2)) > 1e-9)

  const markDirty = () => setSaved(false)
  const updateName = (value: string) => {
    setName(value)
    markDirty()
  }
  const updateNotes = (value: string) => {
    setNotes(value)
    markDirty()
  }
  const updateQuantity = (value: number | string) => {
    setQuantity(value)
    markDirty()
  }
  const reset = () => {
    setName(defaults.name)
    setNotes(defaults.notes)
    setQuantity(defaults.quantity)
    setAlerts(defaults.alerts)
    setCompact(defaults.compact)
    setMode(defaults.mode)
    setRefresh(defaults.refresh)
    setSaved(false)
    setAttempted(false)
  }

  return (
    <div className="ds-demo-block" data-testid="p1-settings-panel">
      <header className="ds-demo-header">
        <h3>{t.settingsTitle}</h3>
        <p>{t.settingsLede}</p>
      </header>
      <form
        className="ds-settings-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          setAttempted(true)
          if (name.trim() === '' || invalidQuantity || !Number.isFinite(quantityNumber)) {
            setSaved(false)
            return
          }
          const validQuantity =
            quantityNumber >= 1 &&
            quantityNumber <= 1000 &&
            Math.abs(quantityNumber * 2 - Math.round(quantityNumber * 2)) <= 1e-9
          if (!validQuantity) {
            setSaved(false)
            return
          }
          setSaved(true)
        }}
        onReset={reset}
      >
        <div className="ds-settings-column">
          <Field.Root required invalid={invalidName} hasError>
            <Field.Label>{t.displayName}</Field.Label>
            <Input
              name="display-name"
              value={name}
              onChange={(event) => updateName(event.target.value)}
              aria-invalid={invalidName ? true : undefined}
            />
            {invalidName ? <Field.Error>{t.nameRequired}</Field.Error> : <Field.Description>{t.displayNameHelp}</Field.Description>}
          </Field.Root>
          <Field.Root>
            <Field.Label>{t.notes}</Field.Label>
            <Textarea
              name="notes"
              rows={3}
              value={notes}
              placeholder={t.notesPlaceholder}
              onChange={(event) => updateNotes(event.target.value)}
            />
          </Field.Root>
          <Field.Root invalid={invalidQuantity} hasError>
            <Field.Label>{t.quantity}</Field.Label>
            <NumberField
              name="quantity"
              min={1}
              max={1000}
              step={0.5}
              value={quantity}
              onChange={(event) => updateQuantity(event.target.value)}
              aria-invalid={invalidQuantity ? true : undefined}
            />
            {invalidQuantity ? <Field.Error>{t.quantityError}</Field.Error> : <Field.Description>{t.quantityHelp}</Field.Description>}
          </Field.Root>
        </div>
        <div className="ds-settings-column">
          <Field.Root>
            <Field.Label>{t.readonlyValue}</Field.Label>
            <Input readOnly defaultValue={t.longText} />
            <Field.Description>{t.readonlyHelp}</Field.Description>
          </Field.Root>
          <Field.Root disabled>
            <Field.Label>{t.disabledValue}</Field.Label>
            <Input disabled defaultValue={lang === 'zh' ? '不可编辑' : 'Not editable'} />
          </Field.Root>
          <div className="ds-settings-choice">
            <label className="ds-check-row">
              <Checkbox
                aria-label={t.alerts}
                checked={alerts}
                onCheckedChange={(value) => {
                  setAlerts(value === true)
                  markDirty()
                }}
              />
              <span>{t.alerts}</span>
            </label>
            <label className="ds-check-row">
              <Checkbox
                aria-label={t.compactRows}
                checked={compact}
                onCheckedChange={(value) => {
                  setCompact(value === true)
                  markDirty()
                }}
              />
              <span>{t.compactRows}</span>
            </label>
            <label className="ds-check-row">
              <Switch
                aria-label={t.autoRefresh}
                checked={refresh}
                onCheckedChange={(value) => {
                  setRefresh(value)
                  markDirty()
                }}
              />
              <span>{t.autoRefresh}</span>
            </label>
          </div>
          <Field.Root group>
            <Field.Label>{t.orderType}</Field.Label>
            <RadioGroup
              value={mode}
              onValueChange={(value) => {
                setMode(value)
                markDirty()
              }}
              aria-label={t.orderType}
            >
              <Radio value="market">{t.market}</Radio>
              <Radio value="limit">{t.limit}</Radio>
              <Radio value="stop">{t.stop}</Radio>
            </RadioGroup>
          </Field.Root>
          <div className="ds-demo-actions">
            <Button type="submit" variant="primary">
              {t.save}
            </Button>
            <Button type="reset" variant="ghost">
              {t.reset}
            </Button>
            {saved ? (
              <span className="ds-demo-status" role="status" data-testid="p1-settings-saved">
                {t.saved}
              </span>
            ) : null}
          </div>
        </div>
      </form>
    </div>
  )
}

function TimeFilterDemo({ t, lang }: { t: Copy; lang: Lang }) {
  const [start, setStart] = useState<XDate | null>('2026-03-01')
  const [end, setEnd] = useState<XDate | null>('2026-03-05')
  const [month, setMonth] = useState<XDate>('2026-03-01')
  const [zone, setZone] = useState('shanghai')
  const rangeInvalid = start !== null && end !== null && start > end

  return (
    <div className="ds-demo-block" data-testid="p1-time-filter">
      <header className="ds-demo-header">
        <h3>{t.timeTitle}</h3>
        <p>{t.timeLede}</p>
      </header>
      <div className="ds-time-layout">
        <div className="ds-time-controls">
          <Field.Root invalid={rangeInvalid} hasError>
            <Field.Label>{t.startDate}</Field.Label>
            <DatePicker.Root
              value={start}
              onValueChange={setStart}
              invalid={rangeInvalid}
              today="2026-03-05"
            >
              <DatePicker.Input aria-label={t.startDate} />
              <DatePicker.Trigger />
              <DatePicker.Content />
            </DatePicker.Root>
            {rangeInvalid ? (
              <Field.Error className="x-field-error-assistive">
                {t.rangeInvalid}
              </Field.Error>
            ) : null}
          </Field.Root>
          <Field.Root invalid={rangeInvalid} hasError>
            <Field.Label>{t.endDate}</Field.Label>
            <DatePicker.Root
              value={end}
              onValueChange={setEnd}
              invalid={rangeInvalid}
              today="2026-03-05"
            >
              <DatePicker.Input aria-label={t.endDate} />
              <DatePicker.Trigger />
              <DatePicker.Content />
            </DatePicker.Root>
            {rangeInvalid ? (
              <Field.Error>
                <span data-testid="p1-range-error">{t.rangeInvalid}</span>
              </Field.Error>
            ) : (
              <Field.Description>{t.dateHelp}</Field.Description>
            )}
          </Field.Root>
          <Field.Root>
            <Field.Label>{t.timezone}</Field.Label>
            <Select.Root value={zone} onValueChange={setZone}>
              <Select.Trigger aria-label={t.timezone}>
                <Select.Value placeholder={t.timezone} />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value="shanghai" textValue={t.timezoneLong}>
                  {t.timezoneLong}
                </Select.Item>
                <Select.Item value="newyork" textValue="America/New_York">
                  America/New_York
                </Select.Item>
                <Select.Item value="utc" textValue="UTC">
                  UTC
                </Select.Item>
              </Select.Content>
            </Select.Root>
          </Field.Root>
          <p className="ds-demo-status" role="status" data-testid="p1-date-range">
            {t.dateRange(start ?? '', end ?? '')}
          </p>
        </div>
        <div className="ds-time-calendar">
          <p className="ds-p1-block-title">{t.calendar}</p>
          <Calendar.Root
            value={end}
            month={month}
            onMonthChange={setMonth}
            onValueChange={setEnd}
            today="2026-03-05"
            isDateDisabled={(date) => date === '2026-03-12' || date === '2026-03-13'}
          >
            <Calendar.Header />
            <Calendar.Grid aria-label={t.calendar} />
          </Calendar.Root>
        </div>
      </div>
    </div>
  )
}

export function P1FormsShowcase({ lang }: { lang: Lang }) {
  const t = copy[lang]

  return (
    <LocaleProvider locale={lang === 'zh' ? 'zh-CN' : 'en-US'}>
      <section className="ds-showcase-section" id="p1-components" aria-labelledby="p1-components-title">
        <header className="ds-showcase-section-header">
          <h2 id="p1-components-title">{t.matrixTitle}</h2>
          <p>{t.matrixLede}</p>
        </header>
        <div className="ds-p1-matrix" data-testid="p1-component-matrix">
          <Group title={t.actions} testId="p1-group-actions">
            <Block title="Button">
              <div className="ds-p1-stack">
                <div className="ds-p1-row">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                </div>
                <div className="ds-p1-row">
                  <Button size="xs">XS</Button>
                  <Button size="sm">SM</Button>
                  <Button size="md">MD</Button>
                  <Button size="lg">LG</Button>
                  <Button loading>{lang === 'zh' ? '保存中' : 'Saving'}</Button>
                  <Button disabled>{lang === 'zh' ? '禁用' : 'Disabled'}</Button>
                </div>
              </div>
            </Block>
            <Block title="IconButton">
              <div className="ds-p1-stack">
                <div className="ds-p1-row">
                  {(['primary', 'secondary', 'outline', 'ghost', 'danger'] as const).map((variant) => (
                    <IconButton key={variant} label={`${t.refresh} ${variant}`} variant={variant}>
                      <span aria-hidden="true">↻</span>
                    </IconButton>
                  ))}
                </div>
                <div className="ds-p1-row">
                  {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
                    <IconButton key={size} label={`${t.refresh} ${size}`} size={size}>
                      <span aria-hidden="true">↻</span>
                    </IconButton>
                  ))}
                </div>
                <div className="ds-p1-row">
                  <IconButton label={`${t.refresh} loading`} loading>
                    <span aria-hidden="true">↻</span>
                  </IconButton>
                  <IconButton label={`${t.refresh} disabled`} disabled>
                    <span aria-hidden="true">↻</span>
                  </IconButton>
                </div>
              </div>
            </Block>
            <Block title="ButtonGroup">
              <ButtonGroup aria-label={lang === 'zh' ? '水平组' : 'Horizontal group'}>
                <Button variant="outline">{t.split}</Button>
                <Button variant="outline">{t.merge}</Button>
                <Button variant="outline" aria-label={t.refresh}>
                  <span aria-hidden="true">↻</span>
                </Button>
              </ButtonGroup>
              <ButtonGroup orientation="vertical" aria-label={lang === 'zh' ? '垂直组' : 'Vertical group'}>
                <Button variant="outline">{t.split}</Button>
                <Button variant="outline">{t.merge}</Button>
              </ButtonGroup>
            </Block>
            <Block title="Toggle">
              <div className="ds-p1-stack">
                <div className="ds-p1-row">
                  {(['primary', 'secondary', 'outline', 'ghost', 'danger'] as const).map((variant) => (
                    <Toggle key={variant} variant={variant} defaultPressed>
                      {variant}
                    </Toggle>
                  ))}
                  <Toggle>{lang === 'zh' ? '未按下' : 'Unpressed'}</Toggle>
                </div>
                <div className="ds-p1-row">
                  {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
                    <Toggle key={size} size={size} defaultPressed>
                      {size.toUpperCase()}
                    </Toggle>
                  ))}
                </div>
                <div className="ds-p1-row">
                  <Toggle defaultPressed disabled>
                    {lang === 'zh' ? '禁用按下' : 'Disabled pressed'}
                  </Toggle>
                  <Toggle disabled>{lang === 'zh' ? '禁用未按下' : 'Disabled unpressed'}</Toggle>
                </div>
              </div>
            </Block>
            <Block title="ToggleGroup">
              <div className="ds-p1-stack">
                <ToggleGroup.Root type="single" defaultValue="table" aria-label={t.viewTable}>
                  <ToggleGroup.Item value="table">{t.viewTable}</ToggleGroup.Item>
                  <ToggleGroup.Item value="list">{t.viewList}</ToggleGroup.Item>
                  <ToggleGroup.Item value="board">{t.viewBoard}</ToggleGroup.Item>
                </ToggleGroup.Root>
                <ToggleGroup.Root
                  type="single"
                  defaultValue="a"
                  orientation="vertical"
                  aria-label={`${t.viewTable} vertical`}
                >
                  <ToggleGroup.Item value="a">{t.viewTable}</ToggleGroup.Item>
                  <ToggleGroup.Item value="b">{t.viewList}</ToggleGroup.Item>
                </ToggleGroup.Root>
                <ToggleGroup.Root type="multiple" defaultValue={['alerts']} aria-label={t.alerts}>
                  <ToggleGroup.Item value="alerts">{t.alerts}</ToggleGroup.Item>
                  <ToggleGroup.Item value="rows">{t.compactRows}</ToggleGroup.Item>
                </ToggleGroup.Root>
                <div className="ds-p1-scroll-x">
                  <ToggleGroup.Root
                    type="single"
                    defaultValue="one"
                    orientation="vertical"
                    aria-label={`${t.viewTable} variants`}
                  >
                    {(['primary', 'secondary', 'outline', 'ghost', 'danger'] as const).map((variant) => (
                      <ToggleGroup.Item key={variant} value={variant} variant={variant}>
                        {variant}
                      </ToggleGroup.Item>
                    ))}
                  </ToggleGroup.Root>
                </div>
                <div className="ds-p1-scroll-x">
                  <ToggleGroup.Root
                    type="single"
                    defaultValue="md"
                    orientation="vertical"
                    aria-label={`${t.viewTable} sizes`}
                  >
                    {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
                      <ToggleGroup.Item key={size} value={size} size={size}>
                        {size.toUpperCase()}
                      </ToggleGroup.Item>
                    ))}
                  </ToggleGroup.Root>
                </div>
              </div>
            </Block>
          </Group>

          <Group title={t.inputs} testId="p1-group-inputs">
            <Block title="Input">
              <Input aria-label={lang === 'zh' ? '默认输入' : 'Default input'} placeholder={lang === 'zh' ? '占位符' : 'Placeholder'} />
              <Input aria-label={lang === 'zh' ? '已填写' : 'Filled'} defaultValue="AAPL" />
              <Input aria-label={lang === 'zh' ? '只读' : 'Read-only'} readOnly defaultValue={t.longText} />
              <Input aria-label={lang === 'zh' ? '禁用' : 'Disabled'} disabled defaultValue={t.longText} />
              <Input aria-label={lang === 'zh' ? '错误' : 'Invalid'} aria-invalid="true" defaultValue="0" />
            </Block>
            <Block title="InputGroup">
              <InputGroup.Root>
                <InputGroup.Prefix>$</InputGroup.Prefix>
                <Input aria-label={lang === 'zh' ? '金额' : 'Amount'} defaultValue="128.50" />
                <InputGroup.Suffix>USD</InputGroup.Suffix>
              </InputGroup.Root>
              <InputGroup.Root>
                <Input aria-label={lang === 'zh' ? '带操作' : 'With action'} defaultValue="AAPL" />
                <InputGroup.Action>
                  <IconButton
                    data-testid="p1-input-group-action"
                    label={t.clear}
                    size="sm"
                    variant="ghost"
                  >
                    <span aria-hidden="true">×</span>
                  </IconButton>
                </InputGroup.Action>
              </InputGroup.Root>
              <InputGroup.Root>
                <InputGroup.Addon>@</InputGroup.Addon>
                <Input aria-label={lang === 'zh' ? '禁用组' : 'Disabled group'} disabled defaultValue="locked" />
              </InputGroup.Root>
              <InputGroup.Root>
                <Input aria-label={lang === 'zh' ? '错误组' : 'Invalid group'} aria-invalid="true" defaultValue="0" />
              </InputGroup.Root>
            </Block>
            <Block title="Field">
              <Field.Root required>
                <Field.Label>{t.displayName}</Field.Label>
                <Input defaultValue="Momentum" />
                <Field.Description>{t.displayNameHelp}</Field.Description>
              </Field.Root>
              <Field.Root invalid hasError>
                <Field.Label>{t.quantity}</Field.Label>
                <Input aria-invalid="true" defaultValue="0" />
                <Field.Error>{t.nameRequired}</Field.Error>
              </Field.Root>
              <Field.Root disabled>
                <Field.Label>{t.disabledValue}</Field.Label>
                <Input disabled defaultValue="—" />
              </Field.Root>
              <Field.Root required>
                <Field.Label>{lang === 'zh' ? '外层必填' : 'Outer required'}</Field.Label>
                <Input aria-label={lang === 'zh' ? '外层必填' : 'Outer required'} defaultValue="outer" />
                <Field.Root>
                  <Field.Label>{lang === 'zh' ? '内层可选' : 'Inner optional'}</Field.Label>
                  <Input aria-label={lang === 'zh' ? '内层可选' : 'Inner optional'} defaultValue="inner" />
                </Field.Root>
                <Field.Root>
                  <div>
                    <Field.Label>{lang === 'zh' ? '包装可选' : 'Wrapped optional'}</Field.Label>
                  </div>
                  <Input aria-label={lang === 'zh' ? '包装可选' : 'Wrapped optional'} defaultValue="wrapped" />
                </Field.Root>
              </Field.Root>
            </Block>
            <Block title="Textarea">
              <Textarea aria-label={t.notes} rows={2} placeholder={t.notesPlaceholder} />
              <Textarea aria-label={lang === 'zh' ? '错误文本域' : 'Invalid textarea'} aria-invalid="true" rows={2} defaultValue="0" />
              <Textarea aria-label={lang === 'zh' ? '只读文本域' : 'Read-only textarea'} readOnly rows={2} defaultValue={t.longText} />
              <Textarea aria-label={lang === 'zh' ? '禁用文本域' : 'Disabled textarea'} disabled rows={2} defaultValue={t.longText} />
            </Block>
            <Block title="NumberField">
              <NumberField aria-label={lang === 'zh' ? '默认数字' : 'Default number'} defaultValue={128.5} step={0.5} />
              <NumberField aria-label={lang === 'zh' ? '负数' : 'Negative'} defaultValue={-42} min={-100} max={100} />
              <NumberField aria-label={lang === 'zh' ? '只读数字' : 'Read-only number'} readOnly defaultValue={1000} />
              <NumberField aria-label={lang === 'zh' ? '禁用数字' : 'Disabled number'} disabled defaultValue={0} />
              <NumberField aria-label={lang === 'zh' ? '错误数字' : 'Invalid number'} aria-invalid="true" defaultValue={0} />
            </Block>
          </Group>

          <Group title={t.selection} testId="p1-group-selection">
            <Block title="Checkbox">
              <Checkbox aria-label={lang === 'zh' ? '未选中' : 'Unchecked'} />
              <Checkbox aria-label={lang === 'zh' ? '已选中' : 'Checked'} defaultChecked />
              <Checkbox aria-label={lang === 'zh' ? '混合' : 'Indeterminate'} defaultChecked="indeterminate" />
              <Checkbox aria-label={lang === 'zh' ? '禁用选中' : 'Disabled checked'} defaultChecked disabled />
              <Checkbox aria-label={lang === 'zh' ? '错误' : 'Invalid'} aria-invalid="true" />
            </Block>
            <Block title="RadioGroup">
              <RadioGroup defaultValue="limit" aria-label={t.orderType}>
                <Radio value="market">{t.market}</Radio>
                <Radio value="limit">{t.limit}</Radio>
                <Radio value="stop">{t.stop}</Radio>
              </RadioGroup>
              <RadioGroup orientation="vertical" defaultValue="market" aria-label={t.orderType}>
                <Radio value="market">{t.market}</Radio>
                <Radio value="limit">{t.limit}</Radio>
              </RadioGroup>
              <RadioGroup defaultValue="market" disabled aria-label={t.disabledValue}>
                <Radio value="market">{t.market}</Radio>
                <Radio value="limit">{t.limit}</Radio>
              </RadioGroup>
            </Block>
            <Block title="Switch">
              <Switch aria-label={lang === 'zh' ? '关闭' : 'Off'} />
              <Switch aria-label={lang === 'zh' ? '开启' : 'On'} defaultChecked />
              <Switch aria-label={lang === 'zh' ? '禁用开关（开）' : 'Disabled switch on'} defaultChecked disabled />
              <Switch aria-label={lang === 'zh' ? '禁用开关（关）' : 'Disabled switch off'} disabled />
              <Switch aria-label={lang === 'zh' ? '错误' : 'Invalid'} aria-invalid="true" />
              <div className="ds-p1-row" dir="rtl" data-testid="p1-switch-rtl">
                <Switch aria-label={lang === 'zh' ? 'RTL 开启' : 'RTL on'} defaultChecked />
                <Switch aria-label={lang === 'zh' ? 'RTL 关闭' : 'RTL off'} />
              </div>
            </Block>
            <Block title="Select">
              <Select.Root defaultValue="nasdaq">
                <Select.Trigger aria-label={t.venue}>
                  <Select.Value placeholder={t.allVenues} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="nasdaq" textValue="NASDAQ">NASDAQ</Select.Item>
                  <Select.Item value="nyse" textValue="NYSE">NYSE</Select.Item>
                  <Select.Item value="long" textValue={t.longText}>{t.longText}</Select.Item>
                </Select.Content>
              </Select.Root>
              <Select.Root disabled>
                <Select.Trigger aria-label={t.disabledValue}>
                  <Select.Value placeholder={t.disabledValue} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="none">—</Select.Item>
                </Select.Content>
              </Select.Root>
              <Select.Root defaultValue="long">
                <Select.Trigger aria-invalid="true" aria-label={lang === 'zh' ? '错误选择' : 'Invalid select'}>
                  <Select.Value placeholder={t.venue} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="long" textValue={t.longText}>{t.longText}</Select.Item>
                </Select.Content>
              </Select.Root>
            </Block>
            <Block title="NativeSelect">
              <NativeSelect aria-label={t.venue} defaultValue="">
                <option value="">{t.allVenues}</option>
                <option value="nasdaq">NASDAQ</option>
                <option value="nyse">NYSE</option>
              </NativeSelect>
              <NativeSelect aria-label={t.venue} defaultValue="nasdaq">
                <option value="nasdaq">NASDAQ</option>
                <option value="nyse">NYSE</option>
              </NativeSelect>
              <NativeSelect aria-label={t.disabledValue} disabled defaultValue="nasdaq">
                <option value="nasdaq">NASDAQ</option>
              </NativeSelect>
              <NativeSelect aria-label={lang === 'zh' ? '错误原生选择' : 'Invalid native select'} aria-invalid="true" defaultValue="">
                <option value="">{t.allVenues}</option>
              </NativeSelect>
            </Block>
            <Block title="Combobox">
              <Combobox.Root defaultValue="aapl">
                <Combobox.Input aria-label={t.symbol} placeholder={t.symbolPlaceholder} />
                <Combobox.Content>
                  <Combobox.Item value="aapl">AAPL · Apple Inc.</Combobox.Item>
                  <Combobox.Item value="msft">MSFT · Microsoft Corp.</Combobox.Item>
                  <Combobox.Item value="nvda">NVDA · NVIDIA Corp.</Combobox.Item>
                </Combobox.Content>
              </Combobox.Root>
              <Combobox.Root defaultValue="nvda" defaultInputValue="NVIDIA">
                <Combobox.Input aria-label={`${t.symbol} selected`} placeholder={t.symbolPlaceholder} />
                <Combobox.Content>
                  <Combobox.Item value="nvda">NVIDIA</Combobox.Item>
                </Combobox.Content>
              </Combobox.Root>
              <Combobox.Root disabled>
                <Combobox.Input
                  aria-label={`${t.symbol} disabled`}
                  disabled
                  placeholder={lang === 'zh' ? '禁用' : 'Disabled'}
                />
              </Combobox.Root>
              <Combobox.Root defaultInputValue="0">
                <Combobox.Input
                  aria-label={`${t.symbol} invalid`}
                  aria-invalid="true"
                />
              </Combobox.Root>
            </Block>
            <Block title="Calendar">
              <Calendar.Root
                defaultValue="2026-03-05"
                defaultMonth="2026-03-01"
                today="2026-03-05"
                isDateDisabled={(date) => date === '2026-03-12' || date === '2026-03-13'}
              >
                <Calendar.Header />
                <Calendar.Grid />
              </Calendar.Root>
            </Block>
            <Block title="DatePicker">
              <Field.Root>
                <Field.Label>{t.startDate}</Field.Label>
                <DatePicker.Root defaultValue="2026-03-05" today="2026-03-05">
                  <DatePicker.Input aria-label={t.startDate} />
                  <DatePicker.Trigger>{null}</DatePicker.Trigger>
                  <DatePicker.Content />
                  <DatePicker.Clear>{null}</DatePicker.Clear>
                </DatePicker.Root>
                <Field.Description>{t.longText}</Field.Description>
              </Field.Root>
              <Field.Root invalid hasError>
                <Field.Label>{lang === 'zh' ? '错误日期' : 'Invalid date'}</Field.Label>
                <DatePicker.Root invalid today="2026-03-05">
                  <DatePicker.Input aria-label={lang === 'zh' ? '错误日期' : 'Invalid date'} />
                  <DatePicker.Trigger />
                  <DatePicker.Content />
                </DatePicker.Root>
                <Field.Error>{t.invalidDate}</Field.Error>
              </Field.Root>
              <Field.Root disabled>
                <Field.Label>{t.disabledValue}</Field.Label>
                <DatePicker.Root disabled defaultValue="2026-03-05" today="2026-03-05">
                  <DatePicker.Input aria-label={t.disabledValue} />
                  <DatePicker.Trigger />
                </DatePicker.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.readonlyValue}</Field.Label>
                <DatePicker.Root readOnly defaultValue="2026-03-05" today="2026-03-05">
                  <DatePicker.Input aria-label={t.readonlyValue} />
                  <DatePicker.Trigger />
                </DatePicker.Root>
              </Field.Root>
            </Block>
          </Group>
        </div>
      </section>

      <section className="ds-showcase-section" id="compositions" aria-labelledby="compositions-title">
        <header className="ds-showcase-section-header">
          <h2 id="compositions-title">{t.demosTitle}</h2>
          <p>{t.demosLede}</p>
        </header>
        <div className="ds-compositions" data-testid="p1-composition-demos">
          <ToolbarDemo t={t} lang={lang} />
          <SettingsDemo t={t} lang={lang} />
          <TimeFilterDemo t={t} lang={lang} />
        </div>
      </section>
    </LocaleProvider>
  )
}
