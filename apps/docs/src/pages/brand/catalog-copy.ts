import type { Lang } from '../../router'

export interface CatalogPreviewCopy {
  save: string
  cancel: string
  apply: string
  remove: string
  rename: string
  duplicate: string
  export: string
  more: string
  refresh: string
  filter: string
  columns: string
  searchInstrument: string
  emailLabel: string
  emailValue: string
  emailHelp: string
  symbolValue: string
  quantityValue: string
  dateValue: string
  month: string
  weekdays: readonly string[]
  days: readonly number[]
  selectedDay: number
  remember: string
  partial: string
  daily: string
  weekly: string
  liveUpdates: string
  autoRestart: string
  notesPlaceholder: string
  venueNasdaq: string
  venueNyse: string
  moreSymbols: readonly string[]
  alertTitle: string
  alertBody: string
  emptyTitle: string
  emptyBody: string
  syncLabel: string
  loadingLabel: string
  toastTitle: string
  toastBody: string
  panelTitle: string
  panelItem1: string
  panelItem2: string
  execution: string
  executionBody: string
  risk: string
  riskBody: string
  advanced: string
  advancedBody: string
  overview: string
  runs: string
  settings: string
  positions: string
  breadcrumbHome: string
  breadcrumbCatalog: string
  breadcrumbCurrent: string
  tooltipTrigger: string
  tooltipText: string
  dialogTitle: string
  dialogBody: string
  confirmDeleteTitle: string
  confirmDeleteBody: string
  drawerTitle: string
  drawerBody: string
  popoverTitle: string
  popoverBody: string
  cardTitle: string
  cardBody: string
  descStatus: string
  descReady: string
  descId: string
  separatorLabel: string
  navLabel: string
  contentLabel: string
  statusRunning: string
  statusDraft: string
  statusFailed: string
  badgeLabels: readonly string[]
  tableColumns: readonly string[]
  gridColumns: readonly string[]
  pins: { pinned: string; day: string; week: string; month: string }
  localeNote: string
  hiddenNote: string
}

export interface CatalogCopy {
  eyebrow: string
  title: string
  lede: string
  meta: { core: string; entries: string; themes: string; tokens: string }
  jumpLabel: string
  categoriesLabel: string
  emptyTitle: string
  emptyBody: string
  componentCount: (count: number) => string
  examples: (count: number) => string
  categories: Record<string, string>
  categoryFallback: string
  preview: CatalogPreviewCopy
}

