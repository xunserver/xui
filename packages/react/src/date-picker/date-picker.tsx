'use client'

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { useLocale } from '../locale/index.js'
import { useFieldContext } from '../field/field-context.js'
import {
  EngineCreateCalendar,
  EngineParseDate,
  EngineUseDateField,
  EngineUseDateFieldState,
} from '../internal/engine/adapter.js'
import type {
  EngineCalendarDate,
  EngineDateSegment,
  EngineDateValue,
} from '../internal/engine/adapter.js'
import type { XuiDate } from '../shared/date-types.js'
import { formatEngineDate, parseXuiDate } from '../internal/date/civil.js'
import {
  DatePickerContext,
  useDatePickerContext,
  type DatePickerContextValue,
} from '../internal/date-picker/context.js'
import { DateSegment } from '../internal/date-picker/date-segment.js'
import { Calendar } from '../calendar/index.js'
import {
  Popover,
  type PopoverAlign,
  type PopoverContentProps,
  type PopoverDismissReason,
  type PopoverSide,
} from '../popover/index.js'

export interface DatePickerInputProps
  extends Omit<
    ComponentPropsWithoutRef<'div'>,
    'children' | 'onBlur' | 'onKeyDown' | 'onPaste'
  > {
  'data-testid'?: string | undefined
}

export interface DatePickerTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  'data-testid'?: string | undefined
}

export interface DatePickerContentProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'onDismiss'> {
  side?: PopoverSide | undefined
  align?: PopoverAlign | undefined
  distance?: number | undefined
  alignmentOffset?: number | undefined
  keepInView?: boolean | undefined
  viewportPadding?: number | Partial<Record<PopoverSide, number>> | undefined
  onDismiss?: ((reason: PopoverDismissReason) => void) | undefined
  'data-testid'?: string | undefined
}

export interface DatePickerClearProps extends ButtonHTMLAttributes<HTMLButtonElement> {}

export interface DatePickerRootProps {
  value?: XuiDate | null | undefined
  defaultValue?: XuiDate | null | undefined
  onValueChange?: ((value: XuiDate | null) => void) | undefined
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  min?: XuiDate | undefined
  max?: XuiDate | undefined
  isDateDisabled?: ((date: XuiDate) => boolean) | undefined
  today?: XuiDate | undefined
  name?: string | undefined
  form?: string | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  required?: boolean | undefined
  invalid?: boolean | undefined
  onInvalidChange?: ((invalid: boolean) => void) | undefined
  children?: ReactNode
}

function toEngineDate(value: XuiDate | null | undefined): EngineCalendarDate | null {
  if (value === undefined || value === null) return null
  return parseXuiDate(value) === null ? null : EngineParseDate(value)
}

interface DateDisplay {
  /** True when year, month, and day all carry a user-entered value. */
  complete: boolean
  /** Stable key for change detection; null while the input is partial. */
  key: string | null
  /** A YYYY-MM-DD candidate when all segments are numeric, even if invalid. */
  candidate: string | null
  /** The parsed date, or null when the input is partial or not a real date. */
  date: XuiDate | null
}

// The public value is a civil YYYY-MM-DD string, so an incomplete year is never
// a commit: typing 2026 one key at a time must not emit 0002, 0020, or 0202.
const YEAR_PATTERN = /^\d{4}$/

// An eight-digit stream is ambiguous, so a candidate year written with leading
// zeros (0102, 0304) is not trusted unless min/max deliberately operate below
// this bound.
const MIN_PLAUSIBLE_STREAM_YEAR = 1000

function readDateDisplay(
  segments: readonly EngineDateSegment[],
  allowShortYear = false,
): DateDisplay {
  const year = segments.find((segment) => segment.type === 'year')
  const month = segments.find((segment) => segment.type === 'month')
  const day = segments.find((segment) => segment.type === 'day')
  if (year === undefined || month === undefined || day === undefined) {
    return { complete: false, key: null, candidate: null, date: null }
  }
  if (year.isPlaceholder || month.isPlaceholder || day.isPlaceholder) {
    return { complete: false, key: null, candidate: null, date: null }
  }
  const monthNumber = Number(month.text)
  const dayNumber = Number(day.text)
  if (!Number.isInteger(monthNumber) || !Number.isInteger(dayNumber)) {
    return {
      complete: true,
      key: `invalid:${year.text}-${month.text}-${day.text}`,
      candidate: null,
      date: null,
    }
  }
  const monthText = String(monthNumber).padStart(2, '0')
  const dayText = String(dayNumber).padStart(2, '0')
  const shortYear = allowShortYear && /^\d{1,4}$/.test(year.text)
  if (!YEAR_PATTERN.test(year.text) && !shortYear) {
    return {
      complete: true,
      key: `invalid:${year.text}-${monthText}-${dayText}`,
      candidate: null,
      date: null,
    }
  }
  const yearText = YEAR_PATTERN.test(year.text)
    ? year.text
    : year.text.padStart(4, '0')
  const key = `${yearText}-${monthText}-${dayText}`
  return { complete: true, key, candidate: key, date: parseXuiDate(key) }
}

