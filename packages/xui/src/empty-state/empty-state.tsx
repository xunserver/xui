'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export interface EmptyStateRootProps extends ComponentPropsWithoutRef<'div'> {}

export const EmptyStateRoot = forwardRef<HTMLDivElement, EmptyStateRootProps>(
  function EmptyStateRoot({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={joinClassNames('xui-empty-state', className)} />
  },
)

export interface EmptyStateTitleProps extends ComponentPropsWithoutRef<'h2'> {}

export const EmptyStateTitle = forwardRef<HTMLHeadingElement, EmptyStateTitleProps>(
  function EmptyStateTitle({ className, ...props }, ref) {
    return (
      <h2 {...props} ref={ref} className={joinClassNames('xui-empty-state-title', className)} />
    )
  },
)

export interface EmptyStateDescriptionProps extends ComponentPropsWithoutRef<'p'> {}

export const EmptyStateDescription = forwardRef<HTMLParagraphElement, EmptyStateDescriptionProps>(
  function EmptyStateDescription({ className, ...props }, ref) {
    return (
      <p
        {...props}
        ref={ref}
        className={joinClassNames('xui-empty-state-description', className)}
      />
    )
  },
)

export interface EmptyStateActionsProps extends ComponentPropsWithoutRef<'div'> {}

export const EmptyStateActions = forwardRef<HTMLDivElement, EmptyStateActionsProps>(
  function EmptyStateActions({ className, ...props }, ref) {
    return (
      <div {...props} ref={ref} className={joinClassNames('xui-empty-state-actions', className)} />
    )
  },
)
