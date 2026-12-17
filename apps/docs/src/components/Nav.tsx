import { useEffect, useMemo, useRef, useState } from 'react'
import {
  componentPath,
  componentsByCategory,
  localizedName,
  manifest,
  searchComponents,
} from '../docs'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang, Route } from '../router'

function routeKey(route: Route): string {
  if (route.kind === 'component' || route.kind === 'guide') {
    return `${route.lang}:${route.kind}:${route.slug}`
  }
  if (route.kind === 'not-found') return `${route.lang}:not-found:${route.pathname}`
  return `${route.lang}:${route.kind}`
}

export function Nav({ route, mobileOpen = false }: { route: Route; mobileOpen?: boolean }) {
  const lang = route.lang
  const strings = ui(lang)
  const [query, setQuery] = useState('')
  const navRef = useRef<HTMLElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const previousMobileOpen = useRef(mobileOpen)
  const currentRouteKey = routeKey(route)
  const groups = componentsByCategory(lang)
  const matches = useMemo(
    () => new Set(searchComponents(query, lang).map((component) => component.slug)),
    [query, lang],
  )
  const searching = query.trim().length > 0
  const visibleGroups = searching
    ? groups
        .map((group) => ({
          ...group,
          components: group.components.filter((component) => matches.has(component.slug)),
        }))
        .filter((group) => group.components.length > 0)
    : groups
  const resultCount = visibleGroups.reduce(
    (count, group) => count + group.components.length,
    0,
  )

  useEffect(() => {
    setQuery('')
  }, [currentRouteKey])

  useEffect(() => {
    if (previousMobileOpen.current && !mobileOpen) setQuery('')
    previousMobileOpen.current = mobileOpen
  }, [mobileOpen])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const nav = navRef.current
      if (nav === null) return
      const active = nav.querySelector<HTMLElement>('a[aria-current="page"]')
      if (active === null) return
      const container = nav.closest<HTMLElement>('.docs-sidebar')
      if (container === null) return
      if (getComputedStyle(container).display === 'none' || container.clientHeight === 0) return
      const activeRect = active.getBoundingClientRect()
      const containerRect = container.getBoundingClientRect()
      const margin = 12
      if (
        activeRect.top < containerRect.top + margin ||
        activeRect.bottom > containerRect.bottom - margin
      ) {
        const offset =
          container.scrollTop +
          activeRect.top -
          containerRect.top -
          (containerRect.height - activeRect.height) / 2
        container.scrollTop = Math.max(0, offset)
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [currentRouteKey, mobileOpen])

  const clearSearch = () => {
    setQuery('')
    searchInputRef.current?.focus()
  }

  return (
    <nav className="docs-nav" aria-label={strings.navLabel} ref={navRef}>
      <div className="docs-nav-section docs-nav-section--primary">
        <a
          href={siteHref(lang === 'en' ? '/en/' : '/')}
          aria-current={route.kind === 'home' ? 'page' : undefined}
        >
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
          href={siteHref(lang === 'en' ? '/en/components/' : '/components/')}
          aria-current={route.kind === 'components' ? 'page' : undefined}
        >
          {strings.allComponents}
        </a>
        <a
          data-testid="nav-design-system"
          href={siteHref(lang === 'en' ? '/en/design-system/' : '/design-system/')}
          aria-current={route.kind === 'design-system' ? 'page' : undefined}
        >
          {strings.playground}
        </a>
      </div>

      <div className="docs-nav-search" role="search">
        <label className="docs-visually-hidden" htmlFor="docs-nav-search-input">
          {strings.searchLabel}
        </label>
        <div className="x-site-search-field">
          <input
            ref={searchInputRef}
            id="docs-nav-search-input"
            type="search"
            value={query}
            placeholder={strings.searchPlaceholder}
            onChange={(event) => setQuery(event.target.value)}
            data-testid="docs-nav-search"
            autoComplete="off"
          />
          {searching ? (
            <button
              type="button"
              className="x-site-search-clear"
              onClick={clearSearch}
              data-testid="docs-nav-search-clear"
            >
              {strings.clearSearch}
            </button>
          ) : null}
        </div>
        <p
          className="docs-nav-search-status"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-testid="docs-nav-search-status"
          aria-label={searching ? strings.searchResults(resultCount) : undefined}
        >
          {searching ? String(resultCount) : ''}
        </p>
      </div>

      <div className="docs-nav-section">
        <p className="docs-nav-heading">{strings.guides}</p>
        <a
          href={siteHref(lang === 'en' ? '/en/guides/installation/' : '/guides/installation/')}
          aria-current={
            route.kind === 'guide' && route.slug === 'installation' ? 'page' : undefined
          }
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
        <div
          className="docs-nav-section docs-nav-section--category"
          key={group.category}
          data-testid={`nav-category-${group.category}`}
        >
          <p className="docs-nav-heading">{group.label}</p>
          <ul>
            {group.components.map((component) => (
              <li key={component.slug}>
                <a
                  href={siteHref(componentPath(component, lang))}
                  data-testid={`nav-${component.slug}`}
                  aria-current={
                    route.kind === 'component' && route.slug === component.slug
                      ? 'page'
                      : undefined
                  }
                >
                  <span className="x-site-nav-name">{localizedName(component, lang)}</span>
                  {component.stability === 'beta' ? (
                    <span className="docs-nav-beta">beta</span>
                  ) : null}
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
