import { useMemo, useState } from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  DropdownMenu,
  EmptyState,
  IconButton,
  Input,
  Pagination,
  Panel,
  Skeleton,
  Table,
  Toolbar,
} from '@xunserver/xui'
import type { Lang } from '../router'
import './P3DataShowcase.css'

type RowStatus = 'running' | 'draft' | 'done' | 'pending' | 'failed'
type ViewState = 'ready' | 'loading' | 'empty' | 'error'

interface DataRow {
  id: string
  name: string
  status: RowStatus
  quantity: number
  price: number | null
  amount: number | null
  updated: string
}

const statusCopy = {
  running: { tone: 'primary', zh: '运行中', en: 'Running' },
  draft: { tone: 'neutral', zh: '草稿', en: 'Draft' },
  done: { tone: 'success', zh: '已完成', en: 'Done' },
  pending: { tone: 'warning', zh: '待处理', en: 'Pending' },
  failed: { tone: 'danger', zh: '失败', en: 'Failed' },
} as const

const copy = {
  zh: {
    eyebrow: 'XUI 2.0 · P3',
    title: '数据浏览与状态',
    lede: '场景 C：Panel、Toolbar、独立搜索、8 列 Table、汇总行与 Pagination；loading、ready、empty、error 四态可切换。',
    records: '记录',
    countLabel: '记录数',
    toolbarLabel: '记录工具栏',
    refresh: '刷新',
    filter: '筛选',
    filterStatus: '按状态筛选',
    export: '导出',
    search: '搜索记录',
    searchPlaceholder: '搜索名称或 ID',
    viewLabel: '数据状态',
    states: {
      ready: '就绪',
      loading: '加载中',
      empty: '空结果',
      error: '错误',
    },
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
    caption: '记录列表',
    total: '总计',
    emptyTitle: '没有匹配的记录',
    emptyDescription: '调整搜索条件，或清除筛选后重试。',
    clear: '清除筛选',
    errorTitle: '数据加载失败',
    errorDescription: '这是场景 C 的模拟错误状态；重试按钮只切换示例状态。',
    retry: '重试',
    viewAction: '查看记录',
    loadingLabel: '正在加载记录',
    loadingSummary: '正在加载记录，暂不显示统计',
    loadingFooter: '正在加载记录',
    errorSummary: '记录加载失败，暂无统计',
    errorFooter: '记录加载失败',
    pageLabel: '记录分页',
    previousLabel: '上一页',
    nextLabel: '下一页',
    summary: (visible: number, total: number) => `显示 ${visible} / ${total} 条记录`,
    pageRange: (start: number, end: number, total: number) => `第 ${start}–${end} 条，共 ${total} 条`,
    emptyRange: '没有记录',
    longName: '高级执行参数与风险控制长名称策略',
    longId:
      'STR-007-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E-4F6A8C0E2B4D6F8A0C2E',
  },
  en: {
    eyebrow: 'XUI 2.0 · P3',
    title: 'Data browsing and states',
    lede: 'Scene C: Panel, Toolbar, an independent search field, an 8-column Table, a summary row, and Pagination; switch between loading, ready, empty, and error.',
    records: 'Records',
    countLabel: 'Record count',
    toolbarLabel: 'Records toolbar',
    refresh: 'Refresh',
    filter: 'Filter',
    filterStatus: 'Filter by status',
    export: 'Export',
    search: 'Search records',
    searchPlaceholder: 'Search name or ID',
    viewLabel: 'Data state',
    states: {
      ready: 'Ready',
      loading: 'Loading',
      empty: 'Empty',
      error: 'Error',
    },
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
    caption: 'Records table',
    total: 'Total',
    emptyTitle: 'No matching records',
    emptyDescription: 'Adjust the search or clear the filter and try again.',
    clear: 'Clear filter',
    errorTitle: 'Records failed to load',
    errorDescription: 'This is the simulated error state for scene C; retry only switches the sample state.',
    retry: 'Retry',
    viewAction: 'View record',
    loadingLabel: 'Loading records',
    loadingSummary: 'Loading records; statistics are unavailable',
    loadingFooter: 'Loading records',
    errorSummary: 'Records failed to load; statistics are unavailable',
    errorFooter: 'Records failed to load',
    pageLabel: 'Records pagination',
    previousLabel: 'Previous page',
    nextLabel: 'Next page',
    summary: (visible: number, total: number) => `${visible} of ${total} records`,
    pageRange: (start: number, end: number, total: number) => `${start}–${end} of ${total}`,
    emptyRange: 'No records',
    longName: 'Advanced execution parameters and risk control strategy',
    longId:
      'STR-007-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E-4F6A8C0E2B4D6F8A0C2E',
  },
} as const

