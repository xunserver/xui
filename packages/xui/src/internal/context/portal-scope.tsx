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
  const themeElement = element.closest('[data-x-theme]')
  const densityElement = element.closest('[data-x-density]')
  // A scope on the document root is live: omit it from the portal wrapper so
  // the portaled subtree inherits the current root theme/density. Writing the
  // mount-time value would pin an already-open or later-opened overlay to the
  // old theme after a CSS-only switch. Nested explicit scopes still travel.
  const root = typeof document === 'undefined' ? null : document.documentElement
  return {
    theme:
      themeElement === root
        ? undefined
        : (themeElement?.getAttribute('data-x-theme') ?? undefined),
    density:
      densityElement === root
        ? undefined
        : (densityElement?.getAttribute('data-x-density') ?? undefined),
  }
}

export type PortalScopeCaptureSource = 'trigger' | 'anchor'

export interface PortalScopeContextValue {
  scope: PortalScope
  capture: (element: Element | null, source?: PortalScopeCaptureSource) => void
}

const NOOP_CAPTURE = (_element: Element | null, _source?: PortalScopeCaptureSource): void =>
  undefined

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
  const capture = useContext(PortalScopeContext).capture
  return useCallback((element: Element | null) => capture(element, 'trigger'), [capture])
}

export function usePortalScopeAnchorCapture(): (element: Element | null) => void {
  const capture = useContext(PortalScopeContext).capture
  return useCallback((element: Element | null) => capture(element, 'anchor'), [capture])
}

export function usePortalScopeState(): readonly [
  PortalScope,
  (element: Element | null, source?: PortalScopeCaptureSource) => void,
] {
  const [scope, setScope] = useState<PortalScope>(EMPTY_SCOPE)
  // Trigger capture wins over the root anchor. Refs attach before layout
  // effects, so a rendered Trigger marks this before the anchor effect runs;
  // the flag also keeps a late/misplaced anchor from overriding it.
  const triggerCaptured = useRef(false)
  const capture = useCallback(
    (element: Element | null, source: PortalScopeCaptureSource = 'anchor') => {
      if (element === null) return
      if (source === 'anchor' && triggerCaptured.current) return
      if (source === 'trigger') triggerCaptured.current = true
      const next = readPortalScope(element)
      setScope((previous) =>
        previous.theme === next.theme && previous.density === next.density ? previous : next,
      )
    },
    [],
  )
  return [scope, capture] as const
}

export function PortalScopeAnchor() {
  const capture = usePortalScopeAnchorCapture()
  const ref = useRef<HTMLDivElement>(null)
  useIsomorphicLayoutEffect(() => {
    capture(ref.current)
  }, [capture])
  return <div ref={ref} hidden data-x-scope-anchor="" />
}

export function portalScopeAttributes(scope: PortalScope): {
  'data-x-theme': string | undefined
  'data-x-density': string | undefined
} {
  return {
    'data-x-theme': scope.theme,
    'data-x-density': scope.density,
  }
}
