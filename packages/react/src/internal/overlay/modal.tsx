'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { mergeRefs } from '../composition/merge-refs.js'
import { usePortalContainer } from '../context/portal-container.js'
import {
  PortalScopeProvider,
  portalScopeAttributes,
  usePortalScope,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../context/portal-scope.js'
import { EngineDialog } from '../engine/adapter.js'
import { useOpenState } from '../state/use-open-state.js'

// Radix's DismissableLayer decides who owns Escape from `isHighestLayer`,
// captured in an effect keyed on that value. A nested layer is added to the
// shared stack in a passive effect, and lower layers only drop their Escape
// listener after a forced re-render. Until that commit a single Escape reaches
// both layers, so the lower modal closes too. Keep an XUI-owned stack that is
// updated in a layout effect: a lower layer claims Escape only for the top
// modal, which it closes itself before Radix dismisses the lower one.
interface ModalLayerEntry {
  readonly id: symbol
  readonly close: () => void
}

const modalLayers: ModalLayerEntry[] = []
const ModalLayerContext = createContext<symbol | null>(null)

export interface ModalOverlayProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function ModalOverlay({ open, defaultOpen, onOpenChange, children }: ModalOverlayProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const layer = useMemo(() => Symbol('xui-modal-layer'), [])
  const close = useCallback(() => setOpen(false), [setOpen])
  useLayoutEffect(() => {
    if (!resolvedOpen) return
    const entry: ModalLayerEntry = { id: layer, close }
    modalLayers.push(entry)
    return () => {
      const index = modalLayers.indexOf(entry)
      if (index >= 0) modalLayers.splice(index, 1)
    }
  }, [layer, close, resolvedOpen])
  const [scope, capture] = usePortalScopeState()
  return (
    <PortalScopeProvider scope={scope} capture={capture}>
      <EngineDialog.Root open={resolvedOpen} onOpenChange={setOpen} modal>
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
  function ModalOverlayContent({ 'aria-modal': ariaModal, onEscapeKeyDown, ...props }, ref) {
    const layer = useContext(ModalLayerContext)
    return (
      <EngineDialog.Content
        {...props}
        ref={ref}
        aria-modal={ariaModal ?? true}
        onEscapeKeyDown={(event) => {
          onEscapeKeyDown?.(event)
          if (event.defaultPrevented) return
          const top = modalLayers[modalLayers.length - 1]
          if (layer !== null && top !== undefined && top.id !== layer) {
            event.preventDefault()
            top.close()
          }
        }}
      />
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
