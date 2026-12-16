import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  Alert,
  AlertDialog,
  Button,
  Checkbox,
  Combobox,
  ContextMenu,
  DatePicker,
  Dialog,
  Drawer,
  DropdownMenu,
  EmptyState,
  Field,
  IconButton,
  Input,
  Popover,
  Progress,
  Select,
  Skeleton,
  Spinner,
  Switch,
  Textarea,
  Toast,
  Tooltip,
  useToast,
  type XDate,
} from '@xunserver/xui'
import type { Lang } from '../router'
import './P2OverlaysShowcase.css'

type RowStatus = 'open' | 'filled' | 'cancelled'

interface WorkRow {
  id: string
  name: string
  status: RowStatus
}

function rowsFor(lang: Lang): WorkRow[] {
  return [
    {
      id: '4812',
      name: lang === 'zh' ? 'AAPL · 买入 100' : 'AAPL · Buy 100',
      status: 'open',
    },
    {
      id: '4813',
      name: lang === 'zh' ? 'MSFT · 卖出 40' : 'MSFT · Sell 40',
      status: 'filled',
    },
    {
      id: '4814',
      name: lang === 'zh' ? 'NVDA · 买入 25' : 'NVDA · Buy 25',
      status: 'open',
    },
    {
      id: '4815',
      name: lang === 'zh' ? 'TSLA · 买入 60' : 'TSLA · Buy 60',
      status: 'filled',
    },
    {
      id: '4816-LONG-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E',
      name:
        lang === 'zh'
          ? '这是一条用于验证长标识符与窄屏换行的持仓记录说明'
          : 'LONG IDENTIFIER POSITION WITH A DELIBERATELY LONG UNBROKEN REFERENCE 8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E',
      status: 'cancelled',
    },
  ]
}

