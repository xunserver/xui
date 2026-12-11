'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { mergeRefs } from '../composition/merge-refs.js'
import { usePortalContainer } from '../context/portal-container.js'
import {
  PortalScopeAnchor,
  PortalScopeProvider,
  portalScopeAttributes,
  usePortalScope,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../context/portal-scope.js'
import { EnginePopover } from '../engine/adapter.js'
import { claimEscape, useEscapeLayer } from '../escape-stack.js'
import { useOpenState } from '../state/use-open-state.js'

const FloatingLayerContext = createContext<symbol | null>(null)

export type FloatingSide = 'top' | 'right' | 'bottom' | 'left'
export type FloatingAlign = 'start' | 'center' | 'end'

export type FloatingDismissReason = 'escape' | 'outside-press' | 'focus-out'

export interface FloatingOverlayProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function FloatingOverlay({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: FloatingOverlayProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const close = useCallback(() => setOpen(false), [setOpen])
  const layer = useEscapeLayer(close, resolvedOpen)
  const [scope, capture] = usePortalScopeState()
  return (
    <PortalScopeProvider scope={scope} capture={capture}>
      <PortalScopeAnchor />
      <EnginePopover.Root open={resolvedOpen} onOpenChange={setOpen}>
        <FloatingLayerContext.Provider value={layer}>{children}</FloatingLayerContext.Provider>
      </EnginePopover.Root>
    </PortalScopeProvider>
  )
}

export const FloatingOverlayTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'>
>(function FloatingOverlayTrigger(props, ref) {
  const capture = usePortalScopeCapture()
  const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
  return <EnginePopover.Trigger {...props} ref={mergedRef} />
})

export const FloatingOverlayAnchor = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<'div'>
>(function FloatingOverlayAnchor(props, ref) {
  return <EnginePopover.Anchor {...props} ref={ref} />
})

export interface FloatingOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function FloatingOverlayPortal({ container, children }: FloatingOverlayPortalProps) {
  const contextContainer = usePortalContainer()
  const scope = usePortalScope()
  return (
    <EnginePopover.Portal container={container === undefined ? contextContainer : container}>
      <div {...portalScopeAttributes(scope)} style={{ display: 'contents' }}>
        {children}
      </div>
    </EnginePopover.Portal>
  )
}

export interface FloatingOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: FloatingSide | undefined
  sideOffset?: number | undefined
  align?: FloatingAlign | undefined
  alignOffset?: number | undefined
  arrowPadding?: number | undefined
  collisionBoundary?: Element | null | Array<Element | null> | undefined
  collisionPadding?: number | Partial<Record<FloatingSide, number>> | undefined
  avoidCollisions?: boolean | undefined
  hideWhenDetached?: boolean | undefined
  onCloseAutoFocus?: ((event: Event) => void) | undefined
  onDismiss?: ((reason: FloatingDismissReason) => void) | undefined
  forceMount?: true | undefined
}

export const FloatingOverlayContent = forwardRef<HTMLDivElement, FloatingOverlayContentProps>(
  function FloatingOverlayContent({ onDismiss, style, ...props }, ref) {
    const layer = useContext(FloatingLayerContext)
    return (
      <EnginePopover.Content
        {...props}
        ref={ref}
        style={
          {
            '--xui-floating-available-width': 'var(--radix-popper-available-width, 100vw)',
            ...style,
          } as CSSProperties
        }
        onEscapeKeyDown={(event) => {
          const claimed = layer !== null && claimEscape(layer, event)
          if (!claimed) onDismiss?.('escape')
        }}
        onPointerDownOutside={() => onDismiss?.('outside-press')}
        onFocusOutside={() => onDismiss?.('focus-out')}
      />
    )
  },
)

export const FloatingOverlayClose = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'>
>(function FloatingOverlayClose(props, ref) {
  return <EnginePopover.Close {...props} ref={ref} />
})
