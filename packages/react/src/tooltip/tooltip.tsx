'use client'

import {
  forwardRef,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import { mergeRefs } from '../internal/composition/merge-refs.js'
import { isDevelopment } from '../internal/dev.js'
import {
  TooltipOverlayContent,
  TooltipOverlayPortal,
  TooltipOverlayProvider,
  TooltipOverlayRoot,
  TooltipOverlayTrigger,
} from '../internal/overlay/tooltip.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left'
export type TooltipAlign = 'start' | 'center' | 'end'

const interactiveSelector =
  'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

export interface TooltipProviderProps {
  delay?: number | undefined
  skipDelay?: number | undefined
  hoverableContent?: boolean | undefined
  children?: ReactNode
}

export function TooltipProvider({
  delay = 300,
  skipDelay = 300,
  hoverableContent = true,
  children,
}: TooltipProviderProps) {
  return (
    <TooltipOverlayProvider delay={delay} skipDelay={skipDelay} hoverableContent={hoverableContent}>
      {children}
    </TooltipOverlayProvider>
  )
}

export interface TooltipRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function TooltipRoot({ open, defaultOpen, onOpenChange, children }: TooltipRootProps) {
  return (
    <TooltipOverlayRoot open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </TooltipOverlayRoot>
  )
}

export interface TooltipTriggerProps extends ComponentPropsWithoutRef<'button'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const TooltipTrigger = forwardRef<HTMLElement, TooltipTriggerProps>(
  function TooltipTrigger({ className, type = 'button', render, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('xui-tooltip-trigger', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) {
        return <TooltipOverlayTrigger render={composed} />
      }
    }
    ownProps.type = type
    return (
      <TooltipOverlayTrigger
        {...(ownProps as ComponentPropsWithoutRef<'button'>)}
        ref={ref as Ref<HTMLButtonElement>}
      />
    )
  },
)

export interface TooltipContentProps extends ComponentPropsWithoutRef<'div'> {
  placement?: TooltipSide | undefined
  alignment?: TooltipAlign | undefined
  offset?: number | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<TooltipSide, number>> | undefined
}

export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(
  function TooltipContent(
    {
      className,
      placement = 'top',
      alignment = 'center',
      offset = 4,
      alignmentOffset = 0,
      keepInView = true,
      viewportPadding = 8,
      ...props
    },
    forwardedRef,
  ) {
    const warnedRef = useRef(false)

    const composedRef = useMemo(
      () =>
        mergeRefs<HTMLDivElement>((node) => {
          if (node === null) {
            warnedRef.current = false
            return
          }
          if (!isDevelopment() || warnedRef.current) return
          if (node.querySelector(interactiveSelector) !== null) {
            warnedRef.current = true
            console.error(
              '[xui] Tooltip.Content is non-interactive and must not contain focusable controls. Use Popover or a menu for interactive surfaces.',
            )
          }
        }, forwardedRef),
      [forwardedRef],
    )

    return (
      <TooltipOverlayPortal>
        <TooltipOverlayContent
          {...props}
          ref={composedRef}
          placement={placement}
          alignment={alignment}
          offset={offset}
          alignmentOffset={alignmentOffset}
          keepInView={keepInView}
          viewportPadding={viewportPadding}
          className={joinClassNames('xui-tooltip-content', className)}
        />
      </TooltipOverlayPortal>
    )
  },
)
