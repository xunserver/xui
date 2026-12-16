import type { Lang } from '../../router'
import type { GuideLink } from './guide-copy'

export type AiArtifactKind = 'human' | 'markdown' | 'tsx' | 'json' | 'llms'

export interface AiArtifactCopy {
  kind: AiArtifactKind
  title: string
  responseType: string
  purpose: string
}

export interface AiStepCopy {
  title: string
  body: string
  codeLabel: string
  instruction: (lang: Lang, llmsName: string) => string
}

export interface AiGuideCopy {
  lede: string
  readyTitle: string
  readyBody: string
  readyPoints: Array<{ title: string; body: string }>
  factLabels: {
    package: string
    version: string
    sourceHash: string
    components: string
  }
  workflowTitle: string
  workflowBody: string
  steps: AiStepCopy[]
  artifactsTitle: string
  artifactsBody: string
  artifactColumns: { artifact: string; path: string; responseType: string; purpose: string }
  artifacts: AiArtifactCopy[]
  generatedTitle: string
  generatedBody: string
  generatedSummary: string
  rawLinkLabel: string
  nextTitle: string
  next: GuideLink[]
}

export interface DataGridComparisonRow {
  aspect: string
  table: string
  grid: string
}

export interface DataGridGuideCopy {
  lede: string
  overviewTitle: string
  overviewBody: string
  tableNote: string
  factsPackage: string
  factsStability: string
  factsGeometry: string
  factsGeometryValue: string
  comparisonTitle: string
  comparisonAspect: string
  comparisonTable: string
  comparisonGrid: string
  comparisonRows: DataGridComparisonRow[]
  examplesTitle: string
  examplesBody: string
  capabilitiesTitle: string
  capabilities: Array<{ title: string; body: string }>
  limitsTitle: string
  limitsBody: string
  limits: Array<{ title: string; body: string }>
  playgroundTitle: string
  playgroundBody: string
  playgroundGrid: string
  playgroundStress: string
  terminalLink: string
  terminalNote: string
  referenceTitle: string
  referenceBody: string
  stylesTitle: string
  stylesBody: string
  apiLink: string
  markdownLink: string
  manifestLink: string
  llmsLink: string
  nextTitle: string
  next: GuideLink[]
}

