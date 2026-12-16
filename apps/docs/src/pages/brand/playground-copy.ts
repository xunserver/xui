import type { Lang } from '../../router'

export interface PlaygroundCopy {
  consoleTitle: string
  consoleNote: string
  reset: string
  terminalLink: string
  fullTerminal: string
  themeLabel: string
  themeDark: string
  themeLight: string
  densityLabel: string
  densityCompact: string
  densityDefault: string
  densityComfortable: string
  widthLabel: string
  width320: string
  width480: string
  width768: string
  widthFull: string
  widthNote: string
  sectionNav: string
  categories: Record<
    'actions' | 'forms' | 'overlay' | 'feedback' | 'navigation' | 'desktop' | 'display' | 'data' | 'data-grid',
    string
  >
  auxiliary: { foundations: string; workbench: string; tools: string; stress: string }
  scopeStatus: (theme: string, density: string, mode: 'site' | 'local') => string
  labTitle: string
  labLede: string
  docsLabel: string
  sourceLabel: string
  copyCode: string
  copied: string
  rawSourceLabel: string
  samples: {
    button: {
      title: string
      note: string
      action: string
      variantsLabel: string
      sizesLabel: string
      disabled: string
      loading: string
      previewLabel: string
      codeLabel: string
    }
    input: {
      title: string
      note: string
      invalid: string
      disabled: string
      readOnly: string
      label: string
    }
    select: {
      title: string
      note: string
      label: string
    }
    tabs: {
      title: string
      note: string
      modeLabel: string
      automatic: string
      manual: string
      hint: string
      overview: string
      orders: string
      settings: string
      overviewPanel: string
      ordersPanel: string
      settingsPanel: string
    }
    dialog: {
      title: string
      note: string
      open: string
      dialogTitle: string
      dialogBody: string
      close: string
    }
    popover: {
      title: string
      note: string
      open: string
      contentTitle: string
      contentBody: string
    }
    dropdown: {
      title: string
      note: string
      open: string
      menuLabel: string
      duplicate: string
      exportRecord: string
    }
    table: {
      title: string
      note: string
      dataAll: string
      dataFailed: string
      selectColumn: string
      symbol: string
      price: string
      status: string
      running: string
      failed: string
      selection: (count: number) => string
    }
    datagrid: {
      title: string
      note: string
      modesLabel: string
      modeNone: string
      modeSingle: string
      modeMultiple: string
      dataLabel: string
      dataAll: string
      dataEmpty: string
      selectFirst: string
      clearSelection: string
      selected: (count: number) => string
      empty: string
      symbol: string
      price: string
      venue: string
      updated: string
    }
    progress: {
      title: string
      note: string
      valueLabel: string
      indeterminate: string
      label: string
    }
    toast: {
      title: string
      note: string
      toneLabel: string
      tones: Record<'neutral' | 'info' | 'success' | 'warning' | 'danger', string>
      show: string
      toastTitle: string
      toastBody: string
    }
  }
  themeCompare: {
    title: string
    note: string
    darkLabel: string
    lightLabel: string
    demoAction: string
    demoBadge: string
    demoSwitch: string
    demoInputLabel: string
    demoInputValue: string
    demoProgressLabel: string
  }
}

