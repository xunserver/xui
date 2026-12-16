const ROUTE_GROUPS = [
  'base',
  'home',
  'catalog',
  'detail',
  'guides',
  'design-system',
  'live-demo',
] as const

export type RouteStyleGroup = (typeof ROUTE_GROUPS)[number]

function stripLang(pathname: string): string {
  if (pathname === '/en') return '/'
  if (pathname.startsWith('/en/')) return pathname.slice(3)
  return pathname
}

export function routeStyleGroup(pathname: string): RouteStyleGroup {
  const path = stripLang(pathname.split(/[?#]/, 1)[0] ?? '/')
  if (path === '/' || path === '') return 'home'
  if (path === '/components/' || path === '/components') return 'catalog'
  if (/^\/components\/[^/]+\/?$/.test(path)) return 'detail'
  if (/^\/guides\/[^/]+\/?$/.test(path)) return 'guides'
  if (/^\/design-system\/?$/.test(path)) return 'design-system'
  if (/^\/live-demo\/?$/.test(path)) return 'live-demo'
  return 'base'
}

export function syncRouteStyles(pathname: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const config = (
    window as unknown as { __docsRouteStyles?: Partial<Record<RouteStyleGroup, string>> }
  ).__docsRouteStyles
  if (config === undefined) return
  const group = routeStyleGroup(pathname)
  for (const name of group === 'base' ? (['base'] as const) : (['base', group] as const)) {
    if (document.querySelector(`link[data-x-route-style="${name}"]`) !== null) continue
    const href = config[name]
    if (href === undefined) continue
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.dataset.xRouteStyle = name
    document.head.append(link)
  }
}
