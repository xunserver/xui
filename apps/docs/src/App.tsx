import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import { DocsShell } from './components/DocsShell'
import { getComponent, localizedName } from './docs'
import { ui } from './i18n'
import { siteHref, stripBase } from './base'
import { parseRoute, routePath, type Route } from './router'
import { ComponentsPage } from './pages/ComponentsPage'
import { ComponentPage } from './pages/ComponentPage'
import { GuidePage } from './pages/GuidePage'
import { DemoPage } from './pages/DemoPage'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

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
  const [current, setCurrent] = useState(stripBase(path))
  const route = parseRoute(current)

  useEffect(() => {
    const onPopState = () => setCurrent(stripBase(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.title = renderRouteTitle(current)
    document.documentElement.lang = route.lang === 'zh' ? 'zh-CN' : 'en'
    document.documentElement.dataset.xLang = route.lang
  }, [current, route.lang])

  const navigate = useCallback((href: string) => {
    window.history.pushState({}, '', siteHref(href))
    setCurrent(href)
    window.scrollTo(0, 0)
  }, [])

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
      if (anchor.target !== '' && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return
      const raw = anchor.getAttribute('href')
      if (raw === null || !raw.startsWith('/') || raw.startsWith('//')) return
      const href = stripBase(raw)
      if (
        href.startsWith('/components.json') ||
        href.startsWith('/llms.txt') ||
        href.startsWith('/llms-en.txt') ||
        href.startsWith('/docs/')
      ) {
        return
      }
      if (href === '/live-demo/' || href === '/en/live-demo/' || href.startsWith('/live-demo/')) {
        event.preventDefault()
        navigate(href)
        return
      }
      event.preventDefault()
      navigate(href)
    },
    [navigate],
  )

  return (
    <div onClick={onClick}>
      <DocsShell route={route}>
        <RoutePage route={route} />
      </DocsShell>
    </div>
  )
}

export function renderRouteTitle(path: string): string {
  const route = parseRoute(path)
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
  return route.lang === 'zh' ? 'XUI 中文文档' : 'XUI documentation'
}

export { routePath }