const zh: PlaygroundCopy = {
  consoleTitle: 'Playground 控制台',
  consoleNote:
    '顶部控制只作用于本页预览作用域，不改写全站偏好；页头的主题与密度控制全站外壳。',
  reset: '重置',
  terminalLink: '体验交易终端',
  fullTerminal: '打开全窗口终端',
  themeLabel: '主题',
  themeDark: '深色',
  themeLight: '浅色',
  densityLabel: '密度',
  densityCompact: '紧凑',
  densityDefault: '默认',
  densityComfortable: '舒适',
  widthLabel: '预览宽度',
  width320: '320',
  width480: '480',
  width768: '768',
  widthFull: '全宽',
  widthNote: '宽度仅调整实验区预览布局，不是设备模拟。',
  sectionNav: 'Playground 分类导航',
  categories: {
    actions: '操作',
    forms: '表单',
    overlay: '浮层',
    feedback: '反馈',
    navigation: '导航',
    desktop: '桌面',
    display: '展示',
    data: '表格',
    'data-grid': '数据网格',
  },
  auxiliary: {
    foundations: '基础',
    workbench: '工作台',
    tools: '工具',
    stress: '压力场景',
  },
  scopeStatus: (theme, density, mode) =>
    `局部作用域：${mode === 'local' ? '局部覆盖' : '跟随全站'} · 主题 ${theme} · 密度 ${density}`,
  labTitle: '交互状态实验',
  labLede: '真实公开组件与状态控制；每个状态选项只使用组件已有的属性。',
  docsLabel: '文档',
  sourceLabel: '示例源码',
  copyCode: '复制代码',
  copied: '已复制',
  rawSourceLabel: '组合样板源码',
  samples: {
    button: {
      title: '按钮状态',
      note: '切换真实的变体、尺寸、禁用与加载状态。',
      action: '保存更改',
      variantsLabel: '变体',
      sizesLabel: '尺寸',
      disabled: '禁用',
      loading: '加载',
      previewLabel: '按钮预览',
      codeLabel: '当前配置代码',
    },
    input: {
      title: '输入框状态',
      note: '切换无效、禁用与只读状态。',
      invalid: '无效',
      disabled: '禁用',
      readOnly: '只读',
      label: '标的代码',
    },
    select: {
      title: '选择器取值',
      note: '选择值由受控 value 驱动，支持键盘打开与确认。',
      label: '交易场所',
    },
    tabs: {
      title: '标签页激活模式',
      note: '切换 activationMode，验证自动与手动激活。',
      modeLabel: '激活模式',
      automatic: '自动',
      manual: '手动',
      hint: '手动模式下方向键只移动焦点，Enter 才切换。',
      overview: '总览',
      orders: '订单',
      settings: '设置',
      overviewPanel: '总览面板',
      ordersPanel: '订单面板',
      settingsPanel: '设置面板',
    },
    dialog: {
      title: '对话框',
      note: '通过真实触发器打开；Escape 关闭并还焦。',
      open: '打开交互对话框',
      dialogTitle: '编辑策略',
      dialogBody: '修改将在保存后生效。',
      close: '关闭',
    },
    popover: {
      title: '气泡卡片',
      note: '打开后可查看局部内容，Escape 关闭并还焦。',
      open: '打开交互气泡',
      contentTitle: '筛选条件',
      contentBody: '仅显示运行中的策略。',
    },
    dropdown: {
      title: '下拉菜单',
      note: '由真实触发器打开菜单，Escape 关闭并还焦。',
      open: '打开交互菜单',
      menuLabel: '记录操作',
      duplicate: '复制记录',
      exportRecord: '导出记录',
    },
    table: {
      title: '表格',
      note: '切换数据与行选择，均为真实公开组件组合。',
      dataAll: '全部',
      dataFailed: '仅失败',
      selectColumn: '选择',
      symbol: '标的',
      price: '价格',
      status: '状态',
      running: '运行中',
      failed: '失败',
      selection: (count) => `已选 ${count} 行`,
    },
    datagrid: {
      title: '数据网格',
      note: '切换选择模式与数据集，显式 rowHeight 固定为 28px。',
      modesLabel: '选择模式',
      modeNone: '无',
      modeSingle: '单选',
      modeMultiple: '多选',
      dataLabel: '数据',
      dataAll: '8 行',
      dataEmpty: '空',
      selectFirst: '选择首行',
      clearSelection: '清除选择',
      selected: (count) => `已选 ${count} 行`,
      empty: '暂无记录',
      symbol: '标的',
      price: '价格',
      venue: '场所',
      updated: '更新时间',
    },
    progress: {
      title: '进度条',
      note: '数值由真实 value 与 max 驱动，可切换为不确定态。',
      valueLabel: '进度值',
      indeterminate: '不确定状态',
      label: '同步进度',
    },
    toast: {
      title: '轻提示',
      note: '选择语气后由真实 Toast.Provider 显示通知。',
      toneLabel: '语气',
      tones: {
        neutral: '中性',
        info: '信息',
        success: '成功',
        warning: '警告',
        danger: '危险',
      },
      show: '显示通知',
      toastTitle: 'Playground 通知',
      toastBody: '确定性模拟通知。',
    },
  },
  themeCompare: {
    title: '同屏主题对照',
    note: '页头的主题与密度控制全站外壳；此处两个独立局部作用域只改变各自内容，不会写入 localStorage，也不会被全站切换覆盖。',
    darkLabel: '默认深色',
    lightLabel: '浅色配套',
    demoAction: '保存更改',
    demoBadge: '就绪',
    demoSwitch: '实时更新',
    demoInputLabel: '标的代码',
    demoInputValue: 'AAPL',
    demoProgressLabel: '同步进度',
  },
}

