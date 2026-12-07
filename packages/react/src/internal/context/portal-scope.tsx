'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export interface PortalScope {
  theme?: string | undefined
  density?: string | undefined
}

const EMPTY_SCOPE: PortalScope = Object.freeze({})

declare const process: { versions?: { node?: string } } | undefined

const useIsomorphicLayoutEffect =
  typeof process !== 'undefined' && process.versions?.node !== undefined
    ? useEffect
    : useLayoutEffect

export function readPortalScope(element: Element | null): PortalScope {
  if (element === null) return EMPTY_SCOPE
  const theme = element.closest('[data-xui-theme]')?.getAttribute('data-xui-theme')
  const density = element.closest('[data-xui-density]')?.getAttribute('data-xui-density')
  return {
    theme: theme ?? undefined,
    density: density ?? undefined,
  }
}

export interface PortalScopeContextValue {
  scope: PortalScope
  capture: (element: Element | null) => void
}

const NOOP_CAPTURE = (_element: Element | null): void => undefined

const PortalScopeContext = createContext<PortalScopeContextValue>({
  scope: EMPTY_SCOPE,
  capture: NOOP_CAPTURE,
})

export interface PortalScopeProviderProps {
  scope: PortalScope
  capture: (element: Element | null) => void
  children?: ReactNode
}

export function PortalScopeProvider({ scope, capture, children }: PortalScopeProviderProps) {
  return (
    <PortalScopeContext.Provider value={{ scope, capture }}>
      {children}
    </PortalScopeContext.Provider>
  )
}

export function usePortalScope(): PortalScope {
  return useContext(PortalScopeContext).scope
}

export function usePortalScopeCapture(): (element: Element | null) => void {
  return useContext(PortalScopeContext).capture
}

export function usePortalScopeState(): readonly [
  PortalScope,
  (element: Element | null) => void,
] {
  const [scope, setScope] = useState<PortalScope>(EMPTY_SCOPE)
  const capture = useCallback((element: Element | null) => {
    if (element === null) return
    const next = readPortalScope(element)
    setScope((previous) =>
      previous.theme === next.theme && previous.density === next.density ? previous : next,
    )
  }, [])
  return [scope, capture] as const
}

export function PortalScopeAnchor() {
  const capture = usePortalScopeCapture()
  const ref = useRef<HTMLDivElement>(null)
  useIsomorphicLayoutEffect(() => {
    capture(ref.current)
  }, [capture])
  return <div ref={ref} hidden data-xui-scope-anchor="" />
}

export function portalScopeAttributes(scope: PortalScope): {
  'data-xui-theme': string | undefined
  'data-xui-density': string | undefined
} {
  return {
    'data-xui-theme': scope.theme,
    'data-xui-density': scope.density,
  }
}
