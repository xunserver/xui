import { useState } from 'react'
import { Input } from '@xunserver/xui'
import {
  componentPath,
  localizedName,
  searchComponents,
  type DocComponent,
} from '../docs'
import { siteHref } from '../base'
import { ui } from '../i18n'
import type { Lang } from '../router'

const copy: Record<Lang, { searchTitle: string; resultsLabel: string }> = {
  zh: {
    searchTitle: '搜索组件',
    resultsLabel: '匹配的组件',
  },
  en: {
    searchTitle: 'Search components',
    resultsLabel: 'Matching components',
  },
}

export function NotFoundPage({ lang }: { lang: Lang }) {
  const strings = ui(lang)
  const pageCopy = copy[lang]
  const [query, setQuery] = useState('')
  const searching = query.trim().length > 0
  const matches: DocComponent[] = searching ? searchComponents(query, lang) : []

  return (
    <article className="docs-page" data-testid="not-found-page">
      <p className="docs-eyebrow">404</p>
      <h1>{strings.notFoundTitle}</h1>
      <p className="docs-lede">{strings.notFoundBody}</p>
      <p>
        <a href={siteHref(lang === 'en' ? '/en/' : '/')}>{strings.backHome}</a>{' '}
        ·{' '}
        <a href={siteHref(lang === 'en' ? '/en/components/' : '/components/')}>
          {strings.allComponents}
        </a>
      </p>
      <section className="docs-section" aria-labelledby="not-found-search-title">
        <h2 id="not-found-search-title">{pageCopy.searchTitle}</h2>
        <label className="docs-visually-hidden" htmlFor="not-found-search-input">
          {strings.searchLabel}
        </label>
        <Input
          id="not-found-search-input"
          type="search"
          value={query}
          placeholder={strings.searchPlaceholder}
          onChange={(event) => setQuery(event.target.value)}
          data-testid="not-found-search"
          autoComplete="off"
        />
        <p role="status" data-testid="not-found-count">
          {searching ? String(matches.length) : ''}
        </p>
        {searching && matches.length === 0 ? <p>{strings.searchEmpty}</p> : null}
        {matches.length > 0 ? (
          <ul aria-label={pageCopy.resultsLabel} data-testid="not-found-results">
            {matches.map((component) => (
              <li key={component.slug}>
                <a href={siteHref(componentPath(component, lang))}>
                  {localizedName(component, lang)}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </article>
  )
}
