import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Avatar,
  Badge,
  Card,
  DescriptionList,
  Kbd,
  Panel,
  Resizable,
  Toolbar,
} from '@xunserver/xui'
import type { Lang } from '../router'
import './P3DesktopShowcase.css'

const copy = {
  zh: {
    eyebrow: 'XUI 2.0 · P3',
    title: '桌面布局与容器',
    lede: 'Toolbar、Resizable、Card 与 DescriptionList 在同一页面真实渲染；组件外观来自公开包 CSS，示例只负责布局与确定性数据。',
    toolbarTitle: '工具栏',
    toolbarLede: '28px 操作、组内 2–4px、组间细线的单行工具栏；右侧保留一个主操作。',
    toolbarLabel: '记录工具栏',
    refresh: '刷新',
    filter: '筛选',
    view: '视图',
    copy: '复制',
    export: '导出',
    docs: '文档',
    newStrategy: '新建策略',
    statesTitle: '工具栏状态',
    statesHint: '点击“按下”切换持久按压态；按住普通项可查看临时按压。',
    normal: '普通',
    pressed: '按下',
    disabled: '禁用',
    saving: '保存中',
    verticalLabel: '垂直工具栏',
    verticalHint: '↑ / ↓ 移动',
    resizableTitle: '可调整分栏',
    resizableLede: '30/70 双栏、嵌套分栏、约束与禁用状态；拖动后读取实时尺寸。',
    resizeNav: '调整导航栏宽度',
    resizeNested: '调整上方详情高度',
    resizeConstraints: '受最小与最大宽度约束',
    resizeDisabled: '禁用的分栏手柄',
    resizeUnits: '调整像素与 rem 分栏',
    navPane: '导航',
    detailPane: '详情',
    topPane: '概览',
    bottomPane: '活动',
    horizontalPane: '水平分栏',
    verticalPane: '垂直分栏',
    unitsPane: '单位',
    layoutReadout: (layout: string) => `布局 ${layout}`,
    commitReadout: (count: number) => `提交 ${count} 次`,
    unitsTitle: '明确单位',
    unitsLede: '240px 与 18rem 的混合单位；无单位数字不会被猜测。',
    unitPixels: (actual: number) => `设定 240px · 自适应 ${actual}px`,
    unitRems: (actual: number) => `设定 18rem · 自适应 ${actual}px`,
    cardsTitle: '卡片',
    cardsLede: '独立内容表面；没有 section 默认边框，也没有厚阴影。',
    executionStats: '执行统计',
    last24h: '最近 24 小时',
    successFail: '成功 124 / 失败 4',
    healthy: '稳定',
    viewDetails: '查看详情',
    noFooter: '无页脚',
    contentOnly: '仅内容',
    compactBody: '用于验证可选部件不会留下幽灵间距。',
    descriptionTitle: '描述列表',
    descriptionLede: '8 组详情；值可以组合 Badge、Kbd 与链接。',
    strategyName: '策略名称',
    strategyId: '策略 ID',
    status: '状态',
    created: '创建时间',
    updated: '更新时间',
    frequency: '执行频率',
    version: '当前版本',
    notes: '备注',
    meanReversion: '均值回归',
    running: '运行中',
    notesValue: '等待交易所确认后继续执行下一组参数。',
    empty: '—',
    longId: 'STR-001-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E',
  },
  en: {
    eyebrow: 'XUI 2.0 · P3',
    title: 'Desktop layout and containers',
    lede: 'Toolbar, Resizable, Card, and DescriptionList render from the published package. These docs only provide layout and deterministic sample data.',
    toolbarTitle: 'Toolbar',
    toolbarLede: 'A single 28px action row with 2–4px gaps inside groups, hairline separators between groups, and one primary action on the right.',
    toolbarLabel: 'Records toolbar',
    refresh: 'Refresh',
    filter: 'Filter',
    view: 'View',
    copy: 'Copy',
    export: 'Export',
    docs: 'Docs',
    newStrategy: 'New strategy',
    statesTitle: 'Toolbar states',
    statesHint: 'Click “Pressed” to toggle a persistent pressed state; hold Default for the transient press.',
    normal: 'Default',
    pressed: 'Pressed',
    disabled: 'Disabled',
    saving: 'Saving',
    verticalLabel: 'Vertical toolbar',
    verticalHint: '↑ / ↓ to move',
    resizableTitle: 'Resizable layout',
    resizableLede: 'A 30/70 split, nested panes, constraints, and a disabled handle; drag to read the live layout.',
    resizeNav: 'Resize navigation pane',
    resizeNested: 'Resize top detail pane',
    resizeConstraints: 'Constrained by minimum and maximum width',
    resizeDisabled: 'Disabled resize handle',
    resizeUnits: 'Resize pixel and rem panes',
    navPane: 'Navigation',
    detailPane: 'Detail',
    topPane: 'Overview',
    bottomPane: 'Activity',
    horizontalPane: 'Horizontal split',
    verticalPane: 'Vertical split',
    unitsPane: 'Units',
    layoutReadout: (layout: string) => `Layout ${layout}`,
    commitReadout: (count: number) => `${count} commits`,
    unitsTitle: 'Explicit units',
    unitsLede: 'A 240px and 18rem mix; unitless numbers are never guessed.',
    unitPixels: (actual: number) => `Set 240px · adapts to ${actual}px`,
    unitRems: (actual: number) => `Set 18rem · adapts to ${actual}px`,
    cardsTitle: 'Cards',
    cardsLede: 'Single content surfaces with no default section borders and no heavy shadow.',
    executionStats: 'Execution stats',
    last24h: 'Last 24 hours',
    successFail: '124 succeeded / 4 failed',
    healthy: 'Healthy',
    viewDetails: 'View details',
    noFooter: 'No footer',
    contentOnly: 'Content only',
    compactBody: 'Verifies that optional parts leave no ghost padding.',
    descriptionTitle: 'Description list',
    descriptionLede: 'Eight detail pairs; values can combine Badge, Kbd, and links.',
    strategyName: 'Strategy',
    strategyId: 'Strategy ID',
    status: 'Status',
    created: 'Created',
    updated: 'Updated',
    frequency: 'Frequency',
    version: 'Version',
    notes: 'Notes',
    meanReversion: 'Mean reversion',
    running: 'Running',
    notesValue: 'Continues with the next parameter set after exchange confirmation.',
    empty: '—',
    longId: 'STR-001-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E',
  },
} as const

