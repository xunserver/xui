import { useMemo, useState } from 'react'
import {
  componentPath,
  componentsByCategory,
  coreComponentCount,
  localizedName,
  manifest,
  searchComponents,
} from '../docs'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Route } from '../router'

export function Nav({ route }: { route: Route }) {
  const lang = route.lang
  const strings = ui(lang)
  const [query, setQuery] = useState('')
  const groups = componentsByCategory(lang)
  const matches = useMemo(() => new Set(searchComponents(query, lang).map((component) => component.slug)), [query, lang])
  const searching = query.trim().length > 0
  const visibleGroups = searching
    ? groups
        .map((group) => ({
          ...group,
          components: group.components.filter((component) => matches.has(component.slug)),
        }))
        .filter((group) => group.components.length > 0)
    : groups

  return (
    <nav className="docs-nav" aria-label={strings.navLabel}>
      <div className="docs-nav-section">
        <a href={siteHref(lang === 'en' ? '/en/' : '/')} aria-current={route.kind === 'home' ? 'page' : undefined}>
          {strings.overview}
        </a>
        <a
          data-testid="nav-demo"
          href={siteHref(lang === 'en' ? '/en/live-demo/' : '/live-demo/')}
          aria-current={route.kind === 'demo' ? 'page' : undefined}
        >
          {strings.liveDemo}
        </a>
        <a
          data-testid="nav-design-system"
          href={siteHref(lang === 'en' ? '/en/design-system/' : '/design-system/')}
          aria-current={route.kind === 'design-system' ? 'page' : undefined}
        >
          {strings.designSystem}
        </a>
        <a
          href={siteHref(lang === 'en' ? '/en/components/' : '/components/')}
          aria-current={route.kind === 'components' ? 'page' : undefined}
        >
          {strings.allComponentsCount(coreComponentCount())}
        </a>
      </div>

      <div className="docs-nav-search">
        <label className="docs-visually-hidden" htmlFor="docs-nav-search-input">
          {strings.searchLabel}
        </label>
        <input
          id="docs-nav-search-input"
          type="search"
          value={query}
          placeholder={strings.searchPlaceholder}
          onChange={(event) => setQuery(event.target.value)}
          data-testid="docs-nav-search"
          autoComplete="off"
        />
        <p className="docs-nav-search-status" role="status">
          {searching ? `${visibleGroups.reduce((count, group) => count + group.components.length, 0)}` : ''}
        </p>
      </div>

      <div className="docs-nav-section">
        <p className="docs-nav-heading">{strings.guides}</p>
        <a
          href={siteHref(lang === 'en' ? '/en/guides/installation/' : '/guides/installation/')}
          aria-current={route.kind === 'guide' && route.slug === 'installation' ? 'page' : undefined}
        >
          {strings.installation}
        </a>
        <a
          href={siteHref(lang === 'en' ? '/en/guides/theming/' : '/guides/theming/')}
          aria-current={route.kind === 'guide' && route.slug === 'theming' ? 'page' : undefined}
        >
          {strings.theming}
        </a>
        <a
          href={siteHref(lang === 'en' ? '/en/guides/ai/' : '/guides/ai/')}
          aria-current={route.kind === 'guide' && route.slug === 'ai' ? 'page' : undefined}
        >
          {strings.aiGuide}
        </a>
        <a
          href={siteHref(lang === 'en' ? '/en/guides/data-grid/' : '/guides/data-grid/')}
          aria-current={route.kind === 'guide' && route.slug === 'data-grid' ? 'page' : undefined}
        >
          {strings.dataGrid}
        </a>
      </div>

      {visibleGroups.map((group) => (
        <div className="docs-nav-section" key={group.category} data-testid={`nav-category-${group.category}`}>
          <p className="docs-nav-heading">{group.label}</p>
          <ul>
            {group.components.map((component) => (
              <li key={component.slug}>
                <a
                  href={siteHref(componentPath(component, lang))}
                  data-testid={`nav-${component.slug}`}
                  aria-current={
                    route.kind === 'component' && route.slug === component.slug ? 'page' : undefined
                  }
                >
                  <span>{localizedName(component, lang)}</span>
                  {component.stability === 'beta' ? <span className="docs-nav-beta">beta</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {searching && visibleGroups.length === 0 ? (
        <p className="docs-nav-empty" role="status">
          {strings.searchEmpty}
        </p>
      ) : null}

      <div className="docs-nav-section">
        <p className="docs-nav-heading">{strings.artifacts}</p>
        <a href={siteHref('/components.json')}>components.json</a>
        <a href={siteHref(lang === 'en' ? '/llms-en.txt' : '/llms.txt')}>
          {lang === 'en' ? 'llms-en.txt' : 'llms.txt'}
        </a>
        <p className="docs-muted docs-nav-meta">
          {strings.componentsMeta(manifest.components.length, manifest.tokens.length)}
        </p>
      </div>
    </nav>
  )
}
