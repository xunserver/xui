import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { DocsShell } from './components/DocsShell'
import { getComponent, localizedName } from './docs'
import { ui } from './i18n'
import { hasSiteBase, siteRouteHref, stripBase } from './base'
import { parseRoute, routePath, type Route } from './router'
import { ensureRouteStyles, syncRouteStyles } from './routeStyles'
import { ComponentsPage } from './pages/ComponentsPage'
import { ComponentPage } from './pages/ComponentPage'
import { GuidePage } from './pages/GuidePage'
import { DemoPage } from './pages/DemoPage'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

interface LocationState {
  pathname: string
  search: string
  hash: string
}

const SCROLL_GAP_VAR = '--x-space-4'

function parseLocation(input: string): LocationState {
  let url: URL
  try {
    url = new URL(input.startsWith('/') ? input : `/${input}`, 'http://xui.invalid')
  } catch {
    return { pathname: '/', search: '', hash: '' }
  }
  return {
    pathname: url.pathname === '' ? '/' : url.pathname,
    search: url.search,
    hash: url.hash,
  }
}

function locationFromWindow(): LocationState {
  const pathname = stripBase(window.location.pathname)
  return {
    pathname: pathname === '' ? '/' : pathname,
    search: window.location.search,
    hash: window.location.hash,
  }
}

