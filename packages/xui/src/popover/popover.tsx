'use client'

import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import {
  FloatingOverlay,
  FloatingOverlayClose,
  FloatingOverlayContent,
  FloatingOverlayPortal,
  FloatingOverlayTrigger,
} from '../internal/overlay/floating.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type PopoverSide = 'top' | 'right' | 'bottom' | 'left'
export type PopoverAlign = 'start' | 'center' | 'end'
export type PopoverDismissReason = 'escape' | 'outside-press' | 'focus-out'

type PopoverDismissHandler = (reason: PopoverDismissReason) => void

const PopoverDismissContext = createContext<PopoverDismissHandler | undefined>(undefined)

export interface PopoverRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  onDismiss?: PopoverDismissHandler | undefined
  children?: ReactNode
}

export function PopoverRoot({
  open,
  defaultOpen,
  onOpenChange,
  onDismiss,
  children,
}: PopoverRootProps) {
  return (
    <PopoverDismissContext.Provider value={onDismiss}>
      <FloatingOverlay open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        {children}
      </FloatingOverlay>
    </PopoverDismissContext.Provider>
  )
}

export interface PopoverTriggerProps extends ComponentPropsWithoutRef<'button'> {}

export const PopoverTrigger = forwardRef<HTMLButtonElement, PopoverTriggerProps>(
  function PopoverTrigger({ className, type = 'button', ...props }, ref) {
    return (
      <FloatingOverlayTrigger
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-popover-trigger', className)}
      />
    )
  },
)

export interface PopoverContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: PopoverSide | undefined
  distance?: number | undefined
  align?: PopoverAlign | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<PopoverSide, number>> | undefined
}

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(
    {
      className,
      side = 'bottom',
      distance = 4,
      align = 'center',
      alignmentOffset,
      keepInView = true,
      viewportPadding = 8,
      children,
      ...props
    },
    ref,
  ) {
    const onDismiss = useContext(PopoverDismissContext)
    return (
      <FloatingOverlayPortal>
        <FloatingOverlayContent
          {...props}
          ref={ref}
          side={side}
          sideOffset={distance}
          align={align}
          alignOffset={alignmentOffset}
          avoidCollisions={keepInView}
          collisionPadding={viewportPadding}
          onDismiss={onDismiss}
          className={joinClassNames('xui-popover-content', className)}
        >
          {children}
        </FloatingOverlayContent>
      </FloatingOverlayPortal>
    )
  },
)

export interface PopoverCloseProps extends ComponentPropsWithoutRef<'button'> {}

export const PopoverClose = forwardRef<HTMLButtonElement, PopoverCloseProps>(
  function PopoverClose({ className, type = 'button', ...props }, ref) {
    return (
      <FloatingOverlayClose
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-popover-close', className)}
      />
    )
  },
)
