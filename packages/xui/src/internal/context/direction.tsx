'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { EngineDirectionProvider } from '../engine/adapter.js'

export type Direction = 'ltr' | 'rtl'

const DirectionContext = createContext<Direction | undefined>(undefined)

export interface DirectionProviderProps {
  direction: Direction
  children?: ReactNode
}

export function DirectionProvider({ direction, children }: DirectionProviderProps) {
  return (
    <DirectionContext.Provider value={direction}>
      <EngineDirectionProvider dir={direction}>{children}</EngineDirectionProvider>
    </DirectionContext.Provider>
  )
}

export function useDirection(override?: Direction): Direction {
  const context = useContext(DirectionContext)
  return override ?? context ?? 'ltr'
}