const aiZh: AiGuideCopy = {
  lede: 'AI-ready 指的是可读取、可核对的公开事实，不是让 Agent 自动写出正确代码。',
  readyTitle: '先把 AI-ready 说清楚',
  readyBody:
    'XUI 为每个公开组件提供真实 manifest 条目、逐组件 Markdown、可编译的 TSX 示例与公开类型。它们来自同一套构建事实，页面、静态文件和机器清单可以互相核对。本页不连接外部 Agent 服务，也不承诺自动完成集成或保证生成代码正确；使用前仍需核对版本、稳定性与项目约束。',
  readyPoints: [
    {
      title: '同一个事实来源',
      body: '机器清单、组件 Markdown、示例源码与公开类型随同一构建生成。页面上看到的路径就是构建后真实存在的静态文件。',
    },
    {
      title: '静态可读',
      body: '三步流程、指令模板和产物说明都是普通 HTML 与链接；禁用 JavaScript 后仍可读取，也可以直接抓取原始文件。',
    },
    {
      title: '保留人工判断',
      body: 'AI-ready 不会替代版本选择、API 设计和代码审查。遇到清单外的事实应停下来确认，而不是补写路径或属性。',
    },
  ],
  factLabels: {
    package: '包',
    version: '版本',
    sourceHash: '来源哈希',
    components: '公开条目',
  },
  workflowTitle: '三步工作流',
  workflowBody:
    '让 Agent 先读索引，再读组件事实，最后以真实示例和主题约定落地。每一步都给出可直接复制的指令模板，模板里的路径都是本页链接的同一静态产物。',
  steps: [
    {
      title: '读取公开索引',
      body: '先确认当前语言与版本，再从机器清单找到组件的 slug、示例 id、类型结构和稳定性。不要在读取索引前猜测 API。',
      codeLabel: '指令一：读取索引',
      instruction: (lang, llmsName) =>
        lang === 'zh'
          ? `读取 XUI 的公开索引，不要先猜 API：
1. 打开 /${llmsName}，确认当前语言、包版本与发布阶段。
2. 读取 /components.json，找到组件的 slug、示例 id、公开类型和稳定性。
3. 只使用这两个文件声明的事实；找不到时停止并询问，不要编造路径或属性。`
          : `Read the XUI public index before guessing any API:
1. Open /${llmsName} and confirm the current language, package version, and release stage.
2. Read /components.json and find the component slug, example ids, public types, and stability.
3. Use only facts declared in those two files. If something is missing, stop and ask instead of inventing a path or prop.`,
    },
    {
      title: '选择组件并读取 Markdown',
      body: '选定组件后，先读当前语言的组件页和原始 Markdown，再读公开类型与 API。页面负责叙述，Markdown 负责逐组件事实，两者都不是截图或记忆的替代品。',
      codeLabel: '指令二：读取组件',
      instruction: (lang) =>
        lang === 'zh'
          ? `选择 Button（slug: button），读取当前语言的组件事实：
- 人类页面：/components/button/
- 静态 Markdown：/docs/components/button.md
先读公开类型与 API，再读真实示例。不要从截图、旧版本或记忆推断属性；中文缺失时明确切换语言，不要自行翻译并当作官方内容。`
          : `Choose Button (slug: button) and read its facts in the current language:
- Human-readable page: /en/components/button/
- Static Markdown: /docs/components/en/button.md
Read the public types and API before the examples. Do not infer props from screenshots, older versions, or memory. If a locale is missing, switch languages explicitly instead of presenting a translation as official.`,
    },
    {
      title: '使用真实示例与主题约定',
      body: '以已发布的 TSX 示例为起点，只使用公开导入与语义主题约定。交付前运行项目自己的类型检查，并把 beta API 当作可能变化的契约。',
      codeLabel: '指令三：生成与核对',
      instruction: (lang) =>
        lang === 'zh'
          ? `基于真实 TSX 与主题约定实现，不要凭记忆重写：
- 从 /docs/examples/button/basic.tsx 读取示例。
- 只使用 @xunserver/xui 的公开导入。
- 主题使用语义令牌或 data-x-theme 作用域，不写死颜色。
- 对照 /components.json 检查版本、稳定性与属性；beta API 不做稳定承诺。
交付前运行项目自己的类型检查，并逐项说明哪些事实来自清单和示例。`
          : `Implement from the real TSX and theme contract, not from memory:
- Read the example at /docs/examples/button/basic.tsx.
- Use only public imports from @xunserver/xui.
- Theme with semantic tokens or a data-x-theme scope; never hard-code colors.
- Check the version, stability, and props in /components.json; beta APIs are not a stability promise.
Run the project's own typecheck before delivery and state which facts came from the manifest and examples.`,
    },
  ],
  artifactsTitle: '人类页面、静态文件与机器产物',
  artifactsBody:
    '下面的入口指向真实构建产物。响应类型是静态服务器实际返回的类型；TSX 作为原始源文件提供，不经过打包或执行。',
  artifactColumns: {
    artifact: '产物',
    path: '真实路径',
    responseType: '响应类型',
    purpose: '用途',
  },
  artifacts: [
    {
      kind: 'human',
      title: '人类页面',
      responseType: 'HTML · text/html',
      purpose: '带样式和交互说明的组件页；适合人阅读。',
    },
    {
      kind: 'markdown',
      title: '逐组件 Markdown',
      responseType: 'text/markdown',
      purpose: '单组件事实来源；适合直接注入上下文。',
    },
    {
      kind: 'tsx',
      title: '真实 TSX',
      responseType: '原始静态源文件',
      purpose: '可编译示例源码；不经过打包，也不在请求时执行。',
    },
    {
      kind: 'json',
      title: '机器清单',
      responseType: 'application/json',
      purpose: '版本、稳定性、组件、类型与示例索引。',
    },
    {
      kind: 'llms',
      title: '当前语言 llms',
      responseType: 'text/plain',
      purpose: '单文件生成指南；与本页“完整生成指南”同源。',
    },
  ],
  generatedTitle: '完整生成指南',
  generatedBody:
    '以下内容与当前语言的 llms 产物来自同一生成源。展开后会在页面正常文档流中显示完整指南，不设内部滚动面板；它仍是可直接读取的静态内容，不是第二个手写指南。',
  generatedSummary: '完整生成指南正文',
  rawLinkLabel: '直接打开原始 llms 产物',
  nextTitle: '下一步',
  next: [
    { href: '/guides/installation/', title: '安装', body: '先安装单包并按顺序引入样式。' },
    { href: '/guides/data-grid/', title: 'DataGrid 指南', body: '查看 beta 子路径的真实示例与限制。' },
    { href: '/components/', title: '全部组件', body: '从公开组件页继续读取事实。' },
    { href: '/guides/theming/', title: '主题', body: '核对语义令牌与主题作用域。' },
  ],
}

