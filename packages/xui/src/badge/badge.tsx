'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

export interface BadgeProps extends ComponentPropsWithoutRef<'span'> {
  tone?: BadgeTone | undefined
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { className, tone = 'neutral', ...props },
  ref,
) {
  return (
    <span
      {...props}
      ref={ref}
      data-tone={tone}
      className={joinClassNames('xui-badge', className)}
    />
  )
})
