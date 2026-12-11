import { Button, Checkbox, Input, NativeSelect, Switch } from '@xunserver/xui'
import { rewriteMarkdownLinks, siteHref } from '../base'
import type { GuideSlug, Lang } from '../router'
import { llms, llmsEn, manifest } from '../docs'
import { CodeBlock } from '../components/CodeBlock'
import { Markdown } from '../components/Markdown'
import { ui } from '../i18n'

interface PackageCard {
  name: string
  version: string
  required: boolean
  body: string
}

interface GuideLink {
  href: string
  title: string
  body: string
}

interface InstallationCopy {
  lede: string
  installTitle: string
  installBody: string
  packages: PackageCard[]
  installCode: string
  orderTitle: string
  orderBody: string
  orderCode: string
  optionalTitle: string
  optionalBody: string
  dataGridLabel: string
  dataGridInstallCode: string
  dataGridStyleCode: string
  tailwindLabel: string
  tailwindInstallCode: string
  tailwindStyleCode: string
  setupTitle: string
  setupBody: string
  setupCode: string
  previewTitle: string
  previewBody: string
  sampleField: string
  sampleValue: string
  sampleOption: string
  firstTitle: string
  firstBody: string
  firstCode: string
  nextTitle: string
  next: GuideLink[]
}

interface ThemingCopy {
  lede: string
  themesTitle: string
  themesBody: string
  darkLabel: string
  lightLabel: string
  samplePrimary: string
  sampleSecondary: string
  sampleField: string
  sampleValue: string
  sampleCheck: string
  sampleSwitch: string
  sampleSelect: string
  densityTitle: string
  densityBody: string
  compact: string
  standard: string
  comfortable: string
  tokensTitle: string
  tokensBody: string
  tokenGroups: Record<string, string>
  tailwindTitle: string
  tailwindBody: string
  nextTitle: string
  next: GuideLink[]
}

const installationCode = 'pnpm add @xunserver/xui @xunserver/xui/theme.css'

const orderCode = (lang: Lang) => `@import "@xunserver/xui/theme/trading-dark.css"; /* ${
  lang === 'zh' ? '或 trading-light.css' : 'or trading-light.css'
} */
@import "@xunserver/xui/styles.css";`

const dataGridInstallCode = 'pnpm add @xunserver/xui/data-grid'
const dataGridStyleCode = '@import "@xunserver/xui/data-grid/styles.css";'
const tailwindInstallCode = 'pnpm add @xunserver/xui/tailwind'
const tailwindStyleCode = '@import "@xunserver/xui/tailwind";'

const setupCode = `<html data-xui-theme="trading-dark" data-xui-density="compact">`

const firstCode = (lang: Lang) => `import { Button } from '@xunserver/xui'

export function SaveButton() {
  return <Button variant="primary">${lang === 'zh' ? '保存更改' : 'Save changes'}</Button>
}`

