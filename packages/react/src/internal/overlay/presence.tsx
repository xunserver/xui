'use client'

import type { ReactElement } from 'react'
import { EnginePresence } from '../engine/adapter.js'

export interface PresenceProps {
  present: boolean
  children: ReactElement
}

export function Presence({ present, children }: PresenceProps) {
  return <EnginePresence present={present}>{children}</EnginePresence>
}
