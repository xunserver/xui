'use client'

import { createContext, useContext } from 'react'
import type { EngineDateFieldState } from '../engine/adapter.js'
import type { XDate } from '../../shared/date-types.js'
import type { FieldContextValue } from '../../field/field-context.js'
import type { PopoverDismissReason } from '../../popover/index.js'

export type DatePickerFieldState = EngineDateFieldState

export interface DatePickerContextValue {
  fieldState: DatePickerFieldState
  locale: string
  today: XDate | undefined
  invalid: boolean
  disabled: boolean
  readOnly: boolean
  required: boolean
  min: XDate | undefined
  max: XDate | undefined
  isDateDisabled: ((date: XDate) => boolean) | undefined
  setOpen: (open: boolean) => void
  fieldRef: { current: HTMLDivElement | null }
  name: string | undefined
  form: string | undefined
  restoreTargetRef: { current: XDate | null }
  field: FieldContextValue | null
  open: boolean
  /** The last committed value; the hidden form input carries it. */
  committedValue: XDate | null
  dismissRef: { current: ((reason: PopoverDismissReason) => void) | undefined }
  restoreFocusOnCloseRef: { current: boolean }
  /** Restore the last committed date to the display without emitting onValueChange. */
  restoreCommitted: () => void
  /** Commit the complete, valid display now; false when it is not committable. */
  commitDisplay: () => boolean
  /** Commit a value directly (calendar selection, clear). */
  commitValue: (value: XDate | null) => void
  /** Shared paste validation; returns unknown when the text is not a date shape. */
  commitPastedText: (text: string) => 'unknown' | 'handled'
}

export const DatePickerContext = createContext<DatePickerContextValue | null>(null)

export function useDatePickerContext(): DatePickerContextValue {
  const context = useContext(DatePickerContext)
  if (context === null) throw new Error('DatePicker parts must be used inside DatePicker.Root')
  return context
}