const zh: CatalogCopy = {
  eyebrow: '组件目录',
  title: '组件',
  lede: '同一包内的 Core 组件与 DataGrid beta 子路径，按界面任务分类；每个条目都链接到真实示例、生成的属性表和可复用源码。',
  meta: {
    core: 'Core 组件',
    entries: '文档条目',
    themes: '官方主题',
    tokens: '语义令牌',
  },
  jumpLabel: '分类跳转',
  categoriesLabel: '分类',
  emptyTitle: '未找到组件',
  emptyBody: '没有与当前查询匹配的组件；可以尝试名称、关键词或导入标识。',
  componentCount: (count) => `${count} 个组件`,
  examples: (count) => `${count} 个示例`,
  categories: {
    actions: '触发操作、组合按钮和保持按下状态。',
    forms: '输入、选择、勾选与日期控件共享同一套状态模型。',
    overlay: '浮层、菜单和需要焦点管理的临时界面。',
    navigation: '在页面与内容层级之间移动。',
    feedback: '把系统状态、进度和结果告诉用户。',
    display: '呈现结构化内容和只读信息。',
    desktop: '面向桌面工作区的布局与容器。',
    data: '以行和列组织大量数据。',
    utility: '为布局和无障碍提供的小型工具。',
    'data-grid': '独立的 beta 虚拟化数据网格。',
  },
  categoryFallback: '其他公开组件。',
  preview: {
    save: '保存',
    cancel: '取消',
    apply: '应用',
    remove: '删除',
    rename: '重命名',
    duplicate: '复制',
    export: '导出',
    more: '操作',
    refresh: '刷新',
    filter: '筛选',
    columns: '列',
    searchInstrument: '搜索标的',
    emailLabel: '邮箱',
    emailValue: 'dev@example.com',
    emailHelp: '用于确认通知',
    symbolValue: 'AAPL',
    quantityValue: '2500',
    dateValue: '2026-03-05',
    month: '三月',
    weekdays: ['一', '二', '三', '四', '五', '六', '日'],
    days: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    selectedDay: 9,
    remember: '记住选择',
    partial: '部分选中',
    daily: '日线',
    weekly: '周线',
    liveUpdates: '实时更新',
    autoRestart: '自动重启',
    notesPlaceholder: '输入备注',
    venueNasdaq: 'NASDAQ',
    venueNyse: 'NYSE',
    moreSymbols: ['MSFT', 'NVDA'],
    alertTitle: '已连接模拟数据',
    alertBody: '记录仅保存在本地示例中。',
    emptyTitle: '暂无记录',
    emptyBody: '调整筛选后重试',
    syncLabel: '同步进度',
    loadingLabel: '加载中',
    toastTitle: '已保存',
    toastBody: '更改已记录',
    panelTitle: '策略列表',
    panelItem1: '均值回归',
    panelItem2: '动量突破',
    execution: '执行设置',
    executionBody: '固定行高与列顺序',
    risk: '风险限制',
    riskBody: '单笔上限 5%',
    advanced: '高级选项',
    advancedBody: '失败时重试三次',
    overview: '概览',
    runs: '执行记录',
    settings: '设置',
    positions: '持仓与敞口',
    breadcrumbHome: '首页',
    breadcrumbCatalog: '组件',
    breadcrumbCurrent: '按钮',
    tooltipTrigger: '查看详情',
    tooltipText: '按 Enter 打开详情',
    dialogTitle: '编辑策略',
    dialogBody: '修改将在保存后生效。',
    confirmDeleteTitle: '删除记录？',
    confirmDeleteBody: '此操作无法撤销。',
    drawerTitle: '记录详情',
    drawerBody: '右侧面板展示当前选中项。',
    popoverTitle: '筛选条件',
    popoverBody: '仅显示运行中的策略。',
    cardTitle: '工作区摘要',
    cardBody: '集中管理执行任务',
    descStatus: '状态',
    descReady: '就绪',
    descId: '编号',
    separatorLabel: '分区',
    navLabel: '导航',
    contentLabel: '内容',
    statusRunning: '运行中',
    statusDraft: '草稿',
    statusFailed: '失败',
    badgeLabels: ['草稿', '主要', '就绪', '注意', '失败'],
    tableColumns: ['标的', '价格', '状态'],
    gridColumns: ['编号', '标的', '价格'],
    pins: { pinned: '固定', day: '日', week: '周', month: '月' },
    localeNote: '提供区域设置上下文',
    hiddenNote: '视觉隐藏，仍可被辅助技术读取',
  },
}

