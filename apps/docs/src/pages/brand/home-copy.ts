import type { Lang } from '../../router'

export type RunTone = 'success' | 'warning' | 'neutral'

export interface WorkbenchCopy {
  ariaLabel: string
  title: string
  badge: string
  searchLabel: string
  searchPlaceholder: string
  venueLabel: string
  venues: { all: string; xnas: string; xnys: string }
  refresh: string
  create: string
  more: string
  resetView: string
  selectFailed: string
  createdNotice: string
  createdName: (index: number) => string
  resetNotice: string
  failedSelectedNotice: string
  navLabel: string
  groups: { views: string; queues: string }
  filters: { all: string; running: string; draft: string; failed: string }
  listTitle: string
  listCount: (count: number) => string
  tableCaption: string
  columns: {
    id: string
    name: string
    status: string
    amount: string
    frequency: string
    updated: string
  }
  statuses: { running: string; draft: string; failed: string }
  empty: string
  detailTitle: string
  tabsLabel: string
  tabs: { overview: string; runs: string; settings: string }
  fields: {
    id: string
    name: string
    status: string
    amount: string
    frequency: string
    venue: string
    updated: string
  }
  settings: {
    live: string
    liveOn: string
    liveOff: string
    autoRestart: string
    autoOn: string
    autoOff: string
    notes: string
    notesPlaceholder: string
    hint: string
  }
  runs: {
    events: ReadonlyArray<{ time: string; text: string; tone: RunTone }>
    labels: { success: string; warning: string; neutral: string }
  }
  strategyNames: readonly string[]
  frequencies: readonly string[]
}

export interface HomeCopy {
  eyebrow: string
  title: string
  subtitle: string
  lede: string
  ctaComponents: string
  ctaDemo: string
  ctaQuickStart: string
  previewLabel: string
  previewSimulated: string
  previewNote: string
  previewMode: (theme: string, density: string) => string
  copyCode: string
  copyPrompt: string
  copied: string
  copyFailed: string
  workbench: WorkbenchCopy
  summary: {
    title: string
    core: string
    themes: string
    densities: string
    grid: string
    version: string
    stage: string
    npm: string
    npmUnpublished: string
    npmPublished: string
    build: string
    source: string
    lastUpdated: string
    hash: string
  }
  highlights: {
    heading: string
    lede: string
    groups: {
      controls: { title: string; note: string }
      overlays: { title: string; note: string }
      data: { title: string; note: string }
      desktop: { title: string; note: string }
      feedback: { title: string; note: string }
    }
    controls: {
      button: string
      selectLabel: string
      selectPlaceholder: string
      selectOptions: readonly string[]
      switchLabel: string
    }
    overlays: {
      trigger: string
      label: string
      duplicate: string
      export: string
    }
    data: {
      caption: string
      columns: { symbol: string; price: string; status: string }
      rows: ReadonlyArray<{ symbol: string; price: string; status: keyof WorkbenchCopy['statuses'] }>
    }
    desktop: { left: string; right: string; handle: string; title: string }
    feedback: {
      progressLabel: string
      toastTrigger: string
      toastTitle: string
      toastBody: string
    }
  }
  grid: {
    heading: string
    lede: string
    previewLabel: string
    simulated: string
    toolbarLabel: string
    columnsMenu: string
    columnVenue: string
    columnNote: string
    start: string
    pause: string
    step: string
    reset: string
    modeRunning: string
    modePaused: string
    status: (mode: string, ticks: number) => string
    caption: string
    columns: {
      id: string
      symbol: string
      venue: string
      price: string
      note: string
    }
    values: { venues: readonly string[]; notes: readonly string[] }
    keyboardHint: string
    detailLink: string
    terminalLink: string
    fullTerminalLink: string
  }
  theming: {
    heading: string
    lede: string
    link: string
    darkLabel: string
    lightLabel: string
    previewTitle: string
    previewBadge: string
    symbolLabel: string
    symbolValue: string
    quantityLabel: string
    quantityValue: string
    submit: string
    reset: string
    triggerLabel: string
    progressLabel: string
    scopeNote: string
    densityTitle: string
    densityBody: string
    densityLabels: { compact: string; default: string; comfortable: string }
    densityAction: string
    densityInputLabel: string
    densityBadge: string
    densitySwitchLabel: string
  }
  ai: {
    heading: string
    lede: string
    manifestLabel: string
    manifestNote: string
    llmsNote: string
    markdownLabel: string
    markdownNote: string
    exampleLabel: string
    exampleNote: string
    promptLabel: string
    prompt: string
    note: string
  }
  quickStart: {
    heading: string
    lede: string
    codeLabel: string
    guideLink: string
    hint: string
    npmChecked: (version: string, date: string) => string
  }
}

