import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import {
  Alert,
  Button,
  DropdownMenu,
  NativeSelect,
  Panel,
  Skeleton,
} from '@xunserver/xui'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridSort,
  type DataGridState,
} from '@xunserver/xui/data-grid'
import { componentPath, manifest } from '../docs'
import { siteHref } from '../base'
import type { Lang } from '../router'
import {
  P4_BASIC_ROWS,
  P4_NAMES_EN,
  P4_NAMES_ZH,
  createP4RealtimeStore,
  makeGridRows,
  makeStressRows,
  type P4ActionKey,
  type P4GridRow,
  type P4StatusKey,
  type P4StressRow,
} from './p4-grid-data'

const numberFormat = new Intl.NumberFormat('en-US')
const amountFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatQuantity(value: unknown): string {
  return numberFormat.format(Number(value))
}

function formatPrice(value: unknown): string {
  return Number(value).toFixed(2)
}

function formatAmount(value: unknown): string {
  if (value === null || value === undefined) return ''
  const amount = Number(value)
  if (amount === 0) return '0.00'
  const formatted = amountFormat.format(Math.abs(amount))
  return amount > 0 ? `+${formatted}` : `-${formatted}`
}

function formatSigned(value: unknown): string {
  const numberValue = Number(value)
  const formatted = Math.abs(numberValue).toFixed(2)
  if (numberValue === 0) return '0.00'
  return numberValue > 0 ? `+${formatted}` : `-${formatted}`
}

