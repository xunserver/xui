'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export type AlertTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface AlertRootProps extends ComponentPropsWithoutRef<'div'> {
  tone?: AlertTone | undefined
}

export const AlertRoot = forwardRef<HTMLDivElement, AlertRootProps>(function AlertRoot(
  { className, tone = 'neutral', role, ...props },
  ref,
) {
  const resolvedRole = role ?? (tone === 'danger' ? 'alert' : 'status')
  return (
    <div
      {...props}
      ref={ref}
      role={resolvedRole}
      data-tone={tone}
      className={joinClassNames('xui-alert', className)}
    />
  )
})

export interface AlertTitleProps extends ComponentPropsWithoutRef<'p'> {}

export const AlertTitle = forwardRef<HTMLParagraphElement, AlertTitleProps>(
  function AlertTitle({ className, ...props }, ref) {
    return (
      <p {...props} ref={ref} className={joinClassNames('xui-alert-title', className)} />
    )
  },
)

export interface AlertDescriptionProps extends ComponentPropsWithoutRef<'p'> {}

export const AlertDescription = forwardRef<HTMLParagraphElement, AlertDescriptionProps>(
  function AlertDescription({ className, ...props }, ref) {
    return (
      <p {...props} ref={ref} className={joinClassNames('xui-alert-description', className)} />
    )
  },
)

export interface AlertActionProps extends ComponentPropsWithoutRef<'div'> {}

export const AlertAction = forwardRef<HTMLDivElement, AlertActionProps>(
  function AlertAction({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={joinClassNames('xui-alert-action', className)} />
  },
)
