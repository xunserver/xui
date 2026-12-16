import type { Lang } from './router'

export interface UiStrings {
  skip: string
  brandSub: string
  navLabel: string
  primaryNavLabel: string
  navComponents: string
  navDocs: string
  playground: string
  github: string
  menuToggle: string
  menuClose: string
  clearSearch: string
  searchResults: (count: number) => string
  footerNavLabel: string
  footerCompose: string
  footerDocsLinks: string
  overview: string
  liveDemo: string
  designSystem: string
  allComponents: string
  allComponentsCount: (core: number) => string
  guides: string
  installation: string
  theming: string
  aiGuide: string
  dataGrid: string
  artifacts: string
  componentsMeta: (count: number, tokens: number) => string
  searchLabel: string
  searchPlaceholder: string
  searchEmpty: string
  languageToggle: string
  languageSwitchTo: string
  themeLight: string
  themeDark: string
  themeToggleLabel: string
  densityLabel: string
  labelSeparator: string
  densityCompact: string
  densityDefault: string
  densityComfortable: string
  densityToggleLabel: string
  manifest: string
  footerSource: string
  footerArtifacts: string
  homeEyebrow: (version: string, stage: string) => string
  homeTitle: string
  statusCurrent: string
  statusVersion: string
  statusComponents: string
  statusDataGrid: string
  statusUpdated: string
  statusLastUpdated: string
  homeLede: (coreVersion: string, gridVersion: string) => string
  browseComponents: (count: number) => string
  openDemo: string
  readLlms: string
  quickStart: string
  homeGrid: Array<{ title: string; body: string }>
  manifestAtGlance: string
  coreComponents: string
  officialThemes: string
  semanticTokens: string
  componentsEyebrow: string
  componentsTitle: string
  componentsLede: (core: number) => string
  guideEyebrow: string
  aiGuideLede: string
  tokenManifest: string
  dataGridManifest: string
  openDataGrid: string
  packageLabel: string
  versionLabel: string
  stabilityLabel: string
  whenToUse: string
  usageNotes: string
  codeExamples: string
  api: string
  themeCustomization: string
  accessibility: string
  related: string
  importLabel: string
  sinceLabel: string
  variants: string
  sizes: string
  classes: string
  dataAttributes: string
  cssVariables: string
  keyboard: string
  keyboardKeys: string
  keyboardDescription: string
  a11yNotes: string
  propName: string
  propDescription: string
  propType: string
  propDefault: string
  optional: string
  nativeProps: string
  typeShapes: string
  onlyNativeProps: string
  noExamples: string
  noRelated: string
  noA11y: string
  noContent: string
  viewEnglish: string
  copyCode: string
  copied: string
  sourceCode: string
  onThisPage: string
  demoTitle: string
  demoLede: string
  demoFrameTitle: string
  notFoundTitle: string
  notFoundBody: string
  backHome: string
  statusLabels: { stable: string; beta: string; experimental: string }
}