const copy = {
  zh: {
    lang: 'zh' as const,
    eyebrow: 'XUI 2.0 · P4',
    links: { docs: 'DataGrid 文档', guide: 'DataGrid 指南', source: '示例源码' },
    nav: {
      label: '场景入口',
      basic: '基础样板',
      columns: '列定义',
      controlled: '受控状态',
      realtime: '实时数据',
      manual: '手动排序',
      stress: '压力样板',
      back: '场景导航',
    },
    terminal: {
      link: '体验模拟交易终端',
      full: '打开全窗口终端',
      note: '终端是本地模拟环境，不连接真实市场或券商。',
    },
    controls: {
      rowHeight: '行高',
      selectionMode: '选择模式',
      code: '当前配置代码',
    },
    title: '高密度数据网格',
    lede: '场景 A：真实公开包 DataGrid 的 8 列基础、独立与 Panel 对比、固定行高、容器宽度、数据量、列定义、选择状态、排序、受控、固定列、长标题、主题与实时更新。',
    jumpStress: '进入 100000 × 12 压力场景',
    navBack: '返回演示 A',
    status: { '': '', working: '处理中', filled: '已成交', pending: '待处理', partial: '部分成交' },
    actions: { open: '打开', view: '查看' },
    names: P4_NAMES_ZH,
    columns: {
      id: '编号',
      name: '名称',
      status: '状态',
      quantity: '数量',
      price: '价格',
      mark: '标记价',
      amount: '金额',
      updated: '更新时间',
      venue: '交易场所',
      side: '方向',
      pnl: '盈亏',
      score: '评分',
      latency: '延迟',
      action: '操作',
      longHeader: '执行成交加权平均价格（模拟）',
      c1: '扩展列 1',
      c2: '扩展列 2',
      c3: '扩展列 3',
      c4: '扩展列 4',
      c5: '扩展列 5',
      c6: '扩展列 6',
      c7: '扩展列 7',
      c8: '扩展列 8',
      c9: '扩展列 9',
      c10: '扩展列 10',
      c11: '扩展列 11',
      c12: '扩展列 12',
    },
    basic: {
      title: '8 列基础矩阵',
      lede: 'ID 100 / 名称 160 / 状态 100 / 数量 90 / 价格 100 / 金额 130 / 更新时间 120 / 操作 80；10 条确定性行包含 0、正负、空值与长名称。',
      label: '基础数据网格',
      status: (rows: number, selected: number, rowHeight: number) => `${rows} 行 · 已选 ${selected} 行 · 行高 ${rowHeight}px`,
    },
    panel: {
      title: '独立 Grid 与 Panel 内 Grid',
      lede: '独立网格拥有唯一滚动视口；Panel 内只让 DataGrid 滚动，Panel.Body 不产生第二层滚动，也不叠加双边框。',
      standalone: '独立 Grid',
      embedded: 'Panel 内 Grid',
      standaloneLabel: '独立数据网格',
      embeddedLabel: 'Panel 内数据网格',
    },
    rowHeight: {
      title: '固定行高矩阵',
      lede: '同一个 Grid 分别设置显式固定行高 24 / 28 / 32 / 40px；切换主题或三档 density 时行高仍严格等于显式值。',
      label: (height: number) => `行高 ${height}px`,
    },
    width: {
      title: '容器宽度与高度',
      lede: '320 / 390 / 640 / 960 / 1440px 容器与数值/百分比高度；页面不横向溢出，Grid 内横向滚动，长文本单行省略。',
      label: '宽度数据网格',
      heightNumeric: '高度 180px',
      heightPercent: '高度 100%',
      status: (requested: number, actual: number, scroll: number, client: number) =>
        `请求 ${requested}px · 实际 ${Math.round(actual)}px · 横向 ${Math.round(scroll)}/${Math.round(client)}px`,
    },
    datasets: {
      title: '数据量与空态',
      lede: '0 / 1 / 10 / 10000 / 100000 行；0 行保留表头并显示 emptyMessage，可切换自定义 ReactNode；加载与失败由应用使用 #79 组件展示，不新增 Grid loading API。',
      label: '数据量数据网格',
      empty: '暂无记录',
      customEmpty: '自定义空态：没有符合当前筛选条件的行。',
      customEmptyToggle: '自定义空态节点',
      status: (rows: number) => `逻辑行数 ${rows}`,
      loadingTitle: '应用加载态（独立示例）',
      loadingBody: '加载由应用组合 Skeleton 展示，不向 DataGrid 增加 loading 属性。',
      errorTitle: '应用错误态（独立示例）',
      errorBody: '错误由应用组合 Alert 展示，不向 DataGrid 增加 error 属性。',
    },
    aria: {
      title: '稳定 ID 与 ARIA',
      lede: '行标识来自业务字符串 getRowId；排序、重排与对象替换后身份不变；getRowLabel、aria-labelledby 与 aria-describedby 均可用。',
      label: '稳定标识网格',
      description: '行标识为业务编号，不使用数组下标。',
      reorder: '重排行数据',
      status: (first: string) => `首行标识 ${first}`,
    },
    columnsBlock: {
      title: '列定义、可见性、宽度、顺序与固定',
      lede: '15 列包含左固定编号/名称、右固定操作与 12 个中间列；使用现有 DropdownMenu 控制显隐，用 handle 控制固定、宽度、顺序；60px 窄列与长标题保持排序标记和拖动手柄。',
      label: '列配置数据网格',
      menu: '列显示',
      hideAll: '全部隐藏',
      restoreAll: '恢复列',
      pinId: '固定编号',
      unpinId: '取消固定',
      resizePrice: '切换价格宽度',
      moveVenue: '移动交易场所列',
      reset: '重置列状态',
      status: (visible: number, total: number) => `可见 ${visible} / ${total} 列`,
    },
    longHeader: {
      title: '长标题与 60px 窄列',
      lede: '中英文长标题「执行成交加权平均价格（模拟）」/ “Volume-weighted average execution price” 与 60px 价格列；文本省略不覆盖排序标记或 resize 手柄，可访问名称保持完整。',
      label: '长标题数据网格',
    },
    selection: {
      title: '选择模式与状态矩阵',
      lede: 'none / single / multiple 三种选择模式分别展示；同屏矩阵包含普通、交替行、悬停、选中、选中+悬停、焦点与焦点+选中，以及左右固定列。',
      none: 'none',
      single: 'single',
      multiple: 'multiple',
      noneLabel: '无选择模式',
      singleLabel: '单选模式',
      multipleLabel: '多选模式',
      matrixLabel: '状态矩阵数据网格',
      focus: '聚焦第 5 行价格',
      removeSelected: '移除已选行',
      restoreRows: '恢复行数据',
      matrixStatus: (selected: number) => `已选 ${selected} 行`,
    },
    sort: {
      title: '排序与手动排序',
      lede: '可排序与不可排序列可辨；连续点击切换升序、降序与清除，Shift 点击追加多列；manualSorting 只发出状态变化，由应用决定何时更新行顺序。',
      label: '排序数据网格',
      manualLabel: '手动排序数据网格',
      apply: '应用应用层排序',
      manualOrder: (order: string) => `当前顺序：${order}`,
      manualStatus: 'manualSorting 已开启：点击表头只更新 aria-sort 与状态。',
    },
    controlled: {
      title: '受控与部分受控状态',
      lede: 'DataGridState 六项：sorting、rowSelection、columnOrder、columnVisibility、columnSizing、columnPinning。受控视觉不反映消费者尚未接受的状态；onStateChange 返回完整规范快照。',
      fullLabel: '全受控数据网格',
      partialLabel: '部分受控数据网格',
      sort: '外部排序',
      select: '外部选择',
      hide: '外部隐藏交易场所',
      pin: '外部固定编号',
      resize: '外部改宽',
      move: '外部移动列',
      reset: '重置',
      state: '完整状态',
      partialState: '部分受控排序',
    },
    theme: {
      title: '主题与公开 CSS 钩子',
      lede: '官方 trading-dark / trading-light 随页头切换；独立自定义主题只提供语义变量；.x-data-grid-*、data-* 与 --data-grid-* 钩子可由消费者覆盖，无需官网私有 CSS。',
      officialLabel: '官方主题数据网格',
      customLabel: '自定义主题数据网格',
      hooksLabel: '公开钩子数据网格',
      customName: '自定义主题',
      hooksName: '覆盖表头高度与选中背景',
      hooksStatus: '--data-grid-header-height: 40px',
    },
    realtime: {
      title: '实时单元格与局部提示',
      lede: '1000 行确定性模拟行情，仅 Price / Mark 两列来自应用自管 DataGridRealtimeStore；250ms 周期、静态快照与单步 tick；变化提示只作用于变动单元格、持续 160ms，并遵守 reduced-motion。',
      label: '实时数据网格',
      live: '实时 250ms',
      pause: '暂停',
      step: '单步',
      snapshot: '静态快照',
      modeLive: '运行中 · 250ms（模拟）',
      modePaused: '已暂停 · 冻结快照',
      modeStatic: '静态快照',
      subscriptions: '订阅',
      ticks: 'tick',
      tracked: '追踪 row-00000 / price',
      status: (mode: string, subscriptions: number, ticks: number, tracked: string) =>
        `${mode} · ${subscriptions} 订阅 · ${ticks} tick · ${tracked}`,
    },
    stress: {
      title: '压力场景 B · 100000 × 12',
      lede: '确定性大表（seed 81）：固定行高 28px、默认 overscan 8、左右固定列、可拖宽/排序/选行/启停模拟更新；显示逻辑总量、handle 可见范围、DOM 挂载行与订阅生命周期。',
      label: '压力场景数据网格',
      total: (rows: number, columns: number) => `逻辑总量 ${numberFormat.format(rows)} 行 × ${columns} 列`,
      controlsLabel: '压力场景控制',
      pause: '暂停模拟',
      resume: '恢复模拟',
      rate250: '250ms',
      rate20: '20 Hz 模拟',
      step: '单步 tick',
      overscan: 'overscan',
      align: '对齐方式',
      alignAuto: 'auto',
      alignStart: 'start',
      alignCenter: 'center',
      alignEnd: 'end',
      goto0: '跳到行 0',
      goto50000: '跳到行 50000',
      goto99999: '跳到行 99999',
      gotoRow: 'scrollToRow row-50000',
      focusCell: '聚焦 row-50000 / price',
      hideMark: '隐藏标记价列',
      showMark: '显示标记价列',
      hideGrid: '卸载网格',
      showGrid: '重新挂载网格',
      logicTotal: '逻辑总量：',
      visibleRange: '可见范围：',
      mountedRows: '挂载行：',
      firstRow: '首个挂载行：',
      lastRow: '末个挂载行：',
      subscriptions: '订阅：',
      ticks: 'tick：',
      selected: '已选：',
      mode: '模式：',
      mode250: '运行中 · 250ms 模拟更新',
      mode20: '运行中 · 20 Hz 模拟更新',
      paused: '已暂停 · 值保持稳定',
      unmounted: '已卸载 · 订阅归零',
      none: '—',
    },
  },
  en: {
    lang: 'en' as const,
    eyebrow: 'XUI 2.0 · P4',
    links: { docs: 'DataGrid docs', guide: 'DataGrid guide', source: 'Example source' },
    nav: {
      label: 'Scene links',
      basic: 'Basic',
      columns: 'Columns',
      controlled: 'Controlled',
      realtime: 'Realtime',
      manual: 'Manual sorting',
      stress: 'Stress',
      back: 'Scene menu',
    },
    terminal: {
      link: 'View simulated terminal',
      full: 'Open full-window terminal',
      note: 'The terminal is a local simulation and never connects to a real market or broker.',
    },
    controls: {
      rowHeight: 'Row height',
      selectionMode: 'Selection mode',
      code: 'Current config code',
    },
    title: 'High-density data grid',
    lede: 'Scene A: public-package DataGrid with the 8-column baseline, standalone vs Panel, fixed row heights, container widths, datasets, columns, selection states, sorting, controlled state, pinning, long headers, themes, and realtime updates.',
    jumpStress: 'Open the 100000 × 12 stress scene',
    navBack: 'Back to scene A',
    status: { '': '', working: 'Working', filled: 'Filled', pending: 'Pending', partial: 'Partial' },
    actions: { open: 'Open', view: 'View' },
    names: P4_NAMES_EN,
    columns: {
      id: 'ID',
      name: 'Name',
      status: 'Status',
      quantity: 'Quantity',
      price: 'Price',
      mark: 'Mark',
      amount: 'Amount',
      updated: 'Updated',
      venue: 'Venue',
      side: 'Side',
      pnl: 'PnL',
      score: 'Score',
      latency: 'Latency',
      action: 'Action',
      longHeader: 'Volume-weighted average execution price',
      c1: 'Extra column 1',
      c2: 'Extra column 2',
      c3: 'Extra column 3',
      c4: 'Extra column 4',
      c5: 'Extra column 5',
      c6: 'Extra column 6',
      c7: 'Extra column 7',
      c8: 'Extra column 8',
      c9: 'Extra column 9',
      c10: 'Extra column 10',
      c11: 'Extra column 11',
      c12: 'Extra column 12',
    },
    basic: {
      title: '8-column baseline',
      lede: 'ID 100 / Name 160 / Status 100 / Quantity 90 / Price 100 / Amount 130 / Updated 120 / Action 80; ten deterministic rows cover zero, positive/negative, empty values, and long names.',
      label: 'Basic data grid',
      status: (rows: number, selected: number, rowHeight: number) => `${rows} rows · ${selected} selected · rowHeight ${rowHeight}px`,
    },
    panel: {
      title: 'Standalone Grid vs Grid in Panel',
      lede: 'The standalone grid owns the only scroll viewport; inside a Panel only DataGrid scrolls, Panel.Body does not add a second scroll layer or double border.',
      standalone: 'Standalone Grid',
      embedded: 'Grid in Panel',
      standaloneLabel: 'Standalone data grid',
      embeddedLabel: 'Embedded data grid',
    },
    rowHeight: {
      title: 'Fixed row-height matrix',
      lede: 'The same Grid uses explicit fixed row heights 24 / 28 / 32 / 40px; switching theme or the three densities keeps each row exactly at its explicit height.',
      label: (height: number) => `Row height ${height}px`,
    },
    width: {
      title: 'Container width and height',
      lede: '320 / 390 / 640 / 960 / 1440px containers with numeric and percentage heights; the page never overflows horizontally, the Grid scrolls horizontally, and long text ellipsizes on one line.',
      label: 'Width data grid',
      heightNumeric: 'Height 180px',
      heightPercent: 'Height 100%',
      status: (requested: number, actual: number, scroll: number, client: number) =>
        `Requested ${requested}px · actual ${Math.round(actual)}px · horizontal ${Math.round(scroll)}/${Math.round(client)}px`,
    },
    datasets: {
      title: 'Datasets and empty state',
      lede: '0 / 1 / 10 / 10000 / 100000 rows; zero rows keeps the header and shows emptyMessage, with a custom ReactNode option; loading and error live in app-level #79 components, with no new Grid loading API.',
      label: 'Dataset data grid',
      empty: 'No records',
      customEmpty: 'Custom empty state: no rows match the current filter.',
      customEmptyToggle: 'Custom empty node',
      status: (rows: number) => `Logical rows ${rows}`,
      loadingTitle: 'App loading state (separate demo)',
      loadingBody: 'The app composes Skeleton for loading without adding a DataGrid loading prop.',
      errorTitle: 'App error state (separate demo)',
      errorBody: 'The app composes Alert for errors without adding a DataGrid error prop.',
    },
    aria: {
      title: 'Stable IDs and ARIA',
      lede: 'Row identity comes from business string getRowId; sorting, reordering, and object replacement keep identity; getRowLabel, aria-labelledby, and aria-describedby are available.',
      label: 'Stable identity grid',
      description: 'Row IDs are business identifiers, never array indexes.',
      reorder: 'Reorder rows',
      status: (first: string) => `First row id ${first}`,
    },
    columnsBlock: {
      title: 'Columns: visibility, sizing, order, and pinning',
      lede: 'Fifteen columns include left-pinned ID/Name, right-pinned Action, and twelve center columns; an existing DropdownMenu controls visibility, the handle controls pinning, sizing, and order, and long headers plus a 60px narrow column keep sort markers and resize handles visible.',
      label: 'Column configuration data grid',
      menu: 'Columns',
      hideAll: 'Hide all',
      restoreAll: 'Restore columns',
      pinId: 'Pin ID',
      unpinId: 'Unpin ID',
      resizePrice: 'Toggle price width',
      moveVenue: 'Move venue column',
      reset: 'Reset columns',
      status: (visible: number, total: number) => `${visible} of ${total} columns visible`,
    },
    longHeader: {
      title: 'Long header and 60px narrow column',
      lede: 'Chinese and English long headers and a 60px Price column; ellipsis never covers the sort marker or resize handle, and the accessible name stays complete.',
      label: 'Long header data grid',
    },
    selection: {
      title: 'Selection modes and state matrix',
      lede: 'none / single / multiple modes appear side by side; the same-screen matrix covers default, odd, hover, selected, selected+hover, focused, and focused+selected with left, center, and right pinned cells.',
      none: 'none',
      single: 'single',
      multiple: 'multiple',
      noneLabel: 'No selection mode',
      singleLabel: 'Single selection mode',
      multipleLabel: 'Multiple selection mode',
      matrixLabel: 'State matrix data grid',
      focus: 'Focus row 5 price',
      removeSelected: 'Remove selected rows',
      restoreRows: 'Restore rows',
      matrixStatus: (selected: number) => `${selected} selected`,
    },
    sort: {
      title: 'Sorting and manual sorting',
      lede: 'Sortable and non-sortable columns are distinguishable; repeated clicks cycle ascending, descending, and cleared; Shift-click adds a secondary sort; manualSorting only emits state changes while the application decides when rows update.',
      label: 'Sorting data grid',
      manualLabel: 'Manual sorting data grid',
      apply: 'Apply application sorting',
      manualOrder: (order: string) => `Current order: ${order}`,
      manualStatus: 'manualSorting is on: clicking a header only updates aria-sort and state.',
    },
    controlled: {
      title: 'Controlled and partially controlled state',
      lede: 'All six DataGridState keys: sorting, rowSelection, columnOrder, columnVisibility, columnSizing, and columnPinning. Controlled visuals do not reflect unaccepted updates; onStateChange reports the full normalized snapshot.',
      fullLabel: 'Fully controlled data grid',
      partialLabel: 'Partially controlled data grid',
      sort: 'External sort',
      select: 'External selection',
      hide: 'External hide venue',
      pin: 'External pin ID',
      resize: 'External resize',
      move: 'External move column',
      reset: 'Reset',
      state: 'Full state',
      partialState: 'Partially controlled sorting',
    },
    theme: {
      title: 'Themes and public CSS hooks',
      lede: 'Official trading-dark / trading-light follow the page header; an independent custom theme supplies only semantic tokens; .x-data-grid-*, data-*, and --data-grid-* hooks remain overridable without docs-only CSS.',
      officialLabel: 'Official theme data grid',
      customLabel: 'Custom theme data grid',
      hooksLabel: 'CSS hooks data grid',
      customName: 'Custom theme',
      hooksName: 'Header height and selected background overrides',
      hooksStatus: '--data-grid-header-height: 40px',
    },
    realtime: {
      title: 'Realtime cells and local hint',
      lede: '1000 deterministic simulated rows where only Price / Mark come from an app-owned DataGridRealtimeStore; 250ms cycle, static snapshot, and single tick; the change hint affects only the changed cell for 160ms and respects reduced motion.',
      label: 'Realtime data grid',
      live: 'Live 250ms',
      pause: 'Pause',
      step: 'Step',
      snapshot: 'Static snapshot',
      modeLive: 'Running · 250ms (simulated)',
      modePaused: 'Paused · frozen snapshot',
      modeStatic: 'Static snapshot',
      subscriptions: 'subscriptions',
      ticks: 'tick',
      tracked: 'tracking row-00000 / price',
      status: (mode: string, subscriptions: number, ticks: number, tracked: string) =>
        `${mode} · ${subscriptions} ${'subscriptions'} · ${ticks} tick · ${tracked}`,
    },
    stress: {
      title: 'Stress scene B · 100000 × 12',
      lede: 'Deterministic large table (seed 81): fixed 28px row height, default overscan 8, left/right pinned columns, resizable/sortable/selectable rows and simulated updates; shows logical total, handle visible range, mounted DOM rows, and subscription lifecycle.',
      label: 'Stress scene data grid',
      total: (rows: number, columns: number) => `Logical total ${numberFormat.format(rows)} rows × ${columns} columns`,
      controlsLabel: 'Stress scene controls',
      pause: 'Pause simulation',
      resume: 'Resume simulation',
      rate250: '250ms',
      rate20: '20 Hz simulated',
      step: 'Step tick',
      overscan: 'overscan',
      align: 'Align',
      alignAuto: 'auto',
      alignStart: 'start',
      alignCenter: 'center',
      alignEnd: 'end',
      goto0: 'Scroll to row 0',
      goto50000: 'Scroll to row 50000',
      goto99999: 'Scroll to row 99999',
      gotoRow: 'scrollToRow row-50000',
      focusCell: 'Focus row-50000 / price',
      hideMark: 'Hide Mark column',
      showMark: 'Show Mark column',
      hideGrid: 'Unmount grid',
      showGrid: 'Remount grid',
      logicTotal: 'Logical total:',
      visibleRange: 'Visible range:',
      mountedRows: 'Mounted rows:',
      firstRow: 'First mounted row:',
      lastRow: 'Last mounted row:',
      subscriptions: 'Subscriptions:',
      ticks: 'tick:',
      selected: 'Selected:',
      mode: 'Mode:',
      mode250: 'Running · 250ms simulated updates',
      mode20: 'Running · 20 Hz simulated updates',
      paused: 'Paused · values stable',
      unmounted: 'Unmounted · subscriptions 0',
      none: '—',
    },
  },
} as const

