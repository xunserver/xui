import { rewriteMarkdownLinks, siteHref } from '../base'
import type { GuideSlug, Lang } from '../router'
import { llms, llmsEn, manifest } from '../docs'
import { Markdown } from '../components/Markdown'
import { ui } from '../i18n'
import { InstallationGuide } from './reading/InstallationGuide'
import { ThemingGuide } from './reading/ThemingGuide'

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
  zh: `## DataGrid 是同一包内的 beta 子路径

\`@xunserver/xui/data-grid\` 是同一发布包内的 beta 子系统，不再是独立包，也没有独立版本号。它不是 Core 组件，也不是增强版 \`Table\`。Core \`Table\` 仍然是不做虚拟化的语义化 HTML 表格。本站记录单包版本 \`${manifest.core.version}\`；DataGrid 以 \`${manifest.dataGrid.stability}\` 状态随同一版本发布。

## 样式

\`\`\`css
@import "@xunserver/xui/theme/trading-dark.css"; /* 主题令牌 */
@import "@xunserver/xui/styles.css";
@import "@xunserver/xui/data-grid/styles.css";
@import "@xunserver/xui/tailwind"; /* 可选 */
\`\`\`

## 行标识与几何

- \`getRowId(row)\` 是唯一的行标识，重复 id 会抛错。
- beta 中 \`rowHeight\` 固定（默认 32 px）；表头高度来自 CSS。
- \`data-x-density\` 不会改变网格行高。
- DataGrid 拥有自己的滚动视口，不要再套一层滚动容器。

## 状态与实时数据

受控状态是部分的：未提供的键保持非受控。\`onStateChange\` 报告完整的规范化状态。实时单元格从应用自管、兼容 \`useSyncExternalStore\` 的 store 读取；XUI 不拥有数据源。

## Beta

DataGrid 随同一包发布并保持 beta。升级前请固定版本并阅读变更记录。`,
  en: `## DataGrid is a beta subpath in the same package

\`@xunserver/xui/data-grid\` is a beta subsystem inside the single published package. It is not a separate package and has no independent version. It is not a Core component and not an advanced \`Table\`. Core \`Table\` remains the semantic, non-virtualized HTML table. This site documents the single package version \`${manifest.core.version}\`; DataGrid ships in that version with stability \`${manifest.dataGrid.stability}\`.

## Styles

\`\`\`css
@import "@xunserver/xui/theme/trading-dark.css";
@import "@xunserver/xui/styles.css";
@import "@xunserver/xui/data-grid/styles.css";
\`\`\`

## Row identity and geometry

- \`getRowId(row)\` is the only row identity. Duplicate ids throw.
- \`rowHeight\` is fixed in beta (default 32 px); the header height comes from CSS.
- \`data-x-density\` does not resize the grid.
- DataGrid owns its scroll viewport; do not wrap it in another scroll container.

## State and realtime

Controlled state is partial: omitted keys stay uncontrolled. \`onStateChange\` reports the normalized full state. Realtime cells read from an application-owned store compatible with \`useSyncExternalStore\`; XUI does not own the data source.

## Beta

DataGrid ships in the same package and remains beta. Pin the version and review the changelog before upgrading.`,
}
