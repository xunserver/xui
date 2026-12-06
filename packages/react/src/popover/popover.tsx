'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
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

export interface PopoverRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  modal?: boolean | undefined
  children?: ReactNode
}

export function PopoverRoot({
  open,
  defaultOpen,
  onOpenChange,
  modal = false,
  children,
}: PopoverRootProps) {
  return (
    <FloatingOverlay
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      modal={modal}
    >
      {children}
    </FloatingOverlay>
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
  sideOffset?: number | undefined
  align?: PopoverAlign | undefined
  alignOffset?: number | undefined
  avoidCollisions?: boolean | undefined
  collisionPadding?: number | Partial<Record<PopoverSide, number>> | undefined
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
  onPointerDownOutside?: ((event: Event) => void) | undefined
  onFocusOutside?: ((event: Event) => void) | undefined
  onInteractOutside?: ((event: Event) => void) | undefined
  onOpenAutoFocus?: ((event: Event) => void) | undefined
  onCloseAutoFocus?: ((event: Event) => void) | undefined
}

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(
    { className, side = 'bottom', sideOffset = 4, align = 'center', children, ...props },
    ref,
  ) {
    return (
      <FloatingOverlayPortal>
        <FloatingOverlayContent
          {...props}
          ref={ref}
          side={side}
          sideOffset={sideOffset}
          align={align}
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

export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Close: PopoverClose,
}
