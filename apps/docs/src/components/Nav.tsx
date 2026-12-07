import { componentsByCategory, coreComponentCount, manifest } from '../docs'

export function Nav() {
  const groups = componentsByCategory()
  return (
    <nav className="docs-nav" aria-label="Documentation">
      <div className="docs-nav-section">
        <a href="/">Overview</a>
        <a href="/components/">All components ({coreComponentCount()} Core + DataGrid)</a>
      </div>
      <div className="docs-nav-section">
        <p className="docs-nav-heading">Guides</p>
        <a href="/guides/installation/">Installation</a>
        <a href="/guides/theming/">Theming</a>
        <a href="/guides/ai/">AI guide</a>
        <a href="/guides/data-grid/">DataGrid</a>
      </div>
      {groups.map((group) => (
        <div className="docs-nav-section" key={group.category}>
          <p className="docs-nav-heading">{group.label}</p>
          <ul>
            {group.components.map((component) => (
              <li key={component.slug}>
                <a href={`/components/${component.slug}/`} data-testid={`nav-${component.slug}`}>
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
        <a href="/components.json">components.json</a>
        <a href="/llms.txt">llms.txt</a>
        <p className="docs-muted docs-nav-meta">
          {manifest.components.length} components · {manifest.tokens.length} tokens
        </p>
      </div>
    </nav>
  )
}