function isAllowedDate(
  date: XuiDate,
  min: XuiDate | undefined,
  max: XuiDate | undefined,
  isDateDisabled: ((date: XuiDate) => boolean) | undefined,
): boolean {
  if (min !== undefined && date < min) return false
  if (max !== undefined && date > max) return false
  return isDateDisabled?.(date) !== true
}

function isPlausibleStreamYear(
  year: number,
  min: XuiDate | undefined,
  max: XuiDate | undefined,
): boolean {
  if (year >= MIN_PLAUSIBLE_STREAM_YEAR) return true
  // An explicit low-year bound is an opt-in to dates before year 1000.
  const minYear = min === undefined ? null : Number(min.slice(0, 4))
  const maxYear = max === undefined ? null : Number(max.slice(0, 4))
  return (
    (minYear !== null && minYear < MIN_PLAUSIBLE_STREAM_YEAR) ||
    (maxYear !== null && maxYear < MIN_PLAUSIBLE_STREAM_YEAR)
  )
}

type DateInputStatus = 'valid' | 'invalid' | 'unknown'

const DATE_SHAPE = /^\d{4}-\d{2}-\d{2}$/

// Shared by the typed-segment path and the paste path so both agree on which
// complete inputs are invalid (nonexistent dates, out-of-range, disabled).
function classifyDateInput(
  value: string,
  min: XuiDate | undefined,
  max: XuiDate | undefined,
  isDateDisabled: ((date: XuiDate) => boolean) | undefined,
): DateInputStatus {
  if (!DATE_SHAPE.test(value)) return 'unknown'
  const parsed = parseXuiDate(value)
  if (parsed === null) return 'invalid'
  return isAllowedDate(parsed, min, max, isDateDisabled) ? 'valid' : 'invalid'
}

const SEGMENT_ORDER = ['month', 'day', 'year'] as const

function isSequentialSegment(
  previous: string,
  next: string,
  segments: readonly EngineDateSegment[],
  counts: Record<string, number>,
): boolean {
  const editable = segments.filter((segment) =>
    (SEGMENT_ORDER as readonly string[]).includes(segment.type),
  )
  const previousIndex = editable.findIndex((segment) => segment.type === previous)
  const nextIndex = editable.findIndex((segment) => segment.type === next)
  if (previousIndex < 0 || nextIndex !== previousIndex + 1) return false
  const requiredLength = previous === 'year' ? 4 : 2
  return (counts[previous] ?? 0) >= requiredLength
}

