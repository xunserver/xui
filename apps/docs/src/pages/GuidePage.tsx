import { rewriteMarkdownLinks, siteHref } from '../base'
import type { GuideSlug, Lang } from '../router'
import { llms, llmsEn, manifest } from '../docs'
import { Markdown } from '../components/Markdown'
import { ui } from '../i18n'

const content: Record<Lang, Record<'installation' | 'theming' | 'data-grid', string>> = {
  zh: {
    installation: `## 安装

\`\`\`bash
pnpm add @xui/react @xui/theme
pnpm add @xui/data-grid   # 可选，独立的 0.x 包
\`\`\`

## 引入顺序

\`\`\`css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
@import "@xui/tailwind"; /* 可选 */
\`\`\`

在 \`<html>\` 或某个作用域容器上设置 \`data-xui-theme\` 和 \`data-xui-density\`。

## 第一个组件

\`\`\`tsx
import { Button } from '@xui/react'

export function SaveButton() {
  return <Button variant="primary">保存更改</Button>
}
\`\`\`

## 包说明

- \`@xui/react\`：Core 组件，仅 ESM，附带预编译 CSS。
- \`@xui/theme\`：语义令牌、trading-dark、trading-light。
- \`@xui/tailwind\`：可选的 Tailwind v4 桥接层。
- \`@xui/data-grid\`：beta 虚拟化网格，与 Core 分开。`,
    theming: `## 主题

文档站内置两套官方主题：

- \`trading-dark\`（没有主题属性时的默认值）
- \`trading-light\`

应用可以用自己的主题 CSS 替换默认作用域。清单仍记录示例公司主题，但文档站界面只暴露官方深色与浅色主题。

## 密度

\`data-xui-density\` 接受 \`compact\`、\`default\` 或 \`comfortable\`。密度通过令牌改变控件高度；DataGrid 保持固定行高。

## 语义令牌

主题契约是语义自定义属性。像 \`--xui-gray-900\` 这样的引用令牌是内部输入；清单会列出每个主题解析后的值。

## Tailwind

\`@xui/tailwind\` 把语义令牌映射到 Tailwind 工具类。它是可选的，Core 运行时不依赖 Tailwind。`,
    'data-grid': `## DataGrid 是独立包

\`@xui/data-grid\` 是 0.x beta 子系统。它不是 Core 组件，也不是增强版 \`Table\`。Core \`Table\` 仍然是不做虚拟化的语义化 HTML 表格。本站记录 Core \`${manifest.core.version}\` 与 DataGrid \`${manifest.dataGrid.version}\` beta；请固定已发布版本。

## 样式

\`\`\`css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
\`\`\`

## 行标识与几何

- \`getRowId(row)\` 是唯一的行标识来源，重复 id 会抛错。
- 0.x 中 \`rowHeight\` 固定（默认 32 px）；表头高度来自 CSS。
- \`data-xui-density\` 不会改变网格行高。
- DataGrid 拥有自己的滚动视口，不要再套一层滚动容器。

## 状态与实时数据

受控状态是部分的：未提供的键保持非受控。\`onStateChange\` 报告完整的规范化状态。实时单元格从应用自管、兼容 \`useSyncExternalStore\` 的 store 读取；XUI 不拥有数据源。

## Beta

DataGrid 可以在 Core 1.0 冻结后继续保持 beta。升级前请固定版本并阅读变更记录。`,
  },
  en: {
    installation: `## Install

\`\`\`bash
pnpm add @xui/react @xui/theme
pnpm add @xui/data-grid   # optional, separate 0.x package
\`\`\`

## Import order

\`\`\`css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
@import "@xui/tailwind"; /* optional */
\`\`\`

Apply \`data-xui-theme\` and \`data-xui-density\` on \`<html>\` or on a scoped container.

## First component

\`\`\`tsx
import { Button } from '@xui/react'

export function SaveButton() {
  return <Button variant="primary">Save changes</Button>
}
\`\`\`

## Packages

- \`@xui/react\` — Core components, ESM-only, precompiled CSS.
- \`@xui/theme\` — semantic tokens, trading-dark, trading-light.
- \`@xui/tailwind\` — optional Tailwind v4 bridge.
- \`@xui/data-grid\` — beta virtualized grid, separate from Core.`,
    theming: `## Themes

The docs site ships the two official themes:

- \`trading-dark\` (default when no attribute is present)
- \`trading-light\`

Applications can replace the theme CSS with their own scope. The manifest still records the fixture company theme as a replacement example, but the docs chrome deliberately exposes only the official dark and light themes.

## Density

\`data-xui-density\` accepts \`compact\`, \`default\`, or \`comfortable\`. Density changes control heights through tokens; DataGrid keeps its fixed row height.

## Semantic tokens

The theme contract is the semantic custom properties. Reference tokens such as \`--xui-gray-900\` are internal inputs. The manifest lists the resolved values for every theme.

## Tailwind

\`@xui/tailwind\` maps semantic tokens to Tailwind utilities. It is optional; Core does not require Tailwind at runtime.`,
    'data-grid': `## DataGrid is a separate package

\`@xui/data-grid\` is a 0.x beta subsystem. It is not a Core component and not an advanced \`Table\`. Core \`Table\` remains the semantic, non-virtualized HTML table. This site documents Core \`${manifest.core.version}\` and DataGrid \`${manifest.dataGrid.version}\` beta; pin the published versions.

## Styles

\`\`\`css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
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
  },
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
  const guide = content[lang][slug]
  const title =
    slug === 'installation'
      ? strings.installation
      : slug === 'theming'
        ? strings.theming
        : strings.dataGrid
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">{strings.guideEyebrow}</p>
      <h1>{title}</h1>
      <Markdown source={guide} />
      {slug === 'theming' ? (
        <section className="docs-section" data-testid="docs-token-table">
          <h2>{strings.tokenManifest}</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Token</th>
                {['trading-dark', 'trading-light'].map((theme) => (
                  <th scope="col" key={theme}>
                    {theme}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {manifest.tokens.slice(0, 24).map((token) => (
                <tr key={token.name}>
                  <th scope="row">
                    <code>{token.name}</code>
                  </th>
                  {['trading-dark', 'trading-light'].map((theme) => (
                    <td key={theme}>
                      <code>{token.values[theme] ?? '—'}</code>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
      {slug === 'data-grid' ? (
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
      ) : null}
    </article>
  )
}