const copy = {
  zh: {
    eyebrow: 'XUI 2.0 · P2',
    title: '浮层与反馈',
    lede: '13 个浮层、菜单与反馈组件共用一套石墨表面、靛蓝信号、三档密度和可访问焦点语言。所有外观来自 @xunserver/xui 的发布 CSS。',
    demo: '可交互',
    narrowOn: '窄容器预览：开',
    narrowOff: '窄容器预览：关',
    menus: '菜单',
    menusLede: '工具栏菜单、行右键菜单与 Tooltip 共用同一套菜单语法：分组、勾选、单选、子菜单、快捷键、禁用与危险项。',
    filter: '筛选',
    sort: '排序',
    copyId: '复制 ID',
    refresh: '刷新',
    recordId: 'ID',
    recordName: '记录',
    recordStatus: '状态',
    open: '进行中',
    filled: '已成交',
    cancelled: '已取消',
    menuAnatomy: '菜单状态样板',
    menuAnatomyLede: '选中标记、键盘焦点与禁用状态彼此独立。',
    openMenu: '打开菜单样板',
    openLongMenu: '打开长菜单',
    openLongMenuTop: '从上方打开长菜单',
    longMenuTitle: '长菜单',
    longMenuOption: (index: number) => `操作 ${index}`,
    longMenuLabel: '这是一条用于验证长菜单换行与右缘子菜单定位的中文长标签',
    longMenuSub: '更多操作',
    actions: '操作',
    openDetails: '打开详情',
    copy: '复制 ID',
    more: '更多',
    rename: '重命名',
    display: '显示',
    showCompleted: '显示已取消',
    density: '密度',
    compact: '紧凑',
    default: '默认',
    comfortable: '舒适',
    sortBy: '排序方式',
    created: '创建时间',
    name: '名称',
    exportDisabled: '导出（不可用）',
    deleteRecord: '删除记录',
    lastAction: '最近操作：',
    none: '无',
    menusNote: '快捷键文字只描述示例行为，组件不会注册全局快捷键。',
    nestedDensity: '嵌套密度',
    nestedDensityLede: '外层密度不穿透内层作用域；直接渲染与 portal 都使用最近的 compact 或 comfortable 间距。',
    compactProbe: '内层 compact',
    comfortableProbe: '内层 comfortable',
    nestedAlert: '嵌套密度提示',
    openProbePopover: '打开内层 Popover',
    openProbeMenu: '打开内层菜单',
    probeItem: '内层菜单项',
    overlays: '浮层',
    overlaysLede: 'Dialog、AlertDialog、Drawer 与 Popover 共享 raised surface、遮罩、焦点陷阱与关闭语义；模态内可继续嵌套浮层。',
    openDialog: '打开对话框',
    confirmDelete: '确认删除',
    openDrawer: '打开 Drawer',
    quickFilter: '快速筛选',
    dialogTitle: '编辑策略名称',
    dialogDescription: '修改将在保存后生效。',
    longDialogText:
      '这是一段用于窄屏换行验证的较长中文说明，确保对话框正文不会撑破视口，也不会遮挡关闭与保存操作。',
    longContent: '长内容场景',
    save: '保存',
    cancel: '取消',
    close: '关闭',
    nestedHint: '在模态内打开 Select、Popover 与 Tooltip；Escape 只关闭最上层。',
    nestedPopover: '嵌套 Popover',
    nestedPopoverBody: '这个浮层位于 Dialog 内，焦点不会逃离模态。',
    drawerTitle: '策略设置',
    drawerDescription: '配置执行参数',
    drawerSide: '抽屉方向',
    top: '顶部',
    right: '右侧',
    bottom: '底部',
    left: '左侧',
    symbol: '标的',
    quantity: '数量',
    executionDate: '执行日期',
    openCalendar: '打开日历',
    quantityError: '数量必须大于 0。',
    progressInput: '自定义进度值',
    progressIndeterminate: '不确定',
    progressIndeterminateLabel: '不确定进度',
    progressDeterminate: '确定',
    progressComplete: '完成',
    notes: '备注',
    notesPlaceholder: '为策略添加执行备注',
    monitor: '监控告警',
    saveChanges: '保存更改',
    quickTitle: '筛选条件',
    quickDescription: '只显示匹配的记录。',
    quickStatus: '状态',
    apply: '应用',
    reset: '重置',
    cornerTitle: '四角锚点',
    cornerLede: '每个 Popover 使用公开的 side/align，贴边时由引擎避让。',
    topLeft: '左上',
    topRight: '右上',
    bottomLeft: '左下',
    bottomRight: '右下',
    popoverBody: '面板与触发器保持 4px 距离，贴边时由引擎自动避让。',
    feedback: '内联反馈',
    alertsTitle: 'Alert 状态',
    emptyStatesTitle: 'Empty State 样本',
    loadingTitle: '加载与占位',
    feedbackLede: 'Alert、Empty State、Progress、Skeleton 与 Spinner 以低噪声表面和小面积状态色表达状态。',
    alertInfo: '发现新版本',
    alertInfoBody: '重新加载后可使用新的执行引擎。',
    alertSuccess: '配置已保存',
    alertSuccessBody: '新的策略设置已生效。',
    alertWarning: '连接即将过期',
    alertWarningBody: '会话将在 5 分钟后失效。',
    alertDanger: '同步失败',
    alertDangerBody: '无法连接行情服务，请检查网络后重试。',
    alertNeutral: '当前使用默认配置',
    alertNeutralBody: '没有自定义覆盖项。',
    retry: '重试',
    emptyTitle: '暂无记录',
    emptyBody: '创建第一条记录开始使用。',
    createRecord: '新建记录',
    searchEmptyTitle: '未找到匹配结果',
    searchEmptyBody: '尝试其他关键词或清除筛选。',
    clearFilter: '清除筛选',
    searchTerm: '筛选关键词',
    progress: '进度',
    progressLede: '轨道与填充使用真实绘制颜色；低百分比不会被最小宽度伪装。',
    indeterminate: '不确定',
    lowValue: '低值',
    threeOfTwelve: '3 / 12',
    valueLabel: (value: number) => `${value}%`,
    setValue: (value: number) => `设为 ${value}%`,
    skeleton: '加载占位',
    skeletonLoading: '加载中',
    skeletonReady: '已就绪',
    toggleLoading: '切换加载状态',
    spinner: '加载指示',
    inlineLoading: '正在加载记录…',
    rowsLoaded: (count: number) => `${count} 条记录已加载`,
    notifications: '通知',
    notificationsLede: 'Toast 使用中性 raised surface 和小面积语义色，不抢焦点，队列遵循现有 FIFO 上限。',
    toastInfo: '导出已开始',
    toastInfoBody: '文件准备好后会通知你。',
    toastSuccess: '已保存',
    toastSuccessBody: '改动已写入当前工作区。',
    toastWarning: '连接不稳定',
    toastWarningBody: '正在重试行情订阅。',
    toastDanger: '同步失败',
    toastDangerBody: '无法写入远程账本。',
    addThree: '连续添加三条',
    longToast: '长文本通知',
    longToastBody:
      '这是一条用于窄屏验证的较长中文通知正文，说明导出任务仍在进行，并确保关闭按钮不会被文字挤压。',
    dismissAll: '全部关闭',
    queueNote: '队列上限 2 条；第三条到达时最早的条目会按 FIFO 移除。',
    noFocus: 'Toast 不会移动当前焦点，也不会阻塞页面输入。',
    workspace: '集成工作台',
    workspaceLede: '选择一行 → 右键重命名 → Dialog 保存 → 成功 Toast；删除 → AlertDialog 取消或确认 → 最后一条显示 EmptyState；同步 → Skeleton/Spinner/Progress → 成功或失败 Alert → 重试。',
    workspaceFilter: '筛选记录',
    workspaceRename: '重命名所选',
    workspaceDelete: '删除所选',
    workspaceSync: '同步记录',
    workspaceReset: '重置工作台',
    workspaceEmptyTitle: '暂无记录',
    workspaceEmptyBody: '重命名或删除所有记录后，这里显示空状态。',
    workspaceNoSelection: '先选择一行记录。',
    selected: (id: string) => `已选择 #${id}`,
    simulateFailure: '模拟同步失败',
    syncIdle: '尚未同步',
    syncRunning: '正在同步记录…',
    syncSuccess: '同步完成',
    syncSuccessBody: '当前记录集已写入本地演示账本。',
    syncError: '同步失败',
    syncErrorBody: '演示服务返回错误。检查“模拟同步失败”后重试。',
    renameTitle: '重命名记录',
    renameDescription: '名称会在保存后立即更新列表。',
    nameLabel: '名称',
    deleteTitle: '删除这条记录？',
    deleteDescription: '删除后无法恢复。',
    deleteBody: '该操作只影响本地演示数据。',
    deleteAction: '删除记录',
    savedToast: '已保存',
    deletedToast: '已删除',
    syncDoneToast: '同步完成',
    syncFailToast: '同步失败',
    createdToast: '已新建记录',
    resetToast: '工作台已重置',
    copiedToast: '已复制 ID',
    copyFailedToast: '复制失败',
    copyFailedBody: '无法写入剪贴板，请检查浏览器权限。',
    resetDone: '工作台已重置',
    cancelToast: '已取消',
    recordsVisible: (count: number, total: number) => `显示 ${count} / ${total} 条`,
    createSample: '创建示例记录',
  },
  en: {
    eyebrow: 'XUI 2.0 · P2',
    title: 'Overlays & Feedback',
    lede: 'Thirteen overlay, menu, and feedback components share one graphite surface, indigo signal, three densities, and accessible focus language. Every appearance comes from the published @xunserver/xui CSS.',
    demo: 'Interactive',
    narrowOn: 'Narrow preview: on',
    narrowOff: 'Narrow preview: off',
    menus: 'Menus',
    menusLede: 'Toolbar menus, row context menus, and tooltips share one menu grammar: groups, checks, radios, submenus, shortcuts, disabled items, and danger items.',
    filter: 'Filter',
    sort: 'Sort',
    copyId: 'Copy ID',
    refresh: 'Refresh',
    recordId: 'ID',
    recordName: 'Record',
    recordStatus: 'Status',
    open: 'Open',
    filled: 'Filled',
    cancelled: 'Cancelled',
    menuAnatomy: 'Menu state sample',
    menuAnatomyLede: 'Selection marks, keyboard focus, and disabled state stay independent.',
    openMenu: 'Open menu sample',
    openLongMenu: 'Open long menu',
    openLongMenuTop: 'Open long menu from above',
    longMenuTitle: 'Long menu',
    longMenuOption: (index: number) => `Option ${index}`,
    longMenuLabel:
      'A long localized label that verifies wrapping and the right-edge submenu placement',
    longMenuSub: 'More actions',
    actions: 'Actions',
    openDetails: 'Open details',
    copy: 'Copy ID',
    more: 'More',
    rename: 'Rename',
    display: 'Display',
    showCompleted: 'Show cancelled',
    density: 'Density',
    compact: 'Compact',
    default: 'Default',
    comfortable: 'Comfortable',
    sortBy: 'Sort by',
    created: 'Created',
    name: 'Name',
    exportDisabled: 'Export (unavailable)',
    deleteRecord: 'Delete record',
    lastAction: 'Last action: ',
    none: 'None',
    menusNote: 'Shortcut text describes the sample behavior only; the component does not register global shortcuts.',
    nestedDensity: 'Nested density',
    nestedDensityLede: 'An outer density does not cross an inner scope; direct rendering and portals both use the nearest compact or comfortable spacing.',
    compactProbe: 'Inner compact',
    comfortableProbe: 'Inner comfortable',
    nestedAlert: 'Nested density alert',
    openProbePopover: 'Open inner popover',
    openProbeMenu: 'Open inner menu',
    probeItem: 'Inner menu item',
    overlays: 'Overlays',
    overlaysLede: 'Dialog, AlertDialog, Drawer, and Popover share the raised surface, backdrop, focus trap, and close semantics; overlays can nest inside a modal.',
    openDialog: 'Open dialog',
    confirmDelete: 'Confirm deletion',
    openDrawer: 'Open drawer',
    quickFilter: 'Quick filter',
    dialogTitle: 'Edit strategy name',
    dialogDescription: 'Changes take effect after saving.',
    longDialogText:
      'This is a longer English description used to verify wrapping inside the dialog at a narrow viewport without hiding the close or save actions.',
    longContent: 'Long content scene',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    nestedHint: 'Open Select, Popover, and Tooltip inside the modal; Escape closes only the top layer.',
    nestedPopover: 'Nested popover',
    nestedPopoverBody: 'This surface sits inside the dialog and does not let focus escape the modal.',
    drawerTitle: 'Strategy settings',
    drawerDescription: 'Configure execution parameters',
    drawerSide: 'Drawer side',
    top: 'Top',
    right: 'Right',
    bottom: 'Bottom',
    left: 'Left',
    symbol: 'Symbol',
    quantity: 'Quantity',
    executionDate: 'Execution date',
    openCalendar: 'Open calendar',
    quantityError: 'Quantity must be greater than 0.',
    progressInput: 'Custom progress value',
    progressIndeterminate: 'Indeterminate',
    progressIndeterminateLabel: 'Indeterminate progress',
    progressDeterminate: 'Determinate',
    progressComplete: 'Complete',
    notes: 'Notes',
    notesPlaceholder: 'Add an execution note to this strategy',
    monitor: 'Monitor alerts',
    saveChanges: 'Save changes',
    quickTitle: 'Filter conditions',
    quickDescription: 'Show only matching records.',
    quickStatus: 'Status',
    apply: 'Apply',
    reset: 'Reset',
    cornerTitle: 'Four corner anchors',
    cornerLede: 'Each popover uses the public side/align contract; the engine shifts or flips it near an edge.',
    topLeft: 'Top left',
    topRight: 'Top right',
    bottomLeft: 'Bottom left',
    bottomRight: 'Bottom right',
    popoverBody: 'The surface keeps a 4px distance from its trigger and shifts or flips automatically near an edge.',
    feedback: 'Inline feedback',
    alertsTitle: 'Alert states',
    emptyStatesTitle: 'Empty State samples',
    loadingTitle: 'Loading and placeholders',
    feedbackLede: 'Alert, Empty State, Progress, Skeleton, and Spinner use quiet surfaces and small status accents.',
    alertInfo: 'Update available',
    alertInfoBody: 'Reload to use the new execution engine.',
    alertSuccess: 'Settings saved',
    alertSuccessBody: 'The new strategy settings are active.',
    alertWarning: 'Connection expiring',
    alertWarningBody: 'This session ends in five minutes.',
    alertDanger: 'Sync failed',
    alertDangerBody: 'The market data service is unreachable. Check the network and retry.',
    alertNeutral: 'Using the default profile',
    alertNeutralBody: 'There are no custom overrides.',
    retry: 'Retry',
    emptyTitle: 'No records yet',
    emptyBody: 'Create the first record to get started.',
    createRecord: 'New record',
    searchEmptyTitle: 'No matching results',
    searchEmptyBody: 'Try another keyword or clear the filter.',
    clearFilter: 'Clear filter',
    searchTerm: 'Filter keyword',
    progress: 'Progress',
    progressLede: 'Track and fill use painted colors; low percentages are never padded to fake progress.',
    indeterminate: 'Indeterminate',
    lowValue: 'Low value',
    threeOfTwelve: '3 / 12',
    valueLabel: (value: number) => `${value}%`,
    setValue: (value: number) => `Set ${value}%`,
    skeleton: 'Skeleton',
    skeletonLoading: 'Loading',
    skeletonReady: 'Ready',
    toggleLoading: 'Toggle loading state',
    spinner: 'Spinner',
    inlineLoading: 'Loading records…',
    rowsLoaded: (count: number) => `${count} records loaded`,
    notifications: 'Notifications',
    notificationsLede: 'Toast uses a neutral raised surface and small semantic accents. It never steals focus and keeps the existing FIFO queue limit.',
    toastInfo: 'Export started',
    toastInfoBody: 'We will notify you when the file is ready.',
    toastSuccess: 'Saved',
    toastSuccessBody: 'Changes were written to this workspace.',
    toastWarning: 'Connection unstable',
    toastWarningBody: 'Retrying the market data subscription.',
    toastDanger: 'Sync failed',
    toastDangerBody: 'The remote ledger could not be written.',
    addThree: 'Add three in a row',
    longToast: 'Long-text toast',
    longToastBody:
      'This longer English notification verifies that the close action never collides with wrapping text on a narrow viewport while the export continues.',
    dismissAll: 'Dismiss all',
    queueNote: 'Queue limit is 2; when a third arrives the oldest entry leaves in FIFO order.',
    noFocus: 'Toast does not move the current focus or block page input.',
    workspace: 'Integrated workspace',
    workspaceLede: 'Select a row → right-click rename → Dialog save → success Toast; delete → AlertDialog cancel or confirm → the last deletion shows EmptyState; sync → Skeleton/Spinner/Progress → success or failure Alert → retry.',
    workspaceFilter: 'Filter records',
    workspaceRename: 'Rename selected',
    workspaceDelete: 'Delete selected',
    workspaceSync: 'Sync records',
    workspaceReset: 'Reset workspace',
    workspaceEmptyTitle: 'No records',
    workspaceEmptyBody: 'Rename or delete every record to reach this empty state.',
    workspaceNoSelection: 'Select a row first.',
    selected: (id: string) => `Selected #${id}`,
    simulateFailure: 'Simulate sync failure',
    syncIdle: 'Not synced yet',
    syncRunning: 'Syncing records…',
    syncSuccess: 'Sync complete',
    syncSuccessBody: 'The current record set was written to the local demo ledger.',
    syncError: 'Sync failed',
    syncErrorBody: 'The demo service returned an error. Check “Simulate sync failure” and retry.',
    renameTitle: 'Rename record',
    renameDescription: 'The name updates in the list as soon as you save.',
    nameLabel: 'Name',
    deleteTitle: 'Delete this record?',
    deleteDescription: 'This cannot be undone.',
    deleteBody: 'The action only affects local demo data.',
    deleteAction: 'Delete record',
    savedToast: 'Saved',
    deletedToast: 'Deleted',
    syncDoneToast: 'Sync complete',
    syncFailToast: 'Sync failed',
    createdToast: 'Record created',
    resetToast: 'Workspace reset',
    copiedToast: 'ID copied',
    copyFailedToast: 'Copy failed',
    copyFailedBody: 'The clipboard could not be written. Check browser permission.',
    resetDone: 'Workspace reset',
    cancelToast: 'Cancelled',
    recordsVisible: (count: number, total: number) => `${count} of ${total} records`,
    createSample: 'Create sample record',
  },
} as const

