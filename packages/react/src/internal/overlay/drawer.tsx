'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { mergeRefs } from '../composition/merge-refs.js'
import { PortalContainerProvider, usePortalContainer } from '../context/portal-container.js'
import {
  PortalScopeAnchor,
  PortalScopeProvider,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../context/portal-scope.js'
import { EngineDialog } from '../engine/adapter.js'
import { claimEscape, useEscapeLayer } from '../escape-stack.js'
import { ScopedPortalContent } from '../scoped-portal.js'
import { useOpenState } from '../state/use-open-state.js'

const DrawerLayerContext = createContext<symbol | null>(null)

export type DrawerSide = 'top' | 'right' | 'bottom' | 'left'
export type DrawerDismissReason = 'escape' | 'outside-press'

export interface DrawerOverlayRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function DrawerOverlayRoot({ open, defaultOpen, onOpenChange, children }: DrawerOverlayRootProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const close = useCallback(() => setOpen(false), [setOpen])
  const layer = useEscapeLayer(close, resolvedOpen)
  const [scope, capture] = usePortalScopeState()
  return (
    <PortalScopeProvider scope={scope} capture={capture}>
      <PortalScopeAnchor />
      <EngineDialog.Root open={resolvedOpen} onOpenChange={setOpen} modal>
        <DrawerLayerContext.Provider value={layer}>{children}</DrawerLayerContext.Provider>
      </EngineDialog.Root>
    </PortalScopeProvider>
  )
}

export interface DrawerOverlayTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  type?: 'button' | 'submit' | 'reset' | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const DrawerOverlayTrigger = forwardRef<HTMLButtonElement, DrawerOverlayTriggerProps>(
  function DrawerOverlayTrigger({ render, ...props }, ref) {
    const capture = usePortalScopeCapture()
    const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
    if (render !== undefined) {
      return (
        <EngineDialog.Trigger asChild ref={capture}>
          {render}
        </EngineDialog.Trigger>
      )
    }
    return <EngineDialog.Trigger {...props} ref={mergedRef} />
  },
)

export interface DrawerOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function DrawerOverlayPortal({ container, children }: DrawerOverlayPortalProps) {
  const contextContainer = usePortalContainer()
  return (
    <EngineDialog.Portal container={container === undefined ? contextContainer : container}>
      <ScopedPortalContent>{children}</ScopedPortalContent>
    </EngineDialog.Portal>
  )
}

export const DrawerOverlayBackdrop = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function DrawerOverlayBackdrop(props, ref) {
    return <EngineDialog.Overlay {...props} ref={ref} />
  },
)

export interface DrawerOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: DrawerSide | undefined
  onDismiss?: ((reason: DrawerDismissReason) => void) | undefined
}

export const DrawerOverlayContent = forwardRef<HTMLDivElement, DrawerOverlayContentProps>(
  function DrawerOverlayContent(
    { side = 'right', onDismiss, 'aria-modal': ariaModal, children, ...props },
    ref,
  ) {
    const layer = useContext(DrawerLayerContext)
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    const mergedRef = useMemo(() => mergeRefs(ref, setContainer), [ref])
    return (
      <EngineDialog.Content
        {...props}
        ref={mergedRef}
        data-side={side}
        aria-modal={ariaModal ?? true}
        onEscapeKeyDown={(event) => {
          const claimed = layer !== null && claimEscape(layer, event)
          if (!claimed) onDismiss?.('escape')
        }}
        onPointerDownOutside={() => onDismiss?.('outside-press')}
      >
        <PortalContainerProvider container={container}>{children}</PortalContainerProvider>
      </EngineDialog.Content>
    )
  },
)

export const DrawerOverlayTitle = forwardRef<HTMLHeadingElement, ComponentPropsWithoutRef<'h2'>>(
  function DrawerOverlayTitle(props, ref) {
    return <EngineDialog.Title {...props} ref={ref} />
  },
)

export const DrawerOverlayDescription = forwardRef<
  HTMLParagraphElement,
  ComponentPropsWithoutRef<'p'>
>(function DrawerOverlayDescription(props, ref) {
  return <EngineDialog.Description {...props} ref={ref} />
})

export const DrawerOverlayClose = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<'button'>>(
  function DrawerOverlayClose(props, ref) {
    return <EngineDialog.Close {...props} ref={ref} />
  },
)
