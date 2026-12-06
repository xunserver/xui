'use client'

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import {
  ModalOverlay,
  ModalOverlayBackdrop,
  ModalOverlayClose,
  ModalOverlayContent,
  ModalOverlayDescription,
  ModalOverlayPortal,
  ModalOverlayTitle,
  ModalOverlayTrigger,
} from '../internal/overlay/modal.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

export interface DialogRootProps {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  modal?: boolean | undefined
  children?: ReactNode
}

export function DialogRoot({
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  children,
}: DialogRootProps) {
  return (
    <ModalOverlay open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
      {children}
    </ModalOverlay>
  )
}

export interface DialogTriggerProps extends ComponentPropsWithoutRef<'button'> {}

export const DialogTrigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(
  function DialogTrigger({ className, type = 'button', ...props }, ref) {
    return (
      <ModalOverlayTrigger
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-dialog-trigger', className)}
      />
    )
  },
)

export interface DialogContentProps extends ComponentPropsWithoutRef<'div'> {
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
  onPointerDownOutside?: ((event: Event) => void) | undefined
  onFocusOutside?: ((event: Event) => void) | undefined
  onInteractOutside?: ((event: Event) => void) | undefined
  onOpenAutoFocus?: ((event: Event) => void) | undefined
  onCloseAutoFocus?: ((event: Event) => void) | undefined
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  function DialogContent({ className, children, ...props }, ref) {
    return (
      <ModalOverlayPortal>
        <ModalOverlayBackdrop className="xui-dialog-overlay" />
        <ModalOverlayContent
          {...props}
          ref={ref}
          className={joinClassNames('xui-dialog-content', className)}
        >
          {children}
        </ModalOverlayContent>
      </ModalOverlayPortal>
    )
  },
)

export interface DialogHeaderProps extends ComponentPropsWithoutRef<'div'> {}

export const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(function DialogHeader(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-dialog-header', className)} />
})

export interface DialogBodyProps extends ComponentPropsWithoutRef<'div'> {}

export const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(function DialogBody(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-dialog-body', className)} />
})

export interface DialogFooterProps extends ComponentPropsWithoutRef<'div'> {}

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(function DialogFooter(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={joinClassNames('xui-dialog-footer', className)} />
})

export interface DialogTitleProps extends ComponentPropsWithoutRef<'h2'> {}

export const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(
  function DialogTitle({ className, ...props }, ref) {
    return (
      <ModalOverlayTitle
        {...props}
        ref={ref}
        className={joinClassNames('xui-dialog-title', className)}
      />
    )
  },
)

export interface DialogDescriptionProps extends ComponentPropsWithoutRef<'p'> {}

export const DialogDescription = forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  function DialogDescription({ className, ...props }, ref) {
    return (
      <ModalOverlayDescription
        {...props}
        ref={ref}
        className={joinClassNames('xui-dialog-description', className)}
      />
    )
  },
)

export interface DialogCloseProps extends ComponentPropsWithoutRef<'button'> {}

export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(
  function DialogClose({ className, type = 'button', ...props }, ref) {
    return (
      <ModalOverlayClose
        {...props}
        ref={ref}
        type={type}
        className={joinClassNames('xui-dialog-close', className)}
      />
    )
  },
)

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: DialogContent,
  Header: DialogHeader,
  Body: DialogBody,
  Footer: DialogFooter,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
}