const zh: HomeCopy = {
  eyebrow: '面向桌面应用的 React UI',
  title: '为精密交互而设计',
  subtitle: '面向高密度桌面应用的 React UI 基础设施',
  lede: '统一的语义主题、精细的交互组件，以及面向大规模实时数据的虚拟化网格。',
  ctaComponents: '浏览组件',
  ctaDemo: '体验交易终端',
  ctaQuickStart: '快速开始',
  previewLabel: '交互预览',
  previewSimulated: '模拟数据',
  previewNote: '以下均为本地模拟记录，不发送数据。',
  previewMode: (theme, density) => `主题 ${theme} · 密度 ${density}`,
  copyCode: '复制代码',
  copyPrompt: '复制指令',
  copied: '已复制',
  copyFailed: '复制失败，请手动选择代码。',
  workbench: {
    ariaLabel: '模拟执行监控工作台',
    title: '执行监控',
    badge: '模拟数据',
    searchLabel: '筛选策略',
    searchPlaceholder: '搜索名称或编号',
    venueLabel: '交易场所',
    venues: { all: '全部场所', xnas: 'XNAS', xnys: 'XNYS' },
    refresh: '重置筛选',
    create: '新建',
    more: '更多操作',
    resetView: '重置视图',
    selectFailed: '选中失败记录',
    createdNotice: '已添加一条模拟草稿。',
    createdName: (index) => `模拟策略 ${index}`,
    resetNotice: '已重置筛选与选中项。',
    failedSelectedNotice: '已选中失败记录。',
    navLabel: '策略分组',
    groups: { views: '视图', queues: '队列' },
    filters: { all: '全部策略', running: '运行中', draft: '草稿', failed: '失败' },
    listTitle: '策略列表',
    listCount: (count) => `${count} 条`,
    tableCaption: '模拟策略列表；选择名称会在右侧更新详情。',
    columns: {
      id: '编号',
      name: '名称',
      status: '状态',
      amount: '金额',
      frequency: '频率',
      updated: '更新',
    },
    statuses: { running: '运行中', draft: '草稿', failed: '失败' },
    empty: '当前视图没有记录。',
    detailTitle: '记录详情',
    tabsLabel: '记录详情分类',
    tabs: { overview: '概览', runs: '执行记录', settings: '设置' },
    fields: {
      id: '策略编号',
      name: '名称',
      status: '状态',
      amount: '金额',
      frequency: '频率',
      venue: '交易场所',
      updated: '更新时间',
    },
    settings: {
      live: '实时更新',
      liveOn: '实时更新已开启。',
      liveOff: '实时更新已关闭。',
      autoRestart: '自动重启',
      autoOn: '自动重启已开启。',
      autoOff: '自动重启已关闭。',
      notes: '备注',
      notesPlaceholder: '仅保存在当前示例状态中',
      hint: '修改只影响本地模拟记录。',
    },
    runs: {
      events: [
        { time: '09:42:10', text: '模拟成交回报已记录', tone: 'success' },
        { time: '09:41:52', text: '模拟重试一次', tone: 'warning' },
        { time: '09:40:20', text: '模拟策略已启动', tone: 'neutral' },
      ],
      labels: { success: '成功', warning: '重试', neutral: '启动' },
    },
    strategyNames: ['均值回归', '动量突破', '价差监控', '开盘区间', '订单流', '波动率套利'],
    frequencies: ['每 2 分钟', '每 5 分钟', '每 1 分钟', '每 15 分钟', '每 3 分钟', '每 10 分钟'],
  },
  summary: {
    title: '当前能力摘要',
    core: 'Core 组件',
    themes: '官方主题',
    densities: '密度档位',
    grid: 'DataGrid',
    version: '版本',
    stage: '发布阶段',
    npm: 'npm latest',
    npmUnpublished: '仓库版本尚未发布到 npm',
    npmPublished: '仓库版本已在 npm 发布',
    build: '站点构建',
    source: '来源',
    lastUpdated: '最后更新',
    hash: '源哈希',
  },
  highlights: {
    heading: '组件精选',
    lede: '按常见界面任务组织的真实控件预览，全部来自公开包。',
    groups: {
      controls: { title: '基础控件', note: '操作、选择与开关。' },
      overlays: { title: '浮层', note: '菜单与焦点管理。' },
      data: { title: '数据展示', note: '表格与状态标签。' },
      desktop: { title: '桌面布局', note: '可调整分栏与工作区容器。' },
      feedback: { title: '反馈', note: '进度与瞬时通知。' },
    },
    controls: {
      button: '运行',
      selectLabel: '选择标的',
      selectPlaceholder: '选择标的',
      selectOptions: ['Apple', 'Microsoft', 'NVIDIA'],
      switchLabel: '自动刷新',
    },
    overlays: {
      trigger: '操作',
      label: '记录操作',
      duplicate: '复制记录',
      export: '导出记录',
    },
    data: {
      caption: '数据展示预览',
      columns: { symbol: '标的', price: '价格', status: '状态' },
      rows: [
        { symbol: 'AAPL', price: '101.25', status: 'running' },
        { symbol: 'MSFT', price: '402.10', status: 'draft' },
        { symbol: 'NVDA', price: '121.40', status: 'failed' },
      ],
    },
    desktop: { left: '导航', right: '内容', handle: '调整分栏宽度', title: '工作区' },
    feedback: {
      progressLabel: '同步进度',
      toastTrigger: '显示通知',
      toastTitle: '已模拟保存',
      toastBody: '这是本地模拟通知，不会发送数据。',
    },
  },
  grid: {
    heading: '高密度 DataGrid',
    lede: '固定行高、键盘导航、列显隐和虚拟滚动；模拟行情由应用自管更新。',
    previewLabel: '交互预览',
    simulated: '模拟行情',
    toolbarLabel: '数据网格工具栏',
    columnsMenu: '列',
    columnVenue: '交易场所',
    columnNote: '备注',
    start: '开始模拟',
    pause: '暂停模拟',
    step: '单步',
    reset: '重置',
    modeRunning: '模拟更新运行中',
    modePaused: '模拟更新已暂停',
    status: (mode, ticks) => `${mode} · 240 行模拟记录 · ${ticks} 次更新`,
    caption: '模拟行情数据网格；固定行高 28px，支持键盘与列显隐。',
    columns: { id: '编号', symbol: '标的', venue: '场所', price: '价格', note: '备注' },
    values: {
      venues: ['XNAS', 'XNYS', 'ARCA'],
      notes: ['常规时段', '竞价', '延长时段'],
    },
    keyboardHint: '方向键移动单元格，Home 与 End 跳到行首行尾，Enter 激活当前行。',
    detailLink: '查看 DataGrid 详情',
    terminalLink: '体验交易终端',
    fullTerminalLink: '打开全窗口终端',
  },
  theming: {
    heading: '主题与密度',
    lede: '同一组表单控件并排对照两套公开主题，并用局部作用域展示三档密度。',
    link: '查看主题指南',
    darkLabel: '默认深色',
    lightLabel: '浅色配套',
    previewTitle: '委托面板',
    previewBadge: '模拟',
    symbolLabel: '标的代码',
    symbolValue: 'AAPL',
    quantityLabel: '委托数量',
    quantityValue: '2500',
    submit: '提交委托',
    reset: '重置表单',
    triggerLabel: '条件触发',
    progressLabel: '同步进度',
    scopeNote: '局部作用域仅切换公开主题与密度令牌。',
    densityTitle: '三档密度',
    densityBody: '同一组控件在 compact、default、comfortable 下的实际高度。',
    densityLabels: { compact: '紧凑', default: '默认', comfortable: '宽松' },
    densityAction: '应用',
    densityInputLabel: '数量',
    densityBadge: '标签',
    densitySwitchLabel: '开关',
  },
  ai: {
    heading: 'AI-native 产物',
    lede: '每个组件都有机器可读清单、Markdown 片段和真实示例源码，助手可以读取同一份事实源。',
    manifestLabel: 'components.json',
    manifestNote: '完整组件清单',
    llmsNote: '当前语言完整指南',
    markdownLabel: '逐组件 Markdown',
    markdownNote: '片段与属性表',
    exampleLabel: '真实示例源码',
    exampleNote: '可编译的 TSX 源文件',
    promptLabel: '可复制的短指令',
    prompt:
      '读取 components.json 里的 Button 条目，再查看 docs/components/button.md 与 docs/examples/button/basic.tsx，按公开导入、主题令牌和真实示例实现一个保存按钮，并核对属性类型。',
    note: '机器产物提供真实契约与来源；助手生成的实现仍应结合类型、示例与主题令牌核对。',
  },
  quickStart: {
    heading: '快速开始',
    lede: '安装单包、按顺序引入主题与组件样式，再渲染最小 Button 示例。',
    codeLabel: '快速开始代码',
    guideLink: '查看安装指南',
    hint: '命令与安装指南共用同一事实源。',
    npmChecked: (version, date) => `npm latest ${version}（${date} 查询）`,
  },
}