const aiEn: AiGuideCopy = {
  lede: 'AI-ready means public facts that can be read and checked, not a promise that an agent will write correct code.',
  readyTitle: 'What AI-ready actually means',
  readyBody:
    'XUI provides a real manifest entry, per-component Markdown, compilable TSX examples, and public types for every public component. They come from the same build facts, so the page, static files, and machine manifest can be checked against one another. This page does not connect to an external agent service and does not promise automatic integration or correct generated code. Check the version, stability, and project constraints before using anything.',
  readyPoints: [
    {
      title: 'One source of facts',
      body: 'The machine manifest, component Markdown, example sources, and public types are generated together. Every path on this page exists as a static file after the build.',
    },
    {
      title: 'Readable as static files',
      body: 'The workflow, instruction templates, and artifact notes are plain HTML and links. They remain readable with JavaScript disabled, and the original files can be fetched directly.',
    },
    {
      title: 'Human judgment stays',
      body: 'AI-ready does not replace version selection, API design, or code review. When a fact is missing from the manifest, stop and ask instead of inventing a path or prop.',
    },
  ],
  factLabels: {
    package: 'Package',
    version: 'Version',
    sourceHash: 'Source hash',
    components: 'Public entries',
  },
  workflowTitle: 'Three-step workflow',
  workflowBody:
    'Have the agent read the index, then the component facts, then implement from a real example and the theme contract. Each step includes a copyable instruction template whose paths point to the same static artifacts linked on this page.',
  steps: [
    {
      title: 'Read the public index',
      body: 'Confirm the current language and version, then find the component slug, example ids, type shapes, and stability in the machine manifest. Do not guess an API before reading the index.',
      codeLabel: 'Instruction 1: read the index',
      instruction: (lang, llmsName) =>
        lang === 'zh'
          ? `读取 XUI 的公开索引，不要先猜 API：
1. 打开 /${llmsName}，确认当前语言、包版本与发布阶段。
2. 读取 /components.json，找到组件的 slug、示例 id、公开类型和稳定性。
3. 只使用这两个文件声明的事实；找不到时停止并询问，不要编造路径或属性。`
          : `Read the XUI public index before guessing any API:
1. Open /${llmsName} and confirm the current language, package version, and release stage.
2. Read /components.json and find the component slug, example ids, public types, and stability.
3. Use only facts declared in those two files. If something is missing, stop and ask instead of inventing a path or prop.`,
    },
    {
      title: 'Choose a component and read its Markdown',
      body: 'Once a component is selected, read its page and raw Markdown in the current language, then its public types and API. The page carries the narrative, the Markdown carries per-component facts, and neither replaces the source or a screenshot.',
      codeLabel: 'Instruction 2: read the component',
      instruction: (lang) =>
        lang === 'zh'
          ? `选择 Button（slug: button），读取当前语言的组件事实：
- 人类页面：/components/button/
- 静态 Markdown：/docs/components/button.md
先读公开类型与 API，再读真实示例。不要从截图、旧版本或记忆推断属性；中文缺失时明确切换语言，不要自行翻译并当作官方内容。`
          : `Choose Button (slug: button) and read its facts in the current language:
- Human-readable page: /en/components/button/
- Static Markdown: /docs/components/en/button.md
Read the public types and API before the examples. Do not infer props from screenshots, older versions, or memory. If a locale is missing, switch languages explicitly instead of presenting a translation as official.`,
    },
    {
      title: 'Use the real example and theme contract',
      body: 'Start from a published TSX example and use only public imports and semantic theme conventions. Run the project typecheck before delivery, and treat beta APIs as contracts that can change.',
      codeLabel: 'Instruction 3: generate and verify',
      instruction: (lang) =>
        lang === 'zh'
          ? `基于真实 TSX 与主题约定实现，不要凭记忆重写：
- 从 /docs/examples/button/basic.tsx 读取示例。
- 只使用 @xunserver/xui 的公开导入。
- 主题使用语义令牌或 data-x-theme 作用域，不写死颜色。
- 对照 /components.json 检查版本、稳定性与属性；beta API 不做稳定承诺。
交付前运行项目自己的类型检查，并逐项说明哪些事实来自清单和示例。`
          : `Implement from the real TSX and theme contract, not from memory:
- Read the example at /docs/examples/button/basic.tsx.
- Use only public imports from @xunserver/xui.
- Theme with semantic tokens or a data-x-theme scope; never hard-code colors.
- Check the version, stability, and props in /components.json; beta APIs are not a stability promise.
Run the project's own typecheck before delivery and state which facts came from the manifest and examples.`,
    },
  ],
  artifactsTitle: 'Human pages, static files, and machine artifacts',
  artifactsBody:
    'These entries point to real build outputs. The response type is what the static server actually returns; TSX is served as a raw source file and is neither bundled nor executed on request.',
  artifactColumns: {
    artifact: 'Artifact',
    path: 'Real path',
    responseType: 'Response type',
    purpose: 'Purpose',
  },
  artifacts: [
    {
      kind: 'human',
      title: 'Human page',
      responseType: 'HTML · text/html',
      purpose: 'Styled component page with interaction notes; intended for people.',
    },
    {
      kind: 'markdown',
      title: 'Per-component Markdown',
      responseType: 'text/markdown',
      purpose: 'Single-component source of facts; ready to inject into context.',
    },
    {
      kind: 'tsx',
      title: 'Real TSX',
      responseType: 'Raw static source',
      purpose: 'Compilable example source; not bundled and not executed on request.',
    },
    {
      kind: 'json',
      title: 'Machine manifest',
      responseType: 'application/json',
      purpose: 'Version, stability, components, types, and example index.',
    },
    {
      kind: 'llms',
      title: 'Current-language llms',
      responseType: 'text/plain',
      purpose: 'Single-file generated guide; same source as the full guide below.',
    },
  ],
  generatedTitle: 'Full generated guide',
  generatedBody:
    'The content below comes from the same generation source as the current-language llms artifact. When expanded, the full guide renders in the normal page flow without an internal scrolling panel; it is still directly readable static content, not a second hand-written guide.',
  generatedSummary: 'Full generated guide content',
  rawLinkLabel: 'Open the raw llms artifact',
  nextTitle: 'Next steps',
  next: [
    { href: '/guides/installation/', title: 'Installation', body: 'Install the single package and import styles in order.' },
    { href: '/guides/data-grid/', title: 'DataGrid guide', body: 'Review real examples and limits of the beta subpath.' },
    { href: '/components/', title: 'All components', body: 'Continue from the public component pages.' },
    { href: '/guides/theming/', title: 'Theming', body: 'Check semantic tokens and theme scopes.' },
  ],
}

