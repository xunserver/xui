import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  Accordion,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Collapsible,
  DescriptionList,
  DropdownMenu,
  IconButton,
  Input,
  Kbd,
  Pagination,
  Panel,
  Resizable,
  Table,
  Tabs,
  Toolbar,
} from '@xunserver/xui'
import type { Lang } from '../router'
import { ui } from '../i18n'
import './P3WorkbenchShowcase.css'

const PAGE_SIZE = 10

type StrategyStatus = 'running' | 'draft' | 'failed' | 'archived'

interface StrategyRow {
  id: string
  longId?: string
  name: string
  status: StrategyStatus
  quantity: number
  price: number | null
  amount: number | null
  updated: string
}

const copy = {
  zh: {
    eyebrow: 'XUI 2.0 · P3',
    title: '三栏桌面工作台',
    lede: '场景 A：顶部面包屑与操作、左侧分组导航、中间 Tabs + Toolbar + Table + Pagination、右侧详情；三栏由真实 Resizable 组成。',
    workspace: '工作区',
    strategies: '策略',
    allStrategies: '全部策略',
    refresh: '刷新',
    create: '新建策略',
    themeToggle: '主题',
    colon: '：',
    themeDark: '深色',
    themeLight: '浅色',
    densityToggle: '密度',
    densityCompact: '紧凑',
    densityDefault: '默认',
    densityComfortable: '舒适',
    sidebar: '工作区导航',
    views: '视图',
    team: '团队',
    all: '全部策略',
    running: '运行中',
    archived: '已归档',
    filter: '筛选',
    activeOnly: '仅显示运行中',
    account: '林晓',
    accountRole: '量化研究',
    navCountLabel: '策略数量',
    resizeNav: '调整导航栏宽度',
    resizeDetail: '调整详情栏宽度',
    workspaceTitle: '策略列表',
    tabsLabel: '策略视图',
    tabAll: '全部',
    tabRunning: '运行中',
    tabArchived: '已归档',
    toolbarLabel: '策略工具栏',
    filterMenu: '筛选',
    filterStatus: '按状态筛选',
    showPrice: '显示价格',
    more: '更多',
    duplicate: '复制策略',
    archive: '归档策略',
    view: '视图',
    copyId: '复制 ID',
    export: '导出',
    docs: '文档',
    columns: {
      name: '名称',
      id: 'ID',
      status: '状态',
      quantity: '数量',
      price: '价格',
      amount: '金额',
      updated: '更新时间',
      actions: '操作',
    },
    status: {
      running: '运行中',
      draft: '草稿',
      failed: '失败',
      archived: '已归档',
    },
    viewAction: '查看详情',
    caption: '策略列表；选择名称可在右侧更新详情。',
    empty: '当前视图没有策略。',
    footerSummary: (first: number, last: number, total: number) => `显示第 ${first}–${last} 条，共 ${total} 条`,
    pageLabel: '策略分页',
    previous: '上一页',
    next: '下一页',
    detail: '详情',
    detailLede: '选中行的完整信息；高级信息保留已输入内容。',
    detailName: '名称',
    detailId: '策略 ID',
    detailStatus: '状态',
    detailQuantity: '持仓数量',
    detailPrice: '价格',
    detailAmount: '金额',
    detailUpdated: '更新时间',
    advanced: '高级信息',
    notes: '备注',
    notesValue: '等待交易所确认后继续执行下一组参数。',
    copyAction: '复制 ID',
    logs: '查看日志',
    copied: '已复制 {{id}}',
    archiveAction: '已归档 {{id}}',
    duplicated: '已复制策略 {{id}}',
    copySuffix: '（副本）',
    refreshed: '列表已刷新',
    created: '已创建草稿',
    logOpened: '已打开 {{id}} 的日志',
    shortcuts: '快捷键',
    shortcutSearch: '搜索',
    shortcutSave: '保存',
    shortcutClose: '关闭',
    selected: '已选择',
  },
  en: {
    eyebrow: 'XUI 2.0 · P3',
    title: 'Three-column desktop workbench',
    lede: 'Scene A: top breadcrumb and actions, grouped navigation on the left, Tabs + Toolbar + Table + Pagination in the center, and details on the right; all three columns use the real Resizable.',
    workspace: 'Workspace',
    strategies: 'Strategies',
    allStrategies: 'All strategies',
    refresh: 'Refresh',
    create: 'New strategy',
    themeToggle: 'Theme',
    colon: ': ',
    themeDark: 'Dark',
    themeLight: 'Light',
    densityToggle: 'Density',
    densityCompact: 'Compact',
    densityDefault: 'Default',
    densityComfortable: 'Comfortable',
    sidebar: 'Workspace navigation',
    views: 'Views',
    team: 'Team',
    all: 'All strategies',
    running: 'Running',
    archived: 'Archived',
    filter: 'Filters',
    activeOnly: 'Running only',
    account: 'Alex Chen',
    accountRole: 'Quant research',
    navCountLabel: 'Strategy count',
    resizeNav: 'Resize navigation column',
    resizeDetail: 'Resize detail column',
    workspaceTitle: 'Strategies',
    tabsLabel: 'Strategy views',
    tabAll: 'All',
    tabRunning: 'Running',
    tabArchived: 'Archived',
    toolbarLabel: 'Strategy toolbar',
    filterMenu: 'Filters',
    filterStatus: 'Filter by status',
    showPrice: 'Show price',
    more: 'More',
    duplicate: 'Duplicate strategy',
    archive: 'Archive strategy',
    view: 'View',
    copyId: 'Copy ID',
    export: 'Export',
    docs: 'Docs',
    columns: {
      name: 'Name',
      id: 'ID',
      status: 'Status',
      quantity: 'Qty',
      price: 'Price',
      amount: 'Amount',
      updated: 'Updated',
      actions: 'Actions',
    },
    status: {
      running: 'Running',
      draft: 'Draft',
      failed: 'Failed',
      archived: 'Archived',
    },
    viewAction: 'View details',
    caption: 'Strategy list; choosing a name updates the right-hand details.',
    empty: 'No strategies in this view.',
    footerSummary: (first: number, last: number, total: number) => `Showing ${first}–${last} of ${total}`,
    pageLabel: 'Strategy pagination',
    previous: 'Previous page',
    next: 'Next page',
    detail: 'Details',
    detailLede: 'Full information for the selected row; advanced inputs keep their values.',
    detailName: 'Name',
    detailId: 'Strategy ID',
    detailStatus: 'Status',
    detailQuantity: 'Position size',
    detailPrice: 'Price',
    detailAmount: 'Amount',
    detailUpdated: 'Updated',
    advanced: 'Advanced information',
    notes: 'Notes',
    notesValue: 'Continue with the next parameter set after exchange confirmation.',
    copyAction: 'Copy ID',
    logs: 'View log',
    copied: 'Copied {{id}}',
    archiveAction: 'Archived {{id}}',
    duplicated: 'Duplicated strategy {{id}}',
    copySuffix: ' (copy)',
    refreshed: 'List refreshed',
    created: 'Draft created',
    logOpened: 'Opened the log for {{id}}',
    shortcuts: 'Shortcuts',
    shortcutSearch: 'search',
    shortcutSave: 'save',
    shortcutClose: 'close',
    selected: 'Selected',
  },
} as const

