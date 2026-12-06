'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { usePortalContainer } from '../context/portal-container.js'
import { EnginePopover } from '../engine/adapter.js'
import { useOpenState } from '../state/use-open-state.js'
import type { PositionAlign, PositionSide } from './position.js'

export interface FloatingOverlayProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  modal?: boolean | undefined
  children?: ReactNode
}

export function FloatingOverlay({
  open,
  defaultOpen,
  onOpenChange,
  modal = false,
  children,
}: FloatingOverlayProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  return (
    <EnginePopover.Root open={resolvedOpen} onOpenChange={setOpen} modal={modal}>
      {children}
    </EnginePopover.Root>
  )
}

export const FloatingOverlayTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'>
>(function FloatingOverlayTrigger(props, ref) {
  return <EnginePopover.Trigger {...props} ref={ref} />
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
  return (
    <EnginePopover.Portal container={container === undefined ? contextContainer : container}>
      {children}
    </EnginePopover.Portal>
  )
}

export interface FloatingOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: PositionSide | undefined
  sideOffset?: number | undefined
  align?: PositionAlign | undefined
  alignOffset?: number | undefined
  arrowPadding?: number | undefined
  avoidCollisions?: boolean | undefined
  collisionBoundary?: Element | null | Array<Element | null> | undefined
  collisionPadding?: number | Partial<Record<PositionSide, number>> | undefined
  hideWhenDetached?: boolean | undefined
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
  onPointerDownOutside?: ((event: Event) => void) | undefined
  onFocusOutside?: ((event: Event) => void) | undefined
  onInteractOutside?: ((event: Event) => void) | undefined
  onOpenAutoFocus?: ((event: Event) => void) | undefined
  onCloseAutoFocus?: ((event: Event) => void) | undefined
  forceMount?: true | undefined
}

export const FloatingOverlayContent = forwardRef<HTMLDivElement, FloatingOverlayContentProps>(
  function FloatingOverlayContent(props, ref) {
    return <EnginePopover.Content {...props} ref={ref} />
  },
)

export const FloatingOverlayClose = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'>
>(function FloatingOverlayClose(props, ref) {
  return <EnginePopover.Close {...props} ref={ref} />
})