const en: HomeCopy = {
  eyebrow: 'React UI for desktop applications',
  title: 'Built for precision.',
  subtitle: 'A refined UI foundation for data-intensive apps.',
  lede: 'Build compact, responsive desktop interfaces with composable React components, semantic themes and a virtualized DataGrid.',
  ctaComponents: 'Explore components',
  ctaDemo: 'View live demo',
  ctaQuickStart: 'Quick start',
  previewLabel: 'Live preview',
  previewSimulated: 'Simulated data',
  previewNote: 'Local mock records only. Nothing leaves this page.',
  previewMode: (theme, density) => `Theme ${theme} / Density ${density}`,
  copyCode: 'Copy code',
  copyPrompt: 'Copy prompt',
  copied: 'Copied',
  copyFailed: 'Copy failed. Select the code manually.',
  workbench: {
    ariaLabel: 'Simulated execution monitor workbench',
    title: 'Execution monitor',
    badge: 'Simulated data',
    searchLabel: 'Filter strategies',
    searchPlaceholder: 'Search name or ID',
    venueLabel: 'Venue',
    venues: { all: 'All venues', xnas: 'XNAS', xnys: 'XNYS' },
    refresh: 'Reset filters',
    create: 'New',
    more: 'More actions',
    resetView: 'Reset view',
    selectFailed: 'Select failed record',
    createdNotice: 'Added a simulated draft.',
    createdName: (index) => `Simulated strategy ${index}`,
    resetNotice: 'Filters and selection reset.',
    failedSelectedNotice: 'Selected a failed record.',
    navLabel: 'Strategy groups',
    groups: { views: 'Views', queues: 'Queues' },
    filters: { all: 'All strategies', running: 'Running', draft: 'Draft', failed: 'Failed' },
    listTitle: 'Strategies',
    listCount: (count) => `${count} ${count === 1 ? 'row' : 'rows'}`,
    tableCaption: 'Simulated strategy list; choosing a name updates the details on the right.',
    columns: {
      id: 'ID',
      name: 'Name',
      status: 'Status',
      amount: 'Amount',
      frequency: 'Frequency',
      updated: 'Updated',
    },
    statuses: { running: 'Running', draft: 'Draft', failed: 'Failed' },
    empty: 'No records in this view.',
    detailTitle: 'Record details',
    tabsLabel: 'Record detail sections',
    tabs: { overview: 'Overview', runs: 'Runs', settings: 'Settings' },
    fields: {
      id: 'Strategy ID',
      name: 'Name',
      status: 'Status',
      amount: 'Amount',
      frequency: 'Frequency',
      venue: 'Venue',
      updated: 'Updated',
    },
    settings: {
      live: 'Live updates',
      liveOn: 'Live updates are on.',
      liveOff: 'Live updates are off.',
      autoRestart: 'Auto restart',
      autoOn: 'Auto restart is on.',
      autoOff: 'Auto restart is off.',
      notes: 'Notes',
      notesPlaceholder: 'Kept only in this demo state',
      hint: 'Changes affect local simulated records only.',
    },
    runs: {
      events: [
        { time: '09:42:10', text: 'Simulated fill recorded', tone: 'success' },
        { time: '09:41:52', text: 'Simulated retry once', tone: 'warning' },
        { time: '09:40:20', text: 'Simulated strategy started', tone: 'neutral' },
      ],
      labels: { success: 'Success', warning: 'Retry', neutral: 'Started' },
    },
    strategyNames: [
      'Mean reversion',
      'Momentum breakout',
      'Spread monitor',
      'Opening range',
      'Order flow',
      'Volatility arb',
    ],
    frequencies: [
      'Every 2m',
      'Every 5m',
      'Every 1m',
      'Every 15m',
      'Every 3m',
      'Every 10m',
    ],
  },
  summary: {
    title: 'Capability summary',
    core: 'Core components',
    themes: 'Official themes',
    densities: 'Density levels',
    grid: 'DataGrid',
    version: 'Version',
    stage: 'Release stage',
    npm: 'npm latest',
    npmUnpublished: 'repository version is not published to npm',
    npmPublished: 'repository version is published to npm',
    build: 'Site built',
    source: 'Source',
    lastUpdated: 'Last updated',
    hash: 'Source hash',
  },
  highlights: {
    heading: 'Component highlights',
    lede: 'Real control previews grouped by common interface tasks, all from the public package.',
    groups: {
      controls: { title: 'Core controls', note: 'Actions, choices, and switches.' },
      overlays: { title: 'Overlays', note: 'Menus and focus management.' },
      data: { title: 'Data display', note: 'Tables and status badges.' },
      desktop: { title: 'Desktop layout', note: 'Resizable panes and workspace containers.' },
      feedback: { title: 'Feedback', note: 'Progress and transient notifications.' },
    },
    controls: {
      button: 'Run',
      selectLabel: 'Choose a symbol',
      selectPlaceholder: 'Choose a symbol',
      selectOptions: ['Apple', 'Microsoft', 'NVIDIA'],
      switchLabel: 'Auto refresh',
    },
    overlays: {
      trigger: 'Actions',
      label: 'Record actions',
      duplicate: 'Duplicate record',
      export: 'Export record',
    },
    data: {
      caption: 'Data display preview',
      columns: { symbol: 'Symbol', price: 'Price', status: 'Status' },
      rows: [
        { symbol: 'AAPL', price: '101.25', status: 'running' },
        { symbol: 'MSFT', price: '402.10', status: 'draft' },
        { symbol: 'NVDA', price: '121.40', status: 'failed' },
      ],
    },
    desktop: { left: 'Navigation', right: 'Content', handle: 'Resize columns', title: 'Workspace' },
    feedback: {
      progressLabel: 'Sync progress',
      toastTrigger: 'Show notification',
      toastTitle: 'Simulated save',
      toastBody: 'This is a local mock notification. Nothing is sent.',
    },
  },
  grid: {
    heading: 'High-density DataGrid',
    lede: 'Fixed row height, keyboard navigation, column visibility, and virtual scrolling; simulated quotes update from the app-owned store.',
    previewLabel: 'Live preview',
    simulated: 'Simulated quotes',
    toolbarLabel: 'Data grid toolbar',
    columnsMenu: 'Columns',
    columnVenue: 'Venue',
    columnNote: 'Note',
    start: 'Start simulation',
    pause: 'Pause simulation',
    step: 'Step',
    reset: 'Reset',
    modeRunning: 'Simulation running',
    modePaused: 'Simulation paused',
    status: (mode, ticks) => `${mode} / 240 simulated rows / ${ticks} updates`,
    caption: 'Simulated quote data grid; fixed 28px row height with keyboard and column visibility.',
    columns: { id: 'ID', symbol: 'Symbol', venue: 'Venue', price: 'Price', note: 'Note' },
    values: {
      venues: ['XNAS', 'XNYS', 'ARCA'],
      notes: ['Regular session', 'Auction', 'Extended hours'],
    },
    keyboardHint: 'Arrow keys move between cells, Home and End jump to row edges, and Enter activates the current row.',
    detailLink: 'View DataGrid docs',
    terminalLink: 'View live demo',
    fullTerminalLink: 'Open full-window terminal',
  },
  theming: {
    heading: 'Theming and density',
    lede: 'The same form controls side by side in both public themes, plus all three densities in scoped containers.',
    link: 'Explore the theming guide',
    darkLabel: 'Default dark',
    lightLabel: 'Light companion',
    previewTitle: 'Order ticket',
    previewBadge: 'Simulated',
    symbolLabel: 'Symbol',
    symbolValue: 'AAPL',
    quantityLabel: 'Quantity',
    quantityValue: '2500',
    submit: 'Submit order',
    reset: 'Reset form',
    triggerLabel: 'Conditional trigger',
    progressLabel: 'Sync progress',
    scopeNote: 'Each scope switches only public theme and density tokens.',
    densityTitle: 'Three densities',
    densityBody: 'The same controls at compact, default, and comfortable heights.',
    densityLabels: { compact: 'Compact', default: 'Default', comfortable: 'Comfortable' },
    densityAction: 'Apply',
    densityInputLabel: 'Quantity',
    densityBadge: 'Tag',
    densitySwitchLabel: 'Switch',
  },
  ai: {
    heading: 'AI-native artifacts',
    lede: 'Every component ships a machine-readable manifest entry, a Markdown fragment, and real example source so assistants read the same facts.',
    manifestLabel: 'components.json',
    manifestNote: 'Complete component manifest',
    llmsNote: 'Full guide in this language',
    markdownLabel: 'Per-component Markdown',
    markdownNote: 'Fragment and props table',
    exampleLabel: 'Real example source',
    exampleNote: 'Compilable TSX source file',
    promptLabel: 'Copyable short prompt',
    prompt:
      'Read the Button entry in components.json, then open docs/components/button.md and docs/examples/button/basic.tsx. Build a save button with public imports, theme tokens, and the real example, then check the prop types.',
    note: 'The artifacts provide the real contract and source. Review assistant output against the types, examples, and theme tokens.',
  },
  quickStart: {
    heading: 'Quick start',
    lede: 'Install the single package, import theme and component styles in order, then render a minimal Button example.',
    codeLabel: 'Quick start code',
    guideLink: 'Read the installation guide',
    hint: 'The command shares one source of truth with the installation guide.',
    npmChecked: (version, date) => `npm latest ${version} (checked ${date})`,
  },
}

export const homeCopy: Record<Lang, HomeCopy> = { zh, en }
