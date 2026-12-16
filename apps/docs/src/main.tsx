import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { stripBase } from './base'
import '@xunserver/xui/theme/trading-dark.css'
import '@xunserver/xui/theme/trading-light.css'
import '@xunserver/xui/styles.css'
import '@xunserver/xui/data-grid/styles.css'
import './styles.css'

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
const tree = (
  <StrictMode>
    <App path={appPath} />
  </StrictMode>
)

if (notFoundShell || serverRoute === undefined || serverRoute !== currentPathname) {
  if (!notFoundShell && container.childElementCount > 0) container.replaceChildren()
  createRoot(container).render(tree)
  if (notFoundShell) document.getElementById('not-found-fallback')?.remove()
} else {
  hydrateRoot(container, tree)
}
