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
  AlertDialogOverlayAction,
  AlertDialogOverlayBackdrop,
  AlertDialogOverlayCancel,
  AlertDialogOverlayContent,
  AlertDialogOverlayDescription,
  AlertDialogOverlayPortal,
  AlertDialogOverlayRoot,
  AlertDialogOverlayTitle,
  AlertDialogOverlayTrigger,
} from '../internal/overlay/alert-dialog.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export type AlertDialogDismissReason = 'escape'

export interface AlertDialogRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  children?: ReactNode
}

export function AlertDialogRoot({ open, defaultOpen, onOpenChange, children }: AlertDialogRootProps) {
  return (
    <AlertDialogOverlayRoot open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </AlertDialogOverlayRoot>
  )
}

export interface AlertDialogTriggerProps extends ComponentPropsWithoutRef<'button'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const AlertDialogTrigger = forwardRef<HTMLElement, AlertDialogTriggerProps>(
  function AlertDialogTrigger({ className, type = 'button', render, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('x-alert-dialog-trigger', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) return <AlertDialogOverlayTrigger render={composed} />
    }
    ownProps.type = type
    return (
      <AlertDialogOverlayTrigger
        {...(ownProps as ComponentPropsWithoutRef<'button'>)}
        ref={ref as Ref<HTMLButtonElement>}
      />
    )
  },
)

export interface AlertDialogContentProps extends ComponentPropsWithoutRef<'div'> {
  onDismiss?: ((reason: AlertDialogDismissReason) => void) | undefined
}

export const AlertDialogContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(
  function AlertDialogContent({ className, onDismiss, children, ...props }, ref) {
    return (
      <AlertDialogOverlayPortal>
        <AlertDialogOverlayBackdrop
          className="x-alert-dialog-overlay"
          onPointerDown={(event) => {
            // AlertDialog never dismisses on an outside press. Preventing the
            // pointer default keeps the active control focused instead of
            // letting the browser move focus to body.
            event.preventDefault()
          }}
        />
        <AlertDialogOverlayContent
          {...props}
          ref={ref}
          onDismiss={onDismiss}
          className={joinClassNames('x-alert-dialog-content', className)}
        >
          {children}
        </AlertDialogOverlayContent>
      </AlertDialogOverlayPortal>
    )
  },
)

export interface AlertDialogHeaderProps extends ComponentPropsWithoutRef<'div'> {}

export const AlertDialogHeader = forwardRef<HTMLDivElement, AlertDialogHeaderProps>(
  function AlertDialogHeader({ className, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={joinClassNames('x-alert-dialog-header', className)} />
    )
  },
)

export interface AlertDialogBodyProps extends ComponentPropsWithoutRef<'div'> {}

export const AlertDialogBody = forwardRef<HTMLDivElement, AlertDialogBodyProps>(
  function AlertDialogBody({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={joinClassNames('x-alert-dialog-body', className)} />
  },
)

export interface AlertDialogFooterProps extends ComponentPropsWithoutRef<'div'> {}

export const AlertDialogFooter = forwardRef<HTMLDivElement, AlertDialogFooterProps>(
  function AlertDialogFooter({ className, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={joinClassNames('x-alert-dialog-footer', className)} />
    )
  },
)

export interface AlertDialogTitleProps extends ComponentPropsWithoutRef<'h2'> {}

export const AlertDialogTitle = forwardRef<HTMLHeadingElement, AlertDialogTitleProps>(
  function AlertDialogTitle({ className, ...props }, ref) {
    return (
      <AlertDialogOverlayTitle
        {...props}
        ref={ref}
        className={joinClassNames('x-alert-dialog-title', className)}
      />
    )
  },
)

export interface AlertDialogDescriptionProps extends ComponentPropsWithoutRef<'p'> {}

export const AlertDialogDescription = forwardRef<HTMLParagraphElement, AlertDialogDescriptionProps>(
  function AlertDialogDescription({ className, ...props }, ref) {
    return (
      <AlertDialogOverlayDescription
        {...props}
        ref={ref}
        className={joinClassNames('x-alert-dialog-description', className)}
      />
    )
  },
)

export interface AlertDialogActionProps extends ComponentPropsWithoutRef<'button'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const AlertDialogAction = forwardRef<HTMLElement, AlertDialogActionProps>(
  function AlertDialogAction({ className, type = 'button', render, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('x-alert-dialog-action', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) return <AlertDialogOverlayAction render={composed} />
    }
    ownProps.type = type
    return (
      <AlertDialogOverlayAction
        {...(ownProps as ComponentPropsWithoutRef<'button'>)}
        ref={ref as Ref<HTMLButtonElement>}
      />
    )
  },
)

export interface AlertDialogCancelProps extends ComponentPropsWithoutRef<'button'> {
  render?: ReactElement<Record<string, unknown>> | undefined
}

export const AlertDialogCancel = forwardRef<HTMLElement, AlertDialogCancelProps>(
  function AlertDialogCancel({ className, type = 'button', render, ...props }, ref) {
    const ownProps: Record<string, unknown> = {
      ...props,
      className: joinClassNames('x-alert-dialog-cancel', className),
    }
    if (render !== undefined) {
      const composed = composeRender(render, ownProps, ref)
      if (composed !== null) return <AlertDialogOverlayCancel render={composed} />
    }
    ownProps.type = type
    return (
      <AlertDialogOverlayCancel
        {...(ownProps as ComponentPropsWithoutRef<'button'>)}
        ref={ref as Ref<HTMLButtonElement>}
      />
    )
  },
)
