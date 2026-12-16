import type { Lang } from '../../router'

export interface GuideLink {
  href: string
  title: string
  body: string
}

export interface InstallationCopy {
  lede: string
  installTitle: string
  installBody: string
  packageBody: string
  requiredLabel: string
  optionalLabel: string
  versionLabels: {
    repository: string
    npmLatest: string
    publishStatus: string
    releaseStage: string
    verifiedAt: string
  }
  publishedText: string
  notPublishedText: string
  versionNote: (repository: string, npmLatest: string, command: string, verifiedAt: string) => string
  installCodeLabel: string
  optionalTitle: string
  orderTitle: string
  orderBody: string
  orderCodeLabel: string
  dataGridNote: string
  tailwindNote: string
  frameworkTitle: string
  frameworkNotes: string[]
  setupTitle: string
  setupBody: string
  setupValuesNote: string
  firstTitle: string
  firstBody: string
  previewTitle: string
  previewBody: string
  nextTitle: string
  next: GuideLink[]
}

export interface ThemingCopy {
  lede: string
  themesTitle: string
  themesBody: string
  darkLabel: string
  lightLabel: string
  samplePrimary: string
  sampleSecondary: string
  sampleField: string
  sampleValue: string
  sampleVenue: string
  sampleCheck: string
  sampleSwitch: string
  sampleSelect: string
  densityTitle: string
  densityBody: string
  compact: string
  standard: string
  comfortable: string
  defaultDensityNote: string
  defaultDensityTag: string
  measuredLabel: string
  sizeDensityNote: string
  tokensTitle: string
  tokensBody: string
  tokenCount: (count: number) => string
  tokenGroups: Record<string, string>
  contrastTitle: string
  contrastBody: string
  contrastMinLabel: string
  contrastPairs: Record<string, string>
  copyToken: string
  tokenCopyFailed: string
  tokenCopyAria: (name: string) => string
  customThemeTitle: string
  customThemeBody: string
  customThemeSnippetLabel: string
  customThemeBaselineLabel: string
  customThemeLocalLabel: string
  customThemeTag: string
  inheritedScope: string
  companyThemeNote: string
  companyThemeLinkLabel: string
  tailwindTitle: string
  tailwindBody: string
  tailwindSnippetLabel: string
  nextTitle: string
  next: GuideLink[]
}

export const guideCopy: Record<
  Lang,
  { installation: InstallationCopy; theming: ThemingCopy }
