'use client'

import { createContext, useContext, type ReactNode } from 'react'

export type PortalContainer = Element | DocumentFragment | null

const PortalContainerContext = createContext<PortalContainer | undefined>(undefined)

export interface PortalContainerProviderProps {
  container: PortalContainer
  children?: ReactNode
}

export function PortalContainerProvider({ container, children }: PortalContainerProviderProps) {
  return (
    <PortalContainerContext.Provider value={container}>{children}</PortalContainerContext.Provider>
  )
}

export function usePortalContainer(): PortalContainer | undefined {
  return useContext(PortalContainerContext)
}
