'use client'

import { createContext, useContext } from 'react'
import type { useDateFieldState } from '@react-stately/datepicker'
import type { XuiDate } from '../../shared/date-types.js'

export type DatePickerFieldState = ReturnType<typeof useDateFieldState>

export interface DatePickerContextValue {
  fieldState: DatePickerFieldState
  locale: string
  today: XuiDate | undefined
  invalid: boolean | undefined
}

export const DatePickerContext = createContext<DatePickerContextValue | null>(null)

export function useDatePickerContext(): DatePickerContextValue {
  const context = useContext(DatePickerContext)
  if (context === null) throw new Error('DatePicker parts must be used inside DatePicker.Root')
  return context
}
