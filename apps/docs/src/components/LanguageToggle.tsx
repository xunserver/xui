import { siteHref } from '../base'
import { ui } from '../i18n'
import { oppositeLang, routeInLang, routePath, type Route } from '../router'

export function LanguageToggle({ route }: { route: Route }) {
  const nextLang = oppositeLang(route.lang)
  const strings = ui(route.lang)
  return (
    <a
      className="docs-header-link docs-language-toggle"
      href={siteHref(routePath(routeInLang(route, nextLang)))}
      hrefLang={nextLang === 'zh' ? 'zh-CN' : 'en'}
      lang={nextLang === 'zh' ? 'zh-CN' : 'en'}
      aria-label={`${strings.languageToggle} — ${strings.languageSwitchTo}`}
      data-testid="docs-language-toggle"
      onClick={() => {
        try {
          window.localStorage.setItem('xui-docs-lang', nextLang)
        } catch {
          // Storage can be unavailable in private modes; the route still wins.
        }
      }}
    >
      {strings.languageToggle}
    </a>
  )
}
