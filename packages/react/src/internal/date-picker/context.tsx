'use client'

import { createContext, useContext } from 'react'
import type { EngineDateFieldState } from '../engine/adapter.js'
import type { XuiDate } from '../../shared/date-types.js'
import type { FieldContextValue } from '../../field/field-context.js'
import type { PopoverDismissReason } from '../../popover/index.js'

export type DatePickerFieldState = EngineDateFieldState

export interface DatePickerContextValue {
  fieldState: DatePickerFieldState
  locale: string
  today: XuiDate | undefined
  invalid: boolean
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
  restoreTargetRef: { current: XuiDate | null }
  field: FieldContextValue | null
  open: boolean
  /** The date parsed from the committed segments; null while partial or invalid. */
  displayValue: XuiDate | null
  /** True when every date segment has a user-entered value. */
  displayComplete: boolean
  /** True when the displayed date may be committed. */
  displayAllowed: boolean
  /** True when the component rejected the last committed input. */
  commitRejected: boolean
  /** Expected date for a programmatic short-year display (year < 1000). */
  shortYearTargetRef: { current: XuiDate | null }
  dismissRef: { current: ((reason: PopoverDismissReason) => void) | undefined }
  restoreFocusOnCloseRef: { current: boolean }
  /** Restore the last committed date to the display without emitting onValueChange. */
  restoreCommitted: () => void
  blurInvalidRef: { current: boolean }
  /** Feed one typed digit into the continuous MMDDYYYY stream tracker. */
  recordDigit: (digit: string, segmentType: string | null) => void
  /** Mark a backspaced segment as an in-progress edit that keeps the committed value. */
  recordBackspace: (segmentType: string | null) => void
  /** Drop the in-progress segment prefix when focus moves to another segment. */
  resetEditEntry: () => void
  /** Mirror the engine clearing its typed prefix when a segment gains focus. */
  handleFocusIn: () => void
  /** Allow a non-typing segment change (arrow keys) to commit. */
  clearEditExpectation: () => void
  /** Commit the settled, complete, valid display now (Enter). */
  commitDisplay: () => void
  /** Record a user-driven value change (calendar selection, clear) for commit detection. */
  markEdit: () => void
  /** Drop the current continuous typing stream; optionally commit its pending valid value. */
  resetStream: (commitPending?: boolean) => void
  /** Shared paste validation; returns unknown when the text is not a date shape. */
  commitPastedText: (text: string) => 'unknown' | 'handled'
}

export const DatePickerContext = createContext<DatePickerContextValue | null>(null)

export function useDatePickerContext(): DatePickerContextValue {
  const context = useContext(DatePickerContext)
  if (context === null) throw new Error('DatePicker parts must be used inside DatePicker.Root')
  return context
}
