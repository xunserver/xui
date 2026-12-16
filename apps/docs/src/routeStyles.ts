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

type RouteStyleConfig = Partial<Record<RouteStyleGroup, string>>

const pendingLoads = new Map<RouteStyleGroup, Promise<void>>()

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

function routeStyleGroups(pathname: string): readonly RouteStyleGroup[] {
  const group = routeStyleGroup(pathname)
  return group === 'base' ? ['base'] : ['base', group]
}

function waitForStylesheet(link: HTMLLinkElement): Promise<void> {
  if (link.sheet !== null) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const done = () => resolve()
    link.addEventListener('load', done, { once: true })
    link.addEventListener('error', done, { once: true })
  })
}

function ensureLink(name: RouteStyleGroup, href: string): Promise<void> {
  const existing = document.querySelector<HTMLLinkElement>(
    `link[data-x-route-style="${name}"]`,
  )
  if (existing !== null) return waitForStylesheet(existing)
  const pending = pendingLoads.get(name)
  if (pending !== undefined) return pending
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = href
  link.dataset.xRouteStyle = name
  document.head.append(link)
  const wait = waitForStylesheet(link)
  pendingLoads.set(name, wait)
  void wait.then(() => {
    if (pendingLoads.get(name) === wait) pendingLoads.delete(name)
  })
  return wait
}

export function ensureRouteStyles(pathname: string): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return Promise.resolve()
  const config = (window as unknown as { __docsRouteStyles?: RouteStyleConfig }).__docsRouteStyles
  if (config === undefined) return Promise.resolve()
  const waits: Promise<void>[] = []
  for (const name of routeStyleGroups(pathname)) {
    const href = config[name]
    if (href === undefined) continue
    waits.push(ensureLink(name, href))
  }
  return Promise.all(waits).then(() => undefined)
}

export function syncRouteStyles(pathname: string): void {
  void ensureRouteStyles(pathname)
}
