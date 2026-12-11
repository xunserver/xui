import {
  componentPath,
  componentsByCategory,
  coreComponentCount,
  localizedName,
  localizedSummary,
  manifest,
} from '../docs'
import { StatusBadge } from '../components/StatusBadge'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'

const copy: Record<
  Lang,
  {
    core: string
    entries: string
    themes: string
    tokens: string
    examples: (count: number) => string
    categories: Record<string, string>
  }
> = {
  zh: {
    core: 'Core 组件',
    entries: '文档条目',
    themes: '官方主题',
    tokens: '语义令牌',
    examples: (count) => `${count} 个示例`,
    categories: {
      actions: '触发操作、组合按钮和保持按下状态。',
      forms: '输入、选择、勾选与日期控件共享同一套状态模型。',
      overlay: '浮层、菜单和需要焦点管理的临时界面。',
      navigation: '在页面与内容层级之间移动。',
      feedback: '把系统状态、进度和结果告诉用户。',
      display: '呈现结构化内容和只读信息。',
      desktop: '面向桌面工作区的布局与容器。',
      data: '以行和列组织大量数据。',
      utility: '为布局和无障碍提供的小型工具。',
      'data-grid': '独立的 beta 虚拟化数据网格。',
    },
  },
  en: {
    core: 'Core components',
    entries: 'Documented entries',
    themes: 'Official themes',
    tokens: 'Semantic tokens',
    examples: (count) => `${count} ${count === 1 ? 'example' : 'examples'}`,
    categories: {
      actions: 'Trigger work, join buttons, and hold pressed state.',
      forms: 'Inputs, choices, toggles, and dates share one state model.',
      overlay: 'Floating surfaces, menus, and focus-managed temporary UI.',
      navigation: 'Move between pages and content levels.',
      feedback: 'Tell users about system state, progress, and results.',
      display: 'Present structured content and read-only information.',
      desktop: 'Layouts and containers for desktop workspaces.',
      data: 'Organize large data sets into rows and columns.',
      utility: 'Small helpers for layout and accessibility.',
      'data-grid': 'The separate beta virtualized data grid.',
    },
  },
}

export function ComponentsPage({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const groups = componentsByCategory(lang)
  const labels = copy[lang]
  return (
    <article className="docs-page docs-index-page">
      <header className="docs-index-intro">
        <p className="docs-eyebrow">{strings.componentsEyebrow}</p>
        <h1>{strings.componentsTitle}</h1>
        <p className="docs-lede">{strings.componentsLede(coreComponentCount())}</p>
        <div className="docs-index-stats">
          <div>
            <strong>{coreComponentCount()}</strong>
            <span>{labels.core}</span>
          </div>
          <div>
            <strong>{manifest.components.length}</strong>
            <span>{labels.entries}</span>
          </div>
          <div>
            <strong>{manifest.themes.filter((theme) => theme.startsWith('trading-')).length}</strong>
            <span>{labels.themes}</span>
          </div>
          <div>
            <strong>{manifest.tokens.length}</strong>
            <span>{labels.tokens}</span>
          </div>
        </div>
      </header>
      {groups.map((group) => (
        <section className="docs-category" key={group.category} data-testid={`category-${group.category}`}>
          <div className="docs-category-head">
            <h2>
              {group.label} <span className="docs-count">{group.components.length}</span>
            </h2>
            <p className="docs-category-desc">{labels.categories[group.category] ?? ''}</p>
          </div>
          <ul className="docs-component-grid">
            {group.components.map((component) => (
              <li key={component.slug}>
                <a href={siteHref(componentPath(component, lang))}>
                  <span className="docs-component-card-top">
                    <span className="docs-component-name">{localizedName(component, lang)}</span>
                    <StatusBadge stability={component.stability} lang={lang} />
                  </span>
                  <span className="docs-component-summary">{localizedSummary(component, lang)}</span>
                  <span className="docs-component-meta">
                    <code>{component.importPath}</code>
                    <span>{labels.examples(component.examples.length)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="docs-muted">
        {manifest.components.length} components · {manifest.tokens.length} tokens
      </p>
    </article>
  )
}