type Copy = (typeof copy)[Lang]

function statusLabel(t: Copy, status: P4StatusKey): string {
  return t.status[status]
}

function actionLabel(t: Copy, action: P4ActionKey): string {
  return t.actions[action]
}

type P4ExampleId = 'basic' | 'columns' | 'controlled' | 'realtime' | 'manual-sorting'

const dataGridComponent = manifest.components.find((component) => component.slug === 'data-grid')

function p4SampleLinks(lang: Lang, exampleId: P4ExampleId) {
  const docs =
    dataGridComponent === undefined
      ? siteHref(lang === 'en' ? '/en/components/data-grid/' : '/components/data-grid/')
      : siteHref(componentPath(dataGridComponent, lang))
  const guide = siteHref(lang === 'en' ? '/en/guides/data-grid/' : '/guides/data-grid/')
  const example =
    dataGridComponent?.examples.find((entry) => entry.id === exampleId) ??
    dataGridComponent?.examples[0]
  const source = example === undefined ? docs : siteHref(`/${example.publishedPath}`)
  return { docs, guide, source }
}

function P4Links({ t, exampleId }: { t: Copy; exampleId: P4ExampleId }) {
  const links = p4SampleLinks(t.lang, exampleId)
  return (
    <div className="x-grid-links">
      <a data-x-p4-link="docs" href={links.docs}>
        {t.links.docs}
      </a>
      <a data-x-p4-link="guide" href={links.guide}>
        {t.links.guide}
      </a>
      <a data-x-p4-link="source" href={links.source}>
        {t.links.source}
      </a>
    </div>
  )
}

function blockHeader(
  id: string,
  title: string,
  lede: string,
  t: Copy,
  exampleId: P4ExampleId = 'basic',
) {
  return (
    <header className="p4-grid-block-header">
      <h3 id={`${id}-title`}>{title}</h3>
      <p>{lede}</p>
      <div className="x-grid-header-row">
        <P4Links t={t} exampleId={exampleId} />
        <a className="x-grid-header-back" href="#grid-scene-nav">
          {t.nav.back}
        </a>
      </div>
    </header>
  )
}

function SceneNav({ t }: { t: Copy }) {
  const items: ReadonlyArray<{
    key: 'basic' | 'columns' | 'controlled' | 'realtime' | 'manual' | 'stress'
    href: string
  }> = [
    { key: 'basic', href: '#grid-basic' },
    { key: 'columns', href: '#grid-columns' },
    { key: 'controlled', href: '#grid-controlled' },
    { key: 'realtime', href: '#grid-realtime' },
    { key: 'manual', href: '#grid-manual' },
    { key: 'stress', href: '#grid-stress' },
  ]
  return (
    <nav
      className="x-grid-subnav"
      id="grid-scene-nav"
      data-testid="p4-grid-subnav"
      aria-label={t.nav.label}
    >
      <span className="x-grid-subnav-label">{t.nav.label}</span>
      {items.map((item) => (
        <a
          key={item.key}
          className="x-grid-subnav-link"
          data-testid={`p4-nav-${item.key}`}
          href={item.href}
        >
          {t.nav[item.key]}
        </a>
      ))}
    </nav>
  )
}

function LiveNumber({ value }: { value: number }) {
  const text = value.toFixed(2)
  const previous = useRef(value)
  const [flash, setFlash] = useState(0)
  useEffect(() => {
    if (previous.current !== value) {
      previous.current = value
      setFlash((count) => count + 1)
    }
  }, [value])
  return (
    <span
      key={flash}
      className={flash > 0 ? 'p4-grid-live-value' : undefined}
      data-x-flash={flash > 0 ? '' : undefined}
    >
      {text}
    </span>
  )
}

function useBasicColumns(t: Copy, actionPrefix = 'p4-grid-basic'): DataGridColumn<P4GridRow>[] {
  return useMemo(
    () => [
      { id: 'id', header: t.columns.id, width: 100, align: 'start', sortable: true },
      { id: 'name', header: t.columns.name, width: 160, align: 'start', sortable: true },
      {
        id: 'status',
        header: t.columns.status,
        width: 100,
        align: 'center',
        sortable: true,
        cell: ({ row }) => statusLabel(t, row.status),
      },
      {
        id: 'quantity',
        header: t.columns.quantity,
        width: 90,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatQuantity(value),
      },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
      {
        id: 'amount',
        header: t.columns.amount,
        width: 130,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatAmount(value),
      },
      {
        id: 'updated',
        header: t.columns.updated,
        width: 120,
        align: 'start',
        sortable: true,
      },
      {
        id: 'action',
        header: t.columns.action,
        width: 80,
        align: 'center',
        sortable: false,
        resizable: false,
        cell: ({ row }) => (
          <Button
            size="xs"
            variant="outline"
            data-no-row-select
            data-testid={`${actionPrefix}-action-${row.id}`}
          >
            {actionLabel(t, row.action)}
          </Button>
        ),
      },
    ],
    [actionPrefix, t],
  )
}

function BasicDemo({ t }: { t: Copy }) {
  const columns = useBasicColumns(t)
  const [selectedCount, setSelectedCount] = useState(0)
  const [rowHeight, setRowHeight] = useState<24 | 28 | 32 | 40>(32)
  const [selectionMode, setSelectionMode] = useState<'none' | 'single' | 'multiple'>('multiple')
  const rows = useMemo(
    () =>
      P4_BASIC_ROWS.map((row) =>
        row.id === 'ORD-1003'
          ? { ...row, name: t.names[8] ?? row.name }
          : row.id === 'ORD-1004'
            ? { ...row, name: t.names[9] ?? row.name }
            : row,
      ),
    [t],
  )
  const configCode = `import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

export function Example() {
  return (
    <DataGrid
      aria-label="${t.basic.label}"
      rows={rows}
      columns={columns}
      getRowId={(row) => row.id}
      getRowLabel={(row) => \`\${row.id} \${row.name}\`}
      height={360}
      rowHeight={${rowHeight}}
      selectionMode="${selectionMode}"
    />
  )
}`
  return (
    <div id="grid-basic" className="p4-grid-block" data-testid="p4-grid-basic-block">
      {blockHeader('p4-grid-basic', t.basic.title, t.basic.lede, t, 'basic')}
      <div className="p4-grid-controls">
        <div className="p4-grid-inline-group" role="group" aria-label={t.controls.rowHeight}>
          <span className="p4-grid-inline-label">{t.controls.rowHeight}</span>
          {([24, 28, 32, 40] as const).map((value) => (
            <Button
              key={value}
              size="xs"
              variant={rowHeight === value ? 'primary' : 'outline'}
              aria-pressed={rowHeight === value}
              data-testid={`p4-basic-rowheight-${value}`}
              onClick={() => setRowHeight(value)}
            >
              {value}px
            </Button>
          ))}
        </div>
        <div className="p4-grid-inline-group" role="group" aria-label={t.controls.selectionMode}>
          <span className="p4-grid-inline-label">{t.controls.selectionMode}</span>
          {(['none', 'single', 'multiple'] as const).map((value) => (
            <Button
              key={value}
              size="xs"
              variant={selectionMode === value ? 'primary' : 'outline'}
              aria-pressed={selectionMode === value}
              data-testid={`p4-basic-mode-${value}`}
              onClick={() => setSelectionMode(value)}
            >
              {value === 'none'
                ? t.selection.none
                : value === 'single'
                  ? t.selection.single
                  : t.selection.multiple}
            </Button>
          ))}
        </div>
      </div>
      <div style={{ height: 360 }}>
        <DataGrid
          data-testid="p4-grid-basic"
          aria-label={t.basic.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          getRowLabel={(row) => `${row.id} ${row.name}`}
          height={360}
          rowHeight={rowHeight}
          selectionMode={selectionMode}
          onStateChange={(state) => setSelectedCount(state.rowSelection.length)}
        />
      </div>
      <output className="p4-grid-status" data-testid="p4-grid-basic-status">
        {t.basic.status(rows.length, selectedCount, rowHeight)}
      </output>
      <div className="x-grid-config">
        <span className="x-grid-config-label">{t.controls.code}</span>
        <pre className="x-grid-config-code" tabIndex={0} data-testid="p4-grid-basic-code">
          <code>{configCode}</code>
        </pre>
      </div>
    </div>
  )
}

function PanelCompareDemo({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(60, 81, t.names), [t])
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 100, sortable: true },
      { id: 'name', header: t.columns.name, width: 160, sortable: true },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
      {
        id: 'amount',
        header: t.columns.amount,
        width: 130,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatAmount(value),
      },
      { id: 'updated', header: t.columns.updated, width: 110 },
    ],
    [t],
  )
  return (
    <div className="p4-grid-block" data-testid="p4-grid-panel-block">
      {blockHeader('p4-grid-panel', t.panel.title, t.panel.lede, t, 'basic')}
      <div className="p4-grid-panel-compare">
        <div className="p4-grid-panel-card" data-testid="p4-grid-standalone-frame">
          <strong>{t.panel.standalone}</strong>
          <div style={{ height: 220 }}>
            <DataGrid
              data-testid="p4-grid-standalone"
              aria-label={t.panel.standaloneLabel}
              rows={rows}
              columns={columns}
              getRowId={(row) => row.id}
              height={220}
              selectionMode="multiple"
            />
          </div>
        </div>
        <Panel.Root
          className="p4-grid-panel-card"
          data-testid="p4-grid-panel"
          style={{ height: 260 }}
        >
          <Panel.Header>{t.panel.embedded}</Panel.Header>
          <Panel.Body
            data-testid="p4-grid-panel-body"
            style={{ padding: 0, overflow: 'hidden', display: 'flex', minHeight: 0 }}
          >
            <div style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
              <DataGrid
                data-testid="p4-grid-embedded"
                aria-label={t.panel.embeddedLabel}
                rows={rows}
                columns={columns}
                getRowId={(row) => row.id}
                height="100%"
                selectionMode="multiple"
              />
            </div>
          </Panel.Body>
        </Panel.Root>
      </div>
    </div>
  )
}

