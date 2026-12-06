'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { usePortalContainer } from '../context/portal-container.js'
import { EngineDialog } from '../engine/adapter.js'
import { useOpenState } from '../state/use-open-state.js'

export interface ModalOverlayProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  modal?: boolean | undefined
  children?: ReactNode
}

export function ModalOverlay({
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  children,
}: ModalOverlayProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  return (
    <EngineDialog.Root open={resolvedOpen} onOpenChange={setOpen} modal={modal}>
      {children}
    </EngineDialog.Root>
  )
}

export const ModalOverlayTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'>
>(function ModalOverlayTrigger(props, ref) {
  return <EngineDialog.Trigger {...props} ref={ref} />
})

export interface ModalOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function ModalOverlayPortal({ container, children }: ModalOverlayPortalProps) {
  const contextContainer = usePortalContainer()
  return (
    <EngineDialog.Portal container={container === undefined ? contextContainer : container}>
      {children}
    </EngineDialog.Portal>
  )
}

export interface ModalOverlayBackdropProps extends ComponentPropsWithoutRef<'div'> {
  forceMount?: true | undefined
}

export const ModalOverlayBackdrop = forwardRef<HTMLDivElement, ModalOverlayBackdropProps>(
  function ModalOverlayBackdrop(props, ref) {
    return <EngineDialog.Overlay {...props} ref={ref} />
  },
)

export interface ModalOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
  onPointerDownOutside?: ((event: Event) => void) | undefined
  onFocusOutside?: ((event: Event) => void) | undefined
  onInteractOutside?: ((event: Event) => void) | undefined
  onOpenAutoFocus?: ((event: Event) => void) | undefined
  onCloseAutoFocus?: ((event: Event) => void) | undefined
  forceMount?: true | undefined
}

export const ModalOverlayContent = forwardRef<HTMLDivElement, ModalOverlayContentProps>(
  function ModalOverlayContent(props, ref) {
    return <EngineDialog.Content {...props} ref={ref} />
  },
)

export const ModalOverlayTitle = forwardRef<
  HTMLHeadingElement,
  ComponentPropsWithoutRef<'h2'>
>(function ModalOverlayTitle(props, ref) {
  return <EngineDialog.Title {...props} ref={ref} />
})

export const ModalOverlayDescription = forwardRef<
  HTMLParagraphElement,
  ComponentPropsWithoutRef<'p'>
>(function ModalOverlayDescription(props, ref) {
  return <EngineDialog.Description {...props} ref={ref} />
})

export const ModalOverlayClose = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'>
>(function ModalOverlayClose(props, ref) {
  return <EngineDialog.Close {...props} ref={ref} />
})