type Copy = (typeof copy)[Lang]

const PAGE_SIZE = 10

const namesZh = [
  '均值回归',
  '动量跟踪',
  '价差监控',
  '波动突破',
  '流动性捕获',
  '趋势跟随',
  '统计套利',
  '成交量加权',
]

const namesEn = [
  'Mean Reversion',
  'Momentum',
  'Spread Monitor',
  'Volatility Break',
  'Liquidity Capture',
  'Trend Follow',
  'Statistical Arbitrage',
  'Volume Weighted',
]

function rowsFor(lang: Lang, t: Copy): DataRow[] {
  const names = lang === 'zh' ? namesZh : namesEn
  const statuses: RowStatus[] = ['running', 'draft', 'done', 'pending', 'failed']
  return Array.from({ length: 53 }, (_, index) => {
    const status = statuses[index % statuses.length]!
    const name =
      index === 4 ? t.longName : (names[index % names.length] ?? names[0]!)
    const amount =
      index === 0
        ? 1_480.8
        : index === 2
          ? 3_156
          : index === 1
            ? null
            : index === 3
              ? 12.34
              : index === 4
                ? -8.2
                : index === 5
                  ? 0
                  : 1_000 + index * 37.15
    return {
      id:
        index === 7
          ? t.longId
          : `STR-${String(index + 1).padStart(3, '0')}`,
      name,
      status,
      quantity: index === 0 ? 120 : index === 1 ? 0 : index === 2 ? 30 : 30 + index * 7,
      price:
        index === 0
          ? 12.34
          : index === 2
            ? 105.2
            : index === 1
              ? null
              : 12.34 + index * 1.7,
      amount,
      updated: `2026-12-14 ${String(9 + Math.floor(index / 6)).padStart(2, '0')}:${String((index * 7) % 60).padStart(2, '0')}`,
    }
  })
}

function formatPrice(value: number | null): string {
  return value === null ? '—' : value.toFixed(2)
}

