'use client'

import type { ReactNode } from 'react'
import { usePortalContainer } from '../context/portal-container.js'
import { EnginePortal } from '../engine/adapter.js'

export interface PortalProps {
  container?: Element | DocumentFragment | null | undefined
  children?: ReactNode
}

export function Portal({ container, children }: PortalProps) {
  const contextContainer = usePortalContainer()
  return (
    <EnginePortal container={container === undefined ? contextContainer : container}>
      {children}
    </EnginePortal>
  )
}
