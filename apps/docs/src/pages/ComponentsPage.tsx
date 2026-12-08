import { componentsByCategory, manifest } from '../docs'
import { StatusBadge } from '../components/StatusBadge'
import { siteHref } from '../base'

export function ComponentsPage() {
  const groups = componentsByCategory()
  return (
    <article className="docs-page">
      <p className="docs-eyebrow">Components</p>
      <h1>All components</h1>
      <p className="docs-lede">
        {manifest.components.filter((component) => component.package === '@xui/react').length} Core components plus
        the separate beta DataGrid. Every entry has a fragment, generated props, and at least one real example.
      </p>
      {groups.map((group) => (
        <section className="docs-section" key={group.category} data-testid={`category-${group.category}`}>
          <h2>
            {group.label} <span className="docs-count">{group.components.length}</span>
          </h2>
          <ul className="docs-component-grid">
            {group.components.map((component) => (
              <li key={component.slug}>
                <a href={siteHref(`/components/${component.slug}/`)}>
                  <span className="docs-component-name">{component.name}</span>
                  <StatusBadge stability={component.stability} />
                  <span className="docs-component-summary">{component.summary}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  )
}