export function DatePickerRoot({
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  min,
  max,
  isDateDisabled,
  today,
  name,
  form,
  disabled: disabledProp,
  readOnly = false,
  required: requiredProp,
  invalid,
  onInvalidChange,
  children,
}: DatePickerRootProps) {
  const locale = useLocale()
  const field = useFieldContext()
  const disabled = disabledProp ?? field?.disabled ?? false
  const required = requiredProp ?? field?.required ?? false
  const initialValueRef = useRef<XuiDate | null | undefined>(
    value === undefined ? defaultValue : value,
  )
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false)
  const [internalInvalid, setInternalInvalid] = useState(false)
  // True while the focused segment holds a prefix that can still grow (for
  // example the "2" of a day that may become 21). Such a display leaves the
  // committed value untouched and keeps the hidden form input empty.
  const [editingPartial, setEditingPartial] = useState(false)
  const editingPartialRef = useRef(false)
  const setPartial = (next: boolean) => {
    editingPartialRef.current = next
    setEditingPartial(next)
  }
  const lastInvalidRef = useRef<boolean | null>(null)
  const displayKeyRef = useRef<string | null | undefined>(undefined)
  const skipDisplayKeyRef = useRef<string | null | undefined>(undefined)
  const clampDisplayKeyRef = useRef<string | undefined>(undefined)
  const blurInvalidRef = useRef(false)
  const externalSyncRef = useRef(false)
  const lastSyncedValueRef = useRef<XuiDate | null>(initialValueRef.current ?? null)
  const dismissRef = useRef<((reason: PopoverDismissReason) => void) | undefined>(undefined)
  const restoreFocusOnCloseRef = useRef(false)
  const fieldRef = useRef<HTMLDivElement>(null)
  const restoreTargetRef = useRef<XuiDate | null>(initialValueRef.current ?? null)
  const editBufferRef = useRef<{ type: string; digits: string }>({ type: '', digits: '' })
  // The segment value the last typed digit should produce. React may render our
  // own state update before the engine applies the digit, so a commit waits
  // until the displayed segment catches up.
  const expectedSegmentRef = useRef<{ type: string; value: number } | null>(null)
  const editRevisionRef = useRef(0)
  const lastCommittedRevisionRef = useRef(0)
  const lastEmittedRef = useRef<XuiDate | null>(null)
  const departedFromCommittedRef = useRef(false)
  const streamDigitsRef = useRef('')
  const streamRejectedRef = useRef(false)
  const streamResolvingRef = useRef(false)
  const streamPendingRef = useRef<XuiDate | null>(null)
  const shortYearTargetRef = useRef<XuiDate | null>(null)
  const streamSegmentCountsRef = useRef<Record<string, number>>({})
  const lastStreamSegmentRef = useRef<string | null>(null)
  const [streamDate, setStreamDate] = useState<XuiDate | null>(null)
  const resolvedOpen = open ?? internalOpen
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }
  const engineDefault = useMemo(() => toEngineDate(initialValueRef.current), [])
  const engineMin = useMemo(() => toEngineDate(min), [min])
  const engineMax = useMemo(() => toEngineDate(max), [max])
  const placeholder = useMemo(
    () => (today === undefined ? null : EngineParseDate(today)),
    [today],
  )
  const fieldState = EngineUseDateFieldState<EngineCalendarDate>({
    defaultValue: engineDefault,
    locale,
    createCalendar: EngineCreateCalendar,
    granularity: 'day',
    ...(engineMin === null ? {} : { minValue: engineMin }),
    ...(engineMax === null ? {} : { maxValue: engineMax }),
    ...(isDateDisabled === undefined
      ? {}
      : {
          isDateUnavailable: (date: EngineDateValue) =>
            isDateDisabled(formatEngineDate(date)),
        }),
    ...(placeholder === null ? {} : { placeholderValue: placeholder }),
    ...{ ['isDisabled']: disabled },
    ...{ ['isReadOnly']: readOnly },
    ...{ ['isRequired']: required },
    ...((invalid === true || field?.invalid === true) ? { ['isInvalid']: true } : {}),
    onChange: (date) => {
      if (externalSyncRef.current) return
      if (date === null) {
        // Escape restoring an empty committed value triggers a null change that
        // the display effect consumes through the skip key.
        if (skipDisplayKeyRef.current === null) return
        setInternalInvalid(false)
        restoreTargetRef.current = null
        lastEmittedRef.current = null
        departedFromCommittedRef.current = false
        lastCommittedRevisionRef.current = editRevisionRef.current
        onValueChange?.(null)
        return
      }
      if (blurInvalidRef.current) {
        // The engine constrains invalid complete input (for example Feb 30) when
        // the field blurs. Keep the rejection instead of accepting the clamp.
        blurInvalidRef.current = false
        clampDisplayKeyRef.current = formatEngineDate(date)
        setInternalInvalid(true)
        return
      }
      // Segment changes that do not come from typing (arrow keys) still settle
      // through the display effect. A partial typed segment keeps its pending
      // edit and must not be treated as a user commit yet.
      if (!editingPartialRef.current) editRevisionRef.current += 1
    },
  })
  const shortYearTarget = shortYearTargetRef.current
  const engineValueKey =
    fieldState.value === null ? null : formatEngineDate(fieldState.value)
  const display = readDateDisplay(
    fieldState.segments,
    shortYearTarget !== null && shortYearTarget === engineValueKey,
  )
  const displayStatus: DateInputStatus = display.complete
    ? display.candidate === null
      ? 'invalid'
      : classifyDateInput(display.candidate, min, max, isDateDisabled)
    : 'unknown'
  const displayAllowed = displayStatus === 'valid' && !editingPartial
  const displayEntered = fieldState.segments.some(
    (segment) =>
      (segment.type === 'year' || segment.type === 'month' || segment.type === 'day') &&
      !segment.isPlaceholder,
  )
  useEffect(() => {
    if (value === undefined) return
    if (value === lastSyncedValueRef.current) return
    lastSyncedValueRef.current = value
    restoreTargetRef.current = value
    shortYearTargetRef.current = value
    // Keep the dedupe only while the external value is the one we emitted.
    if (lastEmittedRef.current !== value) lastEmittedRef.current = null
    departedFromCommittedRef.current = false
    setInternalInvalid(false)
    externalSyncRef.current = true
    fieldState.setValue(value === null ? null : EngineParseDate(value))
    externalSyncRef.current = false
  }, [fieldState, value])
  useEffect(() => {
    const key = display.key
    const previous = displayKeyRef.current
    displayKeyRef.current = key
    const revision = editRevisionRef.current
    const pendingEdit = revision !== lastCommittedRevisionRef.current
    if (streamResolvingRef.current) return
    if (streamRejectedRef.current || editingPartialRef.current) {
      // A rejected stream or a segment prefix owns the next decision; keep the
      // committed value and the hidden input untouched until it settles.
      if (pendingEdit) departedFromCommittedRef.current = true
      return
    }
    const expected = expectedSegmentRef.current
    if (expected !== null) {
      const segment = fieldState.segments.find((candidate) => candidate.type === expected.type)
      if (segment === undefined || segment.value !== expected.value) return
    }
    if (key !== previous) {
      const skip = skipDisplayKeyRef.current
      if (skip !== undefined) {
        skipDisplayKeyRef.current = undefined
        if (key === skip) return
      }
      const clamped = clampDisplayKeyRef.current
      if (clamped !== undefined) {
        clampDisplayKeyRef.current = undefined
        if (key === clamped) return
      }
    }
    if (key === null) return
    if (display.date === null || !displayAllowed) {
      if (pendingEdit) departedFromCommittedRef.current = true
      if (key !== previous) setInternalInvalid(true)
      return
    }
    setInternalInvalid(false)
    if (!pendingEdit) return
    // A settled valid display means a short digit tracker was per-segment
    // typing, not an eight-digit stream; drop it so it cannot reinterpret the
    // next keystroke.
    if (streamDigitsRef.current.length >= 5) resetStream()
    const date = display.date
    lastCommittedRevisionRef.current = revision
    if (lastEmittedRef.current !== null && lastEmittedRef.current === date) {
      restoreTargetRef.current = date
      departedFromCommittedRef.current = false
      return
    }
    if (!departedFromCommittedRef.current && date === restoreTargetRef.current) return
    lastEmittedRef.current = date
    restoreTargetRef.current = date
    departedFromCommittedRef.current = false
    if (value !== undefined && date === value) return
    onValueChange?.(date)
  }, [display.key, display.date, displayAllowed, editingPartial, value, onValueChange])
  const resetStream = (commitPending = false) => {
    const pending = streamPendingRef.current
    const rejected = streamRejectedRef.current
    const hadStream = streamDigitsRef.current !== ''
    streamDigitsRef.current = ''
    streamRejectedRef.current = false
    streamResolvingRef.current = false
    streamPendingRef.current = null
    streamSegmentCountsRef.current = {}
    lastStreamSegmentRef.current = null
    if (!commitPending || !hadStream || rejected || pending === null) return
    if (pending === restoreTargetRef.current) return
    setInternalInvalid(false)
    restoreTargetRef.current = pending
    onValueChange?.(pending)
  }
  const resetEditEntry = () => {
    editBufferRef.current = { type: '', digits: '' }
    expectedSegmentRef.current = null
    setPartial(false)
  }
  const handleFocusIn = () => {
    // React Aria clears its entered-key buffer on focus. Keep a partial edit's
    // invalid state intact so moving focus inside the field cannot commit it.
    editBufferRef.current = { type: '', digits: '' }
  }
  const clearEditExpectation = () => {
    expectedSegmentRef.current = null
  }
  const markEdit = () => {
    editRevisionRef.current += 1
  }
  const recordDigit = (digit: string, segmentType: string | null) => {
    shortYearTargetRef.current = null
    editRevisionRef.current += 1
    if (segmentType !== null) {
      const segment = fieldState.segments.find((candidate) => candidate.type === segmentType)
      if (segment !== undefined) {
        const buffered = editBufferRef.current
        let digits = buffered.type === segmentType ? `${buffered.digits}${digit}` : digit
        const maxValue = segment.maxValue
        if (maxValue !== undefined && Number(digits) > maxValue) digits = digit
        const numeric = Number(digits)
        const complete =
          maxValue !== undefined &&
          (numeric * 10 > maxValue || digits.length >= String(maxValue).length)
        expectedSegmentRef.current = { type: segmentType, value: numeric }
        editBufferRef.current = { type: segmentType, digits: complete ? '' : digits }
        setPartial(!complete)
      }
    }
    const startingNew = streamDigitsRef.current === ''
    if (startingNew) {
      streamRejectedRef.current = false
      streamPendingRef.current = null
      streamSegmentCountsRef.current = {}
      lastStreamSegmentRef.current = null
    }
    if (segmentType !== null) {
      const previous = lastStreamSegmentRef.current
      if (previous !== null && previous !== segmentType) {
        const auto = isSequentialSegment(
          previous,
          segmentType,
          fieldState.segments,
          streamSegmentCountsRef.current,
        )
        if (!auto) resetStream(true)
      }
      const continuing = lastStreamSegmentRef.current === segmentType && !startingNew
      streamSegmentCountsRef.current[segmentType] =
        (continuing ? (streamSegmentCountsRef.current[segmentType] ?? 0) : 0) + 1
      lastStreamSegmentRef.current = segmentType
    }
    const digits = `${streamDigitsRef.current}${digit}`
    if (digits.length < 8) {
      streamDigitsRef.current = digits
      return
    }
    streamDigitsRef.current = ''
    streamPendingRef.current = null
    streamSegmentCountsRef.current = {}
    lastStreamSegmentRef.current = null
    // A continuous eight-digit stream ignores the starting segment: try
    // MMDDYYYY first, then YYYYMMDD, and reject when neither is a plausible,
    // allowed civil date.
    const candidates = [
      `${digits.slice(4, 8)}-${digits.slice(0, 2)}-${digits.slice(2, 4)}`,
      `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`,
    ]
    const chosen = candidates.find(
      (candidate) =>
        classifyDateInput(candidate, min, max, isDateDisabled) === 'valid' &&
        isPlausibleStreamYear(Number(candidate.slice(0, 4)), min, max),
    )
    if (chosen === undefined) {
      streamRejectedRef.current = true
      setPartial(false)
      lastCommittedRevisionRef.current = editRevisionRef.current
      departedFromCommittedRef.current = true
      setInternalInvalid(true)
      return
    }
    streamRejectedRef.current = false
    streamResolvingRef.current = true
    setStreamDate(chosen as XuiDate)
  }
  const recordBackspace = (segmentType: string | null) => {
    resetStream()
    editRevisionRef.current += 1
    if (segmentType === null) {
      setPartial(false)
      return
    }
    const segment = fieldState.segments.find((candidate) => candidate.type === segmentType)
    if (segment === undefined || segment.isPlaceholder) {
      editBufferRef.current = { type: segmentType, digits: '' }
      return
    }
    // React Aria drops the last digit and keeps the rest as the segment prefix.
    // Mark it as an in-progress edit so the committed value is not replaced by
    // the shorter date until the user completes the segment again.
    const remaining = segment.text.slice(0, -1)
    editBufferRef.current = { type: segmentType, digits: remaining }
    setPartial(true)
  }
  const commitPastedText = (text: string): 'unknown' | 'handled' => {
    resetStream()
    resetEditEntry()
    streamRejectedRef.current = false
    const next = text.trim()
    const status = classifyDateInput(next, min, max, isDateDisabled)
    if (status === 'unknown') return 'unknown'
    editRevisionRef.current += 1
    if (status === 'invalid') {
      lastCommittedRevisionRef.current = editRevisionRef.current
      departedFromCommittedRef.current = true
      setInternalInvalid(true)
      return 'handled'
    }
    setInternalInvalid(false)
    shortYearTargetRef.current = next as XuiDate
    fieldState.setValue(EngineParseDate(next))
    return 'handled'
  }
  useEffect(() => {
    if (streamDate === null) return
    setStreamDate(null)
    setInternalInvalid(false)
    resetEditEntry()
    restoreTargetRef.current = streamDate
    shortYearTargetRef.current = streamDate
    skipDisplayKeyRef.current = streamDate
    fieldState.setValue(EngineParseDate(streamDate))
    streamResolvingRef.current = false
    lastCommittedRevisionRef.current = editRevisionRef.current
    departedFromCommittedRef.current = false
    const alreadyEmitted = lastEmittedRef.current === streamDate
    lastEmittedRef.current = streamDate
    if (!alreadyEmitted && value !== streamDate) onValueChange?.(streamDate)
  }, [fieldState, onValueChange, streamDate, value])
  const restoreCommitted = () => {
    setInternalInvalid(false)
    resetEditEntry()
    resetStream()
    lastCommittedRevisionRef.current = editRevisionRef.current
    departedFromCommittedRef.current = false
    const target = restoreTargetRef.current
    shortYearTargetRef.current = target
    skipDisplayKeyRef.current = target
    fieldState.setValue(target === null ? null : EngineParseDate(target))
  }
  const commitDisplay = () => {
    if (!display.complete || displayStatus !== 'valid' || editingPartialRef.current) return
    const date = display.date
    if (date === null) return
    setInternalInvalid(false)
    lastCommittedRevisionRef.current = editRevisionRef.current
    restoreTargetRef.current = date
    departedFromCommittedRef.current = false
    const alreadyEmitted = lastEmittedRef.current === date
    lastEmittedRef.current = date
    if (alreadyEmitted) return
    if (value !== undefined && date === value) return
    onValueChange?.(date)
  }
  const partialInvalid = !display.complete && displayEntered
  const resolvedInvalid =
    invalid === true ||
    field?.invalid === true ||
    internalInvalid ||
    partialInvalid ||
    (display.complete && !displayAllowed) ||
    fieldState.isInvalid
  useEffect(() => {
    if (lastInvalidRef.current === resolvedInvalid) return
    lastInvalidRef.current = resolvedInvalid
    onInvalidChange?.(resolvedInvalid)
  }, [resolvedInvalid, onInvalidChange])
  useEffect(() => {
    if (resolvedOpen) {
      restoreFocusOnCloseRef.current = false
      return
    }
    if (!restoreFocusOnCloseRef.current) return
    fieldRef.current?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus()
  }, [resolvedOpen])
  const context: DatePickerContextValue = {
    fieldState,
    locale,
    today,
    invalid: resolvedInvalid,
    disabled,
    readOnly,
    required,
    min,
    max,
    isDateDisabled,
    setOpen,
    fieldRef,
    name,
    form,
    restoreTargetRef,
    shortYearTargetRef,
    field,
    open: resolvedOpen,
    displayValue: display.date,
    displayComplete: display.complete,
    displayAllowed,
    commitRejected: internalInvalid,
    dismissRef,
    restoreFocusOnCloseRef,
    restoreCommitted,
    blurInvalidRef,
    recordDigit,
    recordBackspace,
    resetEditEntry,
    handleFocusIn,
    clearEditExpectation,
    commitDisplay,
    markEdit,
    resetStream,
    commitPastedText,
  }
  return (
    <DatePickerContext.Provider value={context}>
      <Popover.Root
        open={resolvedOpen}
        onOpenChange={setOpen}
        onDismiss={(reason) => {
          dismissRef.current?.(reason)
          if (reason === 'escape') restoreFocusOnCloseRef.current = true
        }}
      >
        <div
          className="xui-date-picker"
          data-disabled={disabled ? '' : undefined}
          data-readonly={readOnly ? '' : undefined}
          data-invalid={resolvedInvalid ? '' : undefined}
        >
          {children}
        </div>
      </Popover.Root>
    </DatePickerContext.Provider>
  )
}

