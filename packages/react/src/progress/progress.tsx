'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export interface ProgressProps extends ComponentPropsWithoutRef<'progress'> {
  value?: number | undefined
  max?: number | undefined
  label?: string | undefined
}

export const Progress = forwardRef<HTMLProgressElement, ProgressProps>(function Progress(
  { className, value, max, label = 'Progress', 'aria-label': ariaLabel, ...props },
  ref,
) {
  return (
    <progress
      {...props}
      ref={ref}
      value={value}
      max={max}
      aria-label={ariaLabel ?? label}
      data-state={value === undefined ? 'indeterminate' : 'determinate'}
      className={joinClassNames('xui-progress', className)}
    />
  )
})
