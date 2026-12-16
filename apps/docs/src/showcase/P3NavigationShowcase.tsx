import { useEffect, useState, type ReactNode } from 'react'
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Collapsible,
  DescriptionList,
  DropdownMenu,
  EmptyState,
  Field,
  IconButton,
  Input,
  Kbd,
  Pagination,
  Panel,
  Select,
  Skeleton,
  Switch,
  Tabs,
  Toast,
  useToast,
} from '@xunserver/xui'
import type { Lang } from '../router'
import './P3NavigationShowcase.css'

const copy = {
  zh: {
    eyebrow: 'XUI 2.0 · P3',
    title: '导航与紧凑设置',
    lede: 'Tabs、Accordion、Collapsible、Breadcrumb、Pagination 与 Panel 共用导航行高、细线分隔和连续表面。下方场景 B 直接使用发布包组件，可切换 tabs、展开分组、翻动分页并查看真实焦点状态。',
    navStates: '导航组件状态',
    navStatesLede: '横向与纵向 Tabs、多开 Accordion、独立 Collapsible、长路径 Breadcrumb 与边界分页。',
    statesTabsAuto: '横向 Tabs · 自动激活',
    statesTabsVertical: '纵向 Tabs · 200px',
    statesAccordion: 'Accordion · 多开',
    statesCollapsible: 'Collapsible · 独立区域',
    statesBreadcrumb: 'Breadcrumb · 6 级路径',
    statesPagination: 'Pagination · 20 页与 10000 页',
    statesPanel: 'Panel · 并排接缝',
    statesFeedback: 'Panel · 状态组合',
    panelLeft: '左栏',
    panelRight: '右栏',
    feedbackEmpty: '暂无记录',
    feedbackEmptyBody: '创建第一条记录开始使用。',
    feedbackAlert: '同步完成',
    sceneB: '场景 B：紧凑设置与详情',
    sceneBLede: '960×600 参考布局：面包屑、标题、manual Tabs、Panel 中的 Accordion 与 Collapsible、右侧 DescriptionList、Avatar 与 Kbd。',
    workspace: '工作区',
    strategies: '策略',
    strategy: '均值回归',
    pageTitle: '均值回归',
    pageDesc: '在保存后更新执行参数、风险限制与权限范围。',
    cancel: '取消',
    save: '保存设置',
    tabGeneral: '常规',
    tabExecution: '执行',
    tabPermissions: '权限',
    galleryAll: '全部策略。',
    galleryRunning: '运行中策略。',
    galleryArchived: '已归档策略。',
    tabAll: '全部',
    tabRunning: '运行中',
    tabArchived: '已归档',
    summary: '摘要',
    generalPanel: '常规设置',
    executionPanel: '执行参数',
    permissionsPanel: '权限范围',
    version: 'v3',
    more: '更多操作',
    duplicate: '复制设置',
    duplicateDone: '设置已复制为草稿副本。',
    archiveStrategy: '归档策略',
    archiveDone: '策略已归档。',
    archivedStatus: '已归档',
    copyBadge: '草稿副本',
    general: '基本信息',
    execution: '执行参数',
    risk: '风险限制',
    permissions: '访问权限',
    strategyName: '策略名称',
    strategyDescription: '策略说明',
    descriptionValue: '日频均值回归，收盘前 30 分钟执行。',
    venue: '交易场所',
    venueValue: 'NASDAQ',
    quantity: '数量',
    quantityValue: '120',
    autoRefresh: '自动刷新',
    dailyLoss: '日损失上限',
    dailyLossValue: '2,500.00',
    dailyLossHelp: '达到上限后暂停新订单。',
    notes: '备注',
    notesValue: '长文本用于验证窄容器与 Body 滚动，不会撑破面板。',
    longNote:
      '这是一段用于验证长表单滚动的说明文字。它包含执行窗口、滑点上限、重试策略和审计要求，内容较长但应只在 Panel.Body 内滚动，Header 始终可见。',
    advanced: '高级选项',
    timeout: '超时（秒）',
    timeoutValue: '30',
    retries: '重试次数',
    retriesValue: '3',
    reference: '参考 ID',
    referenceValue: 'example',
    accessHint: '只有策略所有者和管理员可以修改执行参数。',
    adminOnly: '允许管理员编辑',
    closePanel: '关闭',
    details: '详情',
    detailName: '策略名称',
    detailId: '策略 ID',
    detailStatus: '状态',
    detailCreated: '创建时间',
    detailUpdated: '更新时间',
    detailFrequency: '执行频率',
    detailVersion: '当前版本',
    detailNotes: '备注',
    detailNameValue: '均值回归',
    detailIdValue: 'STR-001',
    detailStatusValue: '运行中',
    detailCreatedValue: '2026-03-01 09:30',
    detailUpdatedValue: '2026-12-14 10:12',
    detailFrequencyValue: '每日一次',
    detailVersionValue: 'v3',
    detailNotesValue: '收盘前执行',
    avatarName: '杨小明',
    statsTitle: '执行统计',
    statsDesc: '最近 24 小时',
    statsValue: '128',
    statsAux: '成功 124 / 失败 4',
    viewDetails: '查看详情',
    shortcutSave: '保存',
    shortcutSearch: '搜索',
    shortcutClose: '关闭',
    alertTitle: '配置已保存',
    alertBody: '执行参数与风险限制已更新，下一次执行生效。',
    dismiss: '知道了',
    toastSaved: '设置已保存',
    toastCancelled: '已取消更改',
    manualHint: 'Manual Tabs：方向键只移动焦点，Enter/Space 才切换。',
    longLabel: '这是一个用于窄容器换行的长中文分组名称与执行参数说明',
    longEnglish: 'STR-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E',
    pageInfo: (page: number) => `第 ${page} 页`,
  },
  en: {
    eyebrow: 'XUI 2.0 · P3',
    title: 'Navigation and compact settings',
    lede: 'Tabs, Accordion, Collapsible, Breadcrumb, Pagination, and Panel share one navigation row height, hairline dividers, and a continuous surface. Scene B below uses published components only: switch tabs, expand groups, page, and inspect real focus states.',
    navStates: 'Navigation states',
    navStatesLede: 'Horizontal and vertical Tabs, multi-open Accordion, independent Collapsible, a long Breadcrumb, and boundary Pagination.',
    statesTabsAuto: 'Horizontal Tabs · automatic',
    statesTabsVertical: 'Vertical Tabs · 200px',
    statesAccordion: 'Accordion · multiple',
    statesCollapsible: 'Collapsible · independent region',
    statesBreadcrumb: 'Breadcrumb · six levels',
    statesPagination: 'Pagination · 20 and 10,000 pages',
    statesPanel: 'Panel · adjacent seam',
    statesFeedback: 'Panel · state composition',
    panelLeft: 'Left pane',
    panelRight: 'Right pane',
    feedbackEmpty: 'No records yet',
    feedbackEmptyBody: 'Create the first record to begin.',
    feedbackAlert: 'Sync complete',
    sceneB: 'Scene B: compact settings and detail',
    sceneBLede: 'A 960×600 reference: breadcrumb, title, manual Tabs, Accordion and Collapsible inside Panels, and DescriptionList, Avatar, and Kbd on the right.',
    workspace: 'Workspace',
    strategies: 'Strategies',
    strategy: 'Mean reversion',
    pageTitle: 'Mean reversion',
    pageDesc: 'Update execution parameters, risk limits, and permissions after saving.',
    cancel: 'Cancel',
    save: 'Save settings',
    tabGeneral: 'General',
    tabExecution: 'Execution',
    tabPermissions: 'Permissions',
    galleryAll: 'All strategies.',
    galleryRunning: 'Running strategies.',
    galleryArchived: 'Archived strategies.',
    tabAll: 'All',
    tabRunning: 'Running',
    tabArchived: 'Archived',
    summary: 'Summary',
    generalPanel: 'General settings',
    executionPanel: 'Execution parameters',
    permissionsPanel: 'Permissions',
    version: 'v3',
    more: 'More actions',
    duplicate: 'Duplicate settings',
    duplicateDone: 'Settings duplicated as a draft copy.',
    archiveStrategy: 'Archive strategy',
    archiveDone: 'Strategy archived.',
    archivedStatus: 'Archived',
    copyBadge: 'Draft copy',
    general: 'General',
    execution: 'Execution',
    risk: 'Risk limits',
    permissions: 'Access',
    strategyName: 'Strategy name',
    strategyDescription: 'Description',
    descriptionValue: 'Daily mean reversion that runs 30 minutes before the close.',
    venue: 'Venue',
    venueValue: 'NASDAQ',
    quantity: 'Quantity',
    quantityValue: '120',
    autoRefresh: 'Auto refresh',
    dailyLoss: 'Daily loss limit',
    dailyLossValue: '2,500.00',
    dailyLossHelp: 'New orders pause when the limit is reached.',
    notes: 'Notes',
    notesValue: 'A long value used to verify narrow containers and body scrolling without breaking the panel.',
    longNote:
      'This longer note verifies form scrolling. It covers the execution window, slippage limits, retry policy, and audit requirements. The content should scroll only inside Panel.Body while the header stays visible.',
    advanced: 'Advanced options',
    timeout: 'Timeout (seconds)',
    timeoutValue: '30',
    retries: 'Retry limit',
    retriesValue: '3',
    reference: 'Reference ID',
    referenceValue: 'example',
    accessHint: 'Only the strategy owner and administrators can change execution parameters.',
    adminOnly: 'Allow administrators to edit',
    closePanel: 'Close',
    details: 'Details',
    detailName: 'Strategy',
    detailId: 'Strategy ID',
    detailStatus: 'Status',
    detailCreated: 'Created',
    detailUpdated: 'Updated',
    detailFrequency: 'Frequency',
    detailVersion: 'Version',
    detailNotes: 'Notes',
    detailNameValue: 'Mean reversion',
    detailIdValue: 'STR-001',
    detailStatusValue: 'Running',
    detailCreatedValue: '2026-03-01 09:30',
    detailUpdatedValue: '2026-12-14 10:12',
    detailFrequencyValue: 'Daily',
    detailVersionValue: 'v3',
    detailNotesValue: 'Runs before the close',
    avatarName: 'Alex Chen',
    statsTitle: 'Execution stats',
    statsDesc: 'Last 24 hours',
    statsValue: '128',
    statsAux: '124 succeeded / 4 failed',
    viewDetails: 'View details',
    shortcutSave: 'Save',
    shortcutSearch: 'Search',
    shortcutClose: 'Close',
    alertTitle: 'Settings saved',
    alertBody: 'Execution parameters and risk limits were updated for the next run.',
    dismiss: 'Got it',
    toastSaved: 'Settings saved',
    toastCancelled: 'Changes cancelled',
    manualHint: 'Manual Tabs: arrow keys move focus; Enter/Space changes the panel.',
    longLabel: 'A deliberately long Chinese group name and execution parameter description for narrow containers',
    longEnglish: 'STR-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E',
    pageInfo: (page: number) => `Page ${page}`,
  },
} as const

