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

export function ComponentsPage({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const groups = componentsByCategory(lang)
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">{strings.componentsEyebrow}</p>
      <h1>{strings.componentsTitle}</h1>
      <p className="docs-lede">{strings.componentsLede(coreComponentCount())}</p>
      {groups.map((group) => (
        <section className="docs-section" key={group.category} data-testid={`category-${group.category}`}>
          <h2>
            {group.label} <span className="docs-count">{group.components.length}</span>
          </h2>
          <ul className="docs-component-grid">
            {group.components.map((component) => (
              <li key={component.slug}>
                <a href={siteHref(componentPath(component, lang))}>
                  <span className="docs-component-name">{localizedName(component, lang)}</span>
                  <StatusBadge stability={component.stability} lang={lang} />
                  <span className="docs-component-summary">{localizedSummary(component, lang)}</span>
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
