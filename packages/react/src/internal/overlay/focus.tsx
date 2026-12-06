'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { EngineFocusScope } from '../engine/adapter.js'

export interface FocusScopeProps extends ComponentPropsWithoutRef<'div'> {
  trapped?: boolean | undefined
  loop?: boolean | undefined
  onMountAutoFocus?: ((event: Event) => void) | undefined
  onUnmountAutoFocus?: ((event: Event) => void) | undefined
}

export const FocusScope = forwardRef<HTMLDivElement, FocusScopeProps>(function FocusScope(
  { trapped = false, loop = false, ...props },
  ref,
) {
  return <EngineFocusScope {...props} ref={ref} trapped={trapped} loop={loop} />
})