type Copy = (typeof copy)[Lang]

const toneOrder = ['neutral', 'info', 'success', 'warning', 'danger'] as const
const statusOrder = ['open', 'filled', 'cancelled'] as const

const LONG_MENU_UNBROKEN_ID = 'REC-' + '0123456789ABCDEF'.repeat(4) + '0123456789AB'

type LongMenuCopy = Pick<
  Copy,
  | 'longMenuTitle'
  | 'longMenuOption'
  | 'longMenuLabel'
  | 'longMenuSub'
  | 'copy'
  | 'created'
  | 'name'
>

function LongMenuItems({
  t,
  subTriggerTestId,
}: {
  t: LongMenuCopy
  subTriggerTestId: string
}) {
  return (
    <>
      <DropdownMenu.Label>{t.longMenuTitle}</DropdownMenu.Label>
      {Array.from({ length: 26 }, (_, index) => {
        const label = t.longMenuOption(index + 1)
        return (
          <DropdownMenu.Item key={label} typeaheadText={label}>
            {label}
          </DropdownMenu.Item>
        )
      })}
      <DropdownMenu.Item typeaheadText={t.longMenuLabel}>
        {t.longMenuLabel}
      </DropdownMenu.Item>
      <DropdownMenu.Item typeaheadText={t.copy}>
        {t.copy}
        <span className="x-menu-shortcut">Ctrl C</span>
      </DropdownMenu.Item>
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger
          typeaheadText={t.longMenuSub}
          data-testid={subTriggerTestId}
        >
          {t.longMenuSub}
        </DropdownMenu.SubTrigger>
        <DropdownMenu.SubContent>
          <DropdownMenu.Item typeaheadText={t.created}>{t.created}</DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText={t.name}>{t.name}</DropdownMenu.Item>
        </DropdownMenu.SubContent>
      </DropdownMenu.Sub>
      <DropdownMenu.Item typeaheadText={LONG_MENU_UNBROKEN_ID}>
        {LONG_MENU_UNBROKEN_ID}
      </DropdownMenu.Item>
    </>
  )
}

function IconSearch() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.1 4.1" strokeLinecap="round" />
    </svg>
  )
}

function IconCopy() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="8" y="8" width="11" height="12" rx="1.5" />
      <path d="M16 8V6a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 4 6v10a1.5 1.5 0 0 0 1.5 1.5H8" />
    </svg>
  )
}

function IconFilter() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
    </svg>
  )
}

function IconSync() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconTrash() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M7 7l1 12a1.5 1.5 0 0 0 1.5 1.4h5A1.5 1.5 0 0 0 16 19l1-12M10 11v6M14 11v6" strokeLinecap="round" />
    </svg>
  )
}

function IconInfo() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 11v6M12 8h.01" strokeLinecap="round" />
    </svg>
  )
}

function IconSuccess() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="m8.5 12.2 2.4 2.3 4.6-4.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconWarning() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 4.5 20 19H4L12 4.5Z" strokeLinejoin="round" />
      <path d="M12 10v4M12 17h.01" strokeLinecap="round" />
    </svg>
  )
}

function IconDanger() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="m9 9 6 6M15 9l-6 6" strokeLinecap="round" />
    </svg>
  )
}

function IconNeutral() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M8.5 12h7" strokeLinecap="round" />
    </svg>
  )
}

function IconEmpty() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z" strokeLinejoin="round" />
      <path d="m4 8.5 8 4.5 8-4.5M12 13v7" strokeLinejoin="round" />
    </svg>
  )
}

function IconLock() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

function toneIcon(tone: (typeof toneOrder)[number]) {
  if (tone === 'info') return <IconInfo />
  if (tone === 'success') return <IconSuccess />
  if (tone === 'warning') return <IconWarning />
  if (tone === 'danger') return <IconDanger />
  return <IconNeutral />
}

function Area({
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
    <section className="p2-area" id={id} aria-labelledby={`${id}-title`}>
      <header className="p2-area-header">
        <h2 id={`${id}-title`}>{title}</h2>
        <p>{lede}</p>
      </header>
      {children}
    </section>
  )
}

function statusLabel(status: RowStatus, t: Copy): string {
  if (status === 'open') return t.open
  if (status === 'filled') return t.filled
  return t.cancelled
}