export function DatePickerInput({
  className,
  id,
  'data-testid': testId = 'date-picker-input',
  ...props
}: DatePickerInputProps = {}) {
  const {
    fieldState,
    invalid,
    disabled,
    readOnly,
    required,
    fieldRef,
    name,
    form,
    restoreTargetRef,
    field,
    open,
    displayValue,
    displayComplete,
    displayAllowed,
    commitRejected,
    restoreCommitted,
    blurInvalidRef,
    recordDigit,
    recordBackspace,
    handleFocusIn,
    clearEditExpectation,
    commitDisplay,
    resetStream,
    commitPastedText,
  } = useDatePickerContext()
  const ref = fieldRef
  const describedBy = [
    field?.hasDescription ? field.descriptionId : undefined,
    invalid && field?.hasError ? field.errorId : undefined,
  ]
    .filter((value): value is string => Boolean(value))
    .join(' ')
  const streamHandlerRef = useRef<(event: Event) => void>(() => {})
  const keyHandlerRef = useRef<(event: KeyboardEvent) => void>(() => {})
  const keyBackspaceRef = useRef(false)
  keyHandlerRef.current = (event) => {
    if (!/^\d$/.test(event.key)) clearEditExpectation()
    if (event.key !== 'Backspace' && event.key !== 'Delete') return
    if (disabled || readOnly) return
    const target = event.target instanceof HTMLElement ? event.target : null
    // React Aria handles Backspace in its own keydown shortcut, which runs
    // before React's delegated handler. Record the partial edit in the capture
    // phase so the engine's eager onChange cannot commit the shorter date.
    keyBackspaceRef.current = true
    recordBackspace(target?.getAttribute('data-segment-type') ?? null)
  }
  streamHandlerRef.current = (event) => {
    if (disabled || readOnly) return
    const input = event as InputEvent
    const target = input.target instanceof HTMLElement ? input.target : null
    const segmentType = target?.getAttribute('data-segment-type') ?? null
    if (
      input.inputType === 'insertText' &&
      typeof input.data === 'string' &&
      /^\d$/.test(input.data) &&
      segmentType !== null
    ) {
      keyBackspaceRef.current = false
      recordDigit(input.data, segmentType)
      return
    }
    if (
      input.inputType === 'deleteContentBackward' ||
      input.inputType === 'deleteContentForward'
    ) {
      // Browsers that fire beforeinput after the keydown shortcut have already
      // been recorded by the keydown handler.
      if (keyBackspaceRef.current) {
        keyBackspaceRef.current = false
        return
      }
      recordBackspace(segmentType)
      return
    }
    resetStream()
  }
  useEffect(() => {
    const element = ref.current
    if (element === null) return
    const onBeforeInput = (event: Event) => streamHandlerRef.current(event)
    const onKeyDown = (event: Event) => keyHandlerRef.current(event as KeyboardEvent)
    const onFocusIn = (event: Event) => {
      const target = event.target instanceof HTMLElement ? event.target : null
      const segmentType = target?.getAttribute('data-segment-type')
      if (segmentType === 'month' || segmentType === 'day' || segmentType === 'year') {
        handleFocusIn()
      }
    }
    element.addEventListener('beforeinput', onBeforeInput, true)
    element.addEventListener('keydown', onKeyDown, true)
    element.addEventListener('focusin', onFocusIn)
    return () => {
      element.removeEventListener('beforeinput', onBeforeInput, true)
      element.removeEventListener('keydown', onKeyDown, true)
      element.removeEventListener('focusin', onFocusIn)
    }
  }, [ref])
  const { fieldProps, inputProps } = EngineUseDateField(
    {
      ...(field === null ? { 'aria-label': 'Date' } : { 'aria-labelledby': field.labelId }),
      ...(describedBy === '' ? {} : { 'aria-describedby': describedBy }),
      ...(invalid ? { ['isInvalid']: true } : {}),
      ...(disabled || fieldState.isDisabled ? { ['isDisabled']: true } : {}),
      ...(readOnly || fieldState.isReadOnly ? { ['isReadOnly']: true } : {}),
      ...(required ? { ['isRequired']: true } : {}),
      ...(name === undefined ? {} : { name }),
      ...(form === undefined ? {} : { form }),
    },
    fieldState,
    ref,
  )
  const { onBlur: engineOnBlur, onKeyDown: engineOnKeyDown, ...restFieldProps } = fieldProps
  const hiddenValue =
    displayAllowed && !commitRejected && displayValue !== null ? displayValue : ''
  return (
    <div
      {...restFieldProps}
      {...props}
      ref={ref}
      id={id ?? field?.controlId}
      className={['xui-date-picker-field', className].filter(Boolean).join(' ')}
      data-testid={testId}
      aria-invalid={invalid ? true : undefined}
      onPointerDownCapture={() => resetStream(true)}
      onPaste={(event) => {
        if (disabled || readOnly) return
        const text = event.clipboardData?.getData('text/plain').trim() ?? ''
        if (commitPastedText(text) !== 'unknown') event.preventDefault()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          commitDisplay()
          engineOnKeyDown?.(event)
          return
        }
        if (event.key !== 'Escape') {
          engineOnKeyDown?.(event)
          return
        }
        if (disabled || readOnly) return
        // An open popover owns Escape: let it close without touching the value.
        if (open) return
        event.preventDefault()
        event.stopPropagation()
        restoreCommitted()
      }}
      onBlur={(event) => {
        const invalidAtBlur = displayComplete && !displayAllowed
        if (invalidAtBlur) blurInvalidRef.current = true
        engineOnBlur?.(event)
        blurInvalidRef.current = false
        if (!fieldRef.current?.contains(event.relatedTarget as Node | null)) {
          resetStream(true)
        }
      }}
    >
      {fieldState.segments.map((segment: EngineDateSegment, index: number) => (
        <DateSegment key={`${segment.type}-${index}`} segment={segment} />
      ))}
      <input {...inputProps} type="hidden" value={hiddenValue} />
    </div>
  )
}