function resolveRoute(pathname: string): Route {
  const route = parseRoute(pathname)
  if (route.kind === 'component' && getComponent(route.slug) === undefined) {
    return { lang: route.lang, kind: 'not-found', pathname: pathname.split(/[?#]/, 1)[0] || '/' }
  }
  return route
}

function shouldKeepDefaultNavigation(pathname: string): boolean {
  if (pathname === '/components.json' || pathname === '/llms.txt' || pathname === '/llms-en.txt') {
    return true
  }
  if (pathname === '/docs' || pathname.startsWith('/docs/')) return true
  if (pathname === '/demo' || pathname.startsWith('/demo/')) return true
  return false
}

function readCssPixels(property: string): number | null {
  if (typeof window === 'undefined') return null
  const raw = getComputedStyle(document.documentElement).getPropertyValue(property).trim()
  if (raw.length === 0) return null
  const match = /^(-?\d*\.?\d+)(px|rem)?$/.exec(raw)
  if (match === null) return null
  const value = Number(match[1])
  if (!Number.isFinite(value)) return null
  if (match[2] === 'rem') {
    const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
    return value * (Number.isFinite(rootSize) && rootSize > 0 ? rootSize : 16)
  }
  return value
}

function headerOffset(): number {
  const configured = readCssPixels('--docs-header')
  if (configured !== null) return configured
  const header = document.querySelector('.docs-header')
  return header instanceof HTMLElement ? header.getBoundingClientRect().height : 0
}

function scrollToHash(hash: string): boolean {
  if (typeof window === 'undefined') return false
  let id = hash.startsWith('#') ? hash.slice(1) : hash
  if (id.length === 0) return false
  try {
    id = decodeURIComponent(id)
  } catch {
    // Keep the raw fragment when it is not valid percent-encoding.
  }
  const target = document.getElementById(id)
  if (target === null) return false
  const gap = readCssPixels(SCROLL_GAP_VAR) ?? 16
  const top = target.getBoundingClientRect().top + window.scrollY - headerOffset() - gap
  window.scrollTo(0, Math.max(0, Math.round(top)))
  return true
}

function RoutePage({ route }: { route: Route }) {
  switch (route.kind) {
    case 'home':
      return <HomePage lang={route.lang} />
    case 'demo':
      return <DemoPage lang={route.lang} />
    case 'design-system':
      return <DesignSystemPage lang={route.lang} />
    case 'components':
      return <ComponentsPage lang={route.lang} />
    case 'component':
      return <ComponentPage lang={route.lang} slug={route.slug} />
    case 'guide':
      return <GuidePage lang={route.lang} slug={route.slug} />
    case 'not-found':
      return <NotFoundPage lang={route.lang} />
  }
}

export function App({ path }: { path: string }) {
  const [location, setLocation] = useState<LocationState>(() => parseLocation(path))
  const previousLocationRef = useRef<LocationState | null>(null)
  const pendingPopScrollRef = useRef<number | null>(null)
  const navigationTokenRef = useRef(0)
  const [styleNotice, setStyleNotice] = useState<{
    href: string
    timedOut: boolean
  } | null>(null)
  const route = resolveRoute(location.pathname)

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const state = event.state as { xScrollY?: unknown } | null
      const next = locationFromWindow()
      const token = ++navigationTokenRef.current
      void ensureRouteStyles(next.pathname).then((result) => {
        if (token !== navigationTokenRef.current) return
        if (!result.ok) {
          setStyleNotice({
            href: `${next.pathname}${next.search}${next.hash}`,
            timedOut: result.timedOut,
          })
          return
        }
        setStyleNotice(null)
        pendingPopScrollRef.current =
          typeof state?.xScrollY === 'number' ? state.xScrollY : null
        setLocation(next)
      })
    }
    const onHashChange = () => {
      navigationTokenRef.current += 1
      setStyleNotice(null)
      setLocation(locationFromWindow())
    }
    window.addEventListener('popstate', onPopState)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  useEffect(() => {
    document.title = renderRouteTitle(location.pathname)
    document.documentElement.lang = route.lang === 'zh' ? 'zh-CN' : 'en'
    document.documentElement.dataset.xLang = route.lang
    syncRouteStyles(location.pathname)
  }, [location.pathname, route.lang])

  useEffect(() => {
    const previous = previousLocationRef.current
    previousLocationRef.current = location
    if (location.hash.length > 0) {
      const hash = location.hash
      scrollToHash(hash)
      const frame = window.requestAnimationFrame(() => {
        scrollToHash(hash)
      })
      let observer: ResizeObserver | null = null
      let disconnectTimer: number | null = null
      const scheduleDisconnect = () => {
        if (disconnectTimer !== null) window.clearTimeout(disconnectTimer)
        disconnectTimer = window.setTimeout(() => {
          observer?.disconnect()
          observer = null
        }, 600)
      }
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => {
          scrollToHash(hash)
          scheduleDisconnect()
        })
        observer.observe(document.body)
        scheduleDisconnect()
      }
      pendingPopScrollRef.current = null
      return () => {
        window.cancelAnimationFrame(frame)
        if (disconnectTimer !== null) window.clearTimeout(disconnectTimer)
        observer?.disconnect()
      }
    }
    if (pendingPopScrollRef.current !== null) {
      const scrollY = pendingPopScrollRef.current
      pendingPopScrollRef.current = null
      window.scrollTo(0, scrollY)
      return undefined
    }
    const isNewPage = previous === null || previous.pathname !== location.pathname
    if (isNewPage) window.scrollTo(0, 0)
    return undefined
  }, [location.pathname, location.search, location.hash])

  const recordScrollPosition = useCallback(() => {
    try {
      const current = window.history.state
      const state =
        current !== null && typeof current === 'object'
          ? { ...(current as Record<string, unknown>), xScrollY: window.scrollY }
          : { xScrollY: window.scrollY }
      window.history.replaceState(state, '')
    } catch {
      // History state can be unavailable; navigation still proceeds.
    }
  }, [])

  const navigate = useCallback(
    (href: string) => {
      recordScrollPosition()
      const target = parseLocation(href)
      const nextHref = `${target.pathname}${target.search}${target.hash}`
      const token = ++navigationTokenRef.current
      setStyleNotice(null)
      void ensureRouteStyles(target.pathname).then((result) => {
        if (token !== navigationTokenRef.current) return
        if (!result.ok) {
          setStyleNotice({ href: nextHref, timedOut: result.timedOut })
          return
        }
        window.history.pushState({ xScrollY: 0 }, '', siteRouteHref(nextHref))
        pendingPopScrollRef.current = null
        setLocation(target)
      })
    },
    [recordScrollPosition],
  )

  useEffect(() => {
    if (route.kind !== 'home') return
    try {
      const stored = window.localStorage.getItem('x-docs-lang')
      if ((stored === 'zh' || stored === 'en') && stored !== route.lang) {
        navigate(stored === 'en' ? '/en/' : '/')
      }
    } catch {
      // Storage can be unavailable; the route language remains authoritative.
    }
  }, [navigate, route.kind, route.lang])

  const onClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target as Element | null
      const anchor = target?.closest('a')
      if (anchor === null || anchor === undefined) return
      if (anchor.hasAttribute('download')) return
      const targetAttribute = anchor.getAttribute('target')
      if (
        targetAttribute !== null &&
        targetAttribute !== '' &&
        targetAttribute.toLowerCase() !== '_self'
      ) {
        return
      }
      const raw = anchor.getAttribute('href')
      if (raw === null || raw === '' || raw.startsWith('#')) return
      let url: URL
      try {
        url = new URL(raw, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return
      if (url.protocol !== window.location.protocol) return
      if (!hasSiteBase(url.pathname)) return
      const pathname = stripBase(url.pathname)
      if (shouldKeepDefaultNavigation(pathname)) return
      const nextRoute = resolveRoute(pathname)
      if (nextRoute.kind === 'not-found') return
      event.preventDefault()
      navigate(`${pathname}${url.search}${url.hash}`)
    },
    [navigate],
  )

  const styleNoticeMessage =
    styleNotice === null
      ? null
      : route.lang === 'zh'
        ? styleNotice.timedOut
          ? '页面样式加载超时，已停留在当前页面。'
          : '页面样式加载失败，已停留在当前页面。'
        : styleNotice.timedOut
          ? 'The page styles timed out. You are still on the current page.'
          : 'The page styles failed to load. You are still on the current page.'

  return (
    <div onClick={onClick}>
      {styleNotice !== null ? (
        <div
          className="x-route-style-error"
          data-testid="route-style-error"
          role="alert"
        >
          <span>{styleNoticeMessage}</span>
          <button
            type="button"
            data-testid="route-style-retry"
            onClick={() => {
              const href = styleNotice.href
              setStyleNotice(null)
              navigate(href)
            }}
          >
            {route.lang === 'zh' ? '重试' : 'Retry'}
          </button>
        </div>
      ) : null}
      <DocsShell route={route} search={location.search} hash={location.hash}>
        <RoutePage route={route} />
      </DocsShell>
    </div>
  )
}

export function renderRouteTitle(path: string): string {
  const route = resolveRoute(path)
  const strings = ui(route.lang)
  if (route.kind === 'component') {
    const component = getComponent(route.slug)
    const name = component === undefined ? route.slug : localizedName(component, route.lang)
    return `${name} · XUI`
  }
  if (route.kind === 'guide') {
    const labels = {
      installation: strings.installation,
      theming: strings.theming,
      ai: strings.aiGuide,
      'data-grid': strings.dataGrid,
    } as const
    return `${labels[route.slug]} · XUI`
  }
  if (route.kind === 'demo') return `${strings.demoTitle} · XUI`
  if (route.kind === 'design-system') return `${strings.designSystem} · XUI`
  if (route.kind === 'components') return `${strings.componentsTitle} · XUI`
  if (route.kind === 'not-found') return `${strings.notFoundTitle} · XUI`
  return route.lang === 'zh' ? 'XUI 中文文档' : 'XUI documentation'
}

export { routePath }
