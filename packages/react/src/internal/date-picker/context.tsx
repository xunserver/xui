'use client'

import { createContext, useContext } from 'react'
import type { EngineDateFieldState } from '../engine/adapter.js'
import type { XuiDate } from '../../shared/date-types.js'
import type { FieldContextValue } from '../../field/field-context.js'

export type DatePickerFieldState = EngineDateFieldState

export interface DatePickerContextValue {
  fieldState: DatePickerFieldState
  locale: string
  today: XuiDate | undefined
  invalid: boolean | undefined
  disabled: boolean
  readOnly: boolean
  required: boolean
  min: XuiDate | undefined
  max: XuiDate | undefined
  isDateDisabled: ((date: XuiDate) => boolean) | undefined
  setOpen: (open: boolean) => void
  fieldRef: { current: HTMLDivElement | null }
  name: string | undefined
  form: string | undefined
  lastCommittedRef: { current: XuiDate | null }
  field: FieldContextValue | null
  open: boolean
}

export const DatePickerContext = createContext<DatePickerContextValue | null>(null)

export function useDatePickerContext(): DatePickerContextValue {
  const context = useContext(DatePickerContext)
  if (context === null) throw new Error('DatePicker parts must be used inside DatePicker.Root')
  return context
}