function RowHeightDemo({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(8, 81, t.names), [t])
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 90 },
      { id: 'name', header: t.columns.name, width: 150 },
      {
        id: 'price',
        header: t.columns.price,
        width: 90,
        align: 'end',
        cell: ({ value }) => formatPrice(value),
      },
    ],
    [t],
  )
  return (
    <div className="p4-grid-block" data-testid="p4-grid-rowheight-block">
      {blockHeader('p4-grid-rowheight', t.rowHeight.title, t.rowHeight.lede, t, 'basic')}
      <div className="p4-grid-rowheight-grid">
        {[24, 28, 32, 40].map((height) => (
          <div className="p4-grid-rowheight-card" key={height}>
            <span>{t.rowHeight.label(height)}</span>
            <DataGrid
              data-testid={`p4-grid-rowheight-${height}`}
              aria-label={t.rowHeight.label(height)}
              rows={rows}
              columns={columns}
              getRowId={(row) => row.id}
              rowHeight={height}
              height={160}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function WidthDemo({ t }: { t: Copy }) {
  const widths = [320, 390, 640, 960, 1440]
  const [requested, setRequested] = useState(640)
  const [heightMode, setHeightMode] = useState<'180' | 'percent'>('180')
  const [metrics, setMetrics] = useState({ actual: 0, scroll: 0, client: 0 })
  const rows = useMemo(() => makeGridRows(14, 81, t.names), [t])
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 110, sortable: true },
      { id: 'name', header: t.columns.name, width: 180, sortable: true },
      { id: 'status', header: t.columns.status, width: 100, cell: ({ row }) => statusLabel(t, row.status) },
      {
        id: 'quantity',
        header: t.columns.quantity,
        width: 90,
        align: 'end',
        cell: ({ value }) => formatQuantity(value),
      },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        cell: ({ value }) => formatPrice(value),
      },
      {
        id: 'amount',
        header: t.columns.amount,
        width: 130,
        align: 'end',
        cell: ({ value }) => formatAmount(value),
      },
      { id: 'updated', header: t.columns.updated, width: 110 },
      { id: 'venue', header: t.columns.venue, width: 100 },
      { id: 'c1', header: t.columns.c1, width: 140 },
    ],
    [t],
  )

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const stage = document.querySelector<HTMLElement>('[data-testid="p4-grid-width-stage"]')
      const viewport = stage?.querySelector<HTMLElement>('.x-data-grid-viewport') ?? null
      if (stage === null || viewport === null) return
      setMetrics({
        actual: stage.getBoundingClientRect().width,
        scroll: viewport.scrollWidth,
        client: viewport.clientWidth,
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [requested, heightMode])

  return (
    <div className="p4-grid-block" data-testid="p4-grid-width-block">
      {blockHeader('p4-grid-width', t.width.title, t.width.lede, t, 'basic')}
      <div className="p4-grid-controls">
        {widths.map((width) => (
          <Button
            key={width}
            size="xs"
            variant={width === requested ? 'primary' : 'outline'}
            data-testid={`p4-grid-width-${width}`}
            onClick={() => setRequested(width)}
          >
            {width}px
          </Button>
        ))}
        <Button
          size="xs"
          variant={heightMode === '180' ? 'primary' : 'outline'}
          data-testid="p4-grid-height-180"
          onClick={() => setHeightMode('180')}
        >
          {t.width.heightNumeric}
        </Button>
        <Button
          size="xs"
          variant={heightMode === 'percent' ? 'primary' : 'outline'}
          data-testid="p4-grid-height-percent"
          onClick={() => setHeightMode('percent')}
        >
          {t.width.heightPercent}
        </Button>
      </div>
      <div className="p4-grid-width-stage-outer">
        <div
          className="p4-grid-width-stage"
          data-testid="p4-grid-width-stage"
          data-x-requested-width={requested}
          data-x-height-mode={heightMode}
          style={{ width: `${requested}px`, height: 200 }}
        >
          <DataGrid
            data-testid="p4-grid-width"
            aria-label={t.width.label}
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            height={heightMode === '180' ? 180 : '100%'}
            selectionMode="multiple"
          />
        </div>
      </div>
      <output className="p4-grid-status" data-testid="p4-grid-width-status">
        {t.width.status(requested, metrics.actual, metrics.scroll, metrics.client)}
      </output>
    </div>
  )
}

function DatasetDemo({ t }: { t: Copy }) {
  const counts = [0, 1, 10, 10_000, 100_000]
  const [count, setCount] = useState(10)
  const [customEmpty, setCustomEmpty] = useState(false)
  const rows = useMemo(() => (count === 0 ? [] : makeStressRows(count, 81, t.names)), [count, t])
  const columns = useMemo<DataGridColumn<P4StressRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 110, sortable: true },
      { id: 'name', header: t.columns.name, width: 180, sortable: true },
      { id: 'status', header: t.columns.status, width: 100, cell: ({ row }) => statusLabel(t, row.status) },
      {
        id: 'quantity',
        header: t.columns.quantity,
        width: 90,
        align: 'end',
        cell: ({ value }) => formatQuantity(value),
      },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        cell: ({ value }) => formatPrice(value),
      },
      {
        id: 'amount',
        header: t.columns.amount,
        width: 130,
        align: 'end',
        cell: ({ value }) => formatAmount(value),
      },
      { id: 'updated', header: t.columns.updated, width: 110 },
    ],
    [t],
  )
  return (
    <div className="p4-grid-block" data-testid="p4-grid-dataset-block">
      {blockHeader('p4-grid-dataset', t.datasets.title, t.datasets.lede, t, 'basic')}
      <div className="p4-grid-controls">
        {counts.map((value) => (
          <Button
            key={value}
            size="xs"
            variant={count === value ? 'primary' : 'outline'}
            data-testid={`p4-grid-dataset-${value}`}
            onClick={() => setCount(value)}
          >
            {numberFormat.format(value)}
          </Button>
        ))}
        <Button
          size="xs"
          variant={customEmpty ? 'primary' : 'outline'}
          data-testid="p4-grid-custom-empty"
          onClick={() => setCustomEmpty((value) => !value)}
        >
          {t.datasets.customEmptyToggle}
        </Button>
      </div>
      <div style={{ height: 280 }}>
        <DataGrid
          data-testid="p4-grid-dataset"
          aria-label={t.datasets.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          height={280}
          emptyMessage={
            customEmpty ? (
              <span data-testid="p4-grid-custom-empty-node">{t.datasets.customEmpty}</span>
            ) : (
              t.datasets.empty
            )
          }
        />
      </div>
      <output className="p4-grid-status" data-testid="p4-grid-dataset-status">
        {t.datasets.status(count)}
      </output>
      <div className="p4-grid-app-states">
        <article className="p4-grid-app-state" data-testid="p4-grid-app-loading">
          <strong>{t.datasets.loadingTitle}</strong>
          <p>{t.datasets.loadingBody}</p>
          <Skeleton shape="rect" style={{ height: 24 }} />
          <Skeleton shape="text" />
          <Skeleton shape="text" />
        </article>
        <article className="p4-grid-app-state" data-testid="p4-grid-app-error">
          <strong>{t.datasets.errorTitle}</strong>
          <p>{t.datasets.errorBody}</p>
          <Alert.Root tone="danger">
            <Alert.Title>{t.datasets.errorTitle}</Alert.Title>
            <Alert.Description>{t.datasets.errorBody}</Alert.Description>
          </Alert.Root>
        </article>
      </div>
    </div>
  )
}

function AriaDemo({ t }: { t: Copy }) {
  const baseRows = useMemo(() => makeGridRows(5, 81, t.names), [t])
  const [rows, setRows] = useState<P4GridRow[]>(() => [...baseRows])
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 110, sortable: true },
      { id: 'name', header: t.columns.name, width: 170, sortable: true },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
    ],
    [t],
  )
  return (
    <div className="p4-grid-block" data-testid="p4-grid-aria-block">
      {blockHeader('p4-grid-aria', t.aria.title, t.aria.lede, t, 'basic')}
      <div className="p4-grid-controls">
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-aria-reorder"
          onClick={() => setRows((current) => [...current].reverse())}
        >
          {t.aria.reorder}
        </Button>
      </div>
      <div style={{ height: 220 }}>
        <DataGrid
          data-testid="p4-grid-aria"
          aria-labelledby="p4-grid-aria-title"
          aria-describedby="p4-grid-aria-desc"
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          getRowLabel={(row) => `${row.id} ${row.name}`}
          height={220}
          selectionMode="single"
        />
      </div>
      <p id="p4-grid-aria-desc" className="p4-grid-note">
        {t.aria.description}
      </p>
      <output className="p4-grid-status" data-testid="p4-grid-aria-status">
        {t.aria.status(rows[0]?.id ?? '')}
      </output>
    </div>
  )
}