const en: PlaygroundCopy = {
  consoleTitle: 'Playground controls',
  consoleNote:
    "The top controls affect only this page's preview scope and never write site preferences; the header theme and density control the site shell.",
  reset: 'Reset',
  terminalLink: 'View live demo',
  fullTerminal: 'Open full-window terminal',
  themeLabel: 'Theme',
  themeDark: 'Dark',
  themeLight: 'Light',
  densityLabel: 'Density',
  densityCompact: 'Compact',
  densityDefault: 'Default',
  densityComfortable: 'Comfortable',
  widthLabel: 'Preview width',
  width320: '320',
  width480: '480',
  width768: '768',
  widthFull: 'Full',
  widthNote: 'Width only adjusts the lab preview layout; it is not device emulation.',
  sectionNav: 'Playground section navigation',
  categories: {
    actions: 'Actions',
    forms: 'Forms',
    overlay: 'Overlays',
    feedback: 'Feedback',
    navigation: 'Navigation',
    desktop: 'Desktop',
    display: 'Display',
    data: 'Table',
    'data-grid': 'DataGrid',
  },
  auxiliary: {
    foundations: 'Foundations',
    workbench: 'Workbench',
    tools: 'Tools',
    stress: 'Stress scene',
  },
  scopeStatus: (theme, density, mode) =>
    `Local scope: ${mode === 'local' ? 'local override' : 'following site'} / Theme ${theme} / Density ${density}`,
  labTitle: 'Interactive state lab',
  labLede: 'Real published components and state controls; every option maps to an existing prop.',
  docsLabel: 'Docs',
  sourceLabel: 'Example source',
  copyCode: 'Copy code',
  copied: 'Copied',
  rawSourceLabel: 'Composition source',
  samples: {
    button: {
      title: 'Button states',
      note: 'Toggle the real variant, size, disabled, and loading props.',
      action: 'Save changes',
      variantsLabel: 'Variant',
      sizesLabel: 'Size',
      disabled: 'Disabled',
      loading: 'Loading',
      previewLabel: 'Button preview',
      codeLabel: 'Current config code',
    },
    input: {
      title: 'Input states',
      note: 'Toggle invalid, disabled, and read-only states.',
      invalid: 'Invalid',
      disabled: 'Disabled',
      readOnly: 'Read-only',
      label: 'Symbol',
    },
    select: {
      title: 'Select value',
      note: 'The value is controlled and supports keyboard open and confirm.',
      label: 'Venue',
    },
    tabs: {
      title: 'Tabs activation mode',
      note: 'Switch activationMode to verify automatic and manual activation.',
      modeLabel: 'Activation mode',
      automatic: 'Automatic',
      manual: 'Manual',
      hint: 'In manual mode arrow keys move focus only; Enter activates.',
      overview: 'Summary',
      orders: 'Orders',
      settings: 'Settings',
      overviewPanel: 'Summary panel',
      ordersPanel: 'Orders panel',
      settingsPanel: 'Settings panel',
    },
    dialog: {
      title: 'Dialog',
      note: 'Opens from the real trigger; Escape closes and restores focus.',
      open: 'Open interactive dialog',
      dialogTitle: 'Edit strategy',
      dialogBody: 'Changes take effect after saving.',
      close: 'Close',
    },
    popover: {
      title: 'Popover',
      note: 'Opens local content; Escape closes and restores focus.',
      open: 'Open interactive popover',
      contentTitle: 'Filters',
      contentBody: 'Show running strategies only.',
    },
    dropdown: {
      title: 'Dropdown',
      note: 'Opens the menu from a real trigger; Escape closes and restores focus.',
      open: 'Open interactive menu',
      menuLabel: 'Record actions',
      duplicate: 'Duplicate record',
      exportRecord: 'Export record',
    },
    table: {
      title: 'Table',
      note: 'Switch data and row selection using real published components.',
      dataAll: 'All',
      dataFailed: 'Failed only',
      selectColumn: 'Select',
      symbol: 'Symbol',
      price: 'Price',
      status: 'Status',
      running: 'Running',
      failed: 'Failed',
      selection: (count) => `${count} selected`,
    },
    datagrid: {
      title: 'DataGrid',
      note: 'Switch selection mode and data set; explicit rowHeight stays 28px.',
      modesLabel: 'Selection mode',
      modeNone: 'None',
      modeSingle: 'Single',
      modeMultiple: 'Multiple',
      dataLabel: 'Data',
      dataAll: '8 rows',
      dataEmpty: 'Empty',
      selectFirst: 'Select first row',
      clearSelection: 'Clear selection',
      selected: (count) => `${count} selected`,
      empty: 'No records',
      symbol: 'Symbol',
      price: 'Price',
      venue: 'Venue',
      updated: 'Updated',
    },
    progress: {
      title: 'Progress',
      note: 'Value is driven by real value and max; can switch to indeterminate.',
      valueLabel: 'Progress value',
      indeterminate: 'Indeterminate',
      label: 'Sync progress',
    },
    toast: {
      title: 'Toast',
      note: 'Pick a tone and show notifications from the real Toast.Provider.',
      toneLabel: 'Tone',
      tones: {
        neutral: 'Neutral',
        info: 'Info',
        success: 'Success',
        warning: 'Warning',
        danger: 'Danger',
      },
      show: 'Show toast',
      toastTitle: 'Playground notification',
      toastBody: 'Deterministic mock notification.',
    },
  },
  themeCompare: {
    title: 'Same-screen theme comparison',
    note: 'The header theme and density control the site shell. The two local scopes below only affect their own content, never write localStorage, and are not overwritten by site switches.',
    darkLabel: 'Default dark',
    lightLabel: 'Light companion',
    demoAction: 'Save changes',
    demoBadge: 'Ready',
    demoSwitch: 'Live updates',
    demoInputLabel: 'Symbol',
    demoInputValue: 'AAPL',
    demoProgressLabel: 'Sync progress',
  },
}

export const playgroundCopy: Record<Lang, PlaygroundCopy> = { zh, en }
