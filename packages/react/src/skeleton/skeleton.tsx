'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export type SkeletonShape = 'text' | 'rect' | 'circle'

export interface SkeletonProps extends ComponentPropsWithoutRef<'div'> {
  shape?: SkeletonShape | undefined
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { className, shape = 'text', 'aria-hidden': ariaHidden, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      aria-hidden={ariaHidden ?? true}
      data-shape={shape}
      className={joinClassNames('xui-skeleton', className)}
    />
  )
})
