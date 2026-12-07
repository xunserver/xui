export type GuideSlug = 'installation' | 'theming' | 'ai' | 'data-grid'

export type Route =
  | { kind: 'home' }
  | { kind: 'demo' }
  | { kind: 'components' }
  | { kind: 'component'; slug: string }
  | { kind: 'guide'; slug: GuideSlug }
  | { kind: 'not-found' }

export const GUIDE_SLUGS: GuideSlug[] = ['installation', 'theming', 'ai', 'data-grid']

export function parseRoute(pathname: string): Route {
  const clean = pathname.split('?')[0]?.split('#')[0] ?? '/'
  const segments = clean.split('/').filter((segment) => segment.length > 0)
  if (segments.length === 0) return { kind: 'home' }
  if (segments[0] === 'live-demo' && segments.length === 1) return { kind: 'demo' }
  if (segments[0] === 'components' && segments.length === 1) return { kind: 'components' }
  if (segments[0] === 'components' && segments.length === 2) {
    return { kind: 'component', slug: segments[1] ?? '' }
  }
  if (segments[0] === 'guides' && segments.length === 2) {
    const slug = segments[1]
    if (slug !== undefined && GUIDE_SLUGS.includes(slug as GuideSlug)) {
      return { kind: 'guide', slug: slug as GuideSlug }
    }
  }
  return { kind: 'not-found' }
}

export function routePath(route: Route): string {
  switch (route.kind) {
    case 'home':
      return '/'
    case 'demo':
      return '/live-demo/'
    case 'components':
      return '/components/'
    case 'component':
      return `/components/${route.slug}/`
    case 'guide':
      return `/guides/${route.slug}/`
    case 'not-found':
      return '/404/'
  }
}