const dataGridZh: DataGridGuideCopy = {
  lede: 'DataGrid 是同一发布包内的 beta 子路径，不是增强版 Table；它用固定行高、稳定行标识和虚拟化处理大量行。',
  overviewTitle: '先判断该不该用 DataGrid',
  overviewBody:
    'DataGrid 来自 @xunserver/xui/data-grid，与 Core 组件同包、同版本发布，但保持 beta。它拥有自己的滚动视口，用固定 rowHeight 和虚拟化渲染大量行；每一行必须用稳定的 getRowId 作为行标识。省略的状态键保持非受控，实时单元格的数据源由应用自管。',
  tableNote:
    'Core Table 仍然是不做虚拟化的语义化 HTML 表格，适合普通文档型数据。需要排序、选择、列调整或在受限高度内浏览大量行时，再考虑 DataGrid。',
  factsPackage: '子路径包',
  factsStability: '稳定性',
  factsGeometry: '固定行高',
  factsGeometryValue: '默认 32 px；表头高度来自 CSS，密度不改变行高',
  comparisonTitle: 'Table 与 DataGrid',
  comparisonAspect: '维度',
  comparisonTable: 'Core Table',
  comparisonGrid: 'DataGrid（beta）',
  comparisonRows: [
    {
      aspect: '定位',
      table: '语义化 HTML 表格，用于中小型文档数据。',
      grid: '大数据集的虚拟化网格，拥有自己的滚动视口。',
    },
    {
      aspect: '行高',
      table: '由内容自然撑开。',
      grid: '固定 rowHeight（默认 32 px），不提供动态行高。',
    },
    {
      aspect: '行标识',
      table: '由 DOM 行顺序表达。',
      grid: '必须提供稳定 getRowId；重复 id 会抛错。',
    },
    {
      aspect: '状态',
      table: '使用原生表格语义，无需网格状态。',
      grid: '部分受控：只接管传入的 state 键，其余保持非受控。',
    },
    {
      aspect: '实时数据',
      table: '由页面正常渲染。',
      grid: '实时单元格从应用自管的 store 读取；XUI 不拥有数据源。',
    },
  ],
  examplesTitle: '五个真实示例',
  examplesBody:
    '下面直接运行公开示例模块，覆盖基础网格、列定义、部分受控状态、实时单元格与手动排序。每个示例都可以查看源码和重置；预览中的文本属于示例本身。',
  capabilitiesTitle: '公开能力',
  capabilities: [
    {
      title: '虚拟化与自有视口',
      body: 'DataGrid 在受限高度内虚拟化行，并管理自己的滚动；不要再套一层滚动容器。',
    },
    {
      title: '稳定行标识',
      body: 'getRowId 是唯一行标识，重复值会抛错。排序或实时更新时不要用数组下标代替。',
    },
    {
      title: '列与排序',
      body: '列通过 DataGridColumn 定义，支持宽度、对齐、可排序与自定义单元格；手动排序示例展示由应用接管排序状态。',
    },
    {
      title: '部分受控状态',
      body: '只传入需要控制的状态键；onStateChange 报告完整的规范化状态，便于应用保存或恢复。',
    },
    {
      title: '应用自管实时数据',
      body: '实时单元格读取应用提供的、兼容 useSyncExternalStore 的 store；XUI 不建立连接、不轮询，也不拥有行情或订单数据。',
    },
  ],
  limitsTitle: 'Beta 限制',
  limitsBody:
    '这些限制是当前公开契约的一部分。需要下列能力时，先在应用中组合，或继续使用 Table；不要把未声明的能力当作可用功能。',
  limits: [
    {
      title: '没有内建过滤、分组或编辑',
      body: 'DataGrid 不提供过滤面板、分组行或单元格编辑。应用需要自己维护这些状态与界面。',
    },
    {
      title: '不支持动态行高',
      body: 'rowHeight 固定；内容需要自适应高度时使用 Table，而不是在网格内嵌套展开行。',
    },
    {
      title: '不拥有数据源',
      body: '没有内建请求、轮询或实时连接。数据获取、重连和冲突处理都由应用负责。',
    },
    {
      title: 'Beta 契约可能变化',
      body: 'DataGrid 随同一包发布但保持 beta。升级前固定版本并核对变更记录与真实示例。',
    },
  ],
  playgroundTitle: '继续比较与试用',
  playgroundBody:
    'Playground 提供基础网格和大数据压力场景；模拟交易终端展示组件组合、主题与密度切换，但不连接真实交易或行情服务。',
  playgroundGrid: 'Playground：基础网格',
  playgroundStress: 'Playground：大数据压力',
  terminalLink: '打开模拟交易终端',
  terminalNote: '终端是模拟演示环境，不连接真实交易、订单或行情服务。',
  referenceTitle: '类型、API 与机器入口',
  referenceBody:
    '完整公开类型和属性说明在 DataGrid 组件页；同一事实也可以从原始 Markdown、机器清单和 llms 产物读取。',
  stylesTitle: '样式入口',
  stylesBody:
    'DataGrid 的样式是同包内的可选子路径。按主题、Core、DataGrid、可选 Tailwind 的顺序导入，不需要第二个安装命令。',
  apiLink: 'DataGrid API 与公开类型',
  markdownLink: '当前语言 Markdown',
  manifestLink: 'components.json 清单',
  llmsLink: '当前语言 llms',
  nextTitle: '下一步',
  next: [
    { href: '/components/data-grid/', title: 'DataGrid 组件页', body: '查看完整 API、类型结构与示例。' },
    { href: '/guides/installation/', title: '安装', body: '按顺序引入 DataGrid 的可选样式子路径。' },
    { href: '/guides/ai/', title: 'AI 指南', body: '用真实清单与 Markdown 驱动 Agent。' },
    { href: '/guides/theming/', title: '主题', body: '核对语义令牌与主题作用域。' },
  ],
}