const zh: UiStrings = {
  skip: '跳到正文',
  brandSub: '文档',
  navLabel: '文档导航',
  primaryNavLabel: '主导航',
  navComponents: '组件',
  navDocs: '文档',
  playground: 'Playground',
  github: 'GitHub',
  menuToggle: '打开导航菜单',
  menuClose: '关闭导航菜单',
  clearSearch: '清除搜索',
  searchResults: (count) => `找到 ${count} 个组件`,
  footerNavLabel: '页脚导航',
  footerCompose: '入口',
  footerDocsLinks: '文档与指南',
  overview: '概览',
  liveDemo: '在线演示',
  designSystem: '设计系统',
  allComponents: '全部组件',
  allComponentsCount: (core) => `全部组件（${core} 个 Core + DataGrid）`,
  guides: '指南',
  installation: '安装',
  theming: '主题',
  aiGuide: 'AI 指南',
  dataGrid: 'DataGrid',
  artifacts: '产物',
  componentsMeta: (count, tokens) => `${count} 个组件 · ${tokens} 个令牌`,
  searchLabel: '搜索组件',
  searchPlaceholder: '搜索组件名称或关键词',
  searchEmpty: '没有匹配的组件。',
  languageToggle: 'EN',
  languageSwitchTo: 'Switch to English',
  themeLight: '浅色主题',
  themeDark: '深色主题',
  themeToggleLabel: '切换主题',
  densityLabel: '密度',
  labelSeparator: '：',
  densityCompact: '紧凑',
  densityDefault: '默认',
  densityComfortable: '宽松',
  densityToggleLabel: '切换密度',
  manifest: '清单',
  footerSource: '组件片段与示例位于 docs/components，是文档的事实来源；属性、类名和 CSS 变量由构建产物生成。',
  footerArtifacts: '机器可读产物',
  homeEyebrow: (version, stage) => `XUI v1 · Core ${version} · ${stage}`,
  homeTitle: '会描述自己的组件库',
  statusCurrent: '当前状态',
  statusVersion: '版本',
  statusComponents: '组件',
  statusDataGrid: 'DataGrid',
  statusUpdated: '最后更新',
  statusLastUpdated: '最后更新',
  homeLede: (coreVersion, gridVersion) =>
    `XUI 是面向高密度桌面界面的 React 组件库。每个公开组件都有 Markdown 片段、生成的属性表、经过测试的示例，以及清单中的机器可读条目。本站跟踪单包 ${coreVersion}，DataGrid 以 ${gridVersion} beta 随同一版本发布；请固定已发布版本。`,
  browseComponents: (count) => `浏览 ${count} 个 Core 组件`,
  openDemo: '打开在线演示',
  readLlms: '阅读 llms.txt',
  quickStart: '快速开始',
  homeGrid: [
    { title: '生成，而非手写', body: '属性、联合类型、类名、数据属性和 CSS 变量来自构建后的声明与样式表。重复生成会得到逐字节一致的结果。' },
    { title: '真实示例', body: '每个示例都是可编译模块，能在 jsdom 中挂载并在浏览器中打开；示例只使用公开导入，并在静态 HTML 上水合。' },
    { title: '禁用 JavaScript 也可读', body: '每条路由都是预渲染的 HTML 文档。爬虫和 AI 代理在客户端代码运行前就能看到标题、属性表、主题钩子和使用说明。' },
    { title: '根目录的 AI 产物', body: 'components.json、llms.txt、llms-en.txt 与精确的 Markdown 片段会和站点一起发布。' },
  ],
  manifestAtGlance: '清单一览',
  coreComponents: 'Core 组件',
  officialThemes: '官方主题',
  semanticTokens: '语义令牌',
  componentsEyebrow: '组件',
  componentsTitle: '全部组件',
  componentsLede: (core) =>
    `${core} 个 Core 组件，以及同一包内的 DataGrid beta 子路径。每个条目都有片段、生成的属性和至少一个真实示例。`,
  guideEyebrow: '指南',
  aiGuideLede: '本页渲染生成的中文 llms.txt 指南；同样的文本会作为产物发布，供不渲染 HTML 的代理读取。',
  tokenManifest: '令牌清单',
  dataGridManifest: 'DataGrid 清单条目',
  openDataGrid: '打开 DataGrid 组件页',
  packageLabel: '包',
  versionLabel: '版本',
  stabilityLabel: '稳定性',
  whenToUse: '何时使用',
  usageNotes: '注意事项',
  codeExamples: '代码演示',
  api: 'API',
  themeCustomization: '主题定制',
  accessibility: '无障碍',
  related: '相关组件',
  importLabel: '导入',
  sinceLabel: '起始版本',
  variants: '变体',
  sizes: '尺寸',
  classes: '类名',
  dataAttributes: '数据属性',
  cssVariables: 'CSS 变量',
  keyboard: '键盘操作',
  keyboardKeys: '按键',
  keyboardDescription: '说明',
  a11yNotes: '语义说明',
  propName: '参数',
  propDescription: '说明',
  propType: '类型',
  propDefault: '默认值',
  optional: '可选',
  nativeProps: '原生属性',
  typeShapes: '类型结构',
  onlyNativeProps: '没有组件专属属性，只接受原生属性。',
  noExamples: '暂无示例。',
  noRelated: '暂无相关组件。',
  noA11y: '暂无无障碍说明。',
  noContent: '该组件的中文说明正在补充，可先切换到英文版查看完整内容。',
  viewEnglish: '查看英文版',
  copyCode: '复制代码',
  copied: '已复制',
  sourceCode: '查看源码',
  onThisPage: '本页目录',
  demoTitle: '在线演示',
  demoLede: '完整的交易终端示例运行在 iframe 中，展示真实组件组合、主题切换和密度切换。',
  demoFrameTitle: '交易终端在线演示',
  notFoundTitle: '页面不存在',
  notFoundBody: '你访问的页面可能已移动或尚未创建。',
  backHome: '返回首页',
  statusLabels: { stable: '稳定', beta: 'Beta', experimental: '实验性' },
}

