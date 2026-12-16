import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button, EmptyState, Input } from '@xunserver/xui'
import {
  CATEGORY_LABELS,
  componentPath,
  componentsByCategory,
  localizedName,
  localizedSummary,
  manifest,
  searchComponents,
  siteFacts,
  type DocComponent,
} from '../docs'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'
import { catalogCopy } from './brand/catalog-copy'
import { CatalogPreview } from './brand/CatalogPreview'
import './brand/catalog.css'

interface CatalogGroup {
  category: string
  label: string
  description: string
  components: DocComponent[]
}

function buildCatalogGroups(lang: Lang): CatalogGroup[] {
  const copy = catalogCopy[lang]
  const base: CatalogGroup[] = componentsByCategory(lang).map((group) => ({
    category: group.category,
    label: group.label,
    description: copy.categories[group.category] ?? copy.categoryFallback,
    components: group.components,
  }))
  const known = new Set(base.map((group) => group.category))
  const extras = new Map<string, DocComponent[]>()
  for (const component of manifest.components) {
    if (known.has(component.category)) continue
    const list = extras.get(component.category) ?? []
    list.push(component)
    extras.set(component.category, list)
  }
  for (const [category, components] of extras) {
    base.push({
      category,
      label: CATEGORY_LABELS[lang][category] ?? category,
      description: copy.categories[category] ?? copy.categoryFallback,
      components,
    })
  }
  return base
}

