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
import { EngineAlertDialog } from '../engine/adapter.js'
import { claimEscape, useEscapeLayer } from '../escape-stack.js'
import { ScopedPortalContent } from '../scoped-portal.js'
import { useOpenState } from '../state/use-open-state.js'

const AlertDialogLayerContext = createContext<symbol | null>(null)

export type AlertDialogDismissReason = 'escape'

export interface AlertDialogOverlayRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function AlertDialogOverlayRoot({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: AlertDialogOverlayRootProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const close = useCallback(() => setOpen(false), [setOpen])
  const layer = useEscapeLayer(close, resolvedOpen)
  const [scope, capture] = usePortalScopeState()
  return (
    <PortalScopeProvider scope={scope} capture={capture}>
      <PortalScopeAnchor />
      <EngineAlertDialog.Root open={resolvedOpen} onOpenChange={setOpen}>
        <AlertDialogLayerContext.Provider value={layer}>{children}</AlertDialogLayerContext.Provider>
      </EngineAlertDialog.Root>
    </PortalScopeProvider>
  )
}

export interface AlertDialogOverlayTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  type?: 'button' | 'submit' | 'reset' | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const AlertDialogOverlayTrigger = forwardRef<
  HTMLButtonElement,
  AlertDialogOverlayTriggerProps
>(function AlertDialogOverlayTrigger({ render, ...props }, ref) {
  const capture = usePortalScopeCapture()
  const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
  if (render !== undefined) {
    return (
      <EngineAlertDialog.Trigger asChild ref={capture}>
        {render}
      </EngineAlertDialog.Trigger>
    )
  }
  return <EngineAlertDialog.Trigger {...props} ref={mergedRef} />
})

export interface AlertDialogOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function AlertDialogOverlayPortal({ container, children }: AlertDialogOverlayPortalProps) {
  const contextContainer = usePortalContainer()
  return (
    <EngineAlertDialog.Portal container={container === undefined ? contextContainer : container}>
      <ScopedPortalContent>{children}</ScopedPortalContent>
    </EngineAlertDialog.Portal>
  )
}

export const AlertDialogOverlayBackdrop = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<'div'>
>(function AlertDialogOverlayBackdrop(props, ref) {
  return <EngineAlertDialog.Overlay {...props} ref={ref} />
})

export interface AlertDialogOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  onDismiss?: ((reason: AlertDialogDismissReason) => void) | undefined
}

export const AlertDialogOverlayContent = forwardRef<
  HTMLDivElement,
  AlertDialogOverlayContentProps
>(function AlertDialogOverlayContent(
  { onDismiss, 'aria-modal': ariaModal, children, ...props },
  ref,
) {
  const layer = useContext(AlertDialogLayerContext)
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const mergedRef = useMemo(() => mergeRefs(ref, setContainer), [ref])
  return (
    <EngineAlertDialog.Content
      {...props}
      ref={mergedRef}
      aria-modal={ariaModal ?? true}
      onEscapeKeyDown={(event) => {
        const claimed = layer !== null && claimEscape(layer, event)
        if (!claimed) onDismiss?.('escape')
      }}
    >
      <PortalContainerProvider container={container}>{children}</PortalContainerProvider>
    </EngineAlertDialog.Content>
  )
})

export const AlertDialogOverlayTitle = forwardRef<
  HTMLHeadingElement,
  ComponentPropsWithoutRef<'h2'>
>(function AlertDialogOverlayTitle(props, ref) {
  return <EngineAlertDialog.Title {...props} ref={ref} />
})

export const AlertDialogOverlayDescription = forwardRef<
  HTMLParagraphElement,
  ComponentPropsWithoutRef<'p'>
>(function AlertDialogOverlayDescription(props, ref) {
  return <EngineAlertDialog.Description {...props} ref={ref} />
})

export interface AlertDialogOverlayActionProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  type?: 'button' | 'submit' | 'reset' | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const AlertDialogOverlayAction = forwardRef<HTMLButtonElement, AlertDialogOverlayActionProps>(
  function AlertDialogOverlayAction({ render, ...props }, ref) {
    if (render !== undefined) {
      return <EngineAlertDialog.Action asChild>{render}</EngineAlertDialog.Action>
    }
    return <EngineAlertDialog.Action {...props} ref={ref} />
  },
)

export const AlertDialogOverlayCancel = forwardRef<HTMLButtonElement, AlertDialogOverlayActionProps>(
  function AlertDialogOverlayCancel({ render, ...props }, ref) {
    if (render !== undefined) {
      return <EngineAlertDialog.Cancel asChild>{render}</EngineAlertDialog.Cancel>
    }
    return <EngineAlertDialog.Cancel {...props} ref={ref} />
  },
)