function columnsWide(t: Copy): DataGridColumn<P4GridRow>[] {
  return [
    { id: 'id', header: t.columns.id, width: 90, sortable: true },
    { id: 'name', header: t.columns.name, width: 120, sortable: true },
    { id: 'status', header: t.columns.status, width: 90, cell: ({ row }) => statusLabel(t, row.status) },
    { id: 'quantity', header: t.columns.quantity, width: 80, align: 'end', cell: ({ value }) => formatQuantity(value) },
    { id: 'price', header: t.columns.price, width: 100, align: 'end', cell: ({ value }) => formatPrice(value) },
    { id: 'mark', header: t.columns.mark, width: 100, align: 'end', cell: ({ value }) => formatPrice(value) },
    { id: 'amount', header: t.columns.amount, width: 110, align: 'end', cell: ({ value }) => formatAmount(value) },
    { id: 'updated', header: t.columns.updated, width: 100 },
    { id: 'venue', header: t.columns.venue, width: 90 },
    { id: 'side', header: t.columns.side, width: 70 },
    { id: 'pnl', header: t.columns.pnl, width: 90, align: 'end', cell: ({ value }) => formatSigned(value) },
    { id: 'score', header: t.columns.score, width: 80, align: 'end' },
    { id: 'latency', header: t.columns.latency, width: 80, align: 'end' },
    { id: 'c1', header: t.columns.c1, width: 100 },
    {
      id: 'action',
      header: t.columns.action,
      width: 70,
      align: 'center',
      sortable: false,
      resizable: false,
      cell: ({ row }) => (
        <Button
          size="xs"
          variant="outline"
          data-no-row-select
          data-testid={`p4-grid-wide-action-${row.id}`}
        >
          {actionLabel(t, row.action)}
        </Button>
      ),
    },
  ]
}

function ColumnsDemo({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(80, 81, t.names), [t])
  const columns = useMemo(() => columnsWide(t), [t])
  const ref = useRef<DataGridHandle>(null)
  const blockRef = useRef<HTMLDivElement>(null)
  const [narrowPinningLimited, setNarrowPinningLimited] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 520px)').matches,
  )
  useEffect(() => {
    const block = blockRef.current
    if (block === null) return
    const update = () => setNarrowPinningLimited(block.getBoundingClientRect().width < 520)
    update()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }
    const observer = new ResizeObserver(update)
    observer.observe(block)
    return () => observer.disconnect()
  }, [])
  const [state, setState] = useState<DataGridState>({
    sorting: [],
    rowSelection: ['row-00002', 'row-00005'],
    columnOrder: [],
    columnVisibility: {},
    columnSizing: {},
    columnPinning: { left: ['id', 'name'], right: ['action'] },
  })
  const visibleCount = columns.filter((column) => state.columnVisibility[column.id] !== false).length
  const visibleIds = state.columnOrder.length > 0 ? state.columnOrder : columns.map((column) => column.id)
  const toggleColumn = (columnId: string, visible: boolean) => {
    setState((current) => ({
      ...current,
      columnVisibility: { ...current.columnVisibility, [columnId]: visible },
    }))
  }
  const priceWidth = state.columnSizing.price ?? 100
  const effectiveState = useMemo(
    () =>
      narrowPinningLimited
        ? { ...state, columnPinning: { left: [], right: [] } }
        : state,
    [narrowPinningLimited, state],
  )
  return (
    <div
      ref={blockRef}
      id="grid-columns"
      className="p4-grid-block"
      data-testid="p4-grid-columns-block"
      data-x-narrow-pinning-limited={narrowPinningLimited ? 'true' : 'false'}
    >
      {blockHeader('p4-grid-columns', t.columnsBlock.title, t.columnsBlock.lede, t, 'columns')}
      <div className="p4-grid-controls">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger
            render={
              <Button size="xs" variant="outline" data-testid="p4-grid-columns-menu">
                {t.columnsBlock.menu}
              </Button>
            }
          />
          <DropdownMenu.Content data-testid="p4-grid-columns-menu-content">
            <DropdownMenu.Label>{t.columnsBlock.menu}</DropdownMenu.Label>
            {[...columns]
              .sort((left, right) => visibleIds.indexOf(left.id) - visibleIds.indexOf(right.id))
              .map((column) => (
                <DropdownMenu.CheckboxItem
                  key={column.id}
                  checked={state.columnVisibility[column.id] !== false}
                  typeaheadText={typeof column.header === 'string' ? column.header : column.id}
                  data-testid={`p4-grid-column-${column.id}`}
                  onCheckedChange={(checked) => toggleColumn(column.id, checked === true)}
                >
                  {typeof column.header === 'string' ? column.header : column.id}
                </DropdownMenu.CheckboxItem>
              ))}
          </DropdownMenu.Content>
        </DropdownMenu.Root>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-pin-id"
          onClick={() => ref.current?.setColumnPinned('id', 'left')}
        >
          {t.columnsBlock.pinId}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-unpin-id"
          onClick={() => ref.current?.setColumnPinned('id', false)}
        >
          {t.columnsBlock.unpinId}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-move-venue"
          onClick={() => ref.current?.moveColumn('venue', 2)}
        >
          {t.columnsBlock.moveVenue}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-resize-price"
          onClick={() => ref.current?.setColumnSize('price', priceWidth === 100 ? 180 : 100)}
        >
          {t.columnsBlock.resizePrice}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-hide-all"
          onClick={() =>
            setState((current) => ({
              ...current,
              columnVisibility: Object.fromEntries(columns.map((column) => [column.id, false])),
            }))
          }
        >
          {t.columnsBlock.hideAll}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-restore-all"
          onClick={() =>
            setState((current) => ({
              ...current,
              columnVisibility: {},
              columnPinning: { left: ['id', 'name'], right: ['action'] },
              columnSizing: {},
              columnOrder: [],
            }))
          }
        >
          {t.columnsBlock.restoreAll}
        </Button>
        <Button
          size="xs"
          variant="ghost"
          data-testid="p4-grid-reset-columns"
          onClick={() =>
            setState({
              sorting: [],
              rowSelection: [],
              columnOrder: [],
              columnVisibility: {},
              columnSizing: {},
              columnPinning: { left: ['id', 'name'], right: ['action'] },
            })
          }
        >
          {t.columnsBlock.reset}
        </Button>
      </div>
      <div style={{ height: 320 }}>
        <DataGrid
          ref={ref}
          data-testid="p4-grid-columns"
          aria-label={t.columnsBlock.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          height={320}
          selectionMode="multiple"
          state={effectiveState}
          onStateChange={(next) =>
            setState(
              narrowPinningLimited
                ? { ...next, columnPinning: state.columnPinning }
                : next,
            )
          }
        />
      </div>
      <output className="p4-grid-status" data-testid="p4-grid-columns-status">
        {t.columnsBlock.status(visibleCount, columns.length)}
      </output>
    </div>
  )
}

function LongHeaderDemo({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(12, 81, t.names), [t])
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 100, sortable: true },
      {
        id: 'longPrice',
        header: t.columns.longHeader,
        accessor: (row) => row.price,
        width: 150,
        minWidth: 80,
        maxWidth: 240,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
      {
        id: 'price',
        header: t.columns.price,
        width: 60,
        minWidth: 60,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
      {
        id: 'amount',
        header: t.columns.amount,
        width: 130,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatAmount(value),
      },
      {
        id: 'updated',
        header: t.columns.updated,
        width: 110,
      },
    ],
    [t],
  )
  return (
    <div className="p4-grid-block" data-testid="p4-grid-long-header-block">
      {blockHeader('p4-grid-long-header', t.longHeader.title, t.longHeader.lede, t, 'columns')}
      <div style={{ height: 240 }}>
        <DataGrid
          data-testid="p4-grid-long-header"
          aria-label={t.longHeader.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          height={240}
          selectionMode="single"
        />
      </div>
    </div>
  )
}

