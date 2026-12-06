'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export interface DescriptionListRootProps extends ComponentPropsWithoutRef<'dl'> {}

export const DescriptionListRoot = forwardRef<HTMLDListElement, DescriptionListRootProps>(
  function DescriptionListRoot({ className, ...props }, ref) {
    return (
      <dl {...props} ref={ref} className={joinClassNames('xui-description-list', className)} />
    )
  },
)

export interface DescriptionListTermProps extends ComponentPropsWithoutRef<'dt'> {}

export const DescriptionListTerm = forwardRef<HTMLElement, DescriptionListTermProps>(
  function DescriptionListTerm({ className, ...props }, ref) {
    return (
      <dt {...props} ref={ref} className={joinClassNames('xui-description-list-term', className)} />
    )
  },
)

export interface DescriptionListDescriptionProps extends ComponentPropsWithoutRef<'dd'> {}

export const DescriptionListDescription = forwardRef<
  HTMLElement,
  DescriptionListDescriptionProps
>(function DescriptionListDescription({ className, ...props }, ref) {
  return (
    <dd
      {...props}
      ref={ref}
      className={joinClassNames('xui-description-list-description', className)}
    />
  )
})
