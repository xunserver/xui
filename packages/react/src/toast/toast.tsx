'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { joinClassNames } from '../internal/composition/join-class-names.js'
import {
  PortalScopeProvider,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../internal/context/portal-scope.js'
import { ScopedPortalContent } from '../internal/scoped-portal.js'

declare const process: { versions?: { node?: string } } | undefined

const useIsomorphicLayoutEffect =
  typeof process !== 'undefined' && process.versions?.node !== undefined
    ? useEffect
    : useLayoutEffect

export type ToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface ToastOptions {
  title: string
  description?: string | undefined
  tone?: ToastTone | undefined
  duration?: number | undefined
}

export interface ToastApi {
  show: (options: ToastOptions) => string
  dismiss: (id: string) => void
}

interface ToastRecord {
  id: string
  title: string
  description?: string | undefined
  tone: ToastTone
  duration: number
}

interface ToastContextValue extends ToastApi {
  toasts: ToastRecord[]
  label: string
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastApi {
  const context = useContext(ToastContext)
  if (context === null) {
    throw new Error('useToast must be used within a Toast.Provider.')
  }
  return context
}

export interface ToastProviderProps {
  children?: ReactNode
  duration?: number | undefined
  max?: number | undefined
  label?: string | undefined
}

export function ToastProvider({
  children,
  duration = 5000,
  max = 4,
  label = 'Notifications',
}: ToastProviderProps) {
  const [scope, capture] = usePortalScopeState()
  const [toasts, setToasts] = useState<ToastRecord[]>([])
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const counter = useRef(0)

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id)
    if (timer !== undefined) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
    setToasts((previous) => previous.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    (options: ToastOptions) => {
      counter.current += 1
      const id = `xui-toast-${counter.current}`
      if (max <= 0) return id
      const record: ToastRecord = {
        id,
        title: options.title,
        description: options.description,
        tone: options.tone ?? 'neutral',
        duration: options.duration ?? duration,
      }
      setToasts((previous) => {
        const next = [...previous, record]
        const limit = Math.max(max, 0)
        const removed = limit === 0 ? next : next.slice(0, Math.max(next.length - limit, 0))
        for (const dropped of removed) {
          const timer = timers.current.get(dropped.id)
          if (timer !== undefined) {
            clearTimeout(timer)
            timers.current.delete(dropped.id)
          }
        }
        return limit === 0 ? [] : next.slice(-limit)
      })
      const timer = setTimeout(() => dismiss(id), record.duration)
      timers.current.set(id, timer)
      return id
    },
    [dismiss, duration, max],
  )

  useEffect(() => {
    const activeTimers = timers.current
    return () => {
      for (const timer of activeTimers.values()) clearTimeout(timer)
      activeTimers.clear()
    }
  }, [])

  const value = useMemo<ToastContextValue>(
    () => ({ show, dismiss, toasts, label }),
    [show, dismiss, toasts, label],
  )

  return (
    <PortalScopeProvider scope={scope} capture={capture}>
      <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
    </PortalScopeProvider>
  )
}

export interface ToastViewportProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  container?: Element | DocumentFragment | null | undefined
}

export const ToastViewport = forwardRef<HTMLDivElement, ToastViewportProps>(
  function ToastViewport({ className, container, ...props }, ref) {
    const context = useContext(ToastContext)
    if (context === null) {
      throw new Error('Toast.Viewport must be used within a Toast.Provider.')
    }
    const capture = usePortalScopeCapture()
    const anchorRef = useRef<HTMLDivElement>(null)
    useIsomorphicLayoutEffect(() => {
      capture(anchorRef.current)
    }, [capture])
    const viewport = (
      <ScopedPortalContent>
        <div
          {...props}
          ref={ref}
          role="region"
          aria-label={context.label}
          data-testid="toast-viewport"
          className={joinClassNames('xui-toast-viewport', className)}
        >
          {context.toasts.map((toast) => (
            <div
              key={toast.id}
              className="xui-toast"
              data-tone={toast.tone}
              data-state="open"
              role={toast.tone === 'danger' ? 'alert' : 'status'}
            >
              <div className="xui-toast-content">
                <p className="xui-toast-title">{toast.title}</p>
                {toast.description !== undefined ? (
                  <p className="xui-toast-description">{toast.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                className="xui-toast-close"
                aria-label="Dismiss notification"
                onClick={() => context.dismiss(toast.id)}
              >
                {'×'}
              </button>
            </div>
          ))}
        </div>
      </ScopedPortalContent>
    )
    return (
      <>
        <div ref={anchorRef} hidden data-xui-toast-anchor="" />
        {container === undefined || container === null
          ? viewport
          : createPortal(viewport, container)}
      </>
    )
  },
)