const en: UiStrings = {
  skip: 'Skip to content',
  brandSub: 'docs',
  navLabel: 'Documentation',
  primaryNavLabel: 'Primary navigation',
  navComponents: 'Components',
  navDocs: 'Docs',
  playground: 'Playground',
  github: 'GitHub',
  menuToggle: 'Open navigation menu',
  menuClose: 'Close navigation menu',
  clearSearch: 'Clear search',
  searchResults: (count) => `${count} ${count === 1 ? 'component' : 'components'} found`,
  footerNavLabel: 'Footer navigation',
  footerCompose: 'Explore',
  footerDocsLinks: 'Docs and guides',
  overview: 'Overview',
  liveDemo: 'Live demo',
  designSystem: 'Design system',
  allComponents: 'All components',
  allComponentsCount: (core) => `All components (${core} Core + DataGrid)`,
  guides: 'Guides',
  installation: 'Installation',
  theming: 'Theming',
  aiGuide: 'AI guide',
  dataGrid: 'DataGrid',
  artifacts: 'Artifacts',
  componentsMeta: (count, tokens) => `${count} components · ${tokens} tokens`,
  searchLabel: 'Search components',
  searchPlaceholder: 'Search names or keywords',
  searchEmpty: 'No matching components.',
  languageToggle: 'ZH',
  languageSwitchTo: 'Switch to Chinese',
  themeLight: 'Light theme',
  themeDark: 'Dark theme',
  themeToggleLabel: 'Toggle theme',
  densityLabel: 'Density',
  labelSeparator: ': ',
  densityCompact: 'Compact',
  densityDefault: 'Default',
  densityComfortable: 'Comfortable',
  densityToggleLabel: 'Toggle density',
  manifest: 'Manifest',
  footerSource:
    'Fragments and examples under docs/components are the source of truth; props, classes, and CSS variables are generated from the built packages.',
  footerArtifacts: 'Machine-readable artifacts',
  homeEyebrow: (version, stage) => `XUI v1 · Core ${version} · ${stage}`,
  homeTitle: 'Components that describe themselves',
  statusCurrent: 'Current status',
  statusVersion: 'Version',
  statusComponents: 'Components',
  statusDataGrid: 'DataGrid',
  statusUpdated: 'Last updated',
  statusLastUpdated: 'Last updated',
  homeLede: (coreVersion, gridVersion) =>
    `XUI is a React component library for dense desktop interfaces. Every public component has a Markdown fragment, a generated props table, tested examples, and a machine-readable entry in the manifest. This site tracks the single package ${coreVersion}; DataGrid ships at ${gridVersion} beta in the same version.`,
  browseComponents: (count) => `Browse ${count} Core components`,
  openDemo: 'Open the live demo',
  readLlms: 'Read llms.txt',
  quickStart: 'Quick start',
  homeGrid: [
    { title: 'Generated, not hand-written', body: 'Props, literal unions, classes, data attributes, and CSS variables come from the built declarations and stylesheets. Regenerating twice produces byte-identical output.' },
    { title: 'Real examples', body: 'Every example is a compiled module that mounts in jsdom and opens in a browser. Examples use public imports only and hydrate over static HTML.' },
    { title: 'Readable without JavaScript', body: 'Every route is a prerendered HTML document. Crawlers and AI agents see the heading, props table, theming hooks, and guidance before any client code runs.' },
    { title: 'AI artifacts at the root', body: 'components.json, llms.txt, llms-en.txt, and the exact Markdown fragments ship next to the site.' },
  ],
  manifestAtGlance: 'Manifest at a glance',
  coreComponents: 'Core components',
  officialThemes: 'Official themes',
  semanticTokens: 'Semantic tokens',
  componentsEyebrow: 'Components',
  componentsTitle: 'All components',
  componentsLede: (core) =>
    `${core} Core components plus the DataGrid beta subpath in the same package. Every entry has a fragment, generated props, and at least one real example.`,
  guideEyebrow: 'Guide',
  aiGuideLede:
    'This page renders the generated llms guide. The same text is published at the artifact root for agents that do not render HTML.',
  tokenManifest: 'Token manifest',
  dataGridManifest: 'DataGrid manifest entry',
  openDataGrid: 'Open the DataGrid component page',
  packageLabel: 'Package',
  versionLabel: 'Version',
  stabilityLabel: 'Stability',
  whenToUse: 'When to use',
  usageNotes: 'Caveats',
  codeExamples: 'Examples',
  api: 'API',
  themeCustomization: 'Theming',
  accessibility: 'Accessibility',
  related: 'Related',
  importLabel: 'Import',
  sinceLabel: 'Since',
  variants: 'Variants',
  sizes: 'Sizes',
  classes: 'Classes',
  dataAttributes: 'Data attributes',
  cssVariables: 'CSS variables',
  keyboard: 'Keyboard',
  keyboardKeys: 'Keys',
  keyboardDescription: 'Behavior',
  a11yNotes: 'Semantics',
  propName: 'Prop',
  propDescription: 'Description',
  propType: 'Type',
  propDefault: 'Default',
  optional: 'optional',
  nativeProps: 'Native props',
  typeShapes: 'Type shapes',
  onlyNativeProps: 'No component-specific props; only native props are accepted.',
  noExamples: 'No examples yet.',
  noRelated: 'No related components.',
  noA11y: 'No accessibility notes yet.',
  noContent: 'Chinese guidance is still being written for this component. Switch to English for the complete page.',
  viewEnglish: 'View English',
  copyCode: 'Copy code',
  copied: 'Copied',
  sourceCode: 'Source code',
  onThisPage: 'On this page',
  demoTitle: 'Live demo',
  demoLede: 'The full trading terminal runs in an iframe and demonstrates real component composition, theme switching, and density switching.',
  demoFrameTitle: 'Trading terminal live demo',
  notFoundTitle: 'Page not found',
  notFoundBody: 'The page you requested may have moved or does not exist yet.',
  backHome: 'Back to home',
  statusLabels: { stable: 'Stable', beta: 'Beta', experimental: 'Experimental' },
}

export function ui(lang: Lang): UiStrings {
  return lang === 'zh' ? zh : en
}