function SelectionDemo({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(12, 81, t.names), [t])
  const [matrixRows, setMatrixRows] = useState<P4GridRow[]>(() => [...rows])
  const [matrixSelected, setMatrixSelected] = useState(2)
  const ref = useRef<DataGridHandle>(null)
  const smallColumns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 110 },
      { id: 'name', header: t.columns.name, width: 150 },
      {
        id: 'price',
        header: t.columns.price,
        width: 90,
        align: 'end',
        cell: ({ value }) => formatPrice(value),
      },
    ],
    [t],
  )
  const matrixColumns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 100, sortable: true },
      { id: 'name', header: t.columns.name, width: 130, sortable: true },
      { id: 'status', header: t.columns.status, width: 90, cell: ({ row }) => statusLabel(t, row.status) },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
      {
        id: 'amount',
        header: t.columns.amount,
        width: 110,
        align: 'end',
        cell: ({ value }) => formatAmount(value),
      },
      {
        id: 'action',
        header: t.columns.action,
        width: 80,
        align: 'center',
        sortable: false,
        resizable: false,
        cell: ({ row }) => actionLabel(t, row.action),
      },
    ],
    [t],
  )
  return (
    <div className="p4-grid-block" data-testid="p4-grid-selection-block">
      {blockHeader('p4-grid-selection', t.selection.title, t.selection.lede, t, 'controlled')}
      <div className="p4-grid-selection-modes">
        {(
          [
            ['none', t.selection.noneLabel],
            ['single', t.selection.singleLabel],
            ['multiple', t.selection.multipleLabel],
          ] as const
        ).map(([mode, label]) => (
          <div className="p4-grid-selection-card" key={mode}>
            <strong>{label}</strong>
            <div style={{ height: 190 }}>
              <DataGrid
                data-testid={`p4-grid-select-${mode}`}
                aria-label={label}
                rows={rows.slice(0, 6)}
                columns={smallColumns}
                getRowId={(row) => row.id}
                height={190}
                selectionMode={mode}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="p4-grid-controls">
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-state-focus"
          onClick={() => ref.current?.focusCell('row-00004', 'price')}
        >
          {t.selection.focus}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-state-remove-selected"
          onClick={() => {
            ref.current?.setRowSelection([])
            setMatrixRows((current) =>
              current.filter((row) => row.id !== 'row-00002' && row.id !== 'row-00005'),
            )
          }}
        >
          {t.selection.removeSelected}
        </Button>
        <Button
          size="xs"
          variant="ghost"
          data-testid="p4-grid-state-restore-rows"
          onClick={() => setMatrixRows([...rows])}
        >
          {t.selection.restoreRows}
        </Button>
        <output className="p4-grid-status" data-testid="p4-grid-states-status">
          {t.selection.matrixStatus(matrixSelected)}
        </output>
      </div>
      <div style={{ height: 360 }}>
        <DataGrid
          ref={ref}
          data-testid="p4-grid-states"
          aria-label={t.selection.matrixLabel}
          rows={matrixRows}
          columns={matrixColumns}
          getRowId={(row) => row.id}
          getRowLabel={(row) => `${row.id} ${row.name}`}
          height={360}
          selectionMode="multiple"
          defaultState={{ rowSelection: ['row-00002', 'row-00005'] }}
          onStateChange={(state) => setMatrixSelected(state.rowSelection.length)}
        />
      </div>
    </div>
  )
}

function ManualSortDemo({ t }: { t: Copy }) {
  const baseRows = useMemo(() => makeGridRows(8, 81, t.names), [t])
  const [sorting, setSorting] = useState<readonly DataGridSort[]>([])
  const [applySorting, setApplySorting] = useState(false)
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 110, sortable: true },
      { id: 'name', header: t.columns.name, width: 160, sortable: true },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
      { id: 'venue', header: t.columns.venue, width: 100, sortable: true },
    ],
    [t],
  )
  const visibleRows = useMemo(() => {
    if (!applySorting || sorting.length === 0) return baseRows
    return [...baseRows].sort((left, right) => {
      for (const sort of sorting) {
        const leftValue = left[sort.id as keyof P4GridRow]
        const rightValue = right[sort.id as keyof P4GridRow]
        if (leftValue === rightValue) continue
        if (leftValue === undefined || leftValue === null) return 1
        if (rightValue === undefined || rightValue === null) return -1
        const direction = leftValue < rightValue ? -1 : 1
        return sort.desc ? -direction : direction
      }
      return 0
    })
  }, [applySorting, baseRows, sorting])
  return (
    <div id="grid-manual" className="p4-grid-subblock" data-testid="p4-grid-manual-block">
      <strong>{t.sort.manualLabel}</strong>
      <p className="p4-grid-note">{t.sort.manualStatus}</p>
      <div className="x-grid-header-row">
        <P4Links t={t} exampleId="manual-sorting" />
        <a className="x-grid-header-back" href="#grid-scene-nav">
          {t.nav.back}
        </a>
      </div>
      <div className="p4-grid-controls">
        <Button
          size="xs"
          variant={applySorting ? 'primary' : 'outline'}
          aria-pressed={applySorting}
          data-testid="p4-grid-manual-apply"
          onClick={() => setApplySorting((value) => !value)}
        >
          {t.sort.apply}
        </Button>
      </div>
      <div style={{ height: 230 }}>
        <DataGrid
          data-testid="p4-grid-manual"
          aria-label={t.sort.manualLabel}
          rows={visibleRows}
          columns={columns}
          getRowId={(row) => row.id}
          height={230}
          manualSorting
          state={{ sorting }}
          onStateChange={(state) => setSorting(state.sorting)}
        />
      </div>
      <output className="p4-grid-status" data-testid="p4-grid-manual-order">
        {t.sort.manualOrder(visibleRows.map((row) => row.id).join(' → '))}
      </output>
    </div>
  )
}

function SortDemo({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(40, 81, t.names), [t])
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 100, sortable: true },
      { id: 'name', header: t.columns.name, width: 170, sortable: true },
      { id: 'status', header: t.columns.status, width: 100, sortable: true, cell: ({ row }) => statusLabel(t, row.status) },
      {
        id: 'quantity',
        header: t.columns.quantity,
        width: 90,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatQuantity(value),
      },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
      {
        id: 'amount',
        header: t.columns.amount,
        width: 130,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatAmount(value),
      },
      {
        id: 'action',
        header: t.columns.action,
        width: 80,
        align: 'center',
        sortable: false,
        resizable: false,
        cell: ({ row }) => actionLabel(t, row.action),
      },
    ],
    [t],
  )
  return (
    <div className="p4-grid-block" data-testid="p4-grid-sort-block">
      {blockHeader('p4-grid-sort', t.sort.title, t.sort.lede, t, 'manual-sorting')}
      <div style={{ height: 300 }}>
        <DataGrid
          data-testid="p4-grid-sort"
          aria-label={t.sort.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          height={300}
          selectionMode="multiple"
        />
      </div>
      <ManualSortDemo t={t} />
    </div>
  )
}

function ControlledDemo({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(12, 81, t.names), [t])
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 110, sortable: true },
      { id: 'name', header: t.columns.name, width: 160, sortable: true },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatPrice(value),
      },
      { id: 'venue', header: t.columns.venue, width: 100, sortable: true },
      { id: 'updated', header: t.columns.updated, width: 110 },
    ],
    [t],
  )
  const initialState: DataGridState = {
    sorting: [],
    rowSelection: [],
    columnOrder: [],
    columnVisibility: {},
    columnSizing: {},
    columnPinning: { left: [], right: [] },
  }
  const [state, setState] = useState<DataGridState>(initialState)
  const [partialSorting, setPartialSorting] = useState<readonly DataGridSort[]>([])
  const [partialSelected, setPartialSelected] = useState(0)
  return (
    <div id="grid-controlled" className="p4-grid-block" data-testid="p4-grid-controlled-block">
      {blockHeader('p4-grid-controlled', t.controlled.title, t.controlled.lede, t, 'controlled')}
      <div className="p4-grid-controls">
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-controlled-sort"
          onClick={() =>
            setState((current) => ({
              ...current,
              sorting:
                current.sorting.length === 0
                  ? [{ id: 'price', desc: false }]
                  : current.sorting[0]?.desc
                    ? []
                    : [{ id: 'price', desc: true }],
            }))
          }
        >
          {t.controlled.sort}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-controlled-select"
          onClick={() => setState((current) => ({ ...current, rowSelection: ['row-00001', 'row-00003'] }))}
        >
          {t.controlled.select}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-controlled-hide"
          onClick={() =>
            setState((current) => ({
              ...current,
              columnVisibility: { ...current.columnVisibility, venue: current.columnVisibility.venue === false },
            }))
          }
        >
          {t.controlled.hide}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-controlled-pin"
          onClick={() =>
            setState((current) => ({
              ...current,
              columnPinning: {
                left: current.columnPinning.left.includes('id') ? [] : ['id'],
                right: current.columnPinning.right,
              },
            }))
          }
        >
          {t.controlled.pin}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-controlled-resize"
          onClick={() =>
            setState((current) => ({
              ...current,
              columnSizing: { ...current.columnSizing, price: current.columnSizing.price === 150 ? 100 : 150 },
            }))
          }
        >
          {t.controlled.resize}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-controlled-move"
          onClick={() =>
            setState((current) => ({
              ...current,
              columnOrder: current.columnOrder[0] === 'venue' ? [] : ['venue', 'id', 'name', 'price', 'updated'],
            }))
          }
        >
          {t.controlled.move}
        </Button>
        <Button size="xs" variant="ghost" onClick={() => setState(initialState)}>
          {t.controlled.reset}
        </Button>
      </div>
      <div className="p4-grid-controlled-grid">
        <div>
          <strong>{t.controlled.fullLabel}</strong>
          <div style={{ height: 240 }}>
            <DataGrid
              data-testid="p4-grid-controlled"
              aria-label={t.controlled.fullLabel}
              rows={rows}
              columns={columns}
              getRowId={(row) => row.id}
              height={240}
              selectionMode="multiple"
              state={state}
              onStateChange={setState}
            />
          </div>
        </div>
        <div>
          <strong>{t.controlled.partialLabel}</strong>
          <div className="p4-grid-controls">
            <Button
              size="xs"
              variant="outline"
              data-testid="p4-grid-partial-sort"
              onClick={() =>
                setPartialSorting((current) =>
                  current.length === 0 ? [{ id: 'price', desc: false }] : [],
                )
              }
            >
              {t.controlled.sort}
            </Button>
          </div>
          <div style={{ height: 200 }}>
            <DataGrid
              data-testid="p4-grid-partial"
              aria-label={t.controlled.partialLabel}
              rows={rows}
              columns={columns}
              getRowId={(row) => row.id}
              height={200}
              selectionMode="single"
              state={{ sorting: partialSorting }}
              onStateChange={(next) => setPartialSelected(next.rowSelection.length)}
            />
          </div>
          <output className="p4-grid-status" data-testid="p4-grid-partial-status">
            {t.controlled.partialState} · {partialSelected}
          </output>
        </div>
      </div>
      <output className="p4-grid-status p4-grid-state-json" data-testid="p4-grid-controlled-state">
        {t.controlled.state}: {JSON.stringify(state)}
      </output>
    </div>
  )
}

function ThemeDemo({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(10, 81, t.names), [t])
  const columns = useBasicColumns(t, 'p4-grid-theme')
  const hooksStyle = useMemo(
    () =>
      ({
        '--data-grid-header-height': '40px',
        '--data-grid-selected-bg': 'color-mix(in srgb, var(--x-success) 20%, var(--x-background))',
      }) as CSSProperties,
    [],
  )
  const baseProps = {
    rows,
    columns,
    getRowId: (row: P4GridRow) => row.id,
    height: 220,
    selectionMode: 'multiple' as const,
    defaultState: { rowSelection: ['row-00002', 'row-00005'] },
  }
  return (
    <div className="p4-grid-block" data-testid="p4-grid-theme-block">
      {blockHeader('p4-grid-theme', t.theme.title, t.theme.lede, t, 'basic')}
      <div className="p4-grid-theme-grid">
        <div className="p4-grid-theme-card">
          <strong>{t.theme.officialLabel}</strong>
          <DataGrid {...baseProps} data-testid="p4-grid-theme-official" aria-label={t.theme.officialLabel} />
        </div>
        <div className="p4-grid-theme-card" data-x-theme="p4-custom">
          <strong>{t.theme.customName}</strong>
          <DataGrid {...baseProps} data-testid="p4-grid-theme-custom" aria-label={t.theme.customLabel} />
        </div>
        <div className="p4-grid-theme-card">
          <strong>{t.theme.hooksName}</strong>
          <DataGrid
            {...baseProps}
            style={hooksStyle}
            data-testid="p4-grid-hooks"
            aria-label={t.theme.hooksLabel}
          />
          <code>{t.theme.hooksStatus}</code>
        </div>
      </div>
    </div>
  )
}