function ToastViewportGate() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Toast.Viewport /> : null
}

function GalleryBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="p3-nav-block">
      <h3>{title}</h3>
      {children}
    </div>
  )
}

function StateGallery({ t }: { t: (typeof copy)[Lang] }) {
  const [page, setPage] = useState(7)
  const [bigPage, setBigPage] = useState(5000)
  return (
    <div className="p3-nav-gallery" data-testid="p3-nav-states">
      <GalleryBlock title={t.statesTabsAuto}>
        <Tabs.Root defaultValue="all">
          <Tabs.List aria-label={t.statesTabsAuto}>
            <Tabs.Trigger value="all">{t.tabAll}</Tabs.Trigger>
            <Tabs.Trigger value="running">{t.tabRunning}</Tabs.Trigger>
            <Tabs.Trigger value="archived">{t.tabArchived}</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="all">{t.pageInfo(1)} · {t.galleryAll}</Tabs.Content>
          <Tabs.Content value="running">{t.pageInfo(1)} · {t.galleryRunning}</Tabs.Content>
          <Tabs.Content value="archived">{t.pageInfo(1)} · {t.galleryArchived}</Tabs.Content>
        </Tabs.Root>
      </GalleryBlock>

      <GalleryBlock title={t.statesTabsVertical}>
        <Tabs.Root defaultValue="summary" orientation="vertical">
          <Tabs.List aria-label={t.statesTabsVertical} style={{ width: 200 }}>
            <Tabs.Trigger value="summary">{t.summary}</Tabs.Trigger>
            <Tabs.Trigger value="execution">{t.execution}</Tabs.Trigger>
            <Tabs.Trigger value="permissions">{t.tabPermissions}</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="summary">{t.detailNameValue}</Tabs.Content>
          <Tabs.Content value="execution">{t.executionPanel}</Tabs.Content>
          <Tabs.Content value="permissions">{t.permissionsPanel}</Tabs.Content>
        </Tabs.Root>
      </GalleryBlock>

      <GalleryBlock title={t.statesAccordion}>
        <Accordion.Root selectionMode="multiple" defaultValue={['general', 'risk']}>
          <Accordion.Item value="general">
            <Accordion.Header>
              <Accordion.Trigger>
                <span>{t.general}</span>
                <Accordion.Indicator />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content
              aria-label={`${t.general} — ${t.statesAccordion}`}
              aria-labelledby={undefined}
            >
              {t.descriptionValue}
            </Accordion.Content>
          </Accordion.Item>
          <Accordion.Item value="execution">
            <Accordion.Header>
              <Accordion.Trigger>
                <span>{t.execution}</span>
                <Accordion.Indicator />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content
              aria-label={`${t.execution} — ${t.statesAccordion}`}
              aria-labelledby={undefined}
            >
              {t.longNote}
            </Accordion.Content>
          </Accordion.Item>
          <Accordion.Item value="risk">
            <Accordion.Header>
              <Accordion.Trigger>
                <span>{t.risk}</span>
                <Accordion.Indicator />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content
              aria-label={`${t.risk} — ${t.statesAccordion}`}
              aria-labelledby={undefined}
            >
              {t.dailyLossHelp}
            </Accordion.Content>
          </Accordion.Item>
        </Accordion.Root>
      </GalleryBlock>

      <GalleryBlock title={t.statesCollapsible}>
        <Collapsible.Root>
          <Collapsible.Trigger>
            <span>{t.advanced}</span>
            <Collapsible.Indicator />
          </Collapsible.Trigger>
          <Collapsible.Content keepMounted>
            <Field.Root>
              <Field.Label>{t.reference}</Field.Label>
              <Input defaultValue="gallery" />
            </Field.Root>
          </Collapsible.Content>
        </Collapsible.Root>
      </GalleryBlock>

      <GalleryBlock title={t.statesBreadcrumb}>
        <Breadcrumb.Root aria-label={t.statesBreadcrumb}>
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#workspace">{t.workspace}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#strategies">{t.strategies}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#execution">{t.execution}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#risk">{t.risk}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#audit">{t.longEnglish}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Page>{t.strategy}</Breadcrumb.Page>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
      </GalleryBlock>

      <GalleryBlock title={t.statesPagination}>
        <div className="p3-nav-pagination-stack">
          <Pagination page={page} pageCount={20} onPageChange={setPage} label={`${t.statesPagination} 1`} />
          <span className="p3-nav-page-state">{t.pageInfo(page)}</span>
          <Pagination page={bigPage} pageCount={10000} onPageChange={setBigPage} label={`${t.statesPagination} 2`} />
          <span className="p3-nav-page-state">{t.pageInfo(bigPage)}</span>
        </div>
      </GalleryBlock>

      <GalleryBlock title={t.statesPanel}>
        <div className="p3-nav-adjacent" data-testid="p3-panel-adjacent">
          <Panel.Root>
            <Panel.Header>{t.panelLeft}</Panel.Header>
            <Panel.Body>{t.detailNameValue}</Panel.Body>
          </Panel.Root>
          <Panel.Root>
            <Panel.Header>{t.panelRight}</Panel.Header>
            <Panel.Body>{t.detailFrequencyValue}</Panel.Body>
          </Panel.Root>
        </div>
      </GalleryBlock>

      <GalleryBlock title={t.statesFeedback}>
        <Panel.Root data-testid="p3-panel-feedback">
          <Panel.Header>
            <span>{t.statesFeedback}</span>
            <Badge tone="success">{t.version}</Badge>
          </Panel.Header>
          <Panel.Body>
            <div className="p3-field-stack">
              <Alert.Root tone="success">
                <Alert.Title>{t.feedbackAlert}</Alert.Title>
              </Alert.Root>
              <Skeleton shape="text" />
              <Skeleton shape="text" style={{ width: '60%' }} />
              <EmptyState.Root>
                <EmptyState.Title>{t.feedbackEmpty}</EmptyState.Title>
                <EmptyState.Description>{t.feedbackEmptyBody}</EmptyState.Description>
                <EmptyState.Actions>
                  <Button size="sm" variant="outline">
                    {t.viewDetails}
                  </Button>
                </EmptyState.Actions>
              </EmptyState.Root>
            </div>
          </Panel.Body>
        </Panel.Root>
      </GalleryBlock>
    </div>
  )
}