export function ComponentsPage({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const copy = catalogCopy[lang]
  const allGroups = useMemo(() => buildCatalogGroups(lang), [lang])
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const trimmedQuery = query.trim()
  const searching = trimmedQuery.length > 0

  const visibleGroups = useMemo(() => {
    if (!searching) return allGroups
    const matches = new Set(
      searchComponents(query, lang, manifest.components).map((component) => component.slug),
    )
    return allGroups
      .map((group) => ({
        ...group,
        components: group.components.filter((component) => matches.has(component.slug)),
      }))
      .filter((group) => group.components.length > 0)
  }, [allGroups, lang, query, searching])

  const resultCount = visibleGroups.reduce(
    (total, group) => total + group.components.length,
    0,
  )

  const focusResult = (toEnd: boolean) => {
    const links = Array.from(
      resultsRef.current?.querySelectorAll<HTMLAnchorElement>('a[data-catalog-link]') ?? [],
    )
    if (links.length === 0) return false
    const target = toEnd ? links[links.length - 1] : links[0]
    target?.focus()
    return true
  }

  const clearSearch = () => {
    setQuery('')
    inputRef.current?.focus()
  }

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!searching) return
    const first = resultsRef.current?.querySelector<HTMLAnchorElement>('a[data-catalog-link]')
    first?.click()
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (query.length > 0) {
        event.preventDefault()
        clearSearch()
      }
      return
    }
    if (!searching) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (focusResult(event.key === 'ArrowUp')) event.preventDefault()
    }
  }

  const onResultsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const active = document.activeElement
    if (!(active instanceof HTMLAnchorElement) || !active.hasAttribute('data-catalog-link')) {
      return
    }
    if (event.key === 'Escape') {
      if (query.length > 0) {
        event.preventDefault()
        clearSearch()
      }
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const links = Array.from(
      resultsRef.current?.querySelectorAll<HTMLAnchorElement>('a[data-catalog-link]') ?? [],
    )
    const index = links.indexOf(active)
    if (index < 0 || links.length === 0) return
    event.preventDefault()
    const nextIndex =
      event.key === 'ArrowDown' ? (index + 1) % links.length : (index - 1 + links.length) % links.length
    links[nextIndex]?.focus()
  }

  return (
    <article className="docs-page docs-index-page x-catalog">
      <header className="x-catalog-header">
        <p className="docs-eyebrow x-catalog-eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="docs-lede x-catalog-lede">{copy.lede}</p>
        <div className="x-catalog-meta docs-index-stats" data-testid="catalog-meta">
          <div className="x-catalog-meta-item">
            <span className="x-catalog-meta-label">{copy.meta.core}</span>
            <strong data-testid="catalog-fact-core">{siteFacts.coreComponents}</strong>
          </div>
          <div className="x-catalog-meta-item">
            <span className="x-catalog-meta-label">{copy.meta.entries}</span>
            <strong data-testid="catalog-fact-entries">{siteFacts.totalEntries}</strong>
          </div>
          <div className="x-catalog-meta-item">
            <span className="x-catalog-meta-label">{copy.meta.themes}</span>
            <strong data-testid="catalog-fact-themes">{siteFacts.officialThemes.length}</strong>
          </div>
          <div className="x-catalog-meta-item">
            <span className="x-catalog-meta-label">{copy.meta.tokens}</span>
            <strong data-testid="catalog-fact-tokens">{siteFacts.tokenCount}</strong>
          </div>
        </div>
      </header>

      <div className="x-catalog-tools">
        <form className="x-catalog-search" role="search" onSubmit={submitSearch}>
          <label htmlFor="catalog-search-input" className="x-catalog-search-label">
            {strings.searchLabel}
          </label>
          <div className="x-catalog-search-row">
            <Input
              ref={inputRef}
              id="catalog-search-input"
              type="search"
              className="x-catalog-search-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder={strings.searchPlaceholder}
              aria-describedby="catalog-search-status"
              autoComplete="off"
              spellCheck={false}
              data-testid="catalog-search"
            />
            {query.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={clearSearch}
                data-testid="catalog-search-clear"
              >
                {strings.clearSearch}
              </Button>
            ) : null}
          </div>
          <p
            id="catalog-search-status"
            className="x-catalog-search-status"
            data-testid="catalog-search-status"
            aria-live="polite"
          >
            {searching ? strings.searchResults(resultCount) : ''}
          </p>
        </form>

        {visibleGroups.length > 0 ? (
          <nav className="x-catalog-jumps" data-testid="catalog-jumps" aria-label={copy.jumpLabel}>
            <span className="x-catalog-jumps-label">{copy.categoriesLabel}</span>
            {visibleGroups.map((group) => (
              <a
                key={group.category}
                className="x-catalog-jump"
                href={`#category-${group.category}`}
                data-testid={`catalog-jump-${group.category}`}
              >
                <span>{group.label}</span>
                <span className="x-catalog-jump-count">{group.components.length}</span>
              </a>
            ))}
          </nav>
        ) : null}
      </div>

      <div ref={resultsRef} className="x-catalog-results" onKeyDown={onResultsKeyDown}>
        {visibleGroups.length > 0 ? (
          visibleGroups.map((group) => (
            <section
              key={group.category}
              id={`category-${group.category}`}
              className="docs-category x-catalog-group"
              data-testid={`category-${group.category}`}
              aria-labelledby={`category-${group.category}-title`}
            >
              <div className="docs-category-head x-catalog-group-head">
                <h2 id={`category-${group.category}-title`}>{group.label}</h2>
                <span
                  className="x-catalog-group-count"
                  data-testid="catalog-group-count"
                  aria-label={copy.componentCount(group.components.length)}
                >
                  {group.components.length}
                </span>
                <p className="docs-category-desc x-catalog-group-desc">{group.description}</p>
              </div>
              <ul
                className="docs-component-grid x-catalog-grid"
                data-testid={`catalog-grid-${group.category}`}
              >
                {group.components.map((component) => (
                  <li key={component.slug} className="x-catalog-item">
                    <a
                      className="x-catalog-card"
                      href={siteHref(componentPath(component, lang))}
                      data-catalog-link
                      data-component-slug={component.slug}
                      data-stability={component.stability}
                      data-testid={`catalog-item-${component.slug}`}
                    >
                      <div className="x-catalog-preview" aria-hidden="true">
                        <CatalogPreview component={component} lang={lang} />
                      </div>
                      <div className="x-catalog-card-body">
                        <div className="x-catalog-title-row">
                          <span className="x-catalog-name">
                            {localizedName(component, lang)}
                          </span>
                          {component.stability !== 'stable' ? (
                            <span
                              className="x-catalog-status"
                              data-testid="catalog-status"
                              data-stability={component.stability}
                            >
                              {strings.statusLabels[component.stability]}
                            </span>
                          ) : null}
                        </div>
                        <p className="x-catalog-summary">
                          {localizedSummary(component, lang)}
                        </p>
                        <div className="x-catalog-card-meta">
                          <code className="x-catalog-import">{component.importPath}</code>
                          <span className="x-catalog-examples">
                            {copy.examples(component.examples.length)}
                          </span>
                        </div>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))
        ) : (
          <EmptyState.Root className="x-catalog-empty" data-testid="catalog-empty">
            <EmptyState.Title>{copy.emptyTitle}</EmptyState.Title>
            <EmptyState.Description>{copy.emptyBody}</EmptyState.Description>
            <EmptyState.Actions>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={clearSearch}
                data-testid="catalog-empty-clear"
              >
                {strings.clearSearch}
              </Button>
            </EmptyState.Actions>
          </EmptyState.Root>
        )}
      </div>
    </article>
  )
}
