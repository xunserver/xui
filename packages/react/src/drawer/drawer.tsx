'use client'

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { composeRender } from '../internal/composition/render.js'
import {
  DrawerOverlayBackdrop,
  DrawerOverlayClose,
  DrawerOverlayContent,
  DrawerOverlayDescription,
  DrawerOverlayPortal,
  DrawerOverlayRoot,
  DrawerOverlayTitle,
  DrawerOverlayTrigger,
} from '../internal/overlay/drawer.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type DrawerSide = 'top' | 'right' | 'bottom' | 'left'
export type DrawerDismissReason = 'escape' | 'outside-press'

export interface DrawerRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function DrawerRoot({ open, defaultOpen, onOpenChange, children }: DrawerRootProps) {
  return (
    <DrawerOverlayRoot open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </DrawerOverlayRoot>
  )
}

export interface DrawerTriggerProps extends ComponentPropsWithoutRef<'button'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const DrawerTrigger = forwardRef<HTMLElement, DrawerTriggerProps>(
  function DrawerTrigger({ className, type = 'button', render, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('xui-drawer-trigger', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) return <DrawerOverlayTrigger render={composed} />
    }
    ownProps.type = type
    return (
      <DrawerOverlayTrigger
        {...(ownProps as ComponentPropsWithoutRef<'button'>)}
        ref={ref as Ref<HTMLButtonElement>}
      />
    )
  },
)

export interface DrawerContentProps extends ComponentPropsWithoutRef<'div'> {
  side?: DrawerSide | undefined
  onDismiss?: ((reason: DrawerDismissReason) => void) | undefined
}

export const DrawerContent = forwardRef<HTMLDivElement, DrawerContentProps>(
  function DrawerContent({ className, side = 'right', onDismiss, children, ...props }, ref) {
    return (
      <DrawerOverlayPortal>
        <DrawerOverlayBackdrop className="xui-drawer-overlay" />
        <DrawerOverlayContent
          {...props}
          ref={ref}
          side={side}
          onDismiss={onDismiss}
          className={joinClassNames('xui-drawer-content', className)}
        >
          {children}
        </DrawerOverlayContent>
      </DrawerOverlayPortal>
    )
  },
)

export interface DrawerHeaderProps extends ComponentPropsWithoutRef<'div'> {}

export const DrawerHeader = forwardRef<HTMLDivElement, DrawerHeaderProps>(
  function DrawerHeader({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={joinClassNames('xui-drawer-header', className)} />
  },
)

export interface DrawerBodyProps extends ComponentPropsWithoutRef<'div'> {}

export const DrawerBody = forwardRef<HTMLDivElement, DrawerBodyProps>(
  function DrawerBody({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={joinClassNames('xui-drawer-body', className)} />
  },
)

export interface DrawerFooterProps extends ComponentPropsWithoutRef<'div'> {}

export const DrawerFooter = forwardRef<HTMLDivElement, DrawerFooterProps>(
  function DrawerFooter({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={joinClassNames('xui-drawer-footer', className)} />
  },
)

export interface DrawerTitleProps extends ComponentPropsWithoutRef<'h2'> {}

export const DrawerTitle = forwardRef<HTMLHeadingElement, DrawerTitleProps>(
  function DrawerTitle({ className, ...props }, ref) {
    return (
      <DrawerOverlayTitle
        {...props}
        ref={ref}
        className={joinClassNames('xui-drawer-title', className)}
      />
    )
  },
)

export interface DrawerDescriptionProps extends ComponentPropsWithoutRef<'p'> {}

export const DrawerDescription = forwardRef<HTMLParagraphElement, DrawerDescriptionProps>(
  function DrawerDescription({ className, ...props }, ref) {
    return (
      <DrawerOverlayDescription
        {...props}
        ref={ref}
        className={joinClassNames('xui-drawer-description', className)}
      />
    )
  },
)

export interface DrawerCloseProps extends ComponentPropsWithoutRef<'button'> {}

export const DrawerClose = forwardRef<HTMLButtonElement, DrawerCloseProps>(
  function DrawerClose({ className, type = 'button', ...props }, ref) {
    return (
      <DrawerOverlayClose
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-drawer-close', className)}
      />
    )
  },
)
