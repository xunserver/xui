export type Lang = 'zh' | 'en'

export type GuideSlug = 'installation' | 'theming' | 'ai' | 'data-grid'

export type Route =
  | { lang: Lang; kind: 'home' }
  | { lang: Lang; kind: 'demo' }
  | { lang: Lang; kind: 'design-system' }
  | { lang: Lang; kind: 'components' }
  | { lang: Lang; kind: 'component'; slug: string }
  | { lang: Lang; kind: 'guide'; slug: GuideSlug }
  | { lang: Lang; kind: 'not-found' }

export const GUIDE_SLUGS: GuideSlug[] = ['installation', 'theming', 'ai', 'data-grid']

export function parseRoute(pathname: string): Route {
  const clean = pathname.split('?')[0]?.split('#')[0] ?? '/'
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
  return { lang, kind: 'not-found' }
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
      return route.lang === 'en' ? '/en/404/' : '/404/'
  }
}

export function oppositeLang(lang: Lang): Lang {
  return lang === 'en' ? 'zh' : 'en'
}

export function routeInLang(route: Route, lang: Lang): Route {
  return { ...route, lang }
}
