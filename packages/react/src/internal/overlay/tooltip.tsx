'use client'

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'
import { mergeRefs } from '../composition/merge-refs.js'
import { usePortalContainer } from '../context/portal-container.js'
import {
  PortalScopeAnchor,
  PortalScopeProvider,
  usePortalScopeCapture,
  usePortalScopeState,
} from '../context/portal-scope.js'
import { EngineTooltip } from '../engine/adapter.js'
import { ScopedPortalContent } from '../scoped-portal.js'
import { useOpenState } from '../state/use-open-state.js'
import { claimEscape, useEscapeLayer } from '../escape-stack.js'

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left'
export type TooltipAlign = 'start' | 'center' | 'end'

const TooltipOpenContext = createContext<boolean | undefined>(undefined)
const TooltipLayerContext = createContext<symbol | null>(null)

export interface TooltipOverlayProviderProps {
  delay?: number | undefined
  skipDelay?: number | undefined
  hoverableContent?: boolean | undefined
  children?: ReactNode
}

export function TooltipOverlayProvider({
  delay = 300,
  skipDelay = 300,
  hoverableContent = true,
  children,
}: TooltipOverlayProviderProps) {
  return (
    <EngineTooltip.Provider
      delayDuration={delay}
      skipDelayDuration={skipDelay}
      disableHoverableContent={!hoverableContent}
    >
      {children}
    </EngineTooltip.Provider>
  )
}

export interface TooltipOverlayRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function TooltipOverlayRoot({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: TooltipOverlayRootProps) {
  const [resolvedOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange })
  const close = useCallback(() => setOpen(false), [setOpen])
  const layer = useEscapeLayer(close, resolvedOpen)
  const [scope, capture] = usePortalScopeState()
  return (
    <PortalScopeProvider scope={scope} capture={capture}>
      <PortalScopeAnchor />
      <TooltipLayerContext.Provider value={layer}>
        <TooltipOpenContext.Provider value={resolvedOpen}>
          <EngineTooltip.Root open={resolvedOpen} onOpenChange={setOpen}>
            {children}
          </EngineTooltip.Root>
        </TooltipOpenContext.Provider>
      </TooltipLayerContext.Provider>
    </PortalScopeProvider>
  )
}

export interface TooltipOverlayTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  type?: 'button' | 'submit' | 'reset' | undefined
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const TooltipOverlayTrigger = forwardRef<HTMLButtonElement, TooltipOverlayTriggerProps>(
  function TooltipOverlayTrigger({ render, ...props }, ref) {
    const capture = usePortalScopeCapture()
    const mergedRef = useMemo(() => mergeRefs(ref, capture), [ref, capture])
    if (render !== undefined) {
      return (
        <EngineTooltip.Trigger asChild ref={capture}>
          {render}
        </EngineTooltip.Trigger>
      )
    }
    return <EngineTooltip.Trigger {...props} ref={mergedRef} />
  },
)

export interface TooltipOverlayPortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function TooltipOverlayPortal({ container, children }: TooltipOverlayPortalProps) {
  const contextContainer = usePortalContainer()
  return (
    <EngineTooltip.Portal container={container === undefined ? contextContainer : container}>
      <ScopedPortalContent>{children}</ScopedPortalContent>
    </EngineTooltip.Portal>
  )
}

export interface TooltipOverlayContentProps extends ComponentPropsWithoutRef<'div'> {
  placement?: TooltipSide | undefined
  alignment?: TooltipAlign | undefined
  offset?: number | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<TooltipSide, number>> | undefined
}

export const TooltipOverlayContent = forwardRef<HTMLDivElement, TooltipOverlayContentProps>(
  function TooltipOverlayContent(
    {
      placement = 'top',
      alignment = 'center',
      offset = 4,
      alignmentOffset = 0,
      keepInView = true,
      viewportPadding = 8,
      style,
      children,
      ...props
    },
    ref,
  ) {
    const open = useContext(TooltipOpenContext)
    const layer = useContext(TooltipLayerContext)
    return (
      <EngineTooltip.Content
        {...props}
        onEscapeKeyDown={(event) => {
          if (layer !== null) claimEscape(layer, event)
        }}
        ref={ref}
        style={
          {
            '--xui-floating-available-width': 'var(--radix-popper-available-width, 100vw)',
            ...style,
          } as CSSProperties
        }
        side={placement}
        align={alignment}
        sideOffset={offset}
        alignOffset={alignmentOffset}
        avoidCollisions={keepInView}
        collisionPadding={viewportPadding}
        data-state={open === undefined ? undefined : open ? 'open' : 'closed'}
      >
        <EngineTooltip.Arrow className="xui-tooltip-arrow" width={10} height={5} aria-hidden="true" />
        {children}
      </EngineTooltip.Content>
    )
  },
)
