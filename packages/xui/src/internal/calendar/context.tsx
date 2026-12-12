'use client'

import { createContext, useContext } from 'react'
import type { EngineCalendarState } from '../engine/adapter.js'
import type { XDate } from '../../shared/date-types.js'

export interface CalendarContextValue {
  state: EngineCalendarState
  title: string
  titleId: string
  locale: string
  today: XDate
}

export const CalendarContext = createContext<CalendarContextValue | null>(null)

export function useCalendarContext(): CalendarContextValue {
  const context = useContext(CalendarContext)
  if (context === null) throw new Error('Calendar parts must be used inside Calendar.Root')
  return context
}