type Copy = (typeof copy)[Lang]

function Icon({ children }: { children: ReactNode }) {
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
      {children}
    </svg>
  )
}

function RefreshIcon() {
  return (
    <Icon>
      <path d="M13 8a5 5 0 1 1-1.46-3.54" />
      <path d="M13 2v3h-3" />
    </Icon>
  )
}

function FilterIcon() {
  return (
    <Icon>
      <path d="M2.5 3.5h11L9.5 8.25V13l-3-1.5V8.25z" />
    </Icon>
  )
}

function ViewIcon() {
  return (
    <Icon>
      <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" />
      <rect x="9" y="2.5" width="4.5" height="4.5" rx="1" />
      <rect x="2.5" y="9" width="4.5" height="4.5" rx="1" />
      <rect x="9" y="9" width="4.5" height="4.5" rx="1" />
    </Icon>
  )
}

function CopyIcon() {
  return (
    <Icon>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
    </Icon>
  )
}

function ExportIcon() {
  return (
    <Icon>
      <path d="M8 2.5v7" />
      <path d="M5.5 7.5 8 10l2.5-2.5" />
      <path d="M3 12.5h10" />
    </Icon>
  )
}

function DocsIcon() {
  return (
    <Icon>
      <path d="M6 3H3.5A1.5 1.5 0 0 0 2 4.5v8A1.5 1.5 0 0 0 3.5 14H6" />
      <path d="M10 3h2.5A1.5 1.5 0 0 1 14 4.5v8a1.5 1.5 0 0 1-1.5 1.5H10" />
      <path d="M8 1.5v13" />
    </Icon>
  )
}