function P2ShowcaseBody({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const toast = useToast()
  const [narrow, setNarrow] = useState(false)
  const [rows, setRows] = useState<WorkRow[]>(() => rowsFor(lang))
  const [selectedId, setSelectedId] = useState<string | null>(() => rowsFor(lang)[0]?.id ?? null)
  const [filter, setFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<Record<RowStatus, boolean>>({
    open: true,
    filled: true,
    cancelled: true,
  })
  const [sortBy, setSortBy] = useState<'created' | 'name'>('created')
  const [lastAction, setLastAction] = useState<string>(t.none)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [dialogLong, setDialogLong] = useState(false)
  const [anatomyOpen, setAnatomyOpen] = useState(false)
  const [drawerSide, setDrawerSide] = useState<'top' | 'right' | 'bottom' | 'left'>('right')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerSymbol, setDrawerSymbol] = useState('AAPL')
  const [drawerDate, setDrawerDate] = useState<XDate | null>('2026-12-12')
  const [drawerQuantity, setDrawerQuantity] = useState('120')
  const [progressValue, setProgressValue] = useState(60)
  const [progressMode, setProgressMode] = useState<'indeterminate' | 'determinate' | 'complete'>(
    'determinate',
  )
  const [loadingReady, setLoadingReady] = useState(false)
  const [emptyMode, setEmptyMode] = useState<'populated' | 'search' | 'records'>('search')
  const [workspaceResetToken, setWorkspaceResetToken] = useState(0)
  const previousEditing = useRef<string | null>(null)
  const previousDeleting = useRef<string | null>(null)
  const deleteReturnFocus = useRef<HTMLElement | null>(null)
  const renamedRow = rows.find((row) => row.id === editingId) ?? null
  const deletingRow = rows.find((row) => row.id === deletingId) ?? null

  const normalized = filter.trim().toLowerCase()
  const visibleRows = useMemo(() => {
    const filtered = rows.filter((row) => {
      if (!statusFilter[row.status]) return false
      if (normalized.length === 0) return true
      return `${row.id} ${row.name} ${statusLabel(row.status, t)}`.toLowerCase().includes(normalized)
    })
    return filtered.slice().sort((first, second) => {
      if (sortBy === 'name') return first.name.localeCompare(second.name)
      return first.id.localeCompare(second.id)
    })
  }, [rows, statusFilter, normalized, sortBy, t])

  const selectedRow = rows.find((row) => row.id === selectedId) ?? null

  const copyId = async (id: string) => {
    setLastAction(`${t.copy}: ${id}`)
    try {
      if (navigator.clipboard?.writeText === undefined) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(id)
      toast.show({ title: t.copiedToast, description: id, tone: 'info', duration: 2400 })
    } catch {
      toast.show({
        title: t.copyFailedToast,
        description: t.copyFailedBody,
        tone: 'danger',
        duration: 3200,
      })
    }
  }

  const restoreWorkspaceFocus = (id: string | null) => {
    window.requestAnimationFrame(() => {
      const row =
        id === null
          ? null
          : document.querySelector<HTMLElement>(
              `[data-testid="p2-workspace-row-${CSS.escape(id)}"]`,
            )
      if (row !== null) {
        row.focus()
        return
      }
      const nextRow = document.querySelector<HTMLElement>('[data-testid^="p2-workspace-row-"]')
      if (nextRow !== null) {
        nextRow.focus()
        return
      }
      const fallback = document.querySelector<HTMLElement>('[data-testid="p2-workspace-reset"]')
      fallback?.focus()
    })
  }

  useEffect(() => {
    if (previousEditing.current !== null && editingId === null) {
      restoreWorkspaceFocus(previousEditing.current)
    }
    previousEditing.current = editingId
  }, [editingId])

  useEffect(() => {
    if (previousDeleting.current !== null && deletingId === null) {
      const trigger = deleteReturnFocus.current
      deleteReturnFocus.current = null
      if (trigger !== null && trigger.isConnected) {
        window.requestAnimationFrame(() => trigger.focus())
      } else {
        restoreWorkspaceFocus(previousDeleting.current)
      }
    }
    previousDeleting.current = deletingId
  }, [deletingId])

  const openRename = (row: WorkRow) => {
    setSelectedId(row.id)
    setEditingId(row.id)
    setDraftName(row.name)
  }

  const openDelete = (row: WorkRow, trigger: HTMLElement | null = null) => {
    deleteReturnFocus.current = trigger
    setSelectedId(row.id)
    setDeletingId(row.id)
  }

  const saveRename = () => {
    if (editingId === null) return
    const nextName = draftName.trim()
    if (nextName.length === 0) return
    setRows((current) =>
      current.map((row) => (row.id === editingId ? { ...row, name: nextName } : row)),
    )
    setEditingId(null)
    toast.show({ title: t.savedToast, description: nextName, tone: 'success', duration: 3200 })
  }

  const confirmDelete = () => {
    if (deletingId === null) return
    const next = rows.filter((row) => row.id !== deletingId)
    setRows(next)
    setDeletingId(null)
    if (selectedId === deletingId) setSelectedId(next[0]?.id ?? null)
    toast.show({ title: t.deletedToast, description: deletingId, tone: 'success', duration: 3200 })
  }

  const resetWorkspace = () => {
    const nextRows = rowsFor(lang)
    setRows(nextRows)
    setSelectedId(nextRows[0]?.id ?? null)
    setFilter('')
    setStatusFilter({ open: true, filled: true, cancelled: true })
    setSortBy('created')
    setLastAction(t.none)
    setEditingId(null)
    setDeletingId(null)
    setWorkspaceResetToken((value) => value + 1)
    toast.show({ title: t.resetToast, tone: 'info', duration: 2600 })
  }

  const createSample = () => {
    const next: WorkRow = {
      id: `48${16 + rows.length}`,
      name: lang === 'zh' ? '新建记录 · 待执行' : 'New record · pending',
      status: 'open',
    }
    setRows((current) => [...current, next])
    setSelectedId(next.id)
    setEmptyMode('populated')
    toast.show({ title: t.createdToast, description: next.name, tone: 'success', duration: 3000 })
  }

  return (
    <section
      className="p2-showcase"
      id="overlays"
      data-testid="p2-overlays-showcase"
      data-x-narrow={narrow ? 'true' : 'false'}
    >
      <header className="p2-showcase-intro">
        <div>
          <p className="docs-eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
          <p className="docs-lede">{t.lede}</p>
        </div>
        <div className="p2-intro-actions">
          <span className="p2-demo-tag">{t.demo}</span>
          <Button
            type="button"
            variant={narrow ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setNarrow((value) => !value)}
            data-testid="p2-narrow-toggle"
          >
            {narrow ? t.narrowOn : t.narrowOff}
          </Button>
        </div>
      </header>

      <div className="p2-demo-surface">
        <Area id="p2-menus" title={t.menus} lede={t.menusLede}>
          <div className="p2-menu-layout">
            <div className="p2-panel">
              <div className="p2-toolbar" data-testid="p2-menu-toolbar">
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger
                    render={
                      <Button variant="outline" size="sm">
                        <IconFilter />
                        {t.filter}
                      </Button>
                    }
                  />
                  <DropdownMenu.Content>
                    <DropdownMenu.Label>{t.recordStatus}</DropdownMenu.Label>
                    {statusOrder.map((status) => (
                      <DropdownMenu.CheckboxItem
                        key={status}
                        checked={statusFilter[status]}
                        onCheckedChange={(checked) =>
                          setStatusFilter((current) => ({ ...current, [status]: checked === true }))
                        }
                        typeaheadText={statusLabel(status, t)}
                      >
                        {statusLabel(status, t)}
                      </DropdownMenu.CheckboxItem>
                    ))}
                  </DropdownMenu.Content>
                </DropdownMenu.Root>

                <DropdownMenu.Root>
                  <DropdownMenu.Trigger
                    render={
                      <Button variant="outline" size="sm">
                        {t.sort}
                      </Button>
                    }
                  />
                  <DropdownMenu.Content>
                    <DropdownMenu.Label>{t.sortBy}</DropdownMenu.Label>
                    <DropdownMenu.RadioGroup
                      value={sortBy}
                      onValueChange={(value) => setSortBy(value as 'created' | 'name')}
                    >
                      <DropdownMenu.RadioItem value="created" typeaheadText={t.created}>
                        {t.created}
                      </DropdownMenu.RadioItem>
                      <DropdownMenu.RadioItem value="name" typeaheadText={t.name}>
                        {t.name}
                      </DropdownMenu.RadioItem>
                    </DropdownMenu.RadioGroup>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>

                <DropdownMenu.Root>
                  <DropdownMenu.Trigger
                    render={
                      <Button variant="outline" size="sm">
                        {t.actions}
                      </Button>
                    }
                  />
                  <DropdownMenu.Content>
                    <DropdownMenu.Label>{t.actions}</DropdownMenu.Label>
                    <DropdownMenu.Item
                      typeaheadText={t.copy}
                      onActivate={() => {
                        if (selectedRow !== null) void copyId(selectedRow.id)
                      }}
                    >
                      {t.copy}
                      <span className="x-menu-shortcut">Ctrl C</span>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      typeaheadText={t.rename}
                      disabled={selectedRow === null}
                      onActivate={() => {
                        if (selectedRow !== null) openRename(selectedRow)
                      }}
                    >
                      {t.rename}
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Label>{t.display}</DropdownMenu.Label>
                    <DropdownMenu.CheckboxItem
                      defaultChecked
                      typeaheadText={t.showCompleted}
                    >
                      {t.showCompleted}
                    </DropdownMenu.CheckboxItem>
                    <DropdownMenu.Sub>
                      <DropdownMenu.SubTrigger typeaheadText={t.sortBy}>
                        {t.sortBy}
                      </DropdownMenu.SubTrigger>
                      <DropdownMenu.SubContent>
                        <DropdownMenu.Item typeaheadText={t.created}>{t.created}</DropdownMenu.Item>
                        <DropdownMenu.Item typeaheadText={t.name}>{t.name}</DropdownMenu.Item>
                      </DropdownMenu.SubContent>
                    </DropdownMenu.Sub>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item disabled typeaheadText={t.exportDisabled}>
                      {t.exportDisabled}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      typeaheadText={t.deleteRecord}
                      {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
                      disabled={selectedRow === null}
                      onActivate={() => {
                        if (selectedRow !== null) openDelete(selectedRow)
                      }}
                    >
                      {t.deleteRecord}
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>

                <Tooltip.Root>
                  <Tooltip.Trigger
                    render={
                      <IconButton label={t.copyId} variant="ghost" size="sm">
                        <IconCopy />
                      </IconButton>
                    }
                  />
                  <Tooltip.Content>{t.copyId}</Tooltip.Content>
                </Tooltip.Root>
                <Tooltip.Root>
                  <Tooltip.Trigger
                    render={
                      <IconButton label={t.refresh} variant="ghost" size="sm">
                        <IconSync />
                      </IconButton>
                    }
                  />
                  <Tooltip.Content>{t.refresh}</Tooltip.Content>
                </Tooltip.Root>
              </div>

              <div className="p2-record-head" aria-hidden="true">
                <span>{t.recordId}</span>
                <span>{t.recordName}</span>
                <span>{t.recordStatus}</span>
              </div>
              <div className="p2-record-list" role="list" data-testid="p2-record-list">
                {visibleRows.length === 0 ? (
                  <p className="p2-record-empty" role="status">
                    {t.searchEmptyTitle}
                  </p>
                ) : (
                  visibleRows.map((row) => (
                    <ContextMenu.Root key={row.id}>
                      <ContextMenu.Trigger
                        className="p2-record-row"
                        role="listitem"
                        tabIndex={0}
                        aria-current={selectedId === row.id ? 'true' : undefined}
                        data-testid={`p2-record-${row.id}`}
                        onClick={() => setSelectedId(row.id)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            setSelectedId(row.id)
                          }
                        }}
                      >
                        <span className="p2-record-id">#{row.id}</span>
                        <span className="p2-record-name">{row.name}</span>
                        <span className={`p2-record-status`} data-x-status={row.status}>
                          {statusLabel(row.status, t)}
                        </span>
                      </ContextMenu.Trigger>
                      <ContextMenu.Content>
                        <ContextMenu.Item
                          typeaheadText={t.openDetails}
                          onActivate={() => setLastAction(`${t.openDetails}: #${row.id}`)}
                        >
                          {t.openDetails}
                        </ContextMenu.Item>
                        <ContextMenu.Item
                          typeaheadText={t.copy}
                          onActivate={() => {
                            void copyId(row.id)
                          }}
                        >
                          {t.copy}
                          <span className="x-menu-shortcut">Ctrl C</span>
                        </ContextMenu.Item>
                        <ContextMenu.Item
                          typeaheadText={t.rename}
                          onActivate={() => openRename(row)}
                        >
                          {t.rename}
                        </ContextMenu.Item>
                        <ContextMenu.Separator />
                        <ContextMenu.CheckboxItem
                          defaultChecked
                          typeaheadText={t.showCompleted}
                        >
                          {t.showCompleted}
                        </ContextMenu.CheckboxItem>
                        <ContextMenu.Sub>
                          <ContextMenu.SubTrigger typeaheadText={t.more}>
                            {t.actions}
                          </ContextMenu.SubTrigger>
                          <ContextMenu.SubContent>
                            <ContextMenu.Item typeaheadText={t.created}>{t.created}</ContextMenu.Item>
                          </ContextMenu.SubContent>
                        </ContextMenu.Sub>
                        <ContextMenu.Item disabled typeaheadText={t.exportDisabled}>
                          {t.exportDisabled}
                        </ContextMenu.Item>
                        <ContextMenu.Item
                          typeaheadText={t.deleteRecord}
                          {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
                          onActivate={() => openDelete(row)}
                        >
                          {t.deleteRecord}
                        </ContextMenu.Item>
                      </ContextMenu.Content>
                    </ContextMenu.Root>
                  ))
                )}
              </div>
              <p className="p2-status" role="status" data-testid="p2-menu-last-action">
                {t.lastAction}
                {lastAction}
              </p>
              <p className="p2-note">{t.menusNote}</p>
            </div>

            <div className="p2-panel p2-menu-anatomy">
              <h3>{t.menuAnatomy}</h3>
              <p className="p2-note">{t.menuAnatomyLede}</p>
              <DropdownMenu.Root open={anatomyOpen} onOpenChange={setAnatomyOpen}>
                <DropdownMenu.Trigger
                  render={
                    <Button variant="outline" size="sm" data-testid="p2-menu-anatomy-trigger">
                      {t.openMenu}
                    </Button>
                  }
                />
                <DropdownMenu.Content data-testid="p2-menu-anatomy" style={{ minWidth: 232 }}>
                  <DropdownMenu.Label>{t.actions}</DropdownMenu.Label>
                  <DropdownMenu.Item typeaheadText={t.openDetails}>
                    {t.openDetails}
                    <span className="x-menu-shortcut">↵</span>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    typeaheadText={t.copy}
                    onActivate={() =>
                      toast.show({
                        title: t.copiedToast,
                        description: t.copy,
                        tone: 'info',
                        duration: 2400,
                      })
                    }
                  >
                    {t.copy}
                    <span className="x-menu-shortcut">Ctrl C</span>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item typeaheadText={t.rename}>{t.rename}</DropdownMenu.Item>
                  <DropdownMenu.Separator />
                  <DropdownMenu.Label>{t.display}</DropdownMenu.Label>
                  <DropdownMenu.CheckboxItem defaultChecked typeaheadText={t.showCompleted}>
                    {t.showCompleted}
                  </DropdownMenu.CheckboxItem>
                  <DropdownMenu.RadioGroup defaultValue="default">
                    <DropdownMenu.RadioItem value="compact" typeaheadText={t.compact}>
                      {t.compact}
                    </DropdownMenu.RadioItem>
                    <DropdownMenu.RadioItem value="default" typeaheadText={t.default}>
                      {t.default}
                    </DropdownMenu.RadioItem>
                    <DropdownMenu.RadioItem value="comfortable" typeaheadText={t.comfortable}>
                      {t.comfortable}
                    </DropdownMenu.RadioItem>
                  </DropdownMenu.RadioGroup>
                  <DropdownMenu.Sub>
                    <DropdownMenu.SubTrigger typeaheadText={t.sortBy}>
                      {t.sortBy}
                    </DropdownMenu.SubTrigger>
                    <DropdownMenu.SubContent>
                      <DropdownMenu.RadioGroup defaultValue="created">
                        <DropdownMenu.RadioItem value="created" typeaheadText={t.created}>
                          {t.created}
                        </DropdownMenu.RadioItem>
                        <DropdownMenu.RadioItem value="name" typeaheadText={t.name}>
                          {t.name}
                        </DropdownMenu.RadioItem>
                      </DropdownMenu.RadioGroup>
                    </DropdownMenu.SubContent>
                  </DropdownMenu.Sub>
                  <DropdownMenu.Separator />
                  <DropdownMenu.Item disabled typeaheadText={t.exportDisabled}>
                    {t.exportDisabled}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    typeaheadText={t.deleteRecord}
                    {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
                  >
                    {t.deleteRecord}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Root>
              <div className="p2-inline-actions" data-testid="p2-long-menu-probes">
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger
                    render={
                      <Button variant="outline" size="sm" data-testid="p2-menu-long-trigger">
                        {t.openLongMenu}
                      </Button>
                    }
                  />
                  <DropdownMenu.Content data-testid="p2-menu-long" style={{ minWidth: 232 }}>
                    <LongMenuItems t={t} subTriggerTestId="p2-menu-long-sub-trigger" />
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
                <div style={{ marginLeft: 'auto' }}>
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger
                      render={
                        <Button
                          variant="outline"
                          size="sm"
                          data-testid="p2-menu-long-top-trigger"
                        >
                          {t.openLongMenuTop}
                        </Button>
                      }
                    />
                    <DropdownMenu.Content
                      data-testid="p2-menu-long-top"
                      side="top"
                      style={{ minWidth: 232 }}
                    >
                      <LongMenuItems t={t} subTriggerTestId="p2-menu-long-top-sub-trigger" />
                    </DropdownMenu.Content>
                  </DropdownMenu.Root>
                </div>
              </div>
            </div>
          </div>
          <div className="p2-density-probes" data-testid="p2-density-probes">
            <h3>{t.nestedDensity}</h3>
            <p className="p2-note">{t.nestedDensityLede}</p>
            <div className="p2-density-grid">
              <div className="p2-panel" data-x-density="compact" data-testid="p2-density-compact">
                <strong>{t.compactProbe}</strong>
                <Alert.Root tone="info">
                  <Alert.Title>{t.nestedAlert}</Alert.Title>
                </Alert.Root>
                <div className="p2-inline-actions">
                  <Popover.Root>
                    <Popover.Trigger data-testid="p2-density-compact-popover">
                      {t.openProbePopover}
                    </Popover.Trigger>
                    <Popover.Content data-testid="p2-density-compact-popover-content">
                      {t.nestedDensityLede}
                    </Popover.Content>
                  </Popover.Root>
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger data-testid="p2-density-compact-menu">
                      {t.openProbeMenu}
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content data-testid="p2-density-compact-menu-content">
                      <DropdownMenu.Item>{t.probeItem}</DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Root>
                </div>
              </div>
              <div className="p2-panel" data-x-density="comfortable" data-testid="p2-density-comfortable">
                <strong>{t.comfortableProbe}</strong>
                <Alert.Root tone="info">
                  <Alert.Title>{t.nestedAlert}</Alert.Title>
                </Alert.Root>
                <div className="p2-inline-actions">
                  <Popover.Root>
                    <Popover.Trigger data-testid="p2-density-comfortable-popover">
                      {t.openProbePopover}
                    </Popover.Trigger>
                    <Popover.Content data-testid="p2-density-comfortable-popover-content">
                      {t.nestedDensityLede}
                    </Popover.Content>
                  </Popover.Root>
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger data-testid="p2-density-comfortable-menu">
                      {t.openProbeMenu}
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content data-testid="p2-density-comfortable-menu-content">
                      <DropdownMenu.Item>{t.probeItem}</DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Root>
                </div>
              </div>
            </div>
          </div>
        </Area>

        <Area id="p2-overlays" title={t.overlays} lede={t.overlaysLede}>
          <div className="p2-panel">
            <div className="p2-overlay-actions">
              <Dialog.Root>
                <Dialog.Trigger data-testid="p2-dialog-trigger">{t.openDialog}</Dialog.Trigger>
                <Dialog.Content data-testid="p2-dialog">
                  <Dialog.Header>
                    <Dialog.Title>{t.dialogTitle}</Dialog.Title>
                    <Dialog.Description>{t.dialogDescription}</Dialog.Description>
                    <Dialog.Close aria-label={t.close}>×</Dialog.Close>
                  </Dialog.Header>
                  <Dialog.Body>
                    <p className="p2-note" data-testid="dialog-long-text">
                      {t.longDialogText}
                    </p>
                    <div className="p2-form-stack">
                      <Field.Root>
                        <Field.Label>{t.name}</Field.Label>
                        <Input defaultValue={lang === 'zh' ? '动量策略 A' : 'Momentum strategy A'} />
                      </Field.Root>
                      <Field.Root>
                        <Field.Label>{t.symbol}</Field.Label>
                        <Select.Root defaultValue="aapl">
                          <Select.Trigger aria-label={t.symbol}>
                            <Select.Value placeholder={t.symbol} />
                          </Select.Trigger>
                          <Select.Content>
                            <Select.Item value="aapl">AAPL</Select.Item>
                            <Select.Item value="msft">MSFT</Select.Item>
                            <Select.Item value="nvda">NVDA</Select.Item>
                          </Select.Content>
                        </Select.Root>
                      </Field.Root>
                      <Field.Root>
                        <Field.Label>{t.symbol}</Field.Label>
                        <Combobox.Root defaultValue="AAPL" defaultInputValue="AAPL">
                          <Combobox.Input aria-label={t.symbol} data-testid="p2-dialog-combobox" />
                          <Combobox.Content>
                            <Combobox.Item value="AAPL">AAPL</Combobox.Item>
                            <Combobox.Item value="MSFT">MSFT</Combobox.Item>
                            <Combobox.Item value="NVDA">NVDA</Combobox.Item>
                          </Combobox.Content>
                        </Combobox.Root>
                      </Field.Root>
                      <Popover.Root>
                        <Popover.Trigger>{t.nestedPopover}</Popover.Trigger>
                        <Popover.Content aria-label={t.nestedPopover}>
                          <p className="p2-popover-body">{t.nestedPopoverBody}</p>
                          <Popover.Close>{t.close}</Popover.Close>
                        </Popover.Content>
                      </Popover.Root>
                      <p className="p2-note">{t.nestedHint}</p>
                      <label className="p2-check">
                        <Checkbox
                          checked={dialogLong}
                          onCheckedChange={(checked) => setDialogLong(checked === true)}
                        />
                        <span>{t.longContent}</span>
                      </label>
                      {dialogLong
                        ? Array.from({ length: 18 }, (_, index) => (
                            <Field.Root key={index}>
                              <Field.Label>
                                {t.quantity} {index + 1}
                              </Field.Label>
                              <Input defaultValue={String((index + 1) * 10)} />
                            </Field.Root>
                          ))
                        : null}
                    </div>
                  </Dialog.Body>
                  <Dialog.Footer>
                    <Dialog.Close>{t.cancel}</Dialog.Close>
                    <Button variant="primary">{t.save}</Button>
                  </Dialog.Footer>
                </Dialog.Content>
              </Dialog.Root>

              <Button
                variant="danger"
                data-testid="p2-overlay-confirm-delete"
                onClick={(event) => {
                  const row = selectedRow ?? rows[0]
                  if (row !== undefined) openDelete(row, event.currentTarget)
                }}
              >
                {t.confirmDelete}
              </Button>

              <Drawer.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
                <Drawer.Trigger render={<Button variant="secondary" data-testid="p2-drawer-trigger">{t.openDrawer}</Button>} />
                <Drawer.Content side={drawerSide} data-testid="p2-drawer">
                  <Drawer.Header>
                    <Drawer.Title>{t.drawerTitle}</Drawer.Title>
                    <Drawer.Description>{t.drawerDescription}</Drawer.Description>
                    <Drawer.Close aria-label={t.close}>×</Drawer.Close>
                  </Drawer.Header>
                  <Drawer.Body>
                    <div className="p2-form-stack">
                      <Field.Root>
                        <Field.Label>{t.symbol}</Field.Label>
                        <Combobox.Root
                          value={drawerSymbol}
                          defaultInputValue={drawerSymbol}
                          onValueChange={setDrawerSymbol}
                        >
                          <Combobox.Input aria-label={t.symbol} />
                          <Combobox.Content>
                            <Combobox.Item value="AAPL">AAPL</Combobox.Item>
                            <Combobox.Item value="MSFT">MSFT</Combobox.Item>
                            <Combobox.Item value="NVDA">NVDA</Combobox.Item>
                          </Combobox.Content>
                        </Combobox.Root>
                      </Field.Root>
                      <Field.Root
                        invalid={Number(drawerQuantity) <= 0}
                        hasError={Number(drawerQuantity) <= 0}
                      >
                        <Field.Label>{t.quantity}</Field.Label>
                        <Input
                          value={drawerQuantity}
                          inputMode="numeric"
                          aria-invalid={Number(drawerQuantity) <= 0 ? true : undefined}
                          onChange={(event) => setDrawerQuantity(event.target.value)}
                          data-testid="p2-drawer-quantity"
                        />
                        {Number(drawerQuantity) <= 0 ? (
                          <Field.Error data-testid="p2-drawer-quantity-error">
                            {t.quantityError}
                          </Field.Error>
                        ) : null}
                      </Field.Root>
                      <Field.Root>
                        <Field.Label>{t.executionDate}</Field.Label>
                        <DatePicker.Root
                          value={drawerDate}
                          onValueChange={setDrawerDate}
                          today="2026-12-12"
                        >
                          <DatePicker.Input />
                          <DatePicker.Trigger aria-label={t.openCalendar} />
                          <DatePicker.Content />
                          <DatePicker.Clear />
                        </DatePicker.Root>
                      </Field.Root>
                      <label className="p2-check">
                        <Switch defaultChecked />
                        <span>{t.monitor}</span>
                      </label>
                      <Field.Root>
                        <Field.Label>{t.notes}</Field.Label>
                        <Textarea rows={4} placeholder={t.notesPlaceholder} />
                      </Field.Root>
                      {Array.from({ length: 8 }, (_, index) => (
                        <p className="p2-note" key={index}>
                          {lang === 'zh'
                            ? `执行参数 ${index + 1}：仅在满足条件时触发。`
                            : `Execution parameter ${index + 1}: triggers only when the condition holds.`}
                        </p>
                      ))}
                    </div>
                  </Drawer.Body>
                  <Drawer.Footer>
                    <Drawer.Close>{t.cancel}</Drawer.Close>
                    <Button variant="primary">{t.saveChanges}</Button>
                  </Drawer.Footer>
                </Drawer.Content>
              </Drawer.Root>

              <Popover.Root>
                <Popover.Trigger data-testid="p2-quick-filter-trigger">{t.quickFilter}</Popover.Trigger>
                <Popover.Content aria-label={t.quickTitle} data-testid="p2-quick-filter" style={{ minWidth: 260 }}>
                  <h3 className="p2-popover-title">{t.quickTitle}</h3>
                  <p className="p2-popover-body">{t.quickDescription}</p>
                  <div className="p2-check-stack">
                    {statusOrder.map((status) => (
                      <label className="p2-check" key={status}>
                        <Checkbox
                          checked={statusFilter[status]}
                          onCheckedChange={(checked) =>
                            setStatusFilter((current) => ({
                              ...current,
                              [status]: checked === true,
                            }))
                          }
                        />
                        <span>{statusLabel(status, t)}</span>
                      </label>
                    ))}
                  </div>
                  <div className="p2-inline-actions">
                    <Popover.Close>{t.cancel}</Popover.Close>
                    <Button size="sm" variant="primary">
                      {t.apply}
                    </Button>
                  </div>
                </Popover.Content>
              </Popover.Root>
            </div>

            <div className="p2-drawer-side">
              <span className="p2-inline-label">{t.drawerSide}</span>
              <Select.Root
                value={drawerSide}
                onValueChange={(value) => setDrawerSide(value as typeof drawerSide)}
              >
                <Select.Trigger aria-label={t.drawerSide}>
                  <Select.Value placeholder={t.right} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="top">{t.top}</Select.Item>
                  <Select.Item value="right">{t.right}</Select.Item>
                  <Select.Item value="bottom">{t.bottom}</Select.Item>
                  <Select.Item value="left">{t.left}</Select.Item>
                </Select.Content>
              </Select.Root>
            </div>

            <h3 className="p2-subhead">{t.cornerTitle}</h3>
            <p className="p2-note">{t.cornerLede}</p>
            <div className="p2-corner-grid" data-testid="p2-corner-grid">
              {(
                [
                  ['topLeft', 'top', 'start'],
                  ['topRight', 'top', 'end'],
                  ['bottomLeft', 'bottom', 'start'],
                  ['bottomRight', 'bottom', 'end'],
                ] as const
              ).map(([label, side, align]) => (
                <Popover.Root key={label}>
                  <Popover.Trigger>{t[label]}</Popover.Trigger>
                  <Popover.Content side={side} align={align} aria-label={t[label]}>
                    <p className="p2-popover-body">{t.popoverBody}</p>
                    <Popover.Close>{t.close}</Popover.Close>
                  </Popover.Content>
                </Popover.Root>
              ))}
            </div>
          </div>
        </Area>

        <Area id="p2-feedback" title={t.feedback} lede={t.feedbackLede}>
          <div className="p2-feedback-grid">
            <div className="p2-panel">
              <h3>{t.alertsTitle}</h3>
              <div className="p2-alert-stack" data-testid="p2-alert-tones">
                {toneOrder.map((tone) => {
                  const title =
                    tone === 'neutral'
                      ? t.alertNeutral
                      : tone === 'info'
                        ? t.alertInfo
                        : tone === 'success'
                          ? t.alertSuccess
                          : tone === 'warning'
                            ? t.alertWarning
                            : t.alertDanger
                  const body =
                    tone === 'neutral'
                      ? t.alertNeutralBody
                      : tone === 'info'
                        ? t.alertInfoBody
                        : tone === 'success'
                          ? t.alertSuccessBody
                          : tone === 'warning'
                            ? t.alertWarningBody
                            : t.alertDangerBody
                  return (
                    <Alert.Root key={tone} tone={tone} data-testid={`p2-alert-${tone}`}>
                      {toneIcon(tone)}
                      <Alert.Title>{title}</Alert.Title>
                      <Alert.Description>{body}</Alert.Description>
                      {tone === 'danger' ? (
                        <Alert.Action>
                          <Button size="sm" variant="outline">
                            {t.retry}
                          </Button>
                        </Alert.Action>
                      ) : null}
                    </Alert.Root>
                  )
                })}
              </div>
            </div>

            <div className="p2-panel">
              <h3>{t.emptyStatesTitle}</h3>
              <div className="p2-empty-grid">
                <div className="p2-empty-card" data-testid="p2-empty-records">
                  {emptyMode === 'search' ? (
                    <EmptyState.Root>
                      <IconSearch />
                      <EmptyState.Title>{t.searchEmptyTitle}</EmptyState.Title>
                      <EmptyState.Description>{t.searchEmptyBody}</EmptyState.Description>
                      <EmptyState.Actions>
                        <Button size="sm" onClick={() => setEmptyMode('populated')}>
                          {t.clearFilter}
                        </Button>
                      </EmptyState.Actions>
                    </EmptyState.Root>
                  ) : emptyMode === 'records' ? (
                    <EmptyState.Root>
                      <IconLock />
                      <EmptyState.Title>{t.workspaceEmptyTitle}</EmptyState.Title>
                      <EmptyState.Description>{t.workspaceEmptyBody}</EmptyState.Description>
                      <EmptyState.Actions>
                        <Button size="sm" onClick={createSample}>
                          {t.createRecord}
                        </Button>
                      </EmptyState.Actions>
                    </EmptyState.Root>
                  ) : (
                    <div className="p2-mini-list" data-testid="p2-empty-populated">
                      {rows.slice(0, 3).map((row) => (
                        <span key={row.id}>#{row.id} · {row.name}</span>
                      ))}
                      <Button size="sm" variant="outline" onClick={() => setEmptyMode('search')}>
                        {t.searchEmptyTitle}
                      </Button>
                    </div>
                  )}
                </div>
                <div className="p2-empty-card">
                  <EmptyState.Root>
                    <IconEmpty />
                    <EmptyState.Title>{t.emptyTitle}</EmptyState.Title>
                    <EmptyState.Description>{t.emptyBody}</EmptyState.Description>
                    <EmptyState.Actions>
                      <Button size="sm" onClick={createSample}>
                        {t.createRecord}
                      </Button>
                    </EmptyState.Actions>
                  </EmptyState.Root>
                </div>
              </div>
            </div>

            <div className="p2-panel">
              <h3>{t.progress}</h3>
              <p className="p2-note">{t.progressLede}</p>
              <div className="p2-progress-list" data-testid="p2-progress-values">
                {[0, 1, 25, 60, 100].map((value) => (
                  <div className="p2-progress-row" key={value}>
                    <span>{t.valueLabel(value)}</span>
                    <Progress value={value} max={100} label={t.valueLabel(value)} />
                  </div>
                ))}
                <div className="p2-progress-row">
                  <span>{t.threeOfTwelve}</span>
                  <Progress value={3} max={12} label={t.threeOfTwelve} />
                </div>
                <div className="p2-progress-row">
                  <span>{t.indeterminate}</span>
                  <Progress label={t.indeterminate} />
                </div>
              </div>
              <div className="p2-progress-live">
                <Progress
                  value={
                    progressMode === 'indeterminate'
                      ? undefined
                      : progressMode === 'complete'
                        ? 100
                        : progressValue
                  }
                  max={100}
                  label={
                    progressMode === 'indeterminate'
                      ? t.progressIndeterminateLabel
                      : t.valueLabel(progressMode === 'complete' ? 100 : progressValue)
                  }
                  data-testid="p2-progress-live"
                />
                <Button
                  size="sm"
                  variant={progressMode === 'indeterminate' ? 'secondary' : 'outline'}
                  onClick={() => setProgressMode('indeterminate')}
                >
                  {t.progressIndeterminate}
                </Button>
                <Button
                  size="sm"
                  variant={progressMode === 'determinate' ? 'secondary' : 'outline'}
                  onClick={() => setProgressMode('determinate')}
                >
                  {t.progressDeterminate}
                </Button>
                <Button
                  size="sm"
                  variant={progressMode === 'complete' ? 'secondary' : 'outline'}
                  onClick={() => {
                    setProgressValue(100)
                    setProgressMode('complete')
                  }}
                >
                  {t.progressComplete}
                </Button>
                {[0, 25, 60, 100].map((value) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={progressMode === 'determinate' && progressValue === value ? 'secondary' : 'outline'}
                    onClick={() => {
                      setProgressValue(value)
                      setProgressMode('determinate')
                    }}
                  >
                    {t.setValue(value)}
                  </Button>
                ))}
                <Input
                  type="number"
                  min={0}
                  max={100}
                  aria-label={t.progressInput}
                  value={progressValue}
                  style={{ width: 96 }}
                  onChange={(event) => {
                    const next = Math.max(0, Math.min(100, Number(event.target.value) || 0))
                    setProgressValue(next)
                    setProgressMode('determinate')
                  }}
                  data-testid="p2-progress-input"
                />
              </div>
            </div>

            <div className="p2-panel">
              <h3>{t.loadingTitle}</h3>
              <div className="p2-loading-toggle">
                <Button
                  size="sm"
                  variant={loadingReady ? 'secondary' : 'outline'}
                  onClick={() => setLoadingReady((value) => !value)}
                  data-testid="p2-loading-toggle"
                >
                  {t.toggleLoading}
                </Button>
                <span className="p2-inline-label" data-testid="p2-loading-state">
                  {loadingReady ? t.skeletonReady : t.skeletonLoading}
                </span>
              </div>
              <div className="p2-skeleton-list" aria-busy={!loadingReady} data-testid="p2-skeleton-list">
                {loadingReady ? (
                  <div className="p2-ready-list" data-testid="p2-ready-list">
                    {rows.slice(0, 3).map((row) => (
                      <div className="p2-ready-row" key={row.id}>
                        <span className="p2-ready-avatar" aria-hidden="true" />
                        <span>{row.name}</span>
                        <span>{statusLabel(row.status, t)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  rows.slice(0, 3).map((row) => (
                    <div className="p2-skeleton-row" key={row.id}>
                      <Skeleton shape="circle" />
                      <div className="p2-skeleton-lines">
                        <Skeleton shape="text" style={{ width: '58%' }} />
                        <Skeleton shape="text" style={{ width: '36%' }} />
                      </div>
                      <Skeleton shape="text" style={{ width: '12%' }} />
                    </div>
                  ))
                )}
              </div>
              <h3>{t.spinner}</h3>
              <div className="p2-spinner-row">
                <Spinner size="sm" label={t.inlineLoading} />
                <Spinner label={t.inlineLoading} />
                <Spinner size="lg" label={t.inlineLoading} />
                <span className="p2-inline-label">{t.inlineLoading}</span>
              </div>
              <p className="p2-note" data-testid="p2-rows-loaded">
                {t.rowsLoaded(rows.length)}
              </p>
            </div>
          </div>
        </Area>

        <Area id="p2-notifications" title={t.notifications} lede={t.notificationsLede}>
          <div className="p2-panel">
            <NotificationArea t={t} />
          </div>
        </Area>

        <Area id="p2-workspace" title={t.workspace} lede={t.workspaceLede}>
          <WorkspaceArea
            t={t}
            lang={lang}
            rows={rows}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onRename={openRename}
            onDelete={openDelete}
            onCopy={copyId}
            onReset={resetWorkspace}
            onFilter={setFilter}
            filter={filter}
            onCreate={createSample}
            resetToken={workspaceResetToken}
          />
        </Area>
      </div>

      <Dialog.Root
        open={editingId !== null}
        onOpenChange={(open) => {
          if (!open) setEditingId(null)
        }}
      >
        <Dialog.Content data-testid="p2-rename-dialog">
          <Dialog.Header>
            <Dialog.Title>{t.renameTitle}</Dialog.Title>
            <Dialog.Description>{t.renameDescription}</Dialog.Description>
            <Dialog.Close aria-label={t.close}>×</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>
            <Field.Root>
              <Field.Label>{t.nameLabel}</Field.Label>
              <Input
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                data-testid="p2-rename-input"
              />
            </Field.Root>
            {renamedRow !== null ? (
              <p className="p2-note">
                #{renamedRow.id} · {statusLabel(renamedRow.status, t)}
              </p>
            ) : null}
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>{t.cancel}</Dialog.Close>
            <Button variant="primary" onClick={saveRename} data-testid="p2-rename-save">
              {t.save}
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>

      <AlertDialog.Root
        open={deletingId !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null)
        }}
      >
        <AlertDialog.Content data-testid="p2-delete-dialog">
          <AlertDialog.Header>
            <AlertDialog.Title>{t.deleteTitle}</AlertDialog.Title>
            <AlertDialog.Description>{t.deleteDescription}</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p>{t.deleteBody}</p>
            {deletingRow !== null ? (
              <p className="p2-note">
                #{deletingRow.id} · {deletingRow.name}
              </p>
            ) : null}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>{t.cancel}</AlertDialog.Cancel>
            <AlertDialog.Action
              render={
                <Button variant="danger" onClick={confirmDelete} data-testid="p2-delete-confirm">
                  {t.deleteAction}
                </Button>
              }
            />
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </section>
  )
}

function NotificationArea({ t }: { t: Copy }) {
  const toast = useToast()
  const ids = useRef<string[]>([])

  const show = (options: Parameters<typeof toast.show>[0]) => {
    const id = toast.show(options)
    ids.current.push(id)
  }

  const showTone = (tone: 'info' | 'success' | 'warning' | 'danger') => {
    const title =
      tone === 'info'
        ? t.toastInfo
        : tone === 'success'
          ? t.toastSuccess
          : tone === 'warning'
            ? t.toastWarning
            : t.toastDanger
    const description =
      tone === 'info'
        ? t.toastInfoBody
        : tone === 'success'
          ? t.toastSuccessBody
          : tone === 'warning'
            ? t.toastWarningBody
            : t.toastDangerBody
    show({ title, description, tone })
  }

  return (
    <div className="p2-notification-area" data-testid="p2-notifications">
      <div className="p2-inline-actions">
        {(['info', 'success', 'warning', 'danger'] as const).map((tone) => (
          <Button
            key={tone}
            size="sm"
            variant="outline"
            data-testid={`p2-toast-${tone}`}
            onClick={() => showTone(tone)}
          >
            {tone === 'info'
              ? t.toastInfo
              : tone === 'success'
                ? t.toastSuccess
                : tone === 'warning'
                  ? t.toastWarning
                  : t.toastDanger}
          </Button>
        ))}
        <Button
          size="sm"
          variant="secondary"
          data-testid="p2-toast-three"
          onClick={() => {
            show({ title: t.toastInfo, description: t.toastInfoBody, tone: 'info', duration: 20000 })
            show({
              title: t.toastWarning,
              description: t.toastWarningBody,
              tone: 'warning',
              duration: 20000,
            })
            show({
              title: t.toastDanger,
              description: t.toastDangerBody,
              tone: 'danger',
              duration: 20000,
            })
          }}
        >
          {t.addThree}
        </Button>
        <Button
          size="sm"
          variant="outline"
          data-testid="p2-toast-long"
          onClick={() =>
            show({
              title: t.longToast,
              description: t.longToastBody,
              tone: 'warning',
              duration: 20000,
            })
          }
        >
          {t.longToast}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          data-testid="p2-toast-dismiss"
          onClick={() => {
            for (const id of ids.current) toast.dismiss(id)
            ids.current = []
          }}
        >
          {t.dismissAll}
        </Button>
      </div>
      <p className="p2-note">{t.queueNote}</p>
      <p className="p2-note">{t.noFocus}</p>
    </div>
  )
}

function WorkspaceArea({
  t,
  lang,
  rows,
  selectedId,
  onSelect,
  onRename,
  onDelete,
  onCopy,
  onReset,
  onFilter,
  filter,
  onCreate,
  resetToken,
}: {
  t: Copy
  lang: Lang
  rows: WorkRow[]
  selectedId: string | null
  onSelect: (id: string) => void
  onRename: (row: WorkRow) => void
  onDelete: (row: WorkRow) => void
  onCopy: (id: string) => void
  onReset: () => void
  onFilter: (value: string) => void
  filter: string
  onCreate: () => void
  resetToken: number
}) {
  const toast = useToast()
  const [sync, setSync] = useState<'idle' | 'running' | 'success' | 'error'>('idle')
  const [progress, setProgress] = useState(0)
  const [fail, setFail] = useState(false)
  const selected = rows.find((row) => row.id === selectedId) ?? null

  useEffect(() => {
    setSync('idle')
    setProgress(0)
    setFail(false)
  }, [resetToken])
  const visible = rows.filter((row) => {
    const normalized = filter.trim().toLowerCase()
    return normalized.length === 0 || `${row.id} ${row.name}`.toLowerCase().includes(normalized)
  })

  useEffect(() => {
    if (sync !== 'running') return
    setProgress(0)
    const interval = window.setInterval(() => {
      setProgress((value) => Math.min(100, value + 10))
    }, 70)
    const timeout = window.setTimeout(() => {
      window.clearInterval(interval)
      setProgress(100)
      if (fail) {
        setSync('error')
        toast.show({ title: t.syncFailToast, tone: 'danger', duration: 3600 })
      } else {
        setSync('success')
        toast.show({ title: t.syncDoneToast, description: t.syncSuccessBody, tone: 'success', duration: 3600 })
      }
    }, 900)
    return () => {
      window.clearInterval(interval)
      window.clearTimeout(timeout)
    }
  }, [sync, fail, t])

  const startSync = () => {
    if (sync === 'running') return
    setSync('running')
  }

  return (
    <div className="p2-panel p2-workspace" data-testid="p2-workspace">
      <div className="p2-workspace-toolbar">
        <Input
          aria-label={t.workspaceFilter}
          placeholder={t.workspaceFilter}
          value={filter}
          onChange={(event) => onFilter(event.target.value)}
          data-testid="p2-workspace-filter"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={selected === null}
          onClick={() => {
            if (selected !== null) onRename(selected)
          }}
          data-testid="p2-workspace-rename"
        >
          {t.workspaceRename}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={selected === null}
          onClick={() => {
            if (selected !== null) onDelete(selected)
          }}
          data-testid="p2-workspace-delete"
        >
          {t.workspaceDelete}
        </Button>
        <Button
          size="sm"
          variant="primary"
          loading={sync === 'running'}
          onClick={startSync}
          data-testid="p2-workspace-sync"
        >
          {t.workspaceSync}
        </Button>
        <Button size="sm" variant="ghost" onClick={onReset} data-testid="p2-workspace-reset">
          {t.workspaceReset}
        </Button>
      </div>

      <p className="p2-status" role="status" data-testid="p2-workspace-selection">
        {selected === null ? t.workspaceNoSelection : t.selected(selected.id)}
      </p>

      <div className="p2-workspace-body">
        <div className="p2-workspace-list" data-testid="p2-workspace-list">
          {rows.length === 0 ? (
            <EmptyState.Root data-testid="p2-workspace-empty">
              <IconEmpty />
              <EmptyState.Title>{t.workspaceEmptyTitle}</EmptyState.Title>
              <EmptyState.Description>{t.workspaceEmptyBody}</EmptyState.Description>
              <EmptyState.Actions>
                <Button size="sm" onClick={onCreate}>
                  {t.createSample}
                </Button>
                <Button size="sm" variant="outline" onClick={onReset}>
                  {t.workspaceReset}
                </Button>
              </EmptyState.Actions>
            </EmptyState.Root>
          ) : visible.length === 0 ? (
            <p className="p2-record-empty" role="status">
              {t.searchEmptyTitle}
            </p>
          ) : (
            visible.map((row) => (
              <ContextMenu.Root key={row.id}>
                <ContextMenu.Trigger
                  className="p2-record-row p2-workspace-row"
                  tabIndex={0}
                  aria-current={selectedId === row.id ? 'true' : undefined}
                  data-testid={`p2-workspace-row-${row.id}`}
                  onClick={() => onSelect(row.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onSelect(row.id)
                    }
                  }}
                >
                  <span className="p2-record-id">#{row.id}</span>
                  <span className="p2-record-name">{row.name}</span>
                  <span className="p2-record-status" data-x-status={row.status}>
                    {statusLabel(row.status, t)}
                  </span>
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                  <ContextMenu.Item typeaheadText={t.rename} onActivate={() => onRename(row)}>
                    {t.rename}
                  </ContextMenu.Item>
                  <ContextMenu.Item
                    typeaheadText={t.copy}
                    onActivate={() => {
                      onCopy(row.id)
                    }}
                  >
                    {t.copy}
                    <span className="x-menu-shortcut">Ctrl C</span>
                  </ContextMenu.Item>
                  <ContextMenu.Separator />
                  <ContextMenu.Item
                    typeaheadText={t.deleteRecord}
                    {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
                    onActivate={() => onDelete(row)}
                  >
                    {t.deleteRecord}
                  </ContextMenu.Item>
                </ContextMenu.Content>
              </ContextMenu.Root>
            ))
          )}
        </div>

        <div className="p2-workspace-state" data-testid="p2-workspace-state">
          {sync === 'running' ? (
            <>
              <div className="p2-inline-actions">
                <Spinner label={t.syncRunning} />
                <span role="status">{t.syncRunning}</span>
              </div>
              <Progress value={progress} max={100} label={t.syncRunning} />
              <div className="p2-skeleton-list" aria-hidden="true">
                {Array.from({ length: 3 }, (_, index) => (
                  <div className="p2-skeleton-row" key={index}>
                    <Skeleton shape="circle" />
                    <div className="p2-skeleton-lines">
                      <Skeleton shape="text" style={{ width: '64%' }} />
                      <Skeleton shape="text" style={{ width: '40%' }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : sync === 'success' ? (
            <Alert.Root tone="success" data-testid="p2-workspace-success">
              <IconSuccess />
              <Alert.Title>{t.syncSuccess}</Alert.Title>
              <Alert.Description>{t.syncSuccessBody}</Alert.Description>
            </Alert.Root>
          ) : sync === 'error' ? (
            <Alert.Root tone="danger" data-testid="p2-workspace-error">
              <IconDanger />
              <Alert.Title>{t.syncError}</Alert.Title>
              <Alert.Description>{t.syncErrorBody}</Alert.Description>
              <Alert.Action>
                <Button size="sm" variant="outline" onClick={startSync}>
                  {t.retry}
                </Button>
              </Alert.Action>
            </Alert.Root>
          ) : (
            <p className="p2-note">{t.syncIdle}</p>
          )}
          <label className="p2-check">
            <Checkbox checked={fail} onCheckedChange={(checked) => setFail(checked === true)} />
            <span>{t.simulateFailure}</span>
          </label>
          <p className="p2-note" data-testid="p2-workspace-summary">
            {t.recordsVisible(visible.length, rows.length)}
          </p>
          {selected !== null ? (
            <p className="p2-note">
              {lang === 'zh' ? `当前选择：${selected.id}` : `Current selection: ${selected.id}`}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function ToastViewportGate() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Toast.Viewport /> : null
}

export function P2OverlaysShowcase({ lang }: { lang: Lang }) {
  return (
    <Tooltip.Provider>
      <Toast.Provider
        max={2}
        duration={5000}
        label={lang === 'zh' ? '通知（浮层与反馈）' : 'Notifications (overlays and feedback)'}
      >
        <P2ShowcaseBody lang={lang} />
        <ToastViewportGate />
      </Toast.Provider>
    </Tooltip.Provider>
  )
}
