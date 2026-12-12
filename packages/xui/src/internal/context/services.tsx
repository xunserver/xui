'use client'

import { createContext, useContext, type ReactNode } from 'react'

export type StableServices = Readonly<Record<string, unknown>>

const EMPTY_SERVICES: StableServices = Object.freeze({})

const ServicesContext = createContext<StableServices>(EMPTY_SERVICES)

export interface ServicesProviderProps {
  services: StableServices
  children?: ReactNode
}

export function ServicesProvider({ services, children }: ServicesProviderProps) {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>
}

export function useServices(): StableServices {
  return useContext(ServicesContext)
}
