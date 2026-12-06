'use client'

import { Dismiss, type DismissProps } from './dismiss.js'

export interface LayerProps extends Omit<DismissProps, 'disableOutsidePointerEvents'> {
  modal?: boolean | undefined
}

export function Layer({ modal = false, ...props }: LayerProps) {
  return <Dismiss {...props} disableOutsidePointerEvents={modal} />
}
