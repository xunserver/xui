import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'

document.documentElement.dataset.xBooted = '1'
document.documentElement.dataset.xJs = '1'

if (import.meta.env.DEV) {
  void Promise.all([
    import('./route-styles/base.css'),
    import('./route-styles/home.css'),
    import('./route-styles/catalog.css'),
    import('./route-styles/detail.css'),
    import('./route-styles/guides.css'),
    import('./route-styles/design-system.css'),
    import('./route-styles/live-demo.css'),
  ])
}
import { stripBase } from './base'

function storageAvailable(storage: Storage): boolean {
  const probe = '__docs_storage_probe__'
  try {
    const previous = storage.getItem(probe)
    storage.setItem(probe, '1')
    const stored = storage.getItem(probe)
    if (previous === null) storage.removeItem(probe)
    else storage.setItem(probe, previous)
    return stored === '1'
  } catch {
    return false
  }
}

function installSafeStorage(): void {
  let native: Storage | null = null
  try {
    native = window.localStorage
  } catch {
    native = null
  }
  if (native !== null && storageAvailable(native)) return

  const memory = new Map<string, string>()
  const safe: Storage = {
    get length() {
      try {
        if (native !== null) return native.length
      } catch {
        // Fall through to the in-memory copy.
      }
      return memory.size
    },
    key(index: number) {
      try {
        if (native !== null) return native.key(index)
      } catch {
        // Fall through to the in-memory copy.
      }
      return [...memory.keys()][index] ?? null
    },
    getItem(key: string) {
      try {
        if (native !== null) return native.getItem(key)
      } catch {
        // Fall through to the in-memory copy.
      }
      return memory.has(key) ? (memory.get(key) ?? null) : null
    },
    setItem(key: string, value: string) {
      memory.set(key, String(value))
      try {
        native?.setItem(key, String(value))
      } catch {
        // Keep the in-memory value for this page session.
      }
    },
    removeItem(key: string) {
      memory.delete(key)
      try {
        native?.removeItem(key)
      } catch {
        // Keep the in-memory removal for this page session.
      }
    },
    clear() {
      memory.clear()
      try {
        native?.clear()
      } catch {
        // Keep the in-memory clear for this page session.
      }
    },
  }
  try {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get: () => safe,
    })
  } catch {
    // Some browsers lock localStorage; inline preference scripts still catch.
  }
}

installSafeStorage()

const container = document.getElementById('root')
if (container === null) throw new Error('Missing #root element')

const currentPathname = stripBase(window.location.pathname) || '/'
const appPath = `${currentPathname}${window.location.search}${window.location.hash}`
const notFoundShell = document.documentElement.dataset.xNotFound === '1'
const serverRoute = document.documentElement.dataset.xRoute
const clientRender = document.documentElement.dataset.xClientRender === '1'
const tree = (
  <StrictMode>
    <App path={appPath} />
  </StrictMode>
)

if (
  notFoundShell ||
  serverRoute === undefined ||
  serverRoute !== currentPathname ||
  clientRender
) {
  createRoot(container).render(tree)
  if (notFoundShell) {
    const removeFallback = () => {
      document.getElementById('not-found-fallback')?.remove()
    }
    if (container.childElementCount > 0) {
      removeFallback()
    } else {
      const observer = new MutationObserver(() => {
        if (container.childElementCount === 0) return
        observer.disconnect()
        removeFallback()
      })
      observer.observe(container, { childList: true })
    }
  }
} else {
  hydrateRoot(container, tree)
}