export function DatePickerTrigger({ children = 'Open calendar', ...props }: DatePickerTriggerProps) {
  const { disabled, readOnly } = useDatePickerContext()
  return (
    <Popover.Trigger
      {...props}
      className={['xui-date-picker-trigger', props.className].filter(Boolean).join(' ')}
      data-testid={props['data-testid'] ?? 'date-picker-trigger'}
      disabled={disabled || readOnly || props.disabled}
    >
      {children}
    </Popover.Trigger>
  )
}

export function DatePickerContent({
  side,
  align,
  distance,
  alignmentOffset,
  keepInView,
  viewportPadding,
  onDismiss,
  className,
  'data-testid': testId = 'date-picker-content',
  ...props
}: DatePickerContentProps = {}) {
  const {
    fieldState,
    today,
    min,
    max,
    isDateDisabled,
    disabled,
    readOnly,
    setOpen,
    fieldRef,
    open,
    dismissRef,
    restoreFocusOnCloseRef,
    shortYearTargetRef,
    markEdit,
    resetEditEntry,
    resetStream,
  } = useDatePickerContext()
  useEffect(() => {
    dismissRef.current = onDismiss
    return () => {
      dismissRef.current = undefined
    }
  }, [dismissRef, onDismiss])
  if (!open) return null
  const closeAutoFocus = (event: Event) => {
    if (!restoreFocusOnCloseRef.current) return
    restoreFocusOnCloseRef.current = false
    event.preventDefault()
    fieldRef.current?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus()
  }
  return (
    <Popover.Content
      {...props}
      // Popover.Content forwards unknown props to the engine's focus scope;
      // this handler is internal to DatePicker and not part of its public props.
      {...({ onCloseAutoFocus: closeAutoFocus } as PopoverContentProps)}
      {...(side === undefined ? {} : { side })}
      {...(align === undefined ? {} : { align })}
      {...(distance === undefined ? {} : { distance })}
      {...(alignmentOffset === undefined ? {} : { alignmentOffset })}
      {...(keepInView === undefined ? {} : { keepInView })}
      {...(viewportPadding === undefined ? {} : { viewportPadding })}
      className={['xui-date-picker-content', className].filter(Boolean).join(' ')}
      data-testid={testId}
    >
      <Calendar.Root
        value={fieldState.value === null ? null : formatEngineDate(fieldState.value)}
        today={today}
        min={min}
        max={max}
        isDateDisabled={isDateDisabled}
        disabled={disabled}
        readOnly={readOnly}
        onValueChange={(next) => {
          if (next === null) return
          restoreFocusOnCloseRef.current = true
          shortYearTargetRef.current = next
          resetStream()
          resetEditEntry()
          markEdit()
          fieldState.setValue(EngineParseDate(next))
          setOpen(false)
        }}
      >
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
    </Popover.Content>
  )
}

export function DatePickerClear(props: DatePickerClearProps) {
  const { fieldState, disabled, readOnly, restoreTargetRef, resetEditEntry, markEdit, resetStream } =
    useDatePickerContext()
  return (
    <button
      {...props}
      type="button"
      disabled={disabled || readOnly}
      className="xui-date-picker-clear"
      data-testid="date-picker-clear"
      onClick={() => {
        restoreTargetRef.current = null
        resetEditEntry()
        markEdit()
        resetStream()
        fieldState.setValue(null)
      }}
    >
      Clear
    </button>
  )
}

export const DatePicker = {
  Root: DatePickerRoot,
  Input: DatePickerInput,
  Trigger: DatePickerTrigger,
  Content: DatePickerContent,
  Clear: DatePickerClear,
}
