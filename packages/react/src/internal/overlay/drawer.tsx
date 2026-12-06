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
import { EngineDialog } from '../engine/adapter.js'
import { claimEscape, useEscapeLayer, type EscapeLayerHandle } from '../escape-stack.js'
import { useOpenState } from '../state/use-open-state.js'

const DrawerLayerContext = createContext<EscapeLayerHandle | null>(null)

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
  return (
    <EngineDialog.Root open={resolvedOpen} onOpenChange={setOpen} modal>
      <DrawerLayerContext.Provider value={layer}>{children}</DrawerLayerContext.Provider>
    </EngineDialog.Root>
  )
}

export interface DrawerOverlayTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  type?: 'button' | 'submit' | 'reset' | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const DrawerOverlayTrigger = forwardRef<HTMLButtonElement, DrawerOverlayTriggerProps>(
  function DrawerOverlayTrigger({ render, ...props }, ref) {
    if (render !== undefined) {
      return <EngineDialog.Trigger asChild>{render}</EngineDialog.Trigger>
    }
    return <EngineDialog.Trigger {...props} ref={ref} />
  },
)

export interface DrawerOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function DrawerOverlayPortal({ container, children }: DrawerOverlayPortalProps) {
  return <EngineDialog.Portal container={container}>{children}</EngineDialog.Portal>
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
  function DrawerOverlayContent({ side = 'right', onDismiss, 'aria-modal': ariaModal, ...props }, ref) {
    const layer = useContext(DrawerLayerContext)
    return (
      <EngineDialog.Content
        {...props}
        ref={ref}
        data-side={side}
        aria-modal={ariaModal ?? true}
        onEscapeKeyDown={(event) => {
          const claimed = layer !== null && claimEscape(layer, event)
          if (!claimed) onDismiss?.('escape')
        }}
        onPointerDownOutside={() => onDismiss?.('outside-press')}
      />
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