function GeneralSettings({ t }: { t: (typeof copy)[Lang] }) {
  return (
    <Accordion.Root selectionMode="single" defaultValue="general" allowCollapse>
      <Accordion.Item value="general">
        <Accordion.Header>
          <Accordion.Trigger>
            <span>{t.general}</span>
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content
          aria-label={`${t.general} — ${t.generalPanel}`}
          aria-labelledby={undefined}
        >
          <div className="p3-field-stack">
            <Field.Root>
              <Field.Label>{t.strategyName}</Field.Label>
              <Input defaultValue={t.detailNameValue} />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.strategyDescription}</Field.Label>
              <Input defaultValue={t.descriptionValue} />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.notes}</Field.Label>
              <Input defaultValue={t.notesValue} />
            </Field.Root>
          </div>
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="execution">
        <Accordion.Header>
          <Accordion.Trigger>
            <span>{t.execution}</span>
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content
          aria-label={`${t.execution} — ${t.generalPanel}`}
          aria-labelledby={undefined}
        >
          <div className="p3-field-stack">
            <Field.Root>
              <Field.Label>{t.venue}</Field.Label>
              <Select.Root defaultValue="nasdaq">
                <Select.Trigger aria-label={t.venue}>
                  <Select.Value placeholder={t.venue} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="nasdaq" textValue="NASDAQ">NASDAQ</Select.Item>
                  <Select.Item value="nyse" textValue="NYSE">NYSE</Select.Item>
                  <Select.Item value="arca" textValue="ARCA">ARCA</Select.Item>
                </Select.Content>
              </Select.Root>
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.quantity}</Field.Label>
              <Input defaultValue={t.quantityValue} inputMode="decimal" />
            </Field.Root>
            <label className="p3-switch-row">
              <Switch defaultChecked />
              <span>{t.autoRefresh}</span>
            </label>
          </div>
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="risk">
        <Accordion.Header>
          <Accordion.Trigger>
            <span>{t.risk}</span>
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content
          aria-label={`${t.risk} — ${t.generalPanel}`}
          aria-labelledby={undefined}
        >
          <div className="p3-field-stack">
            <Field.Root>
              <Field.Label>{t.dailyLoss}</Field.Label>
              <Input defaultValue={t.dailyLossValue} inputMode="decimal" />
              <Field.Description>{t.dailyLossHelp}</Field.Description>
            </Field.Root>
            <p className="p3-long-copy">{t.longNote}</p>
            <p className="p3-long-copy">{t.longNote}</p>
            <p className="p3-long-copy">{t.longLabel}</p>
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
}