function formatLayout(layout: Readonly<Record<string, string>>): string {
  return Object.entries(layout)
    .map(([id, value]) => `${id} ${value}`)
    .join(' · ')
}

function ToolbarSection({ t }: { t: Copy }) {
  const [pressed, setPressed] = useState(false)
  return (
    <div className="p3-panel-block" data-testid="p3-toolbar-block">
      <div className="p3-block-heading">
        <h3>{t.toolbarTitle}</h3>
        <p>{t.toolbarLede}</p>
      </div>

      <div className="p3-toolbar-row">
        <Toolbar.Root aria-label={t.toolbarLabel} data-testid="p3-toolbar">
          <Toolbar.Item size="md" aria-label={t.refresh}>
            <RefreshIcon />
          </Toolbar.Item>
          <Toolbar.Item size="md" aria-label={t.filter}>
            <FilterIcon />
          </Toolbar.Item>
          <Toolbar.Item size="md" aria-label={t.view}>
            <ViewIcon />
          </Toolbar.Item>
          <Toolbar.Separator />
          <Toolbar.Item size="md" aria-label={t.copy}>
            <CopyIcon />
          </Toolbar.Item>
          <Toolbar.Item size="md" aria-label={t.export} disabled>
            <ExportIcon />
          </Toolbar.Item>
          <Toolbar.Link href="#desktop" data-testid="p3-toolbar-link">
            <DocsIcon />
            {t.docs}
          </Toolbar.Link>
          <span className="p3-toolbar-spacer" />
          <Toolbar.Item size="md" variant="primary" data-testid="p3-toolbar-primary">
            {t.newStrategy}
          </Toolbar.Item>
        </Toolbar.Root>
      </div>

      <div className="p3-toolbar-states" data-testid="p3-toolbar-states-block">
        <span className="p3-inline-label">{t.statesTitle}</span>
        <Toolbar.Root aria-label={t.statesTitle} data-testid="p3-toolbar-states">
          <Toolbar.Item size="md" data-testid="p3-toolbar-normal">{t.normal}</Toolbar.Item>
          <Toolbar.Item
            size="md"
            data-testid="p3-toolbar-pressed"
            aria-pressed={pressed}
            onClick={() => setPressed((current) => !current)}
          >
            {t.pressed}
          </Toolbar.Item>
          <Toolbar.Item size="md" disabled data-testid="p3-toolbar-disabled">
            {t.disabled}
          </Toolbar.Item>
          <Toolbar.Item size="md" loading data-testid="p3-toolbar-loading">
            {t.saving}
          </Toolbar.Item>
        </Toolbar.Root>
        <p className="p3-block-note">{t.statesHint}</p>
      </div>

      <div className="p3-toolbar-vertical-row">
        <span className="p3-inline-label">{t.verticalLabel}</span>
        <Toolbar.Root
          aria-label={t.verticalLabel}
          orientation="vertical"
          data-testid="p3-toolbar-vertical"
        >
          <Toolbar.Item size="md" aria-label={t.refresh}>
            <RefreshIcon />
          </Toolbar.Item>
          <Toolbar.Item size="md" aria-label={t.filter}>
            <FilterIcon />
          </Toolbar.Item>
          <Toolbar.Separator />
          <Toolbar.Item size="md" aria-label={t.view}>
            <ViewIcon />
          </Toolbar.Item>
          <Toolbar.Item size="md" aria-label={t.copy}>
            <CopyIcon />
          </Toolbar.Item>
          <Toolbar.Item size="md" aria-label={t.export} disabled>
            <ExportIcon />
          </Toolbar.Item>
        </Toolbar.Root>
        <span className="p3-inline-hint">{t.verticalHint}</span>
      </div>
    </div>
  )
}