function RealtimeDemoA({ t }: { t: Copy }) {
  const rows = useMemo(() => makeGridRows(1000, 81, t.names), [t])
  const store = useMemo(() => createP4RealtimeStore(81, 424242), [])
  const [mode, setMode] = useState<'live' | 'paused' | 'static'>('live')
  const [version, setVersion] = useState(0)
  const columns = useMemo<DataGridColumn<P4GridRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 100, sortable: true },
      { id: 'name', header: t.columns.name, width: 170, sortable: true },
      { id: 'status', header: t.columns.status, width: 100, cell: ({ row }) => statusLabel(t, row.status) },
      {
        id: 'quantity',
        header: t.columns.quantity,
        width: 90,
        align: 'end',
        cell: ({ value }) => formatQuantity(value),
      },
      {
        id: 'price',
        header: t.columns.price,
        width: 110,
        align: 'end',
        sortable: true,
        cell: ({ value, realtimeValue }) => (
          <LiveNumber value={Number(realtimeValue ?? value)} />
        ),
      },
      {
        id: 'mark',
        header: t.columns.mark,
        width: 110,
        align: 'end',
        sortable: true,
        cell: ({ value, realtimeValue }) => (
          <LiveNumber value={Number(realtimeValue ?? value)} />
        ),
      },
      { id: 'venue', header: t.columns.venue, width: 100 },
      { id: 'updated', header: t.columns.updated, width: 110 },
    ],
    [t],
  )

  useEffect(() => {
    if (mode !== 'live') return
    const timer = window.setInterval(() => {
      store.tick()
      setVersion((value) => value + 1)
    }, 250)
    return () => window.clearInterval(timer)
  }, [mode, store])

  const modeLabel =
    mode === 'live' ? t.realtime.modeLive : mode === 'paused' ? t.realtime.modePaused : t.realtime.modeStatic
  const tracked = store.peek('row-00000', 'price').toFixed(2)
  return (
    <div id="grid-realtime" className="p4-grid-block" data-testid="p4-grid-realtime-block">
      {blockHeader('p4-grid-realtime', t.realtime.title, t.realtime.lede, t, 'realtime')}
      <div className="p4-grid-controls">
        <Button
          size="xs"
          variant={mode === 'live' ? 'primary' : 'outline'}
          data-testid="p4-grid-rt-live"
          onClick={() => setMode('live')}
        >
          {t.realtime.live}
        </Button>
        <Button
          size="xs"
          variant={mode === 'paused' ? 'primary' : 'outline'}
          data-testid="p4-grid-rt-paused"
          onClick={() => setMode('paused')}
        >
          {t.realtime.pause}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-grid-rt-step"
          onClick={() => {
            store.tick()
            setVersion((value) => value + 1)
          }}
        >
          {t.realtime.step}
        </Button>
        <Button
          size="xs"
          variant={mode === 'static' ? 'primary' : 'outline'}
          data-testid="p4-grid-rt-static"
          onClick={() => {
            store.reset()
            setMode('static')
            setVersion((value) => value + 1)
          }}
        >
          {t.realtime.snapshot}
        </Button>
        <output className="p4-grid-status" data-testid="p4-grid-rt-status" data-x-version={version}>
          {t.realtime.status(modeLabel, store.stats().activeKeys, store.stats().ticks, tracked)}
        </output>
      </div>
      <div style={{ height: 300 }}>
        <DataGrid
          data-testid="p4-grid-realtime"
          aria-label={t.realtime.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          height={300}
          rowHeight={32}
          selectionMode="multiple"
          realtime={{
            store,
            columnIds: ['price', 'mark'],
            active: true,
          }}
        />
      </div>
    </div>
  )
}

interface StressSnapshot {
  readonly range: { readonly startIndex: number; readonly endIndex: number } | null
  readonly mounted: number
  readonly firstRow: string | null
  readonly lastRow: string | null
  readonly selected: number
  readonly subscriptions: number
  readonly ticks: number
}

const EMPTY_STRESS_SNAPSHOT: StressSnapshot = {
  range: null,
  mounted: 0,
  firstRow: null,
  lastRow: null,
  selected: 0,
  subscriptions: 0,
  ticks: 0,
}

function StressStatusStrip({
  t,
  rowsCount,
  columnCount,
  store,
  gridRef,
  running,
  rate,
  gridVisible,
}: {
  t: Copy
  rowsCount: number
  columnCount: number
  store: ReturnType<typeof createP4RealtimeStore>
  gridRef: { readonly current: DataGridHandle | null }
  running: boolean
  rate: '250' | '20'
  gridVisible: boolean
}) {
  const [snapshot, setSnapshot] = useState<StressSnapshot>(EMPTY_STRESS_SNAPSHOT)
  const update = useCallback(() => {
    const grid =
      typeof document === 'undefined'
        ? null
        : document.querySelector<HTMLElement>('[data-testid="p4-stress-grid"]')
    const bodyRows =
      grid?.querySelectorAll<HTMLElement>('.x-data-grid-body [role="row"]') ?? []
    const stats = store.stats()
    const next: StressSnapshot = {
      range: gridRef.current?.getVisibleRange() ?? null,
      mounted: bodyRows.length,
      firstRow: bodyRows[0]?.getAttribute('data-row-id') ?? null,
      lastRow: bodyRows[bodyRows.length - 1]?.getAttribute('data-row-id') ?? null,
      selected: grid?.querySelectorAll('.x-data-grid-row[data-selected]').length ?? 0,
      subscriptions: stats.activeKeys,
      ticks: stats.ticks,
    }
    setSnapshot((previous) =>
      previous.range?.startIndex === next.range?.startIndex &&
      previous.range?.endIndex === next.range?.endIndex &&
      previous.mounted === next.mounted &&
      previous.firstRow === next.firstRow &&
      previous.lastRow === next.lastRow &&
      previous.selected === next.selected &&
      previous.subscriptions === next.subscriptions &&
      previous.ticks === next.ticks
        ? previous
        : next,
    )
  }, [gridRef, store])
  useEffect(() => {
    update()
    const timer = window.setInterval(update, 100)
    return () => window.clearInterval(timer)
  }, [gridVisible, update])
  useEffect(() => {
    if (!gridVisible) return
    const viewport = gridRef.current?.element ?? null
    if (viewport === null) return
    const onScroll = () => update()
    viewport.addEventListener('scroll', onScroll, { passive: true })
    return () => viewport.removeEventListener('scroll', onScroll)
  }, [gridRef, gridVisible, update])
  const stats = snapshot
  const mode = !gridVisible
    ? t.stress.unmounted
    : running
      ? rate === '20'
        ? t.stress.mode20
        : t.stress.mode250
      : t.stress.paused
  return (
    <div className="p4-grid-status-strip" aria-label={t.stress.controlsLabel}>
      <span>
        {t.stress.logicTotal}{' '}
        <output data-testid="p4-stress-total">{t.stress.total(rowsCount, columnCount)}</output>
      </span>
      <span>
        {t.stress.visibleRange}{' '}
        <output data-testid="p4-stress-range">
          {stats.range === null
            ? t.stress.none
            : `${stats.range.startIndex}–${stats.range.endIndex}`}
        </output>
      </span>
      <span>
        {t.stress.mountedRows} <output data-testid="p4-stress-mounted">{stats.mounted}</output>
      </span>
      <span>
        {t.stress.firstRow}{' '}
        <output data-testid="p4-stress-first-row">{stats.firstRow ?? t.stress.none}</output>
      </span>
      <span>
        {t.stress.lastRow}{' '}
        <output data-testid="p4-stress-last-row">{stats.lastRow ?? t.stress.none}</output>
      </span>
      <span>
        {t.stress.subscriptions}{' '}
        <output data-testid="p4-stress-subs">{stats.subscriptions}</output>
      </span>
      <span>
        {t.stress.ticks} <output data-testid="p4-stress-ticks">{stats.ticks}</output>
      </span>
      <span>
        {t.stress.selected} <output data-testid="p4-stress-selected">{stats.selected}</output>
      </span>
      <span>
        {t.stress.mode} <output data-testid="p4-stress-mode">{mode}</output>
      </span>
    </div>
  )
}