function ExecutionSettings({ t }: { t: (typeof copy)[Lang] }) {
  return (
    <Accordion.Root selectionMode="single" defaultValue="venue" allowCollapse>
      <Accordion.Item value="venue">
        <Accordion.Header>
          <Accordion.Trigger>
            <span>{t.venue}</span>
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>
          <div className="p3-field-stack">
            <Field.Root>
              <Field.Label>{t.venue}</Field.Label>
              <Input defaultValue={t.venueValue} />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.quantity}</Field.Label>
              <Input defaultValue={t.quantityValue} inputMode="decimal" />
            </Field.Root>
          </div>
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="window">
        <Accordion.Header>
          <Accordion.Trigger>
            <span>{t.advanced}</span>
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>
          <div className="p3-field-stack">
            <Field.Root>
              <Field.Label>{t.timeout}</Field.Label>
              <Input defaultValue={t.timeoutValue} inputMode="numeric" />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t.retries}</Field.Label>
              <Input defaultValue={t.retriesValue} inputMode="numeric" />
            </Field.Root>
            <label className="p3-switch-row">
              <Switch defaultChecked />
              <span>{t.autoRefresh}</span>
            </label>
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
}

function PermissionSettings({ t }: { t: (typeof copy)[Lang] }) {
  return (
    <Accordion.Root selectionMode="single" defaultValue="access" allowCollapse>
      <Accordion.Item value="access">
        <Accordion.Header>
          <Accordion.Trigger>
            <span>{t.permissions}</span>
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>
          <div className="p3-field-stack">
            <p className="p3-long-copy">{t.accessHint}</p>
            <label className="p3-switch-row">
              <Switch defaultChecked />
              <span>{t.adminOnly}</span>
            </label>
            <Field.Root disabled>
              <Field.Label>{t.detailId}</Field.Label>
              <Input defaultValue={t.detailIdValue} disabled />
            </Field.Root>
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
}

function SceneB({ t, onSave, onCancel }: { t: (typeof copy)[Lang]; onSave: () => void; onCancel: () => void }) {
  const [alertVisible, setAlertVisible] = useState(true)
  const [feedback, setFeedback] = useState('')
  const [archived, setArchived] = useState(false)
  const [duplicated, setDuplicated] = useState(false)
  const handleSave = () => {
    setFeedback('')
    setAlertVisible(true)
    onSave()
  }
  const statusText = archived ? t.archivedStatus : t.detailStatusValue
  return (
    <section className="p3-scene-b" data-testid="p3-scene-b" aria-labelledby="p3-scene-b-title">
      <div className="p3-scene-b-top">
        <Breadcrumb.Root
          data-testid="p3-scene-b-breadcrumb"
          aria-label={`${t.sceneB} — ${t.workspace}`}
        >
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#workspace">{t.workspace}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#strategies">{t.strategies}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.Page>{t.strategy}</Breadcrumb.Page>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
        <div className="p3-scene-b-actions">
          <Button data-testid="p3-scene-b-cancel" variant="outline" onClick={onCancel}>
            {t.cancel}
          </Button>
          <Button data-testid="p3-scene-b-save" variant="primary" onClick={handleSave}>
            {t.save}
          </Button>
        </div>
      </div>

      <div className="p3-scene-b-heading">
        <div>
          <h3 id="p3-scene-b-title">{t.pageTitle}</h3>
          <p>{t.pageDesc}</p>
        </div>
        <span className="p3-scene-b-hint">{t.manualHint}</span>
      </div>

      <Tabs.Root defaultValue="general" activationMode="manual">
        <div data-testid="p3-scene-b-tabs">
          <Tabs.List aria-label={t.pageTitle}>
            <Tabs.Trigger value="general">{t.tabGeneral}</Tabs.Trigger>
            <Tabs.Trigger value="execution">{t.tabExecution}</Tabs.Trigger>
            <Tabs.Trigger value="permissions">{t.tabPermissions}</Tabs.Trigger>
          </Tabs.List>
        </div>

        <div className="p3-scene-b-grid">
          <div className="p3-scene-b-main">
            <Tabs.Content value="general">
              <Panel.Root className="p3-settings-panel" data-testid="p3-scene-b-settings-panel">
                <Panel.Header>
                  <span>{t.generalPanel}</span>
                  <Badge tone="primary">{t.version}</Badge>
                  <span className="p3-panel-actions">
                    <DropdownMenu.Root>
                      <DropdownMenu.Trigger
                        render={
                          <IconButton
                            label={t.more}
                            size="sm"
                            variant="ghost"
                            data-testid="p3-scene-b-more"
                          >
                            <span aria-hidden="true">⋯</span>
                          </IconButton>
                        }
                      />
                      <DropdownMenu.Content data-testid="p3-scene-b-more-menu">
                        <DropdownMenu.Label>{t.more}</DropdownMenu.Label>
                        <DropdownMenu.Item
                          typeaheadText={t.save}
                          data-testid="p3-scene-b-menu-save"
                          onActivate={handleSave}
                        >
                          {t.save}
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          typeaheadText={t.duplicate}
                          data-testid="p3-scene-b-menu-duplicate"
                          onActivate={() => {
                            setAlertVisible(false)
                            setDuplicated(true)
                            setFeedback(t.duplicateDone)
                          }}
                        >
                          {t.duplicate}
                        </DropdownMenu.Item>
                        <DropdownMenu.Separator />
                        <DropdownMenu.Item
                          typeaheadText={t.archiveStrategy}
                          data-testid="p3-scene-b-menu-archive"
                          onActivate={() => {
                            setAlertVisible(false)
                            setArchived(true)
                            setFeedback(t.archiveDone)
                          }}
                        >
                          {t.archiveStrategy}
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Root>
                  </span>
                </Panel.Header>
                <Panel.Body>
                  <GeneralSettings t={t} />
                  <div className="p3-advanced">
                    <Collapsible.Root>
                      <Collapsible.Trigger>
                        <span>{t.advanced}</span>
                        <Collapsible.Indicator />
                      </Collapsible.Trigger>
                      <Collapsible.Content keepMounted>
                        <div className="p3-field-stack">
                          <Field.Root>
                            <Field.Label>{t.timeout}</Field.Label>
                            <Input defaultValue={t.timeoutValue} inputMode="numeric" />
                          </Field.Root>
                          <Field.Root>
                            <Field.Label>{t.retries}</Field.Label>
                            <Input defaultValue={t.retriesValue} inputMode="numeric" />
                          </Field.Root>
                          <Field.Root>
                            <Field.Label>{t.reference}</Field.Label>
                            <Input
                              data-testid="p3-scene-b-advanced-input"
                              defaultValue={t.referenceValue}
                            />
                          </Field.Root>
                        </div>
                      </Collapsible.Content>
                    </Collapsible.Root>
                  </div>
                  <div data-testid="p3-scene-b-multiple">
                  <Accordion.Root
                    selectionMode="multiple"
                    defaultValue={['execution', 'permissions']}
                  >
                    <Accordion.Item value="execution">
                      <Accordion.Header>
                        <Accordion.Trigger>
                          <span>{t.tabExecution}</span>
                          <Accordion.Indicator />
                        </Accordion.Trigger>
                      </Accordion.Header>
                      <Accordion.Content>{t.descriptionValue}</Accordion.Content>
                    </Accordion.Item>
                    <Accordion.Item value="permissions">
                      <Accordion.Header>
                        <Accordion.Trigger>
                          <span>{t.tabPermissions}</span>
                          <Accordion.Indicator />
                        </Accordion.Trigger>
                      </Accordion.Header>
                      <Accordion.Content>{t.notesValue}</Accordion.Content>
                    </Accordion.Item>
                  </Accordion.Root>
                  </div>
                </Panel.Body>
              </Panel.Root>
            </Tabs.Content>
            <Tabs.Content value="execution">
              <Panel.Root className="p3-settings-panel">
                <Panel.Header>
                  <span>{t.executionPanel}</span>
                  <Badge tone="neutral">{t.version}</Badge>
                </Panel.Header>
                <Panel.Body>
                  <ExecutionSettings t={t} />
                </Panel.Body>
              </Panel.Root>
            </Tabs.Content>
            <Tabs.Content value="permissions">
              <Panel.Root className="p3-settings-panel">
                <Panel.Header>
                  <span>{t.permissionsPanel}</span>
                  <Badge tone="warning">{t.tabPermissions}</Badge>
                </Panel.Header>
                <Panel.Body>
                  <PermissionSettings t={t} />
                </Panel.Body>
              </Panel.Root>
            </Tabs.Content>
          </div>

          <aside className="p3-scene-b-aside" aria-label={t.sceneB}>
            <Panel.Root data-testid="p3-scene-b-details">
              <Panel.Header>
                <span>{t.details}</span>
                <Badge
                  tone={archived ? 'neutral' : 'success'}
                  data-testid="p3-scene-b-status"
                >
                  {statusText}
                </Badge>
                {duplicated ? (
                  <Badge tone="neutral" data-testid="p3-scene-b-copy-state">
                    {t.copyBadge}
                  </Badge>
                ) : null}
              </Panel.Header>
              <Panel.Body>
                <div className="p3-identity">
                  <Avatar size="md" name={t.avatarName} aria-hidden="true" />
                  <div>
                    <strong>{t.avatarName}</strong>
                    <span>{t.detailIdValue}</span>
                  </div>
                </div>
                <DescriptionList.Root className="p3-detail-list">
                  <DescriptionList.Term>{t.detailName}</DescriptionList.Term>
                  <DescriptionList.Description>{t.detailNameValue}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailId}</DescriptionList.Term>
                  <DescriptionList.Description>{t.detailIdValue}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailStatus}</DescriptionList.Term>
                  <DescriptionList.Description>
                    <Badge
                      tone={archived ? 'neutral' : 'success'}
                      data-testid="p3-scene-b-detail-status"
                    >
                      {statusText}
                    </Badge>
                  </DescriptionList.Description>
                  <DescriptionList.Term>{t.detailCreated}</DescriptionList.Term>
                  <DescriptionList.Description>{t.detailCreatedValue}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailUpdated}</DescriptionList.Term>
                  <DescriptionList.Description>{t.detailUpdatedValue}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailFrequency}</DescriptionList.Term>
                  <DescriptionList.Description>{t.detailFrequencyValue}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailVersion}</DescriptionList.Term>
                  <DescriptionList.Description>{t.detailVersionValue}</DescriptionList.Description>
                  <DescriptionList.Term>{t.detailNotes}</DescriptionList.Term>
                  <DescriptionList.Description>{t.detailNotesValue}</DescriptionList.Description>
                </DescriptionList.Root>
                <div className="p3-shortcuts" aria-label={t.details}>
                  <span>
                    <Kbd>⌘</Kbd> <Kbd>S</Kbd> {t.shortcutSave}
                  </span>
                  <span>
                    <Kbd>/</Kbd> {t.shortcutSearch}
                  </span>
                  <span>
                    <Kbd>Esc</Kbd> {t.shortcutClose}
                  </span>
                </div>
              </Panel.Body>
            </Panel.Root>

            <Card.Root className="p3-stat-card" data-testid="p3-scene-b-card">
              <Card.Header>
                <Card.Title>{t.statsTitle}</Card.Title>
                <Card.Description>{t.statsDesc}</Card.Description>
              </Card.Header>
              <Card.Content>
                <p className="p3-stat-value">{t.statsValue}</p>
                <p className="p3-stat-aux">{t.statsAux}</p>
              </Card.Content>
              <Card.Footer>
                <Button size="sm" variant="ghost">
                  {t.viewDetails}
                </Button>
              </Card.Footer>
            </Card.Root>
          </aside>
        </div>
      </Tabs.Root>

      {feedback !== '' ? (
        <Alert.Root tone="info" data-testid="p3-scene-b-feedback">
          <Alert.Title>{feedback}</Alert.Title>
          <Alert.Action>
            <Button size="sm" variant="outline" onClick={() => setFeedback('')}>
              {t.dismiss}
            </Button>
          </Alert.Action>
        </Alert.Root>
      ) : null}

      {alertVisible ? (
        <Alert.Root tone="success" data-testid="p3-scene-b-alert">
          <Alert.Title>{t.alertTitle}</Alert.Title>
          <Alert.Description>{t.alertBody}</Alert.Description>
          <Alert.Action>
            <Button size="sm" variant="outline" onClick={() => setAlertVisible(false)}>
              {t.dismiss}
            </Button>
          </Alert.Action>
        </Alert.Root>
      ) : null}
    </section>
  )
}