function formatAmount(value: number | null): string {
  if (value === null) return '—'
  if (value === 0) return '0.00'
  const sign = value > 0 ? '+' : '−'
  return `${sign}${Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatQuantity(value: number): string {
  return value.toLocaleString('en-US')
}

function StatusBadge({ status, lang }: { status: RowStatus; lang: Lang }) {
  const meta = statusCopy[status]
  return <Badge tone={meta.tone}>{lang === 'zh' ? meta.zh : meta.en}</Badge>
}

function IconView() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1.5 8s2.3-4 6.5-4 6.5 4 6.5 4-2.3 4-6.5 4-6.5-4-6.5-4Z" />
      <circle cx="8" cy="8" r="1.75" />
    </svg>
  )
}

export function P3DataShowcase({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const rows = useMemo(() => rowsFor(lang, t), [lang, t])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [view, setView] = useState<ViewState>('ready')
  const [sort, setSort] = useState<{
    key: 'name' | 'quantity' | 'amount' | 'updated'
    direction: 'asc' | 'desc'
  } | null>(null)
  const [statusFilter, setStatusFilter] = useState<Record<RowStatus, boolean>>({
    running: true,
    draft: true,
    done: true,
    pending: true,
    failed: true,
  })

  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const byStatus = rows.filter((row) => statusFilter[row.status])
    if (normalized.length === 0) return byStatus
    return byStatus.filter((row) =>
      `${row.name} ${row.id}`.toLowerCase().includes(normalized),
    )
  }, [query, rows, statusFilter])

  const sortedRows = useMemo(() => {
    if (sort === null) return filteredRows
    const next = [...filteredRows]
    next.sort((left, right) => {
      if (sort.key === 'name' || sort.key === 'updated') {
        const comparison = left[sort.key].localeCompare(right[sort.key])
        return sort.direction === 'asc' ? comparison : -comparison
      }
      const leftValue = left[sort.key]
      const rightValue = right[sort.key]
      if (leftValue === null && rightValue === null) return 0
      if (leftValue === null) return 1
      if (rightValue === null) return -1
      const comparison = leftValue - rightValue
      return sort.direction === 'asc' ? comparison : -comparison
    })
    return next
  }, [filteredRows, sort])

  const toggleSort = (key: 'name' | 'quantity' | 'amount' | 'updated') => {
    setPage(1)
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  const sortState = (key: 'name' | 'quantity' | 'amount' | 'updated') =>
    sort?.key === key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageRows = sortedRows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )
  const firstIndex = filteredRows.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const lastIndex = Math.min(currentPage * PAGE_SIZE, filteredRows.length)
  const totalAmount = filteredRows.reduce(
    (sum, row) => sum + (row.amount ?? 0),
    0,
  )
  const totalQuantity = filteredRows.reduce((sum, row) => sum + row.quantity, 0)
  const showsEmpty = view === 'empty' || (view === 'ready' && filteredRows.length === 0)
  const showsTable = view === 'ready' && filteredRows.length > 0
  const showsLoading = view === 'loading'

  const changeQuery = (value: string) => {
    setQuery(value)
    setPage(1)
    if (view !== 'loading' && view !== 'error') setView('ready')
  }

  const clearFilters = () => {
    setQuery('')
    setPage(1)
    setView('ready')
    setStatusFilter({
      running: true,
      draft: true,
      done: true,
      pending: true,
      failed: true,
    })
  }

  return (
    <section
      className="p3-data-showcase"
      id="data"
      data-testid="p3-data-showcase"
      aria-labelledby="data-title"
    >
      <header className="p3-data-showcase-intro">
        <p className="docs-eyebrow">{t.eyebrow}</p>
        <h2 id="data-title">{t.title}</h2>
        <p className="docs-lede">{t.lede}</p>
      </header>

      <Panel.Root className="p3-data-panel" data-testid="p3-data-panel">
        <Panel.Header>
          <div className="p3-data-heading">
            <strong>{t.records}</strong>
            <Badge tone="primary" data-testid="p3-data-count" aria-label={t.countLabel}>
              {showsLoading || view === 'error'
                ? '—'
                : view === 'empty'
                  ? 0
                  : filteredRows.length}
            </Badge>
          </div>
        </Panel.Header>
        <Panel.Body>
          <div className="p3-data-toolbar-row">
            <Toolbar.Root aria-label={t.toolbarLabel} data-testid="p3-data-toolbar">
              <Toolbar.Item size="md" onClick={() => setView('ready')}>{t.refresh}</Toolbar.Item>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger
                  render={
                    <Toolbar.Item size="md" data-testid="p3-data-filter-trigger">
                      {t.filter}
                    </Toolbar.Item>
                  }
                />
                <DropdownMenu.Content data-testid="p3-data-filter-menu">
                  <DropdownMenu.Label>{t.filterStatus}</DropdownMenu.Label>
                  {(['running', 'draft', 'done', 'pending', 'failed'] as const).map((value) => (
                    <DropdownMenu.CheckboxItem
                      key={value}
                      checked={statusFilter[value]}
                      typeaheadText={statusCopy[value][lang]}
                      data-testid={`p3-data-filter-${value}`}
                      onCheckedChange={(checked) => {
                        setStatusFilter((current) => ({
                          ...current,
                          [value]: checked === true,
                        }))
                        setPage(1)
                        setView('ready')
                      }}
                    >
                      {statusCopy[value][lang]}
                    </DropdownMenu.CheckboxItem>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Root>
              <Toolbar.Separator />
              <Toolbar.Item size="md" disabled>{t.export}</Toolbar.Item>
            </Toolbar.Root>
            <div className="p3-data-search">
              <Input
                aria-label={t.search}
                placeholder={t.searchPlaceholder}
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                data-testid="p3-data-search"
              />
            </div>
          </div>

          <div className="p3-data-states" role="group" aria-label={t.viewLabel}>
            {(['ready', 'loading', 'empty', 'error'] as const).map((state) => (
              <Button
                key={state}
                type="button"
                size="sm"
                variant={view === state ? 'secondary' : 'ghost'}
                aria-pressed={view === state}
                onClick={() => setView(state)}
                data-testid={`p3-state-${state}`}
              >
                {t.states[state]}
              </Button>
            ))}
          </div>

          <span className="x-visually-hidden" role="status" data-testid="p3-data-status">
            {t.states[view]}
          </span>

          <div className="p3-data-view" data-testid="p3-data-view">
            <div className="p3-data-scroll" data-testid="p3-data-scroll">
              <Table.Root className="p3-data-table">
                <Table.Caption className="x-visually-hidden">{t.caption}</Table.Caption>
                <Table.Header>
                  <Table.Row>
                    <Table.Head scope="col" aria-sort={sortState('name')}>
                      <button
                        type="button"
                        className="p3-sort-button"
                        data-testid="p3-sort-name"
                        onClick={() => toggleSort('name')}
                      >
                        {t.columns.name}
                        <span aria-hidden="true" className="p3-sort-marker">
                          {sort?.key === 'name' ? (sort.direction === 'asc' ? '↑' : '↓') : ''}
                        </span>
                      </button>
                    </Table.Head>
                    <Table.Head scope="col">{t.columns.id}</Table.Head>
                    <Table.Head scope="col">{t.columns.status}</Table.Head>
                    <Table.Head scope="col" className="p3-num" aria-sort={sortState('quantity')}>
                      <button
                        type="button"
                        className="p3-sort-button"
                        data-testid="p3-sort-quantity"
                        onClick={() => toggleSort('quantity')}
                      >
                        {t.columns.quantity}
                        <span aria-hidden="true" className="p3-sort-marker">
                          {sort?.key === 'quantity' ? (sort.direction === 'asc' ? '↑' : '↓') : ''}
                        </span>
                      </button>
                    </Table.Head>
                    <Table.Head scope="col" className="p3-num">
                      {t.columns.price}
                    </Table.Head>
                    <Table.Head scope="col" className="p3-num" aria-sort={sortState('amount')}>
                      <button
                        type="button"
                        className="p3-sort-button"
                        data-testid="p3-sort-amount"
                        onClick={() => toggleSort('amount')}
                      >
                        {t.columns.amount}
                        <span aria-hidden="true" className="p3-sort-marker">
                          {sort?.key === 'amount' ? (sort.direction === 'asc' ? '↑' : '↓') : ''}
                        </span>
                      </button>
                    </Table.Head>
                    <Table.Head scope="col" aria-sort={sortState('updated')}>
                      <button
                        type="button"
                        className="p3-sort-button"
                        data-testid="p3-sort-updated"
                        onClick={() => toggleSort('updated')}
                      >
                        {t.columns.updated}
                        <span aria-hidden="true" className="p3-sort-marker">
                          {sort?.key === 'updated' ? (sort.direction === 'asc' ? '↑' : '↓') : ''}
                        </span>
                      </button>
                    </Table.Head>
                    <Table.Head scope="col">{t.columns.actions}</Table.Head>
                  </Table.Row>
                </Table.Header>
                {showsTable ? (
                  <Table.Body>
                    {pageRows.map((row) => (
                      <Table.Row key={row.id}>
                        <Table.Head scope="row">
                          <span className="p3-data-name-cell">
                            <Avatar size="sm" name={row.name} aria-hidden="true" />
                            <a className="p3-data-name" href="#data">
                              {row.name}
                            </a>
                          </span>
                        </Table.Head>
                        <Table.Cell className="p3-mono">{row.id}</Table.Cell>
                        <Table.Cell>
                          <StatusBadge status={row.status} lang={lang} />
                        </Table.Cell>
                        <Table.Cell className="p3-num">
                          {formatQuantity(row.quantity)}
                        </Table.Cell>
                        <Table.Cell className="p3-num">
                          {formatPrice(row.price)}
                        </Table.Cell>
                        <Table.Cell className={row.amount !== null && row.amount < 0 ? 'p3-num p3-negative' : 'p3-num'}>
                          {formatAmount(row.amount)}
                        </Table.Cell>
                        <Table.Cell className="p3-data-updated">{row.updated}</Table.Cell>
                        <Table.Cell>
                          <IconButton
                            size="sm"
                            variant="ghost"
                            label={`${t.viewAction}: ${row.name}`}
                          >
                            <IconView />
                          </IconButton>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                ) : null}
                {showsLoading ? (
                  <Table.Body data-testid="p3-data-loading">
                    {Array.from({ length: 8 }, (_, index) => (
                      <Table.Row key={`loading-${index}`}>
                        <Table.Cell>
                          <Skeleton shape="text" />
                        </Table.Cell>
                        <Table.Cell>
                          <Skeleton shape="text" />
                        </Table.Cell>
                        <Table.Cell>
                          <Skeleton shape="text" />
                        </Table.Cell>
                        <Table.Cell>
                          <Skeleton shape="text" />
                        </Table.Cell>
                        <Table.Cell>
                          <Skeleton shape="text" />
                        </Table.Cell>
                        <Table.Cell>
                          <Skeleton shape="text" />
                        </Table.Cell>
                        <Table.Cell>
                          <Skeleton shape="text" />
                        </Table.Cell>
                        <Table.Cell>
                          <Skeleton shape="text" />
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                ) : null}
                <Table.Footer>
                  <Table.Row>
                    <Table.Cell colSpan={3}>
                      {showsTable
                        ? t.total
                        : view === 'error'
                          ? t.errorFooter
                          : showsLoading
                            ? t.loadingFooter
                            : '—'}
                    </Table.Cell>
                    <Table.Cell className="p3-num">
                      {showsTable ? formatQuantity(totalQuantity) : '—'}
                    </Table.Cell>
                    <Table.Cell className="p3-num">
                      {showsTable ? formatAmount(totalAmount) : '—'}
                    </Table.Cell>
                    <Table.Cell colSpan={3}>
                      {showsTable
                        ? t.pageRange(firstIndex, lastIndex, filteredRows.length)
                        : view === 'error'
                          ? t.errorFooter
                          : showsLoading
                            ? t.loadingFooter
                            : t.emptyRange}
                    </Table.Cell>
                  </Table.Row>
                </Table.Footer>
              </Table.Root>
            </div>

            {showsLoading ? (
              <p className="p3-data-state-note" data-testid="p3-data-loading-label">
                {t.loadingLabel}
              </p>
            ) : null}

            {showsEmpty ? (
              <EmptyState.Root data-testid="p3-data-empty">
                <EmptyState.Title>{t.emptyTitle}</EmptyState.Title>
                <EmptyState.Description>{t.emptyDescription}</EmptyState.Description>
                <EmptyState.Actions>
                  <Button type="button" size="sm" variant="outline" onClick={clearFilters}>
                    {t.clear}
                  </Button>
                </EmptyState.Actions>
              </EmptyState.Root>
            ) : null}

            {view === 'error' ? (
              <Alert.Root tone="danger" data-testid="p3-data-error">
                <Alert.Title>{t.errorTitle}</Alert.Title>
                <Alert.Description>{t.errorDescription}</Alert.Description>
                <Alert.Action>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setView('ready')}
                  >
                    {t.retry}
                  </Button>
                </Alert.Action>
              </Alert.Root>
            ) : null}
          </div>

          <div className="p3-data-footer">
            <span className="p3-data-summary" data-testid="p3-data-summary">
              {showsTable
                ? t.summary(filteredRows.length, rows.length)
                : view === 'error'
                  ? t.errorSummary
                  : showsLoading
                    ? t.loadingSummary
                    : t.summary(0, rows.length)}
            </span>
            {showsLoading || view === 'error' || showsEmpty ? (
              <span
                className="p3-data-pagination-disabled"
                data-testid="p3-data-pagination-disabled"
                aria-disabled="true"
              >
                —
              </span>
            ) : (
              <Pagination
                page={currentPage}
                pageCount={pageCount}
                onPageChange={setPage}
                siblingCount={1}
                label={t.pageLabel}
                previousLabel={t.previousLabel}
                nextLabel={t.nextLabel}
                data-testid="p3-data-pagination"
              />
            )}
          </div>
        </Panel.Body>
      </Panel.Root>
    </section>
  )
}
