export type Lang = 'zh' | 'en'

export type GuideSlug = 'installation' | 'theming' | 'ai' | 'data-grid'

export type Route =
  | { lang: Lang; kind: 'home' }
  | { lang: Lang; kind: 'demo' }
  | { lang: Lang; kind: 'design-system' }
  | { lang: Lang; kind: 'components' }
  | { lang: Lang; kind: 'component'; slug: string }
  | { lang: Lang; kind: 'guide'; slug: GuideSlug }
  | { lang: Lang; kind: 'not-found'; pathname: string }

export const GUIDE_SLUGS: GuideSlug[] = ['installation', 'theming', 'ai', 'data-grid']

function cleanPath(pathname: string): string {
  const withoutQuery = pathname.split('?', 1)[0] ?? '/'
  const withoutHash = withoutQuery.split('#', 1)[0] ?? '/'
  return withoutHash === '' ? '/' : withoutHash
}

export function parseRoute(pathname: string): Route {
  const clean = cleanPath(pathname)
  const segments = clean.split('/').filter((segment) => segment.length > 0)
  const lang: Lang = segments[0] === 'en' ? 'en' : 'zh'
  if (lang === 'en') segments.shift()

  if (segments.length === 0) return { lang, kind: 'home' }
  if (segments[0] === 'live-demo' && segments.length === 1) return { lang, kind: 'demo' }
  if (segments[0] === 'design-system' && segments.length === 1) return { lang, kind: 'design-system' }
  if (segments[0] === 'components' && segments.length === 1) return { lang, kind: 'components' }
  if (segments[0] === 'components' && segments.length === 2) {
    return { lang, kind: 'component', slug: segments[1] ?? '' }
  }
  if (segments[0] === 'guides' && segments.length === 2) {
    const slug = segments[1]
    if (slug !== undefined && GUIDE_SLUGS.includes(slug as GuideSlug)) {
      return { lang, kind: 'guide', slug: slug as GuideSlug }
    }
  }
  return { lang, kind: 'not-found', pathname: clean }
}

export function routePath(route: Route): string {
  switch (route.kind) {
    case 'home':
      return route.lang === 'en' ? '/en/' : '/'
    case 'demo':
      return route.lang === 'en' ? '/en/live-demo/' : '/live-demo/'
    case 'design-system':
      return route.lang === 'en' ? '/en/design-system/' : '/design-system/'
    case 'components':
      return route.lang === 'en' ? '/en/components/' : '/components/'
    case 'component':
      return route.lang === 'en'
        ? `/en/components/${route.slug}/`
        : `/components/${route.slug}/`
    case 'guide':
      return route.lang === 'en' ? `/en/guides/${route.slug}/` : `/guides/${route.slug}/`
    case 'not-found':
      return route.pathname
  }
}

export function oppositeLang(lang: Lang): Lang {
  return lang === 'en' ? 'zh' : 'en'
}

export function routeInLang(route: Route, lang: Lang): Route {
  return { ...route, lang }
}

export function localizePathname(pathname: string, lang: Lang): string {
  const clean = cleanPath(pathname)
  let withoutEnglish = clean
  if (withoutEnglish === '/en') withoutEnglish = '/'
  else if (withoutEnglish.startsWith('/en/')) withoutEnglish = withoutEnglish.slice(3)
  if (lang === 'zh') return withoutEnglish
  if (withoutEnglish === '/') return '/en/'
  return `/en${withoutEnglish}`
}

export function languageSwitchPath(route: Route, lang: Lang): string {
  if (route.kind === 'not-found') return localizePathname(route.pathname, lang)
  return routePath({ ...route, lang })
}
