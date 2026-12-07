'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { mergeRefs } from '../composition/merge-refs.js'
import {
  PortalScopeAnchor,
  PortalScopeProvider,
  portalScopeAttributes,
  usePortalScope,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../context/portal-scope.js'
import { PortalContainerProvider, usePortalContainer } from '../context/portal-container.js'
import { EngineDialog } from '../engine/adapter.js'
import { claimEscape, useEscapeLayer } from '../escape-stack.js'
import { useOpenState } from '../state/use-open-state.js'

const ModalLayerContext = createContext<symbol | null>(null)

export interface ModalOverlayProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function ModalOverlay({ open, defaultOpen, onOpenChange, children }: ModalOverlayProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const closeRequested = useRef(false)
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        // The engine can request the close before XUI's Escape stack does for
        // the same keydown; emit one controlled close per tick.
        if (closeRequested.current) return
        closeRequested.current = true
        queueMicrotask(() => {
          closeRequested.current = false
        })
      }
      setOpen(next)
    },
    [setOpen],
  )
  const close = useCallback(() => handleOpenChange(false), [handleOpenChange])
  const layer = useEscapeLayer(close, resolvedOpen)
  const [scope, capture] = usePortalScopeState()
  return (
    <PortalScopeProvider scope={scope} capture={capture}>
      <PortalScopeAnchor />
      <EngineDialog.Root open={resolvedOpen} onOpenChange={handleOpenChange} modal>
        <ModalLayerContext.Provider value={layer}>{children}</ModalLayerContext.Provider>
      </EngineDialog.Root>
    </PortalScopeProvider>
  )
}

export const ModalOverlayTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'>
>(function ModalOverlayTrigger(props, ref) {
  const capture = usePortalScopeCapture()
  const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
  return <EngineDialog.Trigger {...props} ref={mergedRef} />
})

export interface ModalOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function ModalOverlayPortal({ container, children }: ModalOverlayPortalProps) {
  const contextContainer = usePortalContainer()
  const scope = usePortalScope()
  return (
    <EngineDialog.Portal container={container === undefined ? contextContainer : container}>
      <div {...portalScopeAttributes(scope)} style={{ display: 'contents' }}>
        {children}
      </div>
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
  forceMount?: true | undefined
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
}

export const ModalOverlayContent = forwardRef<HTMLDivElement, ModalOverlayContentProps>(
  function ModalOverlayContent(
    { 'aria-modal': ariaModal, onEscapeKeyDown, children, ...props },
    ref,
  ) {
    const layer = useContext(ModalLayerContext)
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    const mergedRef = useMemo(() => mergeRefs(ref, setContainer), [ref])
    return (
      <EngineDialog.Content
        {...props}
        ref={mergedRef}
        aria-modal={ariaModal ?? true}
        onEscapeKeyDown={(event) => {
          onEscapeKeyDown?.(event)
          if (event.defaultPrevented) return
          if (layer !== null) claimEscape(layer, event)
        }}
      >
        <PortalContainerProvider container={container}>{children}</PortalContainerProvider>
      </EngineDialog.Content>
    )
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
