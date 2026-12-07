import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import { DocsShell } from './components/DocsShell'
import { getComponent } from './docs'
import { parseRoute, type Route } from './router'
import { ComponentsPage } from './pages/ComponentsPage'
import { ComponentPage } from './pages/ComponentPage'
import { GuidePage } from './pages/GuidePage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

function RoutePage({ route }: { route: Route }) {
  switch (route.kind) {
    case 'home':
      return <HomePage />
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
  const [current, setCurrent] = useState(path)
  const route = parseRoute(current)

  useEffect(() => {
    const onPopState = () => setCurrent(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.title = renderRouteTitle(current)
  }, [current])

  const navigate = useCallback((href: string) => {
    window.history.pushState({}, '', href)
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
      const href = anchor.getAttribute('href')
      if (href === null || !href.startsWith('/') || href.startsWith('//') || href.startsWith('/components.json') || href.startsWith('/llms.txt') || href.startsWith('/docs/')) {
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
  if (route.kind === 'components') return 'Components · XUI'
  return 'XUI documentation'
}