const dataGridEn: DataGridGuideCopy = {
  lede: 'DataGrid is a beta subpath in the same published package, not an advanced Table; it uses fixed row height, stable row identity, and virtualization for large row sets.',
  overviewTitle: 'Decide whether DataGrid is the right tool',
  overviewBody:
    'DataGrid comes from @xunserver/xui/data-grid. It ships in the same package and version as Core components but remains beta. It owns its scroll viewport, renders large row sets with virtualization and a fixed rowHeight, and requires a stable getRowId as row identity for every row. Omitted state keys stay uncontrolled, and realtime cell data is owned by the application.',
  tableNote:
    'Core Table remains the semantic, non-virtualized HTML table for ordinary document-like data. Reach for DataGrid when you need sorting, selection, column adjustment, or large row sets inside a bounded viewport.',
  factsPackage: 'Subpath package',
  factsStability: 'Stability',
  factsGeometry: 'Fixed row height',
  factsGeometryValue: '32 px by default; header height comes from CSS, and density does not change rows',
  comparisonTitle: 'Table vs DataGrid',
  comparisonAspect: 'Aspect',
  comparisonTable: 'Core Table',
  comparisonGrid: 'DataGrid (beta)',
  comparisonRows: [
    {
      aspect: 'Purpose',
      table: 'Semantic HTML table for small and medium document-like data.',
      grid: 'Virtualized grid for large data sets, with its own scroll viewport.',
    },
    {
      aspect: 'Row height',
      table: 'Natural height from the content.',
      grid: 'Fixed rowHeight (32 px by default); dynamic row height is not supported.',
    },
    {
      aspect: 'Row identity',
      table: 'Expressed by DOM row order.',
      grid: 'A stable getRowId is required; duplicate ids throw.',
    },
    {
      aspect: 'State',
      table: 'Native table semantics; no grid state required.',
      grid: 'Partially controlled: only supplied state keys are controlled.',
    },
    {
      aspect: 'Realtime data',
      table: 'Rendered normally by the page.',
      grid: 'Realtime cells read an application-owned store; XUI does not own the data source.',
    },
  ],
  examplesTitle: 'Five real examples',
  examplesBody:
    'These are the public example modules running directly, covering a basic grid, column definitions, partial controlled state, realtime cells, and manual sorting. Each example exposes its source and reset control; preview text belongs to the example itself.',
  capabilitiesTitle: 'Public capabilities',
  capabilities: [
    {
      title: 'Virtualization and an owned viewport',
      body: 'DataGrid virtualizes rows inside a bounded height and manages its own scrolling. Do not wrap it in another scroll container.',
    },
    {
      title: 'Stable row identity',
      body: 'getRowId is the only row identity, and duplicate values throw. Do not replace it with an array index during sorting or realtime updates.',
    },
    {
      title: 'Columns and sorting',
      body: 'DataGridColumn defines width, alignment, sortability, and custom cells. The manual-sorting example shows the application taking over sort state.',
    },
    {
      title: 'Partially controlled state',
      body: 'Pass only the state keys you need to control. onStateChange reports the complete normalized state so the application can persist or restore it.',
    },
    {
      title: 'Application-owned realtime data',
      body: 'Realtime cells read an application-owned store compatible with useSyncExternalStore. XUI opens no connections, performs no polling, and owns no market or order data.',
    },
  ],
  limitsTitle: 'Beta limits',
  limitsBody:
    'These limits are part of the current public contract. Compose the missing behavior in the application or keep using Table; do not assume undeclared capabilities.',
  limits: [
    {
      title: 'No built-in filtering, grouping, or editing',
      body: 'DataGrid provides no filter panel, group rows, or cell editing. The application owns that state and interface.',
    },
    {
      title: 'No dynamic row height',
      body: 'rowHeight is fixed. Use Table when content needs natural height instead of nesting expandable rows in the grid.',
    },
    {
      title: 'No data source ownership',
      body: 'There is no built-in fetching, polling, or realtime connection. Data access, reconnects, and conflict handling stay in the application.',
    },
    {
      title: 'The beta contract can change',
      body: 'DataGrid ships in the same package but remains beta. Pin the version and review the changelog and real examples before upgrading.',
    },
  ],
  playgroundTitle: 'Compare and try it',
  playgroundBody:
    'The Playground provides a basic grid and a large-data stress view. The simulated trading terminal demonstrates composition, theming, and density without connecting to real trading or market-data services.',
  playgroundGrid: 'Playground: basic grid',
  playgroundStress: 'Playground: grid stress',
  terminalLink: 'Open the simulated trading terminal',
  terminalNote: 'The terminal is a simulation; it does not connect to real trading, order, or market-data services.',
  referenceTitle: 'Types, API, and machine entry points',
  referenceBody:
    'The DataGrid component page carries the full public types and props. The same facts are available from the raw Markdown, the machine manifest, and the llms artifact.',
  stylesTitle: 'Style entry points',
  stylesBody:
    'DataGrid styles are an optional subpath in the same package. Import the theme, Core styles, DataGrid styles, and the optional Tailwind bridge in that order; no second install command is needed.',
  apiLink: 'DataGrid API and public types',
  markdownLink: 'Current-language Markdown',
  manifestLink: 'components.json manifest',
  llmsLink: 'Current-language llms',
  nextTitle: 'Next steps',
  next: [
    { href: '/components/data-grid/', title: 'DataGrid component page', body: 'Review the full API, type shapes, and examples.' },
    { href: '/guides/installation/', title: 'Installation', body: 'Import the optional DataGrid style subpath in order.' },
    { href: '/guides/ai/', title: 'AI guide', body: 'Drive an agent from the real manifest and Markdown.' },
    { href: '/guides/theming/', title: 'Theming', body: 'Check semantic tokens and theme scopes.' },
  ],
}

export const aiDataGridGuideCopy: Record<Lang, { ai: AiGuideCopy; dataGrid: DataGridGuideCopy }> =
  {
    zh: { ai: aiZh, dataGrid: dataGridZh },
    en: { ai: aiEn, dataGrid: dataGridEn },
  }
