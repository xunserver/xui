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
type StylesheetState = 'loaded' | 'error' | 'timeout'

export const ROUTE_STYLE_TIMEOUT_MS = 2500
const MAX_STYLE_ATTEMPTS = 2

export interface RouteStyleLoadResult {
  ok: boolean
  failed: RouteStyleGroup[]
  timedOut: boolean
}

const pendingLoads = new Map<RouteStyleGroup, Promise<StylesheetState>>()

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

function stylesheetState(link: HTMLLinkElement): StylesheetState | 'loading' {
  const recorded = link.dataset.xRouteState
  if (recorded === 'loaded') return 'loaded'
  if (recorded === 'error') return 'error'
  try {
    if (link.sheet !== null) {
      return link.sheet.cssRules.length > 0 ? 'loaded' : 'error'
    }
  } catch {
    return 'loaded'
  }
  return 'loading'
}

function waitForStylesheet(link: HTMLLinkElement): Promise<StylesheetState> {
  const state = stylesheetState(link)
  if (state === 'loaded' || state === 'error') return Promise.resolve(state)
  return new Promise<StylesheetState>((resolve) => {
    let settled = false
    let timer = 0
    const finish = (next: StylesheetState) => {
      if (settled) return
      settled = true
      if (timer !== 0) window.clearTimeout(timer)
      link.removeEventListener('load', onLoad)
      link.removeEventListener('error', onError)
      link.dataset.xRouteState = next === 'loaded' ? 'loaded' : 'error'
      resolve(next)
    }
    const onLoad = () => finish('loaded')
    const onError = () => finish('error')
    timer = window.setTimeout(() => finish('timeout'), ROUTE_STYLE_TIMEOUT_MS)
    link.addEventListener('load', onLoad)
    link.addEventListener('error', onError)
    const recheck = stylesheetState(link)
    if (recheck === 'loaded' || recheck === 'error') finish(recheck)
  })
}

function withRetryParam(href: string, attempt: number): string {
  const separator = href.includes('?') ? '&' : '?'
  return `${href}${separator}x-route-style-retry=${attempt}`
}

async function loadWithRetry(
  name: RouteStyleGroup,
  href: string,
): Promise<StylesheetState> {
  let lastState: StylesheetState = 'error'
  for (let attempt = 0; attempt < MAX_STYLE_ATTEMPTS; attempt += 1) {
    let link =
      attempt === 0
        ? document.querySelector<HTMLLinkElement>(`link[data-x-route-style="${name}"]`)
        : null
    if (link !== null) {
      const state = await waitForStylesheet(link)
      if (state === 'loaded') return 'loaded'
      lastState = state
      link.remove()
      continue
    }
    link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = attempt === 0 ? href : withRetryParam(href, attempt)
    link.dataset.xRouteStyle = name
    link.dataset.xRouteState = 'loading'
    document.head.append(link)
    const state = await waitForStylesheet(link)
    if (state === 'loaded') return 'loaded'
    lastState = state
    link.remove()
  }
  return lastState
}

function ensureLink(name: RouteStyleGroup, href: string): Promise<StylesheetState> {
  const pending = pendingLoads.get(name)
  if (pending !== undefined) return pending
  const promise = loadWithRetry(name, href)
  pendingLoads.set(name, promise)
  const cleanup = () => {
    if (pendingLoads.get(name) === promise) pendingLoads.delete(name)
  }
  void promise.then(cleanup, cleanup)
  return promise
}

export async function ensureRouteStyles(pathname: string): Promise<RouteStyleLoadResult> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { ok: true, failed: [], timedOut: false }
  }
  const config = (window as unknown as { __docsRouteStyles?: RouteStyleConfig }).__docsRouteStyles
  if (config === undefined) return { ok: true, failed: [], timedOut: false }
  const results = await Promise.all(
    routeStyleGroups(pathname).map(async (name) => {
      const href = config[name]
      if (href === undefined) return { name, state: 'loaded' as StylesheetState }
      return { name, state: await ensureLink(name, href) }
    }),
  )
  const failed = results.filter((result) => result.state !== 'loaded')
  return {
    ok: failed.length === 0,
    failed: failed.map((result) => result.name),
    timedOut: failed.some((result) => result.state === 'timeout'),
  }
}

export function syncRouteStyles(pathname: string): void {
  void ensureRouteStyles(pathname)
}