const copy: Record<Lang, { installation: InstallationCopy; theming: ThemingCopy }> = {
  zh: {
    installation: {
      lede: '从安装依赖到渲染第一个控件，四步接入 XUI 的发布包。',
      installTitle: '安装依赖',
      installBody:
        'Core 组件与主题是两个包。DataGrid 是独立的 beta 子系统，Tailwind 桥接层完全可选；按需安装，不要一次引入全部。',
      packages: [
        {
          name: '@xunserver/xui',
          version: manifest.core.version,
          required: true,
          body: 'Core 组件、预编译 CSS 与具名子路径导入。',
        },
        {
          name: '@xunserver/xui/theme.css',
          version: manifest.core.version,
          required: true,
          body: '语义令牌、trading-dark 与 trading-light。',
        },
        {
          name: '@xunserver/xui/data-grid',
          version: `${manifest.dataGrid.version} beta`,
          required: false,
          body: '虚拟化数据网格，不是增强版 Table。',
        },
        {
          name: '@xunserver/xui/tailwind',
          version: 'optional',
          required: false,
          body: '把语义令牌映射到 Tailwind v4 工具类。',
        },
      ],
      installCode: installationCode,
      orderTitle: '按顺序引入样式',
      orderBody:
        '只安装 Core 时，复制下面两行即可构建：先加载主题令牌，再加载组件 CSS。XUI 的层顺序会保证工具类仍可覆盖组件默认值。DataGrid 和 Tailwind 是可选包，按需追加下方对应命令。',
      orderCode: orderCode('zh'),
      optionalTitle: '可选包',
      optionalBody: '只有需要 DataGrid 或 Tailwind 时才追加对应的安装命令和导入；只装 Core 的项目不要复制它们。',
      dataGridLabel: 'DataGrid（beta）',
      dataGridInstallCode,
      dataGridStyleCode,
      tailwindLabel: 'Tailwind（可选）',
      tailwindInstallCode,
      tailwindStyleCode,
      setupTitle: '设置主题与密度',
      setupBody:
        '在 <html> 或任意作用域容器上设置 data-xui-theme 与 data-xui-density。样式入口导入 trading-dark.css 或 trading-light.css；没有主题属性时默认 trading-dark。密度只改变控件高度，不改变 API。',
      setupCode,
      previewTitle: '同一组控件，两种官方主题',
      previewBody: '下面的控件直接使用发布样式，可以切换文档站主题查看页面外壳的变化。',
      sampleField: '名义金额',
      sampleValue: '2500',
      sampleOption: 'NASDAQ',
      firstTitle: '使用第一个组件',
      firstBody:
        '所有组件都从 @xunserver/xui 具名导入。只有自身持有浏览器状态的组件需要 client boundary；数据展示组件可以在服务端渲染。',
      firstCode: firstCode('zh'),
      nextTitle: '下一步',
      next: [
        { href: '/guides/theming/', title: '主题', body: '查看官方主题、密度和语义令牌。' },
        { href: '/components/', title: '全部组件', body: '浏览 48 个 Core 组件和 DataGrid。' },
        { href: '/guides/ai/', title: 'AI 指南', body: '读取 llms.txt 与机器可读清单。' },
      ],
    },
    theming: {
      lede: '官方主题只暴露语义令牌；组件不读取调色板引用，也不内置交易业务语义。',
      themesTitle: '两套官方主题',
      themesBody:
        'trading-dark 是没有主题属性时的默认值，trading-light 是配套的浅色版本。下面的预览卡片各自声明主题属性，因此可以并排比较同一组表单控件的层级、边框和状态。',
      darkLabel: '默认深色',
      lightLabel: '浅色配套',
      samplePrimary: '保存更改',
      sampleSecondary: '取消',
      sampleField: '标的代码',
      sampleValue: 'AAPL',
      sampleCheck: '启用价格提醒',
      sampleSwitch: '实时更新',
      sampleSelect: 'NASDAQ',
      densityTitle: '密度',
      densityBody:
        'data-xui-density 接受 compact、default 或 comfortable。密度通过 --xui-control-height-* 令牌改变控件高度；字号、边框和语义状态保持不变。',
      compact: '紧凑',
      standard: '默认',
      comfortable: '宽松',
      tokensTitle: '语义令牌',
      tokensBody:
        '主题契约是这些语义自定义属性。像 --xui-gray-900 这样的引用令牌是内部输入；应用替换主题时只需要覆盖语义层。',
      tokenGroups: {
        surface: '表面与文字',
        status: '状态与焦点',
        elevation: '圆角与阴影',
        trading: '交易领域（可选）',
      },
      tailwindTitle: 'Tailwind',
      tailwindBody:
        '@xunserver/xui/tailwind 把语义令牌映射到 Tailwind 工具类。它是可选的，Core 运行时不依赖 Tailwind；不安装桥接层也能使用完整的发布样式。',
      nextTitle: '下一步',
      next: [
        { href: '/guides/installation/', title: '安装', body: '按顺序引入主题与组件 CSS。' },
        { href: '/components/field/', title: '表单域', body: '把标签、描述和错误信息接入控件。' },
        { href: '/components/toggle-group/', title: '切换按钮组', body: '查看按下状态在两种主题下的表现。' },
      ],
    },
  },
  en: {
    installation: {
      lede: 'Go from dependencies to the first control in four steps with the published XUI packages.',
      installTitle: 'Install dependencies',
      installBody:
        'Core components and themes are separate packages. DataGrid is an independent beta subsystem and the Tailwind bridge is fully optional; install only what you need.',
      packages: [
        {
          name: '@xunserver/xui',
          version: manifest.core.version,
          required: true,
          body: 'Core components, precompiled CSS, and named subpath imports.',
        },
        {
          name: '@xunserver/xui/theme.css',
          version: manifest.core.version,
          required: true,
          body: 'Semantic tokens, trading-dark, and trading-light.',
        },
        {
          name: '@xunserver/xui/data-grid',
          version: `${manifest.dataGrid.version} beta`,
          required: false,
          body: 'A virtualized grid, not an advanced Table.',
        },
        {
          name: '@xunserver/xui/tailwind',
          version: 'optional',
          required: false,
          body: 'Maps semantic tokens to Tailwind v4 utilities.',
        },
      ],
      installCode: installationCode,
      orderTitle: 'Import styles in order',
      orderBody:
        'With only Core installed, copy the two lines below: theme tokens first, then component CSS. The XUI layer order keeps utilities able to override component defaults. DataGrid and Tailwind are optional; append their commands below only when you use them.',
      orderCode: orderCode('en'),
      optionalTitle: 'Optional packages',
      optionalBody:
        'Append these commands and imports only when you use DataGrid or Tailwind. Do not copy them into a Core-only project.',
      dataGridLabel: 'DataGrid (beta)',
      dataGridInstallCode,
      dataGridStyleCode,
      tailwindLabel: 'Tailwind (optional)',
      tailwindInstallCode,
      tailwindStyleCode,
      setupTitle: 'Set theme and density',
      setupBody:
        'Apply data-xui-theme and data-xui-density on <html> or any scoped container. Import trading-dark.css or trading-light.css; trading-dark is the default when no theme attribute is present. Density changes control heights, never the API.',
      setupCode,
      previewTitle: 'One control set, two official themes',
      previewBody:
        'The controls below use the published styles. Toggle the documentation theme to see the page chrome change around them.',
      sampleField: 'Notional',
      sampleValue: '2500',
      sampleOption: 'NASDAQ',
      firstTitle: 'Use the first component',
      firstBody:
        'Every component is a named import from @xunserver/xui. Only components that own browser state need a client boundary; display components can render on the server.',
      firstCode: firstCode('en'),
      nextTitle: 'Next steps',
      next: [
        { href: '/en/guides/theming/', title: 'Theming', body: 'Review official themes, density, and semantic tokens.' },
        { href: '/en/components/', title: 'All components', body: 'Browse 48 Core components and DataGrid.' },
        { href: '/en/guides/ai/', title: 'AI guide', body: 'Read llms-en.txt and the machine-readable manifest.' },
      ],
    },
    theming: {
      lede: 'Official themes expose semantic tokens only; components never read palette references or embed trading business semantics.',
      themesTitle: 'Two official themes',
      themesBody:
        'trading-dark is the default when no theme attribute is present, and trading-light is its light companion. Each preview card declares its own theme attribute, so the same form controls can be compared side by side.',
      darkLabel: 'Default dark',
      lightLabel: 'Light companion',
      samplePrimary: 'Save changes',
      sampleSecondary: 'Cancel',
      sampleField: 'Symbol',
      sampleValue: 'AAPL',
      sampleCheck: 'Enable price alerts',
      sampleSwitch: 'Live updates',
      sampleSelect: 'NASDAQ',
      densityTitle: 'Density',
      densityBody:
        'data-xui-density accepts compact, default, or comfortable. Density changes control heights through the --xui-control-height-* tokens; type size, borders, and semantic states stay the same.',
      compact: 'Compact',
      standard: 'Default',
      comfortable: 'Comfortable',
      tokensTitle: 'Semantic tokens',
      tokensBody:
        'The theme contract is these semantic custom properties. Reference tokens such as --xui-gray-900 are internal inputs; replacing a theme only means overriding the semantic layer.',
      tokenGroups: {
        surface: 'Surface and text',
        status: 'Status and focus',
        elevation: 'Radius and shadow',
        trading: 'Trading domain (optional)',
      },
      tailwindTitle: 'Tailwind',
      tailwindBody:
        '@xunserver/xui/tailwind maps semantic tokens to Tailwind utilities. It is optional; Core does not require Tailwind at runtime, and the published styles work without the bridge.',
      nextTitle: 'Next steps',
      next: [
        { href: '/en/guides/installation/', title: 'Installation', body: 'Import theme and component CSS in order.' },
        { href: '/en/components/field/', title: 'Field', body: 'Wire labels, descriptions, and errors to a control.' },
        { href: '/en/components/toggle-group/', title: 'ToggleGroup', body: 'See pressed states in both official themes.' },
      ],
    },
  },
}