function ResizableSection({ t }: { t: Copy }) {
  const [layout, setLayout] = useState<Readonly<Record<string, string>>>({
    nav: '30%',
    detail: '70%',
  })
  const [commits, setCommits] = useState(0)
  const pixelPane = useRef<HTMLDivElement | null>(null)
  const remPane = useRef<HTMLDivElement | null>(null)
  const [unitWidths, setUnitWidths] = useState({ pixels: 0, rems: 0 })

  useEffect(() => {
    const measure = () =>
      setUnitWidths({
        pixels: Math.round(pixelPane.current?.getBoundingClientRect().width ?? 0),
        rems: Math.round(remPane.current?.getBoundingClientRect().width ?? 0),
      })
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    if (pixelPane.current !== null) observer.observe(pixelPane.current)
    if (remPane.current !== null) observer.observe(remPane.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="p3-panel-block" data-testid="p3-resizable-block">
      <div className="p3-block-heading">
        <h3>{t.resizableTitle}</h3>
        <p>{t.resizableLede}</p>
      </div>

      <div className="p3-resizable-scroll">
        <div className="p3-resizable-frame p3-resizable-wide">
          <Resizable.Root
            initialLayout={{ 'p3-desktop-nav': '30%', 'p3-desktop-detail': '70%' }}
            onLayoutChange={(next) => setLayout(next)}
            onLayoutCommit={() => setCommits((value) => value + 1)}
            data-testid="p3-resizable-horizontal"
            style={{ height: '100%' }}
          >
            <Resizable.Panel id="p3-desktop-nav" initialSize="30%" minimum="20%" maximum="45%">
              <Panel.Root className="p3-pane">
                <Panel.Header>
                  <strong>{t.navPane}</strong>
                  <Badge tone="neutral">12</Badge>
                </Panel.Header>
                <Panel.Body>
                  <p className="p3-pane-copy">{t.horizontalPane}</p>
                </Panel.Body>
              </Panel.Root>
            </Resizable.Panel>
            <Resizable.Handle
              aria-label={t.resizeNav}
              data-testid="p3-resizable-handle"
            />
            <Resizable.Panel id="p3-desktop-detail" minimum="50%">
              <Panel.Root className="p3-pane">
                <Panel.Header>
                  <strong>{t.detailPane}</strong>
                </Panel.Header>
                <Panel.Body>
                  <Resizable.Root
                    orientation="vertical"
                    initialLayout={{ 'p3-desktop-top': '50%', 'p3-desktop-bottom': '50%' }}
                    style={{ height: '100%' }}
                    data-testid="p3-resizable-nested"
                  >
                    <Resizable.Panel id="p3-desktop-top" minimum="30%">
                      <div className="p3-pane-surface">{t.topPane}</div>
                    </Resizable.Panel>
                    <Resizable.Handle
                      aria-label={t.resizeNested}
                      data-testid="p3-resizable-nested-handle"
                    />
                    <Resizable.Panel id="p3-desktop-bottom" minimum="30%">
                      <div className="p3-pane-surface">{t.bottomPane}</div>
                    </Resizable.Panel>
                  </Resizable.Root>
                </Panel.Body>
              </Panel.Root>
            </Resizable.Panel>
          </Resizable.Root>
        </div>
      </div>

      <div className="p3-resizable-readout" data-testid="p3-resizable-readout">
        <span>{t.layoutReadout(formatLayout(layout))}</span>
        <span>{t.commitReadout(commits)}</span>
      </div>

      <div className="p3-resizable-grid">
        <div className="p3-resizable-card" data-testid="p3-resizable-vertical">
          <span className="p3-inline-label">{t.verticalPane}</span>
          <div className="p3-resizable-frame p3-resizable-short">
            <Resizable.Root
              orientation="vertical"
              initialLayout={{ 'p3-desktop-upper': '50%', 'p3-desktop-lower': '50%' }}
              style={{ height: '100%' }}
            >
              <Resizable.Panel id="p3-desktop-upper">
                <div className="p3-pane-surface">{t.topPane}</div>
              </Resizable.Panel>
              <Resizable.Handle aria-label={t.resizeNested} />
              <Resizable.Panel id="p3-desktop-lower">
                <div className="p3-pane-surface">{t.bottomPane}</div>
              </Resizable.Panel>
            </Resizable.Root>
          </div>
        </div>

        <div className="p3-resizable-card" data-testid="p3-resizable-constraints">
          <span className="p3-inline-label">{t.resizeConstraints}</span>
          <div className="p3-resizable-frame p3-resizable-short">
            <Resizable.Root initialLayout={{ 'p3-desktop-constrained': '30%', 'p3-desktop-rest': '70%' }} style={{ height: '100%' }}>
              <Resizable.Panel id="p3-desktop-constrained" minimum="25%" maximum="40%">
                <div className="p3-pane-surface">25–40%</div>
              </Resizable.Panel>
              <Resizable.Handle
                aria-label={t.resizeConstraints}
                data-testid="p3-resizable-constrained-handle"
              />
              <Resizable.Panel id="p3-desktop-rest" minimum="60%">
                <div className="p3-pane-surface">60%+</div>
              </Resizable.Panel>
            </Resizable.Root>
          </div>
        </div>

        <div className="p3-resizable-card" data-testid="p3-resizable-disabled">
          <span className="p3-inline-label">{t.resizeDisabled}</span>
          <div className="p3-resizable-frame p3-resizable-short">
            <Resizable.Root
              disabled
              initialLayout={{ 'p3-desktop-fixed': '40%', 'p3-desktop-fluid': '60%' }}
              style={{ height: '100%' }}
            >
              <Resizable.Panel id="p3-desktop-fixed" disabled>
                <div className="p3-pane-surface">40%</div>
              </Resizable.Panel>
              <Resizable.Handle
                aria-label={t.resizeDisabled}
                disabled
                data-testid="p3-resizable-disabled-handle"
              />
              <Resizable.Panel id="p3-desktop-fluid" disabled>
                <div className="p3-pane-surface">60%</div>
              </Resizable.Panel>
            </Resizable.Root>
          </div>
        </div>

        <div className="p3-resizable-card" data-testid="p3-resizable-units">
          <span className="p3-inline-label">{t.unitsTitle}</span>
          <div className="p3-resizable-frame p3-resizable-short">
            <Resizable.Root style={{ height: '100%' }}>
              <Resizable.Panel id="p3-desktop-pixels" initialSize="240px" minimum="120px" maximum="360px">
                <div className="p3-pane-surface" ref={pixelPane}>
                  {t.unitPixels(unitWidths.pixels)}
                </div>
              </Resizable.Panel>
              <Resizable.Handle
                aria-label={t.resizeUnits}
                data-testid="p3-resizable-units-handle"
              />
              <Resizable.Panel id="p3-desktop-rems" initialSize="18rem">
                <div className="p3-pane-surface" ref={remPane}>
                  {t.unitRems(unitWidths.rems)}
                </div>
              </Resizable.Panel>
            </Resizable.Root>
          </div>
        </div>
      </div>
      <p className="p3-block-note">{t.unitsLede}</p>
    </div>
  )
}

function CardSection({ t }: { t: Copy }) {
  return (
    <div className="p3-panel-block" data-testid="p3-card-block">
      <div className="p3-block-heading">
        <h3>{t.cardsTitle}</h3>
        <p>{t.cardsLede}</p>
      </div>
      <div className="p3-card-grid">
        <Card.Root data-testid="p3-card-stats">
          <Card.Header>
            <Card.Title>{t.executionStats}</Card.Title>
            <Card.Description>{t.last24h}</Card.Description>
          </Card.Header>
          <Card.Content>
            <div className="p3-stat-value">128</div>
            <p className="p3-stat-help">{t.successFail}</p>
            <Badge tone="success">{t.healthy}</Badge>
          </Card.Content>
          <Card.Footer>
            <a className="p3-link" href="#data">
              {t.viewDetails}
            </a>
          </Card.Footer>
        </Card.Root>

        <Card.Root data-testid="p3-card-no-footer">
          <Card.Header>
            <Card.Title>{t.noFooter}</Card.Title>
            <Card.Description>{t.last24h}</Card.Description>
          </Card.Header>
          <Card.Content>
            <p className="p3-stat-help">{t.compactBody}</p>
          </Card.Content>
        </Card.Root>

        <Card.Root data-testid="p3-card-content-only">
          <Card.Content>
            <p className="p3-inline-label">{t.contentOnly}</p>
            <p className="p3-stat-help">{t.compactBody}</p>
          </Card.Content>
        </Card.Root>
      </div>
    </div>
  )
}

function DescriptionListSection({ t }: { t: Copy }) {
  return (
    <div className="p3-panel-block" data-testid="p3-description-list-block">
      <div className="p3-block-heading">
        <h3>{t.descriptionTitle}</h3>
        <p>{t.descriptionLede}</p>
      </div>
      <DescriptionList.Root data-testid="p3-description-list" className="p3-description-list">
        <DescriptionList.Term>{t.strategyName}</DescriptionList.Term>
        <DescriptionList.Description>
          <span className="p3-owner">
            <Avatar size="sm" name="Alex Chen" aria-hidden="true" />
            <a className="p3-link" href="#data">
              {t.meanReversion}
            </a>
          </span>
        </DescriptionList.Description>
        <DescriptionList.Term>{t.strategyId}</DescriptionList.Term>
        <DescriptionList.Description className="p3-mono">
          {t.longId}
        </DescriptionList.Description>
        <DescriptionList.Term>{t.status}</DescriptionList.Term>
        <DescriptionList.Description>
          <Badge tone="success">{t.running}</Badge>
        </DescriptionList.Description>
        <DescriptionList.Term>{t.created}</DescriptionList.Term>
        <DescriptionList.Description>2026-12-01 09:30</DescriptionList.Description>
        <DescriptionList.Term>{t.updated}</DescriptionList.Term>
        <DescriptionList.Description>2026-12-14 13:45</DescriptionList.Description>
        <DescriptionList.Term>{t.frequency}</DescriptionList.Term>
        <DescriptionList.Description>
          <Kbd>⌘</Kbd> <span aria-hidden="true">+</span> <Kbd>K</Kbd>
        </DescriptionList.Description>
        <DescriptionList.Term>{t.version}</DescriptionList.Term>
        <DescriptionList.Description>3.4.0</DescriptionList.Description>
        <DescriptionList.Term>{t.notes}</DescriptionList.Term>
        <DescriptionList.Description>{t.notesValue}</DescriptionList.Description>
      </DescriptionList.Root>
    </div>
  )
}

export function P3DesktopShowcase({ lang }: { lang: Lang }) {
  const t = copy[lang]
  return (
    <section
      className="p3-showcase"
      id="desktop"
      data-testid="p3-desktop-showcase"
      aria-labelledby="desktop-title"
    >
      <header className="p3-showcase-intro">
        <p className="docs-eyebrow">{t.eyebrow}</p>
        <h2 id="desktop-title">{t.title}</h2>
        <p className="docs-lede">{t.lede}</p>
      </header>
      <ToolbarSection t={t} />
      <ResizableSection t={t} />
      <CardSection t={t} />
      <DescriptionListSection t={t} />
    </section>
  )
}
