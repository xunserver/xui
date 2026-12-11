'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export type SpinnerSize = 'sm' | 'md' | 'lg'

export interface SpinnerProps extends ComponentPropsWithoutRef<'span'> {
  size?: SpinnerSize | undefined
  label?: string | undefined
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { className, size = 'md', label = 'Loading', role = 'status', ...props },
  ref,
) {
  return (
    <span
      {...props}
      ref={ref}
      role={role}
      aria-label={props['aria-label'] ?? label}
      data-size={size}
      className={joinClassNames('xui-spinner', className)}
    >
      <span aria-hidden="true" className="xui-spinner-indicator" />
    </span>
  )
})