function StressScene({ t }: { t: Copy }) {
  const rows = useMemo(() => makeStressRows(100_000, 81, t.names), [t])
  const store = useMemo(() => createP4RealtimeStore(81, 424242), [])
  const ref = useRef<DataGridHandle>(null)
  const [running, setRunning] = useState(true)
  const [rate, setRate] = useState<'250' | '20'>('250')
  const [overscan, setOverscan] = useState(8)
  const [align, setAlign] = useState<'auto' | 'start' | 'center' | 'end'>('auto')
  const [markVisible, setMarkVisible] = useState(true)
  const [gridVisible, setGridVisible] = useState(true)
  const columns = useMemo<DataGridColumn<P4StressRow>[]>(
    () => [
      { id: 'id', header: t.columns.id, width: 90, sortable: true },
      { id: 'name', header: t.columns.name, width: 120, sortable: true },
      { id: 'status', header: t.columns.status, width: 90, sortable: true, cell: ({ row }) => statusLabel(t, row.status) },
      {
        id: 'quantity',
        header: t.columns.quantity,
        width: 80,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatQuantity(value),
      },
      {
        id: 'price',
        header: t.columns.price,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value, realtimeValue }) => formatPrice(realtimeValue ?? value),
      },
      {
        id: 'mark',
        header: t.columns.mark,
        width: 100,
        align: 'end',
        sortable: true,
        cell: ({ value, realtimeValue }) => formatPrice(realtimeValue ?? value),
      },
      {
        id: 'amount',
        header: t.columns.amount,
        width: 110,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatAmount(value),
      },
      { id: 'updated', header: t.columns.updated, width: 100, sortable: true },
      { id: 'venue', header: t.columns.venue, width: 90, sortable: true },
      { id: 'side', header: t.columns.side, width: 70, sortable: true },
      {
        id: 'pnl',
        header: t.columns.pnl,
        width: 90,
        align: 'end',
        sortable: true,
        cell: ({ value }) => formatSigned(value),
      },
      {
        id: 'action',
        header: t.columns.action,
        width: 70,
        align: 'center',
        sortable: false,
        resizable: false,
        cell: ({ row }) => (
          <span className="p4-grid-action-chip" data-no-row-select>
            {actionLabel(t, row.action)}
          </span>
        ),
      },
    ],
    [t],
  )
  const defaultState = useMemo(
    () => ({
      columnPinning: { left: ['id', 'name'], right: ['action'] },
    }),
    [],
  )

  useEffect(() => {
    if (!running || !gridVisible) return
    const interval = rate === '20' ? 50 : 250
    const timer = window.setInterval(() => store.tick(), interval)
    return () => window.clearInterval(timer)
  }, [gridVisible, rate, running, store])

  const revealInWindow = useCallback((find: (grid: HTMLElement) => Element | null) => {
    let attempts = 0
    const tick = () => {
      const grid = ref.current?.element ?? null
      const target = grid === null ? null : find(grid)
      if (target !== null) {
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        return
      }
      attempts += 1
      if (attempts < 20) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [])
  const revealRow = (rowId: string) => {
    revealInWindow((grid) => grid.querySelector(`[data-row-id="${rowId}"]`))
  }
  const scrollTo = (index: number) => {
    ref.current?.scrollToIndex(index, { align })
    revealRow(`row-${String(index).padStart(5, '0')}`)
  }
  const focusCell = () => {
    ref.current?.focusCell('row-50000', 'price')
    revealInWindow((grid) => grid.querySelector('[data-focused]'))
  }

  return (
    <div className="p4-grid-stress" data-testid="p4-grid-stress-controls">
      <div className="p4-grid-controls" role="toolbar" aria-label={t.stress.controlsLabel}>
        <Button
          size="xs"
          variant={running ? 'primary' : 'outline'}
          data-testid="p4-stress-toggle"
          onClick={() => setRunning((value) => !value)}
        >
          {running ? t.stress.pause : t.stress.resume}
        </Button>
        <Button
          size="xs"
          variant={rate === '250' ? 'primary' : 'outline'}
          aria-pressed={rate === '250'}
          data-testid="p4-stress-rate-250"
          onClick={() => setRate('250')}
        >
          {t.stress.rate250}
        </Button>
        <Button
          size="xs"
          variant={rate === '20' ? 'primary' : 'outline'}
          aria-pressed={rate === '20'}
          data-testid="p4-stress-rate-20"
          onClick={() => setRate('20')}
        >
          {t.stress.rate20}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-stress-step"
          onClick={() => store.tick()}
        >
          {t.stress.step}
        </Button>
        <span className="p4-grid-inline-label">{t.stress.overscan}</span>
        {[0, 8, 24].map((value) => (
          <Button
            key={value}
            size="xs"
            variant={overscan === value ? 'primary' : 'outline'}
            aria-pressed={overscan === value}
            data-testid={`p4-stress-overscan-${value}`}
            onClick={() => setOverscan(value)}
          >
            {value}
          </Button>
        ))}
        <label className="p4-grid-inline-label">
          {t.stress.align}
          <NativeSelect
            aria-label={t.stress.align}
            data-testid="p4-stress-align"
            value={align}
            onChange={(event) => setAlign(event.target.value as 'auto' | 'start' | 'center' | 'end')}
          >
            <option value="auto">{t.stress.alignAuto}</option>
            <option value="start">{t.stress.alignStart}</option>
            <option value="center">{t.stress.alignCenter}</option>
            <option value="end">{t.stress.alignEnd}</option>
          </NativeSelect>
        </label>
        <Button size="xs" variant="outline" data-testid="p4-stress-goto-0" onClick={() => scrollTo(0)}>
          {t.stress.goto0}
        </Button>
        <Button size="xs" variant="outline" data-testid="p4-stress-goto-50000" onClick={() => scrollTo(50_000)}>
          {t.stress.goto50000}
        </Button>
        <Button size="xs" variant="outline" data-testid="p4-stress-goto-99999" onClick={() => scrollTo(99_999)}>
          {t.stress.goto99999}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-stress-goto-row"
          onClick={() => {
            ref.current?.scrollToRow('row-50000', { align })
            revealRow('row-50000')
          }}
        >
          {t.stress.gotoRow}
        </Button>
        <Button size="xs" variant="outline" data-testid="p4-stress-focus-cell" onClick={focusCell}>
          {t.stress.focusCell}
        </Button>
        <Button
          size="xs"
          variant="outline"
          data-testid="p4-stress-toggle-mark"
          onClick={() => {
            const next = !markVisible
            setMarkVisible(next)
            ref.current?.setColumnVisibility('mark', next)
          }}
        >
          {markVisible ? t.stress.hideMark : t.stress.showMark}
        </Button>
        <Button
          size="xs"
          variant="ghost"
          data-testid="p4-stress-toggle-grid"
          onClick={() => setGridVisible((value) => !value)}
        >
          {gridVisible ? t.stress.hideGrid : t.stress.showGrid}
        </Button>
      </div>
      <StressStatusStrip
        t={t}
        rowsCount={rows.length}
        columnCount={columns.length}
        store={store}
        gridRef={ref}
        running={running}
        rate={rate}
        gridVisible={gridVisible}
      />
      {gridVisible ? (
        <div style={{ height: 640 }}>
          <DataGrid
            ref={ref}
            data-testid="p4-stress-grid"
            aria-label={t.stress.label}
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            rowHeight={28}
            overscan={overscan}
            height={640}
            selectionMode="multiple"
            defaultState={defaultState}
            realtime={{ store, columnIds: ['price', 'mark'] }}
            active
            emptyMessage={t.datasets.empty}
          />
        </div>
      ) : (
        <p className="p4-grid-note" data-testid="p4-stress-unmounted-note">
          {t.stress.unmounted}
        </p>
      )}
    </div>
  )
}

type ShowcaseSection = 'none' | 'grid' | 'grid-stress'

const GRID_SCENE_IDS = [
  'grid-basic',
  'grid-columns',
  'grid-controlled',
  'grid-realtime',
  'grid-manual',
] as const

const GRID_SCENE_ANCHORS = new Set([
  '#grid',
  ...GRID_SCENE_IDS.map((id) => `#${id}`),
  '#grid-scene-nav',
])

function sectionFromHash(): ShowcaseSection {
  if (typeof window === 'undefined') return 'none'
  if (window.location.hash === '#grid-stress') return 'grid-stress'
  if (GRID_SCENE_ANCHORS.has(window.location.hash)) return 'grid'
  return 'none'
}

function useShowcaseSection() {
  const gridRef = useRef<HTMLElement>(null)
  const stressRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState<ShowcaseSection>('none')

  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash
      if (hash === '#grid-stress') return 'grid-stress' as const
      if (GRID_SCENE_ANCHORS.has(hash)) return 'grid' as const
      return null
    }
    const onHashChange = () => {
      const next = fromHash()
      if (next === null) setActive('none')
      else setActive(next)
    }
    window.addEventListener('hashchange', onHashChange)
    const initial = fromHash()
    if (initial !== null) {
      setActive(initial)
      return () => window.removeEventListener('hashchange', onHashChange)
    }
    if (typeof IntersectionObserver === 'undefined') {
      setActive('grid')
      return () => window.removeEventListener('hashchange', onHashChange)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (fromHash() !== null) return
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0]
        if (visible === undefined) return
        setActive(visible.target.id === 'grid-stress' ? 'grid-stress' : 'grid')
      },
      { threshold: 0.05 },
    )
    if (gridRef.current !== null) observer.observe(gridRef.current)
    if (stressRef.current !== null) observer.observe(stressRef.current)
    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  return { active, gridRef, stressRef }
}

export function P4GridShowcase({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const { active, gridRef, stressRef } = useShowcaseSection()
  return (
    <>
      <section
        ref={gridRef}
        className="p4-grid-section"
        id="grid"
        data-testid="p4-grid-showcase"
        aria-labelledby="grid-title"
      >
        <header className="p4-grid-scene-header">
          <p className="p4-grid-eyebrow">{t.eyebrow}</p>
          <h2 id="grid-title">{t.title}</h2>
          <p>{t.lede}</p>
          <a className="p4-grid-jump" href="#grid-stress">
            {t.jumpStress}
          </a>
        </header>
        <SceneNav t={t} />
        <div className="x-grid-scene-meta">
          <P4Links t={t} exampleId="basic" />
          <div className="x-grid-terminal">
            <a
              data-testid="p4-terminal-link"
              href={siteHref(lang === 'en' ? '/en/live-demo/' : '/live-demo/')}
            >
              {t.terminal.link}
            </a>
            <a
              data-testid="p4-full-terminal-link"
              href={siteHref('/demo/')}
              target="_blank"
              rel="noreferrer"
            >
              {t.terminal.full}
            </a>
            <p data-testid="p4-terminal-note">{t.terminal.note}</p>
          </div>
        </div>
        {active === 'grid' ? (
          <>
            <BasicDemo t={t} />
            <PanelCompareDemo t={t} />
            <RowHeightDemo t={t} />
            <WidthDemo t={t} />
            <DatasetDemo t={t} />
            <AriaDemo t={t} />
            <ColumnsDemo t={t} />
            <LongHeaderDemo t={t} />
            <SelectionDemo t={t} />
            <SortDemo t={t} />
            <ControlledDemo t={t} />
            <ThemeDemo t={t} />
            <RealtimeDemoA t={t} />
          </>
        ) : (
          <span aria-hidden="true">
            {GRID_SCENE_IDS.map((id) => (
              <span key={id} id={id} />
            ))}
          </span>
        )}
      </section>
      <section
        ref={stressRef}
        className="p4-grid-section"
        id="grid-stress"
        data-testid="p4-grid-stress-showcase"
        aria-labelledby="grid-stress-title"
      >
        <header className="p4-grid-scene-header">
          <p className="p4-grid-eyebrow">{t.eyebrow}</p>
          <h2 id="grid-stress-title">{t.stress.title}</h2>
          <p>{t.stress.lede}</p>
          <a className="p4-grid-jump" href="#grid">
            {t.navBack}
          </a>
        </header>
        <div className="x-grid-scene-meta">
          <P4Links t={t} exampleId="realtime" />
        </div>
        {active === 'grid-stress' ? <StressScene t={t} /> : null}
      </section>
    </>
  )
}