const statusTone = {
  running: 'primary',
  draft: 'neutral',
  failed: 'danger',
  archived: 'neutral',
} as const

function statusCopy(lang: Lang, status: StrategyStatus): string {
  return copy[lang].status[status]
}

function formatAmount(value: number | null): string {
  if (value === null) return '—'
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatQuantity(value: number): string {
  return value.toLocaleString('en-US')
}

function formatPrice(value: number | null): string {
  if (value === null) return '—'
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function rowsFor(lang: Lang): StrategyRow[] {
  const base: StrategyRow[] = [
    {
      id: 'STR-001',
      longId: 'STR-001-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E',
      name: 'Mean Reversion',
      status: 'running',
      quantity: 120,
      price: 12.34,
      amount: 1480.8,
      updated: '09:42',
    },
    {
      id: 'STR-002',
      name: lang === 'zh' ? '动量策略（亚太时段）' : 'Momentum (Asia session)',
      status: 'draft',
      quantity: 0,
      price: null,
      amount: null,
      updated: '09:18',
    },
    {
      id: 'STR-003',
      name: 'Spread Monitor',
      status: 'failed',
      quantity: 30,
      price: 105.2,
      amount: 3156,
      updated: '08:57',
    },
  ]
  const names =
    lang === 'zh'
      ? ['波动率套利', '跨期价差', '开盘区间', '订单流', '配对交易', '趋势跟随', '反转捕捉']
      : ['Volatility Arb', 'Calendar Spread', 'Opening Range', 'Order Flow', 'Pairs Trade', 'Trend Follow', 'Reversal Capture']
  for (let index = base.length; index < 53; index += 1) {
    const status: StrategyStatus = index % 11 === 0 ? 'archived' : index % 5 === 0 ? 'failed' : index % 3 === 0 ? 'draft' : 'running'
    base.push({
      id: `STR-${String(index + 1).padStart(3, '0')}`,
      name: `${names[index % names.length]} ${String(index + 1)}`,
      status,
      quantity: (index * 13) % 240,
      price: index % 9 === 0 ? null : 8 + ((index * 317) % 24000) / 100,
      amount: index % 7 === 0 ? null : 800 + index * 37.25,
      updated: `${String(8 + (index % 3)).padStart(2, '0')}:${String((index * 7) % 60).padStart(2, '0')}`,
    })
  }
  return base
}

function RefreshIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path d="M11.5 5.5A4.8 4.8 0 1 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 2.5v3.2H8.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path d="M7 2.5v9M2.5 7h9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function ViewIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path d="M1.6 7s2-3.6 5.4-3.6S12.4 7 12.4 7 10.4 10.6 7 10.6 1.6 7 1.6 7Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="7" cy="7" r="1.7" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function Chrome({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className ?? 'p3w-chrome'}>{children}</div>
}

export function P3WorkbenchShowcase({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const strings = ui(lang)
  const sourceRows = useMemo(() => rowsFor(lang), [lang])
  const [rows, setRows] = useState<StrategyRow[]>(sourceRows)
  useEffect(() => setRows(sourceRows), [sourceRows])
  const [tab, setTab] = useState<'all' | 'running' | 'archived'>('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState('STR-001')
  const [status, setStatus] = useState('')
  const [activeOnly, setActiveOnly] = useState(false)
  const [showPrice, setShowPrice] = useState(true)
  const [sceneTheme, setSceneTheme] = useState<'trading-dark' | 'trading-light'>('trading-dark')
  const [sceneDensity, setSceneDensity] = useState<'compact' | 'default' | 'comfortable'>(
    'default',
  )
  useEffect(() => {
    const sync = () => {
      const storedTheme = window.localStorage.getItem('x-docs-theme')
      const storedDensity = window.localStorage.getItem('x-docs-density')
      const nextTheme = storedTheme === 'trading-light' ? 'trading-light' : 'trading-dark'
      const nextDensity =
        storedDensity === 'compact' || storedDensity === 'comfortable'
          ? storedDensity
          : 'default'
      setSceneTheme(nextTheme)
      setSceneDensity(nextDensity)
      document.documentElement.dataset.xTheme = nextTheme
      document.documentElement.dataset.xDensity = nextDensity
    }
    sync()
    window.addEventListener('x-docs-preferences', sync)
    return () => window.removeEventListener('x-docs-preferences', sync)
  }, [])
  const cycleTheme = () => {
    const next = sceneTheme === 'trading-dark' ? 'trading-light' : 'trading-dark'
    setSceneTheme(next)
    document.documentElement.dataset.xTheme = next
    window.localStorage.setItem('x-docs-theme', next)
    window.dispatchEvent(new Event('x-docs-preferences'))
  }
  const cycleDensity = () => {
    const order = ['compact', 'default', 'comfortable'] as const
    const index = order.indexOf(sceneDensity)
    const next = order[(index + 1) % order.length]!
    setSceneDensity(next)
    document.documentElement.dataset.xDensity = next
    window.localStorage.setItem('x-docs-density', next)
    window.dispatchEvent(new Event('x-docs-preferences'))
  }
  const controlsThemeLabel = sceneTheme === 'trading-dark' ? strings.themeLight : strings.themeDark
  const controlsDensityLabel = `${strings.densityLabel}${strings.labelSeparator}${
    sceneDensity === 'compact'
      ? strings.densityCompact
      : sceneDensity === 'comfortable'
        ? strings.densityComfortable
        : strings.densityDefault
  }`

  const [statusFilter, setStatusFilter] = useState<Record<StrategyStatus, boolean>>({
    running: true,
    draft: true,
    failed: true,
    archived: true,
  })

  const filteredRows = useMemo(() => {
    let next = rows.filter((row) => statusFilter[row.status])
    if (tab === 'running') next = next.filter((row) => row.status === 'running')
    if (tab === 'archived') next = next.filter((row) => row.status === 'archived')
    if (activeOnly) next = next.filter((row) => row.status === 'running')
    return next
  }, [activeOnly, rows, statusFilter, tab])

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageRows = filteredRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const selected = rows.find((row) => row.id === selectedId) ?? rows[0]!
  const firstIndex = filteredRows.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const lastIndex = Math.min(currentPage * PAGE_SIZE, filteredRows.length)
  const totalQuantity = filteredRows.reduce((sum, row) => sum + row.quantity, 0)
  const totalAmount = filteredRows.reduce((sum, row) => sum + (row.amount ?? 0), 0)

  const changeTab = (value: string) => {
    setTab(value as 'all' | 'running' | 'archived')
    setPage(1)
  }

  const copySelected = async () => {
    const value = selected.longId ?? selected.id
    try {
      await navigator.clipboard?.writeText(value)
    } catch {
      // Clipboard permission can be denied in an embedded preview.
    }
    setStatus(t.copied.replace('{{id}}', selected.id))
  }

  const duplicateSelected = () => {
    const copy: StrategyRow = {
      id: `STR-${String(rows.length + 1).padStart(3, '0')}`,
      name: `${selected.name}${t.copySuffix}`,
      status: 'draft',
      quantity: selected.quantity,
      price: selected.price,
      amount: selected.amount,
      updated: '10:00',
    }
    setRows((current) => [...current, copy])
    setStatus(t.duplicated.replace('{{id}}', selected.id))
  }

  const archiveSelected = () => {
    setRows((current) =>
      current.map((row) => (row.id === selected.id ? { ...row, status: 'archived' } : row)),
    )
    setStatus(t.archiveAction.replace('{{id}}', selected.id))
  }

  const selectRole = (value: 'all' | 'running' | 'archived') => {
    setTab(value)
    setPage(1)
  }

  return (
    <div className="p3w-showcase" data-testid="p3-workbench">
      <header className="p3w-top">
        <Breadcrumb.Root data-testid="p3w-breadcrumb">
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#workbench">{t.workspace}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>›</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#workbench">{t.strategies}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>›</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Page>{t.allStrategies}</Breadcrumb.Page>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
        <div className="p3w-top-actions">
          <Button
            size="sm"
            variant="outline"
            data-testid="p3w-theme-toggle"
            aria-label={`${controlsThemeLabel} — ${strings.themeToggleLabel}`}
            aria-pressed={sceneTheme === 'trading-light'}
            onClick={cycleTheme}
          >
            {controlsThemeLabel}
          </Button>
          <Button
            size="sm"
            variant="outline"
            data-testid="p3w-density-toggle"
            aria-label={`${controlsDensityLabel} — ${strings.densityToggleLabel}`}
            onClick={cycleDensity}
          >
            {controlsDensityLabel}
          </Button>
          <IconButton
            size="sm"
            variant="ghost"
            label={t.refresh}
            data-testid="p3w-refresh"
            onClick={() => setStatus(t.refreshed)}
          >
            <RefreshIcon />
          </IconButton>
          <Button size="sm" variant="primary" data-testid="p3w-create" onClick={() => setStatus(t.created)}>
            <PlusIcon />
            {t.create}
          </Button>
        </div>
      </header>

      <div className="p3w-scroll">
        <Resizable.Root className="p3w-resizable" data-testid="p3w-resizable">
          <Resizable.Panel id="nav" initialSize="220px" minimum="180px" maximum="360px">
            <Panel.Root className="p3w-panel" data-testid="p3w-nav-panel">
              <Panel.Header>
                <span>{t.sidebar}</span>
                <Badge tone="neutral" aria-label={t.navCountLabel}>
                  12
                </Badge>
              </Panel.Header>
              <Panel.Body>
                <Accordion.Root selectionMode="multiple" defaultValue={['views', 'team']}>
                  <Accordion.Item value="views">
                    <Accordion.Header>
                      <Accordion.Trigger>{t.views}</Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content>
                      <nav className="p3w-nav-list" aria-label={t.views}>
                        {(['all', 'running', 'archived'] as const).map((value) => (
                          <button
                            key={value}
                            type="button"
                            className="p3w-nav-item"
                            aria-current={tab === value ? 'page' : undefined}
                            data-testid={`p3w-nav-${value}`}
                            onClick={() => selectRole(value)}
                          >
                            <span>{value === 'all' ? t.all : value === 'running' ? t.running : t.archived}</span>
                            <Badge tone={value === 'running' ? 'primary' : 'neutral'}>
                              {value === 'all'
                                ? rows.length
                                : rows.filter((row) => (value === 'running' ? row.status === 'running' : row.status === 'archived')).length}
                            </Badge>
                          </button>
                        ))}
                      </nav>
                    </Accordion.Content>
                  </Accordion.Item>
                  <Accordion.Item value="team">
                    <Accordion.Header>
                      <Accordion.Trigger>{t.team}</Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content>
                      <div className="p3w-team">
                        <span className="p3w-team-row">
                          <Avatar size="sm" name={t.account} aria-hidden="true" />
                          <span>{t.account}</span>
                          <Badge tone="success">3</Badge>
                        </span>
                        <span className="p3w-team-row">
                          <Avatar size="sm" name="Morgan Lee" aria-hidden="true" />
                          <span>Morgan Lee</span>
                          <Badge tone="neutral">2</Badge>
                        </span>
                      </div>
                    </Accordion.Content>
                  </Accordion.Item>
                </Accordion.Root>

                <div className="p3w-filter">
                  <Collapsible.Root>
                    <Collapsible.Trigger data-testid="p3w-advanced-filter">
                      <span>{t.filter}</span>
                      <Collapsible.Indicator />
                    </Collapsible.Trigger>
                    <Collapsible.Content keepMounted>
                      <label className="p3w-check-row">
                        <input
                          type="checkbox"
                          checked={activeOnly}
                          data-testid="p3w-active-only"
                          onChange={(event) => {
                            setActiveOnly(event.target.checked)
                            setPage(1)
                          }}
                        />
                        <span>{t.activeOnly}</span>
                      </label>
                    </Collapsible.Content>
                  </Collapsible.Root>
                </div>

                <div className="p3w-account">
                  <Avatar size="md" name={t.account} aria-hidden="true" />
                  <span>
                    <strong>{t.account}</strong>
                    <small>{t.accountRole}</small>
                  </span>
                  <Badge tone="success">{t.selected}</Badge>
                </div>
              </Panel.Body>
            </Panel.Root>
          </Resizable.Panel>

          <Resizable.Handle aria-label={t.resizeNav} data-testid="p3w-handle-nav" />

          <Resizable.Panel id="main" minimum="360px">
            <Panel.Root className="p3w-panel" data-testid="p3w-main-panel">
              <Panel.Header>
                <span>{t.workspaceTitle}</span>
                <span className="p3w-header-count" data-testid="p3w-result-count">
                  {filteredRows.length}
                </span>
              </Panel.Header>
              <Panel.Body>
                <Tabs.Root value={tab} onValueChange={changeTab}>
                  <Tabs.List aria-label={t.tabsLabel}>
                    <Tabs.Trigger value="all">{t.tabAll}</Tabs.Trigger>
                    <Tabs.Trigger value="running">{t.tabRunning}</Tabs.Trigger>
                    <Tabs.Trigger value="archived">{t.tabArchived}</Tabs.Trigger>
                  </Tabs.List>
                  <Tabs.Content value={tab}>
                    <div className="p3w-toolbar-row">
                      <Toolbar.Root aria-label={t.toolbarLabel} data-testid="p3w-toolbar">
                        <Toolbar.Item size="md" data-testid="p3w-toolbar-refresh" onClick={() => setStatus(t.refreshed)}>
                          <RefreshIcon />
                          {t.refresh}
                        </Toolbar.Item>
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger
                            render={
                              <Toolbar.Item size="md" data-testid="p3w-view-trigger">
                                {t.view}
                              </Toolbar.Item>
                            }
                          />
                          <DropdownMenu.Content data-testid="p3w-view-menu">
                            <DropdownMenu.CheckboxItem
                              checked={showPrice}
                              typeaheadText={t.showPrice}
                              data-testid="p3w-view-price"
                              onCheckedChange={(checked) => setShowPrice(checked === true)}
                            >
                              {t.showPrice}
                            </DropdownMenu.CheckboxItem>
                          </DropdownMenu.Content>
                        </DropdownMenu.Root>
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger
                            render={
                              <Toolbar.Item size="md" data-testid="p3w-filter-trigger">
                                {t.filterMenu}
                              </Toolbar.Item>
                            }
                          />
                          <DropdownMenu.Content data-testid="p3w-filter-menu">
                            <DropdownMenu.Label>{t.filterStatus}</DropdownMenu.Label>
                            {(['running', 'draft', 'failed', 'archived'] as const).map((value) => (
                              <DropdownMenu.CheckboxItem
                                key={value}
                                checked={statusFilter[value]}
                                typeaheadText={t.status[value]}
                                data-testid={`p3w-filter-${value}`}
                                onCheckedChange={(checked) => {
                                  setStatusFilter((current) => ({
                                    ...current,
                                    [value]: checked === true,
                                  }))
                                  setPage(1)
                                }}
                              >
                                {t.status[value]}
                              </DropdownMenu.CheckboxItem>
                            ))}
                          </DropdownMenu.Content>
                        </DropdownMenu.Root>
                        <Toolbar.Separator />
                        <Toolbar.Item size="md"
                          data-testid="p3w-toolbar-copy"
                          onClick={copySelected}
                        >
                          {t.copyId}
                        </Toolbar.Item>
                        <Toolbar.Item size="md" disabled>{t.export}</Toolbar.Item>
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger
                            render={
                              <Toolbar.Item size="md" data-testid="p3w-more-trigger">
                                {t.more}
                              </Toolbar.Item>
                            }
                          />
                          <DropdownMenu.Content data-testid="p3w-more-menu">
                            <DropdownMenu.Item
                              typeaheadText={t.refresh}
                              data-testid="p3w-more-refresh"
                              onActivate={() => setStatus(t.refreshed)}
                            >
                              {t.refresh}
                            </DropdownMenu.Item>
                            <DropdownMenu.Item
                              typeaheadText={t.duplicate}
                              data-testid="p3w-more-duplicate"
                              onActivate={duplicateSelected}
                            >
                              {t.duplicate}
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item
                              typeaheadText={t.archive}
                              data-testid="p3w-more-archive"
                              onActivate={archiveSelected}
                            >
                              {t.archive}
                            </DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu.Root>
                        <Toolbar.Link href="#data">{t.docs}</Toolbar.Link>
                      </Toolbar.Root>
                      <span className="p3w-status" role="status" data-testid="p3w-status">
                        {status}
                      </span>
                    </div>

                    <div className="p3w-table-scroll" data-testid="p3w-table-scroll">
                      <Table.Root className="p3w-table">
                        <Table.Caption className="x-visually-hidden">{t.caption}</Table.Caption>
                        <Table.Header>
                          <Table.Row>
                            <Table.Head scope="col">{t.columns.name}</Table.Head>
                            <Table.Head scope="col">{t.columns.id}</Table.Head>
                            <Table.Head scope="col">{t.columns.status}</Table.Head>
                            <Table.Head scope="col" className="p3w-num">
                              {t.columns.quantity}
                            </Table.Head>
                            {showPrice ? (
                              <Table.Head scope="col" className="p3w-num">
                                {t.columns.price}
                              </Table.Head>
                            ) : null}
                            <Table.Head scope="col" className="p3w-num">
                              {t.columns.amount}
                            </Table.Head>
                            <Table.Head scope="col">{t.columns.updated}</Table.Head>
                          </Table.Row>
                        </Table.Header>
                        <Table.Body>
                          {pageRows.map((row) => (
                            <Table.Row
                              key={row.id}
                              data-selected={selected.id === row.id ? 'true' : undefined}
                              data-testid={`p3w-row-${row.id}`}
                            >
                              <Table.Head scope="row">
                                <button
                                  type="button"
                                  className="p3w-row-button"
                                  aria-pressed={selected.id === row.id}
                                  onClick={() => setSelectedId(row.id)}
                                >
                                  {row.name}
                                </button>
                              </Table.Head>
                              <Table.Cell className="p3w-mono p3w-id" title={row.longId ?? row.id}>
                                {row.longId ?? row.id}
                              </Table.Cell>
                              <Table.Cell>
                                <Badge tone={statusTone[row.status]}>{statusCopy(lang, row.status)}</Badge>
                              </Table.Cell>
                              <Table.Cell className="p3w-num">{formatQuantity(row.quantity)}</Table.Cell>
                              {showPrice ? (
                                <Table.Cell className="p3w-num">{formatPrice(row.price)}</Table.Cell>
                              ) : null}
                              <Table.Cell className="p3w-num">{formatAmount(row.amount)}</Table.Cell>
                              <Table.Cell className="p3w-updated">{row.updated}</Table.Cell>
                            </Table.Row>
                          ))}
                        </Table.Body>
                        <Table.Footer>
                          <Table.Row>
                            <Table.Cell colSpan={3}>
                      {filteredRows.length === 0
                        ? t.empty
                        : t.footerSummary(firstIndex, lastIndex, filteredRows.length)}
                    </Table.Cell>
                    <Table.Cell className="p3w-num">{formatQuantity(totalQuantity)}</Table.Cell>
                    {showPrice ? <Table.Cell className="p3w-num">—</Table.Cell> : null}
                    <Table.Cell className="p3w-num">{formatAmount(totalAmount)}</Table.Cell>
                    <Table.Cell>
                      {filteredRows.length === 0 ? '—' : `${firstIndex}–${lastIndex} / ${filteredRows.length}`}
                    </Table.Cell>
                          </Table.Row>
                        </Table.Footer>
                      </Table.Root>
                    </div>

                    <div className="p3w-pagination-row">
                      <Pagination
                        page={currentPage}
                        pageCount={pageCount}
                        onPageChange={setPage}
                        siblingCount={1}
                        label={t.pageLabel}
                        previousLabel={t.previous}
                        nextLabel={t.next}
                        data-testid="p3w-pagination"
                      />
                    </div>
                  </Tabs.Content>
                  {(['all', 'running', 'archived'] as const)
                    .filter((value) => value !== tab)
                    .map((value) => (
                      <Tabs.Content key={value} value={value} />
                    ))}
                </Tabs.Root>
              </Panel.Body>
            </Panel.Root>
          </Resizable.Panel>

          <Resizable.Handle aria-label={t.resizeDetail} data-testid="p3w-handle-detail" />

          <Resizable.Panel id="detail" initialSize="320px" minimum="260px" maximum="460px">
            <Panel.Root className="p3w-panel" data-testid="p3w-detail-panel">
              <Panel.Header>
                <span>{t.detail}</span>
                <Badge tone={statusTone[selected.status]} data-testid="p3w-detail-status">
                  {statusCopy(lang, selected.status)}
                </Badge>
              </Panel.Header>
              <Panel.Body>
                <div className="p3w-identity">
                  <Avatar size="md" name={selected.name} aria-hidden="true" />
                  <span>
                    <strong data-testid="p3w-detail-name">{selected.name}</strong>
                    <small className="p3w-mono">{selected.id}</small>
                  </span>
                </div>
                <DescriptionList.Root className="p3w-detail-list">
                  <DescriptionList.Term>{t.detailName}</DescriptionList.Term>
                  <DescriptionList.Description>{selected.name}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailId}</DescriptionList.Term>
                  <DescriptionList.Description className="p3w-mono">{selected.id}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailStatus}</DescriptionList.Term>
                  <DescriptionList.Description>
                    <Badge tone={statusTone[selected.status]}>{statusCopy(lang, selected.status)}</Badge>
                  </DescriptionList.Description>
                  <DescriptionList.Term>{t.detailQuantity}</DescriptionList.Term>
                  <DescriptionList.Description>{formatQuantity(selected.quantity)}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailPrice}</DescriptionList.Term>
                  <DescriptionList.Description>{formatPrice(selected.price)}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailAmount}</DescriptionList.Term>
                  <DescriptionList.Description>{formatAmount(selected.amount)}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailUpdated}</DescriptionList.Term>
                  <DescriptionList.Description>{selected.updated}</DescriptionList.Description>
                </DescriptionList.Root>

                <div className="p3w-advanced">
                  <Collapsible.Root>
                    <Collapsible.Trigger>
                      <span>{t.advanced}</span>
                      <Collapsible.Indicator />
                    </Collapsible.Trigger>
                    <Collapsible.Content keepMounted>
                      <label className="p3w-field">
                        <span>{t.notes}</span>
                        <Input defaultValue={t.notesValue} data-testid="p3w-detail-notes" />
                      </label>
                    </Collapsible.Content>
                  </Collapsible.Root>
                </div>

                <div className="p3w-shortcuts">
                  <span>
                    <Kbd>/</Kbd> {t.shortcutSearch}
                  </span>
                  <span>
                    <Kbd>⌘</Kbd> <Kbd>S</Kbd> {t.shortcutSave}
                  </span>
                  <span>
                    <Kbd>Esc</Kbd> {t.shortcutClose}
                  </span>
                </div>

                <div className="p3w-detail-actions">
                  <Button
                    size="sm"
                    variant="outline"
                    data-testid="p3w-copy"
                    onClick={copySelected}
                  >
                    {t.copyAction}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    data-testid="p3w-logs"
                    onClick={() => setStatus(t.logOpened.replace('{{id}}', selected.id))}
                  >
                    {t.logs}
                  </Button>
                </div>

                <Chrome className="p3w-detail-note">
                  <span>{t.detailLede}</span>
                </Chrome>
              </Panel.Body>
            </Panel.Root>
          </Resizable.Panel>
        </Resizable.Root>
      </div>
    </div>
  )
}
