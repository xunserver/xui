'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { joinClassNames } from '../internal/composition/join-class-names.js'

export interface KbdProps extends ComponentPropsWithoutRef<'kbd'> {}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd({ className, ...props }, ref) {
  return <kbd {...props} ref={ref} className={joinClassNames('xui-kbd', className)} />
})