const TOKEN_GROUPS = [
  {
    key: 'surface',
    names: [
      '--xui-background',
      '--xui-surface',
      '--xui-surface-raised',
      '--xui-surface-sunken',
      '--xui-muted',
      '--xui-foreground',
      '--xui-muted-foreground',
      '--xui-border',
      '--xui-border-strong',
    ],
  },
  {
    key: 'status',
    names: [
      '--xui-primary',
      '--xui-primary-foreground',
      '--xui-focus-ring',
      '--xui-info',
      '--xui-success',
      '--xui-warning',
      '--xui-danger',
    ],
  },
  {
    key: 'elevation',
    names: [
      '--xui-shadow-floating',
      '--xui-shadow-modal',
      '--xui-radius-control',
      '--xui-radius-surface',
      '--xui-radius-overlay',
    ],
  },
  {
    key: 'trading',
    names: [
      '--xui-market-up',
      '--xui-market-down',
      '--xui-profit',
      '--xui-loss',
      '--xui-buy',
      '--xui-sell',
      '--xui-bid',
      '--xui-ask',
    ],
  },
] as const

function isColor(value: string | undefined): boolean {
  return value !== undefined && /^(#|rgb|hsl|color\()/.test(value)
}

function ThemePreview({
  theme,
  lang,
}: {
  theme: 'trading-dark' | 'trading-light'
  lang: Lang
}) {
  const theming = copy[lang].theming
  return (
    <article className="docs-theme-card" data-xui-theme={theme} data-testid={`theme-preview-${theme}`}>
      <header className="docs-theme-card-head">
        <strong>{theme}</strong>
        <span>{theme === 'trading-dark' ? theming.darkLabel : theming.lightLabel}</span>
      </header>
      <div className="docs-theme-preview">
        <div className="docs-preview-row">
          <Button variant="primary" size="sm">
            {theming.samplePrimary}
          </Button>
          <Button variant="outline" size="sm">
            {theming.sampleSecondary}
          </Button>
        </div>
        <div className="docs-preview-stack">
          <span className="docs-preview-label">{theming.sampleField}</span>
          <Input aria-label={theming.sampleField} defaultValue={theming.sampleValue} />
          <NativeSelect aria-label={theming.sampleSelect} defaultValue="nasdaq">
            <option value="nasdaq">{theming.sampleSelect}</option>
            <option value="nyse">NYSE</option>
          </NativeSelect>
          <div className="docs-preview-row">
            <Checkbox aria-label={theming.sampleCheck} defaultChecked />
            <span>{theming.sampleCheck}</span>
            <Switch aria-label={theming.sampleSwitch} defaultChecked />
          </div>
        </div>
      </div>
    </article>
  )
}

function GuideLinks({ title, links, lang }: { title: string; links: GuideLink[]; lang: Lang }) {
  return (
    <section className="docs-guide-next">
      <h2>{title}</h2>
      <ul className="docs-guide-next-grid">
        {links.map((link) => (
          <li key={link.href}>
            <a href={siteHref(link.href)}>
              <strong>{link.title}</strong>
              <span>{link.body}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function InstallationGuide({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const guide = copy[lang].installation
  return (
    <article className="docs-page docs-guide-page">
      <p className="docs-eyebrow">{strings.guideEyebrow}</p>
      <h1>{strings.installation}</h1>
      <p className="docs-guide-lede">{guide.lede}</p>

      <div className="docs-guide-steps">
        <section className="docs-guide-step">
          <span className="docs-step-index" aria-hidden="true">
            1
          </span>
          <div className="docs-guide-step-body">
            <h2>{guide.installTitle}</h2>
            <p>{guide.installBody}</p>
            <div className="docs-package-grid">
              {guide.packages.map((pkg) => (
                <div className="docs-package-card" key={pkg.name}>
                  <span className="docs-package-badge">
                    {pkg.required ? (lang === 'zh' ? '必需' : 'Required') : lang === 'zh' ? '可选' : 'Optional'}
                  </span>
                  <strong>{pkg.name}</strong>
                  <p>{pkg.version}</p>
                  <p>{pkg.body}</p>
                </div>
              ))}
            </div>
            <CodeBlock
              code={guide.installCode}
              label={guide.installTitle}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-install"
            />
          </div>
        </section>

        <section className="docs-guide-step">
          <span className="docs-step-index" aria-hidden="true">
            2
          </span>
          <div className="docs-guide-step-body">
            <h2>{guide.orderTitle}</h2>
            <p>{guide.orderBody}</p>
            <CodeBlock
              code={guide.orderCode}
              label={guide.orderTitle}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-order"
            />
            <div className="docs-optional-block">
              <h3>{guide.optionalTitle}</h3>
              <p>{guide.optionalBody}</p>
              <h4>{guide.dataGridLabel}</h4>
              <CodeBlock
                code={guide.dataGridInstallCode}
                label={guide.dataGridLabel}
                copyLabel={strings.copyCode}
                copiedLabel={strings.copied}
                testId="docs-code-data-grid-install"
              />
              <CodeBlock
                code={guide.dataGridStyleCode}
                label={guide.dataGridLabel}
                copyLabel={strings.copyCode}
                copiedLabel={strings.copied}
                testId="docs-code-data-grid-style"
              />
              <h4>{guide.tailwindLabel}</h4>
              <CodeBlock
                code={guide.tailwindInstallCode}
                label={guide.tailwindLabel}
                copyLabel={strings.copyCode}
                copiedLabel={strings.copied}
                testId="docs-code-tailwind-install"
              />
              <CodeBlock
                code={guide.tailwindStyleCode}
                label={guide.tailwindLabel}
                copyLabel={strings.copyCode}
                copiedLabel={strings.copied}
                testId="docs-code-tailwind-style"
              />
            </div>
          </div>
        </section>

        <section className="docs-guide-step">
          <span className="docs-step-index" aria-hidden="true">
            3
          </span>
          <div className="docs-guide-step-body">
            <h2>{guide.setupTitle}</h2>
            <p>{guide.setupBody}</p>
            <CodeBlock
              code={guide.setupCode}
              label={guide.setupTitle}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-setup"
            />
          </div>
        </section>

        <section className="docs-guide-step">
          <span className="docs-step-index" aria-hidden="true">
            4
          </span>
          <div className="docs-guide-step-body">
            <h2>{guide.firstTitle}</h2>
            <p>{guide.firstBody}</p>
            <CodeBlock
              code={guide.firstCode}
              label={guide.firstTitle}
              copyLabel={strings.copyCode}
              copiedLabel={strings.copied}
              testId="docs-code-first"
            />
          </div>
        </section>
      </div>

      <section className="docs-section">
        <h2>{guide.previewTitle}</h2>
        <p className="docs-muted">{guide.previewBody}</p>
        <div className="docs-theme-cards">
          <ThemePreview theme="trading-dark" lang={lang} />
          <ThemePreview theme="trading-light" lang={lang} />
        </div>
      </section>

      <GuideLinks title={guide.nextTitle} links={guide.next} lang={lang} />
    </article>
  )
}

function ThemingGuide({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const guide = copy[lang].theming
  const tokenGroups = TOKEN_GROUPS.map((group) => ({
    ...group,
    tokens: manifest.tokens.filter((token) => (group.names as readonly string[]).includes(token.name)),
  })).filter((group) => group.tokens.length > 0)

  return (
    <article className="docs-page docs-guide-page">
      <p className="docs-eyebrow">{strings.guideEyebrow}</p>
      <h1>{strings.theming}</h1>
      <p className="docs-guide-lede">{guide.lede}</p>

      <section className="docs-section">
        <h2>{guide.themesTitle}</h2>
        <p>{guide.themesBody}</p>
        <div className="docs-theme-cards">
          <ThemePreview theme="trading-dark" lang={lang} />
          <ThemePreview theme="trading-light" lang={lang} />
        </div>
      </section>

      <section className="docs-section">
        <h2>{guide.densityTitle}</h2>
        <p>{guide.densityBody}</p>
        <div className="docs-density-grid">
          {(
            [
              ['compact', guide.compact],
              ['default', guide.standard],
              ['comfortable', guide.comfortable],
            ] as const
          ).map(([density, label]) => (
            <div className="docs-density-sample" data-xui-density={density} key={density} data-testid={`density-${density}`}>
              <span className="docs-preview-label">{label}</span>
              <div className="docs-preview-row">
                <Button variant="primary" size="sm">
                  {guide.samplePrimary}
                </Button>
                <Input aria-label={`${label} ${guide.sampleField}`} defaultValue={guide.sampleValue} />
              </div>
              <div className="docs-preview-row">
                <Checkbox aria-label={`${label} ${guide.sampleCheck}`} defaultChecked />
                <Switch aria-label={`${label} ${guide.sampleSwitch}`} defaultChecked />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="docs-section">
        <h2>{guide.tokensTitle}</h2>
        <p>{guide.tokensBody}</p>
        <div className="docs-token-groups" data-testid="docs-token-table">
          {tokenGroups.map((group) => (
            <div className="docs-token-group" key={group.key}>
              <h3>{guide.tokenGroups[group.key]}</h3>
              <div className="docs-table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Token</th>
                      <th scope="col">trading-dark</th>
                      <th scope="col">trading-light</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.tokens.map((token) => (
                      <tr key={token.name}>
                        <th scope="row">
                          <code>{token.name}</code>
                        </th>
                        {(['trading-dark', 'trading-light'] as const).map((theme) => (
                          <td key={theme}>
                            {isColor(token.values[theme]) ? (
                              <span
                                className="docs-token-swatch"
                                style={{ backgroundColor: token.values[theme] }}
                                aria-hidden="true"
                              />
                            ) : null}
                            <code>{token.values[theme] ?? '—'}</code>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="docs-section">
        <h2>{guide.tailwindTitle}</h2>
        <p>{guide.tailwindBody}</p>
      </section>

      <GuideLinks title={guide.nextTitle} links={guide.next} lang={lang} />
    </article>
  )
}

export function GuidePage({ slug, lang }: { slug: GuideSlug; lang: Lang }) {
  const strings = ui(lang)
  if (slug === 'ai') {
    const guide = lang === 'zh' ? llms : llmsEn
    return (
      <article className="docs-page">
        <p className="docs-eyebrow">{strings.guideEyebrow}</p>
        <h1>{strings.aiGuide}</h1>
        <p className="docs-lede">
          {strings.aiGuideLede}{' '}
          <a href={siteHref(lang === 'zh' ? '/llms.txt' : '/llms-en.txt')}>
            {lang === 'zh' ? 'llms.txt' : 'llms-en.txt'}
          </a>
        </p>
        <Markdown source={rewriteMarkdownLinks(guide.replace(/^# XUI\s*/, ''))} />
      </article>
    )
  }

  if (slug === 'installation') return <InstallationGuide lang={lang} />
  if (slug === 'theming') return <ThemingGuide lang={lang} />

  const guide = lang === 'zh' ? dataGridGuide.zh : dataGridGuide.en
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">{strings.guideEyebrow}</p>
      <h1>{strings.dataGrid}</h1>
      <Markdown source={guide} />
      <section className="docs-section">
        <h2>{strings.dataGridManifest}</h2>
        <p>
          {strings.packageLabel} <code>{manifest.dataGrid.package}</code>
          {lang === 'zh' ? '，' : ', '}
          {strings.versionLabel} <code>{manifest.dataGrid.version}</code>
          {lang === 'zh' ? '，' : ', '}
          {strings.stabilityLabel} <code>{manifest.dataGrid.stability}</code>
          {lang === 'zh' ? '。' : '.'}
        </p>
        <p>
          <a href={siteHref(lang === 'zh' ? '/components/data-grid/' : '/en/components/data-grid/')}>
            {strings.openDataGrid}
          </a>
        </p>
      </section>
    </article>
  )
}

const dataGridGuide: Record<Lang, string> = {
  zh: `## DataGrid 是独立包

\`@xunserver/xui/data-grid\` 是 0.x beta 子系统。它不是 Core 组件，也不是增强版 \`Table\`。Core \`Table\` 仍然是不做虚拟化的语义化 HTML 表格。本站记录 Core \`${manifest.core.version}\` 与 DataGrid \`${manifest.dataGrid.version}\` beta；请固定已发布版本。

## 样式

\`\`\`css
@import "@xunserver/xui/theme/trading-dark.css"; /* 主题令牌 */
@import "@xunserver/xui/styles.css";
@import "@xunserver/xui/data-grid/styles.css";
@import "@xunserver/xui/tailwind"; /* 可选 */
\`\`\`

## 行标识与几何

- \`getRowId(row)\` 是唯一的行标识，重复 id 会抛错。
- 0.x 中 \`rowHeight\` 固定（默认 32 px）；表头高度来自 CSS。
- \`data-xui-density\` 不会改变网格行高。
- DataGrid 拥有自己的滚动视口，不要再套一层滚动容器。

## 状态与实时数据

受控状态是部分的：未提供的键保持非受控。\`onStateChange\` 报告完整的规范化状态。实时单元格从应用自管、兼容 \`useSyncExternalStore\` 的 store 读取；XUI 不拥有数据源。

## Beta

DataGrid 可以在 Core 1.0 冻结后继续保持 beta。升级前请固定版本并阅读变更记录。`,
  en: `## DataGrid is a separate package

\`@xunserver/xui/data-grid\` is a 0.x beta subsystem. It is not a Core component and not an advanced \`Table\`. Core \`Table\` remains the semantic, non-virtualized HTML table. This site documents Core \`${manifest.core.version}\` and DataGrid \`${manifest.dataGrid.version}\` beta; pin the published versions.

## Styles

\`\`\`css
@import "@xunserver/xui/theme/trading-dark.css";
@import "@xunserver/xui/styles.css";
@import "@xunserver/xui/data-grid/styles.css";
\`\`\`

## Row identity and geometry

- \`getRowId(row)\` is the only row identity. Duplicate ids throw.
- \`rowHeight\` is fixed in 0.x (default 32 px); the header height comes from CSS.
- \`data-xui-density\` does not resize the grid.
- DataGrid owns its scroll viewport; do not wrap it in another scroll container.

## State and realtime

Controlled state is partial: omitted keys stay uncontrolled. \`onStateChange\` reports the normalized full state. Realtime cells read from an application-owned store compatible with \`useSyncExternalStore\`; XUI does not own the data source.

## Beta

DataGrid can remain beta independently of the Core 1.0 freeze. Pin the version and review the changelog before upgrading.`,
}