> = {
  zh: {
    installation: {
      lede: '从核对版本与包名到渲染第一个控件，按顺序接入单包 @xunserver/xui。',
      installTitle: '版本、包名与安装',
      installBody:
        'XUI 只发布一个包 @xunserver/xui：Core 组件、主题、Tailwind 桥和 DataGrid beta 子路径都在同一个 tarball 中。安装一次，再按需导入子路径。',
      packageBody: 'Core 组件、预编译 CSS、语义主题、Tailwind 桥与 DataGrid beta 子路径。',
      requiredLabel: '必需',
      optionalLabel: '可选',
      versionLabels: {
        repository: '仓库版本',
        npmLatest: 'npm 最新版本',
        publishStatus: 'npm 发布状态',
        releaseStage: '发布阶段',
        verifiedAt: '核对时间',
      },
      publishedText: '已发布到 npm',
      notPublishedText: '尚未发布到 npm',
      versionNote: (repository, npmLatest, command, verifiedAt) =>
        `仓库版本 ${repository} 与 npm 实际版本分列显示。${
          repository === npmLatest
            ? '仓库版本与 npm 最新版本一致。'
            : `仓库版本 ${repository} 尚未发布到 npm；当前安装会得到 npm 上的 ${npmLatest}，页面不会把仓库版本写成已发布版本。`
        } 发布状态核对命令：${command}（${verifiedAt}）。`,
      installCodeLabel: '安装命令',
      optionalTitle: '可选配置与框架注意点',
      orderTitle: '按顺序引入样式',
      orderBody:
        '安装一次后，按下面顺序导入主题与组件 CSS。XUI 的层顺序确保工具类仍可覆盖组件默认值；DataGrid 与 Tailwind 是同包内的可选子路径，按需追加。',
      orderCodeLabel: '样式引入顺序',
      dataGridNote: 'DataGrid 仍随同一包发布（beta 子路径），无需额外安装命令；仅在需要时追加样式导入。',
      tailwindNote:
        'Tailwind 桥是可选项：使用 Tailwind 时最后引入；不使用 Tailwind 时完整功能与样式仍然可用，Core 运行时不依赖 Tailwind，也不需要额外安装命令。',
      frameworkTitle: '框架与边界注意事项',
      frameworkNotes: [
        '所有组件都从 @xunserver/xui 具名导入；也可以按子路径导入具名部件，例如 @xunserver/xui/button 或 @xunserver/xui/data-grid。',
        '复合命名空间在服务端安全：可以从包根导入命名空间，或从子路径导入具名部件；不要为了打包问题随意添加 client 指令。',
        '只有自身持有浏览器状态的组件才需要 client boundary；数据展示组件可以在服务端渲染。',
        'Tailwind 是可选桥接层，Core 不依赖 Tailwind；DataGrid 是同一包内的 beta 子路径，不是增强版 Table。',
      ],
      setupTitle: '设置主题与密度',
      setupBody:
        '在 <html> 或任意作用域容器上设置 data-x-theme 与 data-x-density。样式入口导入 trading-dark.css 或 trading-light.css；没有主题属性时默认 trading-dark。密度只改变控件高度，不改变 API。',
      setupValuesNote:
        '主题属性接受 trading-dark、trading-light 或应用自定义主题；密度接受 compact、default 或 comfortable。',
      firstTitle: '使用第一个组件',
      firstBody:
        '所有组件都从 @xunserver/xui 具名导入。只有自身持有浏览器状态的组件需要 client boundary；数据展示组件可以在服务端渲染。',
      previewTitle: '同一组控件，两种官方主题',
      previewBody:
        '下面的控件直接使用发布样式，并排声明各自的主题作用域，可直接对比同一表单的层级与状态。',
      nextTitle: '下一步',
      next: [
        { href: '/guides/theming/', title: '主题', body: '查看官方主题、密度与语义令牌。' },
        { href: '/guides/ai/', title: 'AI 指南', body: '读取 llms.txt 与机器可读清单。' },
        { href: '/guides/data-grid/', title: 'DataGrid 指南', body: '了解 beta 子路径、行标识与实时数据。' },
        { href: '/components/', title: '全部组件', body: '浏览 Core 组件与 DataGrid 详情。' },
      ],
    },
    theming: {
      lede: '官方主题只暴露语义令牌；组件不读取调色板引用，也不内置交易业务语义。',
      themesTitle: '两套官方主题',
      themesBody:
        'trading-dark 是没有主题属性时的默认值，trading-light 是配套的浅色版本。下面两张卡片声明各自的 data-x-theme 作用域，用同一个真实表单和相同内容并排对比；作用域只影响卡片内部，不改变页面其他部分。',
      darkLabel: '默认深色',
      lightLabel: '浅色配套',
      samplePrimary: '保存更改',
      sampleSecondary: '取消',
      sampleField: '标的代码',
      sampleValue: 'AAPL',
      sampleVenue: '交易场所',
      sampleCheck: '启用价格提醒',
      sampleSwitch: '实时更新',
      sampleSelect: 'NASDAQ',
      densityTitle: '密度',
      densityBody:
        'data-x-density 接受 compact、default 或 comfortable。密度通过 --x-control-height-* 令牌改变控件高度；字号、边框和语义状态保持不变。',
      compact: '紧凑',
      standard: '默认',
      comfortable: '宽松',
      defaultDensityNote: '默认密度为 default；下面三组使用同一组控件状态，仅改变密度作用域。',
      defaultDensityTag: '默认',
      measuredLabel: '实测高度',
      sizeDensityNote:
        'size 与 density 的区别：size（xs / sm / md / lg）选择同一密度下的控件尺寸档位；density（compact / default / comfortable）缩放该档位的实际高度，不改变 API、字号、边框或语义状态。',
      tokensTitle: '语义令牌',
      tokensBody:
        '主题契约是生成清单中的这些语义自定义属性。像 --x-gray-900 这样的引用令牌与间距、动效变量是内部输入；应用替换主题时只需要覆盖语义层。颜色 token 展示真实色样与明暗值，圆角、阴影等非颜色 token 只展示可读的值与实例，不渲染成色样。',
      tokenCount: (count) => `${count} 个语义令牌`,
      tokenGroups: {
        surface: '表面',
        text: '文字',
        border: '边界',
        status: '状态与焦点',
        radius: '圆角',
        shadow: '阴影',
        trading: '交易领域（可选）',
        other: '其他',
      },
      contrastTitle: '对比度说明',
      contrastBody:
        '以下比例由生成清单中的真实明暗 token 值计算：正文文字目标 ≥ 4.5:1，焦点环等非文本目标 ≥ 3:1。',
      contrastMinLabel: '最低',
      contrastPairs: {
        'foreground-background': '正文 / 背景',
        'muted-surface': '次要文字 / 表面',
        'primary-button': '主按钮文字 / 主色',
        'focus-background': '焦点环 / 背景',
      },
      copyToken: '复制',
      tokenCopyFailed: '无法访问剪贴板，请手动选择 token 名称或值复制。',
      tokenCopyAria: (name) => `复制 ${name} 的明暗声明`,
      customThemeTitle: '自定义主题（局部作用域）',
      customThemeBody:
        '自定义主题只需要在应用样式表中覆盖语义令牌，并把它放在局部作用域上；不需要修改 Core 源码，也不需要新的运行时。下面的示例通过 data-x-theme 与一组覆盖令牌只影响卡片内部。',
      customThemeSnippetLabel: 'CSS-only 自定义主题',
      customThemeBaselineLabel: '当前页面主题',
      customThemeLocalLabel: '局部自定义主题',
      customThemeTag: '示例（非官方）',
      inheritedScope: '继承页面作用域',
      companyThemeNote:
        '公司主题的可替换性：终端演示中的 company 皮肤是一个完整的独立自定义主题样本，可替换 token 而不改 Core 源码。',
      companyThemeLinkLabel: '在在线演示中查看 company 皮肤',
      tailwindTitle: 'Tailwind 与无 Tailwind 用法',
      tailwindBody:
        '@xunserver/xui/tailwind 把语义令牌映射到 Tailwind 工具类。它是可选的：不安装、不引入 Tailwind 桥也能使用完整的发布样式；Core 运行时不依赖 Tailwind，引入时放在样式末尾即可。',
      tailwindSnippetLabel: '可选 Tailwind 桥',
      nextTitle: '下一步',
      next: [
        { href: '/guides/installation/', title: '安装', body: '按顺序引入主题与组件 CSS。' },
        { href: '/components/field/', title: '表单域', body: '把标签、描述和错误信息接入控件。' },
        { href: '/components/toggle-group/', title: '切换按钮组', body: '查看按下状态在两种主题下的表现。' },
        { href: '/guides/data-grid/', title: 'DataGrid 指南', body: '了解 beta 子路径与实时数据。' },
      ],
    },
  },
  en: {
    installation: {
      lede: 'Go from version and package checks to the first rendered control with the single @xunserver/xui package.',
      installTitle: 'Version, package, and install',
      installBody:
        'XUI publishes one package, @xunserver/xui: Core components, the theme, the Tailwind bridge, and the DataGrid beta subpath all ship in the same tarball. Install once and import the subpaths you use.',
      packageBody:
        'Core components, precompiled CSS, semantic themes, the Tailwind bridge, and the DataGrid beta subpath.',
      requiredLabel: 'Required',
      optionalLabel: 'Optional',
      versionLabels: {
        repository: 'Repository version',
        npmLatest: 'npm latest',
        publishStatus: 'npm publish status',
        releaseStage: 'Release stage',
        verifiedAt: 'Verified at',
      },
      publishedText: 'Published to npm',
      notPublishedText: 'Not published to npm',
      versionNote: (repository, npmLatest, command, verifiedAt) =>
        `The repository version ${repository} and the actual npm version are listed separately. ${
          repository === npmLatest
            ? 'The repository version matches npm latest.'
            : `Repository version ${repository} is not published to npm; installing today resolves to ${npmLatest} on npm, so this page never presents the repository version as released.`
        } Publish-status check command: ${command} (${verifiedAt}).`,
      installCodeLabel: 'Install command',
      optionalTitle: 'Optional setup and framework notes',
      orderTitle: 'Import styles in order',
      orderBody:
        'After one install, import the theme tokens and component CSS in the order below. The XUI layer order keeps utilities able to override component defaults. DataGrid and Tailwind are optional subpaths in the same package; add their imports when needed.',
      orderCodeLabel: 'Style import order',
      dataGridNote:
        'DataGrid still ships in the same package as a beta subpath; no extra install command is required. Append the style import only when needed.',
      tailwindNote:
        'The Tailwind bridge is optional: import it last when using Tailwind. Without Tailwind, the full components and styles still work; Core has no Tailwind runtime requirement and needs no separate install command.',
      frameworkTitle: 'Framework and boundary notes',
      frameworkNotes: [
        'Import components as named exports from @xunserver/xui, or import named parts from subpaths such as @xunserver/xui/button or @xunserver/xui/data-grid.',
        'Compound namespaces are server-safe: import the namespace from the package root or a named part from its subpath. Do not add a client directive to repair packaging.',
        'Only components that own browser state need a client boundary; display components can render on the server.',
        'Tailwind is an optional bridge and Core does not require it; DataGrid is the beta subpath in the same package, not an advanced Table.',
      ],
      setupTitle: 'Set theme and density',
      setupBody:
        'Apply data-x-theme and data-x-density on <html> or any scoped container. Import trading-dark.css or trading-light.css; trading-dark is the default when no theme attribute is present. Density changes control heights, never the API.',
      setupValuesNote:
        'The theme attribute accepts trading-dark, trading-light, or an application theme; density accepts compact, default, or comfortable.',
      firstTitle: 'Use the first component',
      firstBody:
        'Every component is a named import from @xunserver/xui. Only components that own browser state need a client boundary; display components can render on the server.',
      previewTitle: 'One control set, two official themes',
      previewBody:
        'The controls below use the published styles with side-by-side theme scopes so the same form can be compared directly.',
      nextTitle: 'Next steps',
      next: [
        { href: '/guides/theming/', title: 'Theming', body: 'Review official themes, density, and semantic tokens.' },
        { href: '/guides/ai/', title: 'AI guide', body: 'Read llms-en.txt and the machine-readable manifest.' },
        { href: '/guides/data-grid/', title: 'DataGrid guide', body: 'Learn the beta subpath, row identity, and realtime data.' },
        { href: '/components/', title: 'All components', body: 'Browse Core components and DataGrid details.' },
      ],
    },
    theming: {
      lede: 'Official themes expose semantic tokens only; components never read palette references or embed trading business semantics.',
      themesTitle: 'Two official themes',
      themesBody:
        'trading-dark is the default when no theme attribute is present, and trading-light is its light companion. Each card below declares its own data-x-theme scope and shows the same real form with identical content side by side; the scope affects only the card.',
      darkLabel: 'Default dark',
      lightLabel: 'Light companion',
      samplePrimary: 'Save changes',
      sampleSecondary: 'Cancel',
      sampleField: 'Symbol',
      sampleValue: 'AAPL',
      sampleVenue: 'Venue',
      sampleCheck: 'Enable price alerts',
      sampleSwitch: 'Live updates',
      sampleSelect: 'NASDAQ',
      densityTitle: 'Density',
      densityBody:
        'data-x-density accepts compact, default, or comfortable. Density changes control heights through the --x-control-height-* tokens; type size, borders, and semantic states stay the same.',
      compact: 'Compact',
      standard: 'Default',
      comfortable: 'Comfortable',
      defaultDensityNote:
        'The default density is default; the three samples below use identical control states and only change the density scope.',
      defaultDensityTag: 'Default',
      measuredLabel: 'measured height',
      sizeDensityNote:
        'size vs density: size (xs / sm / md / lg) picks the control size tier within a density; density (compact / default / comfortable) scales that tier’s actual height without changing the API, type size, borders, or semantic states.',
      tokensTitle: 'Semantic tokens',
      tokensBody:
        'The theme contract is these semantic custom properties from the generated manifest. Reference tokens such as --x-gray-900 and shared spacing or motion variables are internal inputs; replacing a theme only means overriding the semantic layer. Color tokens show real swatches and values; non-color tokens such as radius and shadow show readable values and examples, never color swatches.',
      tokenCount: (count) => `${count} semantic tokens`,
      tokenGroups: {
        surface: 'Surfaces',
        text: 'Text',
        border: 'Borders',
        status: 'Status and focus',
        radius: 'Radius',
        shadow: 'Shadow',
        trading: 'Trading domain (optional)',
        other: 'Other',
      },
      contrastTitle: 'Contrast notes',
      contrastBody:
        'These ratios are computed from the real dark and light token values in the generated manifest: body text targets at least 4.5:1, and non-text targets such as the focus ring target at least 3:1.',
      contrastMinLabel: 'Min',
      contrastPairs: {
        'foreground-background': 'Text / background',
        'muted-surface': 'Muted text / surface',
        'primary-button': 'Primary label / primary',
        'focus-background': 'Focus ring / background',
      },
      copyToken: 'Copy',
      tokenCopyFailed: 'Clipboard access was denied. Select the token name or value and copy it manually.',
      tokenCopyAria: (name) => `Copy dark and light declarations for ${name}`,
      customThemeTitle: 'Custom theme (local scope)',
      customThemeBody:
        'A custom theme only needs semantic token overrides in your application stylesheet, scoped to a container. It does not require changing Core source or adding a runtime. The example below uses data-x-theme and a set of overrides scoped to the card only.',
      customThemeSnippetLabel: 'CSS-only custom theme',
      customThemeBaselineLabel: 'Current page theme',
      customThemeLocalLabel: 'Local custom theme',
      customThemeTag: 'Example (unofficial)',
      inheritedScope: 'Inherits page scope',
      companyThemeNote:
        'Company theme replaceability: the company skin in the live demo is a complete independent custom-theme sample that replaces tokens without changing Core source.',
      companyThemeLinkLabel: 'View the company skin in the live demo',
      tailwindTitle: 'Tailwind and no-Tailwind usage',
      tailwindBody:
        '@xunserver/xui/tailwind maps semantic tokens to Tailwind utilities. It is optional: the complete published styles work without installing or importing the bridge; Core has no Tailwind runtime requirement, and when used the import goes last in the style list.',
      tailwindSnippetLabel: 'Optional Tailwind bridge',
      nextTitle: 'Next steps',
      next: [
        { href: '/guides/installation/', title: 'Installation', body: 'Import theme and component CSS in order.' },
        { href: '/components/field/', title: 'Field', body: 'Wire labels, descriptions, and errors to a control.' },
        { href: '/components/toggle-group/', title: 'ToggleGroup', body: 'See pressed states in both official themes.' },
        { href: '/guides/data-grid/', title: 'DataGrid guide', body: 'Learn the beta subpath and realtime data.' },
      ],
    },
  },
}
