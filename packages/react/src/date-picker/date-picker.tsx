'use client'

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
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
import { formatEngineDate, parseXuiDate, todayXuiDate } from '../internal/date/civil.js'
import {
  DatePickerContext,
  useDatePickerContext,
  type DatePickerContextValue,
} from '../internal/date-picker/context.js'
import { DateSegment } from '../internal/date-picker/date-segment.js'
import { Calendar } from '../calendar/index.js'
import { Popover } from '../popover/index.js'

export interface DatePickerInputProps {}

export interface DatePickerTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  'data-testid'?: string | undefined
}

export interface DatePickerContentProps {}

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
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false)
  const [internalInvalid, setInternalInvalid] = useState(false)
  const lastInvalidRef = useRef<boolean | null>(null)
  const resolvedOpen = open ?? internalOpen
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }
  const isControlled = value !== undefined
  const engineValue = useMemo(() => toEngineDate(value), [value])
  const engineDefault = useMemo(() => toEngineDate(defaultValue), [defaultValue])
  const engineMin = useMemo(() => toEngineDate(min), [min])
  const engineMax = useMemo(() => toEngineDate(max), [max])
  const placeholder = useMemo(() => (today === undefined ? null : EngineParseDate(today)), [today])
  const fieldState = EngineUseDateFieldState<EngineCalendarDate>({
    ...(isControlled ? { value: engineValue } : { defaultValue: engineDefault }),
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
    onChange: (date) => {
      const next = date === null ? null : formatEngineDate(date)
      if (next !== null) {
        const belowMin = min !== undefined && next < min
        const aboveMax = max !== undefined && next > max
        if (belowMin || aboveMax || isDateDisabled?.(next) === true) {
          setInternalInvalid(true)
          return
        }
      }
      setInternalInvalid(false)
      lastCommittedRef.current = next
      onValueChange?.(next)
    },
  })
  useEffect(() => {
    const nextInvalid = internalInvalid || fieldState.isInvalid
    if (lastInvalidRef.current === nextInvalid) return
    lastInvalidRef.current = nextInvalid
    onInvalidChange?.(nextInvalid)
  }, [fieldState.isInvalid, internalInvalid, onInvalidChange])
  const fieldRef = useRef<HTMLDivElement>(null)
  const lastCommittedRef = useRef<XuiDate | null>(value ?? defaultValue ?? null)
  useEffect(() => {
    if (value !== undefined) lastCommittedRef.current = value
  }, [value])
  const context: DatePickerContextValue = {
    fieldState,
    locale,
    today,
    invalid: (invalid ?? field?.invalid ?? false) || internalInvalid,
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
    lastCommittedRef,
    field,
    open: resolvedOpen,
  }
  return (
    <DatePickerContext.Provider value={context}>
      <Popover.Root open={resolvedOpen} onOpenChange={setOpen}>
        <div
          className="xui-date-picker"
          data-disabled={disabled ? '' : undefined}
          data-readonly={readOnly ? '' : undefined}
          data-invalid={(invalid ?? field?.invalid ?? false) || internalInvalid || fieldState.isInvalid ? '' : undefined}
        >
          {children}
        </div>
      </Popover.Root>
    </DatePickerContext.Provider>
  )
}

export function DatePickerInput(_props: DatePickerInputProps = {}) {
  const { fieldState, invalid, disabled, readOnly, required, fieldRef, name, form, lastCommittedRef, field } = useDatePickerContext()
  const ref = fieldRef
  const { fieldProps, inputProps } = EngineUseDateField(
    {
      ...(field === null ? { 'aria-label': 'Date' } : { 'aria-labelledby': field.labelId }),
      ...(field === null ? {} : { 'aria-describedby': field.invalid ? field.errorId : field.descriptionId }),
      ...(invalid || fieldState.isInvalid ? { ['isInvalid']: true } : {}),
      ...(disabled || fieldState.isDisabled ? { ['isDisabled']: true } : {}),
      ...(readOnly || fieldState.isReadOnly ? { ['isReadOnly']: true } : {}),
      ...(required ? { ['isRequired']: true } : {}),
      ...(name === undefined ? {} : { name }),
      ...(form === undefined ? {} : { form }),
    },
    fieldState,
    ref,
  )
  return (
    <div
      {...fieldProps}
      ref={ref}
      className="xui-date-picker-field"
      data-testid="date-picker-input"
      onPaste={(event) => {
        const text = event.clipboardData?.getData('text/plain').trim() ?? ''
        const parsed = parseXuiDate(text)
        if (parsed === null) return
        event.preventDefault()
        fieldState.setValue(EngineParseDate(parsed))
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        fieldState.setValue(lastCommittedRef.current === null ? null : EngineParseDate(lastCommittedRef.current))
      }}
    >
      {fieldState.segments.map((segment: EngineDateSegment, index: number) => (
        <DateSegment key={`${segment.type}-${index}`} segment={segment} />
      ))}
      <input {...inputProps} type="hidden" />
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

export function DatePickerContent(_props: DatePickerContentProps = {}) {
  const { fieldState, today, min, max, isDateDisabled, disabled, readOnly, setOpen, fieldRef, open } = useDatePickerContext()
  if (!open) return null
  return (
    <Popover.Content className="xui-date-picker-content" data-testid="date-picker-content">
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
          fieldState.setValue(EngineParseDate(next))
          setOpen(false)
          fieldRef.current?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus()
        }}
      >
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
    </Popover.Content>
  )
}

export function DatePickerClear(props: DatePickerClearProps) {
  const { fieldState, disabled, readOnly } = useDatePickerContext()
  return (
    <button
      {...props}
      type="button"
      disabled={disabled || readOnly}
      className="xui-date-picker-clear"
      data-testid="date-picker-clear"
      onClick={() => fieldState.setValue(null)}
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
