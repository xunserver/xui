import { componentsByCategory, coreComponentCount, manifest } from '../docs'
import { siteHref } from '../base'

export function Nav() {
  const groups = componentsByCategory()
  return (
    <nav className="docs-nav" aria-label="Documentation">
      <div className="docs-nav-section">
        <a href={siteHref("/")}>Overview</a>
        <a data-testid="nav-demo" href={siteHref("/live-demo/")}>Live demo</a>
        <a href={siteHref("/components/")}>All components ({coreComponentCount()} Core + DataGrid)</a>
      </div>
      <div className="docs-nav-section">
        <p className="docs-nav-heading">Guides</p>
        <a href={siteHref("/guides/installation/")}>Installation</a>
        <a href={siteHref("/guides/theming/")}>Theming</a>
        <a href={siteHref("/guides/ai/")}>AI guide</a>
        <a href={siteHref("/guides/data-grid/")}>DataGrid</a>
      </div>
      {groups.map((group) => (
        <div className="docs-nav-section" key={group.category}>
          <p className="docs-nav-heading">{group.label}</p>
          <ul>
            {group.components.map((component) => (
              <li key={component.slug}>
                <a href={siteHref(`/components/${component.slug}/`)} data-testid={`nav-${component.slug}`}>
                  {component.name}
                  {component.stability === 'beta' ? <span className="docs-nav-beta">beta</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="docs-nav-section">
        <p className="docs-nav-heading">Artifacts</p>
        <a href={siteHref("/components.json")}>components.json</a>
        <a href={siteHref("/llms.txt")}>llms.txt</a>
        <p className="docs-muted docs-nav-meta">
          {manifest.components.length} components · {manifest.tokens.length} tokens
        </p>
      </div>
    </nav>
  )
}