const en: CatalogCopy = {
  eyebrow: 'Component catalog',
  title: 'Components',
  lede: 'Core components and the DataGrid beta subpath from the same package, grouped by interface task. Each entry links to real examples, a generated props table, and reusable source.',
  meta: {
    core: 'Core components',
    entries: 'Documented entries',
    themes: 'Official themes',
    tokens: 'Semantic tokens',
  },
  jumpLabel: 'Jump to category',
  categoriesLabel: 'Categories',
  emptyTitle: 'No components found',
  emptyBody: 'No components match this query. Try a name, keyword, or import identifier.',
  componentCount: (count) => `${count} ${count === 1 ? 'component' : 'components'}`,
  examples: (count) => `${count} ${count === 1 ? 'example' : 'examples'}`,
  categories: {
    actions: 'Trigger work, join buttons, and hold pressed state.',
    forms: 'Inputs, choices, toggles, and dates share one state model.',
    overlay: 'Floating surfaces, menus, and focus-managed temporary UI.',
    navigation: 'Move between pages and content levels.',
    feedback: 'Tell users about system state, progress, and results.',
    display: 'Present structured content and read-only information.',
    desktop: 'Layouts and containers for desktop workspaces.',
    data: 'Organize large data sets into rows and columns.',
    utility: 'Small helpers for layout and accessibility.',
    'data-grid': 'The separate beta virtualized data grid.',
  },
  categoryFallback: 'Additional public components.',
  preview: {
    save: 'Save',
    cancel: 'Cancel',
    apply: 'Apply',
    remove: 'Delete',
    rename: 'Rename',
    duplicate: 'Duplicate',
    export: 'Export',
    more: 'Actions',
    refresh: 'Refresh',
    filter: 'Filter',
    columns: 'Columns',
    searchInstrument: 'Search instruments',
    emailLabel: 'Email',
    emailValue: 'dev@example.com',
    emailHelp: 'Used for confirmations',
    symbolValue: 'AAPL',
    quantityValue: '2500',
    dateValue: '2026-03-05',
    month: 'March',
    weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    days: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    selectedDay: 9,
    remember: 'Remember choice',
    partial: 'Partial selection',
    daily: 'Daily',
    weekly: 'Weekly',
    liveUpdates: 'Live updates',
    autoRestart: 'Auto restart',
    notesPlaceholder: 'Add a note',
    venueNasdaq: 'NASDAQ',
    venueNyse: 'NYSE',
    moreSymbols: ['MSFT', 'NVDA'],
    alertTitle: 'Connected to simulated data',
    alertBody: 'Records stay in this local example.',
    emptyTitle: 'No records',
    emptyBody: 'Adjust filters and try again',
    syncLabel: 'Sync progress',
    loadingLabel: 'Loading',
    toastTitle: 'Saved',
    toastBody: 'Changes recorded',
    panelTitle: 'Strategies',
    panelItem1: 'Mean reversion',
    panelItem2: 'Momentum breakout',
    execution: 'Execution',
    executionBody: 'Fixed row height and column order',
    risk: 'Risk limits',
    riskBody: '5% per order cap',
    advanced: 'Advanced options',
    advancedBody: 'Retry three times on failure',
    overview: 'Overview',
    runs: 'Runs',
    settings: 'Settings',
    positions: 'Positions and exposure',
    breadcrumbHome: 'Home',
    breadcrumbCatalog: 'Components',
    breadcrumbCurrent: 'Button',
    tooltipTrigger: 'View details',
    tooltipText: 'Press Enter to open details',
    dialogTitle: 'Edit strategy',
    dialogBody: 'Changes take effect after saving.',
    confirmDeleteTitle: 'Delete record?',
    confirmDeleteBody: 'This action cannot be undone.',
    drawerTitle: 'Record details',
    drawerBody: 'The side panel shows the selected record.',
    popoverTitle: 'Filters',
    popoverBody: 'Show running strategies only.',
    cardTitle: 'Workspace summary',
    cardBody: 'Manage execution tasks in one place',
    descStatus: 'Status',
    descReady: 'Ready',
    descId: 'ID',
    separatorLabel: 'Section',
    navLabel: 'Navigation',
    contentLabel: 'Content',
    statusRunning: 'Running',
    statusDraft: 'Draft',
    statusFailed: 'Failed',
    badgeLabels: ['Draft', 'Primary', 'Ready', 'Warning', 'Failed'],
    tableColumns: ['Symbol', 'Price', 'Status'],
    gridColumns: ['ID', 'Symbol', 'Price'],
    pins: { pinned: 'Pinned', day: 'D', week: 'W', month: 'M' },
    localeNote: 'Provides locale context',
    hiddenNote: 'Hidden visually, read by assistive tech',
  },
}

export const catalogCopy: Record<Lang, CatalogCopy> = { zh, en }
