import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import { DocsShell } from './components/DocsShell'
import { getComponent } from './docs'
import { siteHref, stripBase } from './base'
import { parseRoute, type Route } from './router'
import { ComponentsPage } from './pages/ComponentsPage'
import { ComponentPage } from './pages/ComponentPage'
import { GuidePage } from './pages/GuidePage'
import { DemoPage } from './pages/DemoPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

function RoutePage({ route }: { route: Route }) {
  switch (route.kind) {
    case 'home':
      return <HomePage />
    case 'demo':
      return <DemoPage />
    case 'components':
      return <ComponentsPage />
    case 'component':
      return <ComponentPage slug={route.slug} />
    case 'guide':
      return <GuidePage slug={route.slug} />
    case 'not-found':
      return <NotFoundPage />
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
  }, [current])

  const navigate = useCallback((href: string) => {
    window.history.pushState({}, '', siteHref(href))
    setCurrent(href)
    window.scrollTo(0, 0)
  }, [])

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
        href.startsWith('/docs/') ||
        href.startsWith('/demo/') && anchor.target === '_blank'
      ) {
        return
      }
      if (href === '/demo/' || href.startsWith('/demo/')) {
        event.preventDefault()
        navigate('/demo/')
        return
      }
      event.preventDefault()
      navigate(href)
    },
    [navigate],
  )

  return (
    <div onClick={onClick}>
      <DocsShell>
        <RoutePage route={route} />
      </DocsShell>
    </div>
  )
}

export function renderRouteTitle(path: string): string {
  const route = parseRoute(path)
  if (route.kind === 'component') {
    const component = getComponent(route.slug)
    return `${component?.name ?? route.slug} · XUI`
  }
  if (route.kind === 'guide') {
    const labels = {
      installation: 'Installation',
      theming: 'Theming',
      ai: 'AI guide',
      'data-grid': 'DataGrid',
    } as const
    return `${labels[route.slug]} · XUI guides`
  }
  if (route.kind === 'demo') return 'Live demo · XUI'
  if (route.kind === 'components') return 'Components · XUI'
  return 'XUI documentation'
}
