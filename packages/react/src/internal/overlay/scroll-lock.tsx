'use client'

import type { ReactNode } from 'react'
import { EngineRemoveScroll } from '../engine/adapter.js'

export interface ScrollLockProps {
  enabled?: boolean | undefined
  allowPinchZoom?: boolean | undefined
  removeScrollBar?: boolean | undefined
  children?: ReactNode
}

export function ScrollLock({
  enabled = true,
  allowPinchZoom = true,
  removeScrollBar = false,
  children,
}: ScrollLockProps) {
  return (
    <EngineRemoveScroll
      enabled={enabled}
      allowPinchZoom={allowPinchZoom}
      removeScrollBar={removeScrollBar}
    >
      {children}
    </EngineRemoveScroll>
  )
}