function SceneBWithToast({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const toast = useToast()
  return (
    <SceneB
      t={t}
      onSave={() => toast.show({ title: t.toastSaved, tone: 'success', duration: 3200 })}
      onCancel={() => toast.show({ title: t.toastCancelled, tone: 'info', duration: 2600 })}
    />
  )
}

export function P3NavigationShowcase({ lang }: { lang: Lang }) {
  const t = copy[lang]
  return (
    <Toast.Provider
      max={2}
      duration={4000}
      label={lang === 'zh' ? '通知（导航场景）' : 'Notifications (navigation scene)'}
    >
      <section
        className="p3-nav-showcase"
        id="navigation"
        data-testid="p3-navigation-showcase"
        aria-labelledby="p3-navigation-title"
      >
        <header className="p3-nav-intro">
          <div>
            <p className="docs-eyebrow">{t.eyebrow}</p>
            <h2 id="p3-navigation-title">{t.title}</h2>
            <p className="docs-lede">{t.lede}</p>
          </div>
          <span className="p3-nav-tag">{t.navStates}</span>
        </header>
        <section className="p3-nav-states" aria-labelledby="p3-nav-states-title">
          <header className="p3-nav-section-header">
            <h3 id="p3-nav-states-title">{t.navStates}</h3>
            <p>{t.navStatesLede}</p>
          </header>
          <StateGallery t={t} />
        </section>
        <section className="p3-nav-scene" aria-labelledby="p3-nav-scene-title">
          <header className="p3-nav-section-header">
            <h3 id="p3-nav-scene-title">{t.sceneB}</h3>
            <p>{t.sceneBLede}</p>
          </header>
          <SceneBWithToast lang={lang} />
        </section>
        <ToastViewportGate />
      </section>
    </Toast.Provider>
  )
}
