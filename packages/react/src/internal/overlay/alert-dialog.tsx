'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { EngineAlertDialog } from '../engine/adapter.js'
import { claimEscape, useEscapeLayer, type EscapeLayerHandle } from '../escape-stack.js'
import { useOpenState } from '../state/use-open-state.js'

const AlertDialogLayerContext = createContext<EscapeLayerHandle | null>(null)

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
  return (
    <EngineAlertDialog.Root open={resolvedOpen} onOpenChange={setOpen}>
      <AlertDialogLayerContext.Provider value={layer}>{children}</AlertDialogLayerContext.Provider>
    </EngineAlertDialog.Root>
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
  if (render !== undefined) {
    return <EngineAlertDialog.Trigger asChild>{render}</EngineAlertDialog.Trigger>
  }
  return <EngineAlertDialog.Trigger {...props} ref={ref} />
})

export interface AlertDialogOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function AlertDialogOverlayPortal({ container, children }: AlertDialogOverlayPortalProps) {
  return <EngineAlertDialog.Portal container={container}>{children}</EngineAlertDialog.Portal>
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
>(function AlertDialogOverlayContent({ onDismiss, 'aria-modal': ariaModal, ...props }, ref) {
  const layer = useContext(AlertDialogLayerContext)
  return (
    <EngineAlertDialog.Content
      {...props}
      ref={ref}
      aria-modal={ariaModal ?? true}
      onEscapeKeyDown={(event) => {
        const claimed = layer !== null && claimEscape(layer, event)
        if (!claimed) onDismiss?.('escape')
      }}
    />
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
