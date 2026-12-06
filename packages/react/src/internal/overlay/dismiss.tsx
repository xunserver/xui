'use client'

import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { EngineDismissableLayer } from '../engine/adapter.js'

export interface DismissProps extends ComponentPropsWithoutRef<'div'> {
  disableOutsidePointerEvents?: boolean | undefined
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
  onPointerDownOutside?: ((event: Event) => void) | undefined
  onFocusOutside?: ((event: Event) => void) | undefined
  onInteractOutside?: ((event: Event) => void) | undefined
  onDismiss?: (() => void) | undefined
}

export const Dismiss = forwardRef<HTMLDivElement, DismissProps>(function Dismiss(props, ref) {
  return <EngineDismissableLayer {...props} ref={ref} />
})
