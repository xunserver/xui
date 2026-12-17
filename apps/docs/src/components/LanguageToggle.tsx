import { useEffect, useState } from 'react'
import { siteRouteHref } from '../base'
import { ui } from '../i18n'
import { languageSwitchPath, oppositeLang, type Route } from '../router'

export function LanguageToggle({
  route,
  search = '',
  hash = '',
}: {
  route: Route
  search?: string
  hash?: string
}) {
  const nextLang = oppositeLang(route.lang)
  const strings = ui(route.lang)
  const [suffix, setSuffix] = useState('')
  const routeKey =
    route.kind === 'component' || route.kind === 'guide'
      ? `${route.kind}:${route.slug}`
      : route.kind === 'not-found'
        ? `not-found:${route.pathname}`
        : route.kind

  useEffect(() => {
    setSuffix(`${search}${hash}`)
  }, [routeKey, route.lang, search, hash])

  return (
    <a
      className="docs-header-link docs-language-toggle"
      href={siteRouteHref(`${languageSwitchPath(route, nextLang)}${suffix}`)}
      hrefLang={nextLang === 'zh' ? 'zh-CN' : 'en'}
      lang={nextLang === 'zh' ? 'zh-CN' : 'en'}
      aria-label={`${strings.languageToggle} — ${strings.languageSwitchTo}`}
      data-testid="docs-language-toggle"
      onClick={() => {
        try {
          window.localStorage.setItem('x-docs-lang', nextLang)
        } catch {
          // Storage can be unavailable in private modes; the route still wins.
        }
      }}
    >
      {strings.languageToggle}
    </a>
  )
}
