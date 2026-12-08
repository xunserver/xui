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

export interface DatePickerTriggerProps {
  children?: ReactNode
}

export interface DatePickerContentProps {}

export interface DatePickerClearProps extends ButtonHTMLAttributes<HTMLButtonElement> {}

export interface DatePickerRootProps {
  value?: XuiDate | null | undefined
  defaultValue?: XuiDate | null | undefined
  onValueChange?: ((value: XuiDate | null) => void) | undefined
  inputValue?: string | undefined
  defaultInputValue?: string | undefined
  onInputValueChange?: ((value: string) => void) | undefined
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
  inputValue: _inputValue,
  defaultInputValue: _defaultInputValue,
  onInputValueChange,
  open,
  defaultOpen,
  onOpenChange,
  min,
  max,
  isDateDisabled,
  today,
  name,
  form,
  disabled = false,
  readOnly = false,
  required = false,
  invalid,
  onInvalidChange,
  children,
}: DatePickerRootProps) {
  const locale = useLocale()
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false)
  const resolvedOpen = open ?? internalOpen
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }
  const [internalValue, setInternalValue] = useState<XuiDate | null>(defaultValue ?? null)
  const isControlled = value !== undefined
  const resolvedValue = isControlled ? value : internalValue
  const engineValue = useMemo(() => toEngineDate(resolvedValue), [resolvedValue])
  const engineMin = useMemo(() => toEngineDate(min), [min])
  const engineMax = useMemo(() => toEngineDate(max), [max])
  const placeholder = useMemo(() => (today === undefined ? null : EngineParseDate(today)), [today])
  const fieldState = EngineUseDateFieldState<EngineCalendarDate>({
    value: engineValue,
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
      if (!isControlled) setInternalValue(next)
      onValueChange?.(next)
      onInputValueChange?.(next ?? '')
    },
  })
  useEffect(() => {
    onInvalidChange?.(fieldState.isInvalid)
  }, [fieldState.isInvalid, onInvalidChange])
  const context: DatePickerContextValue = { fieldState, locale, today, invalid }
  return (
    <DatePickerContext.Provider value={context}>
      <Popover.Root open={resolvedOpen} onOpenChange={setOpen}>
        <div
          className="xui-date-picker"
          data-disabled={disabled ? '' : undefined}
          data-readonly={readOnly ? '' : undefined}
          data-invalid={invalid || fieldState.isInvalid ? '' : undefined}
        >
          {children}
        </div>
      </Popover.Root>
    </DatePickerContext.Provider>
  )
}

export function DatePickerInput(_props: DatePickerInputProps = {}) {
  const { fieldState, invalid } = useDatePickerContext()
  const ref = useRef<HTMLDivElement>(null)
  const { fieldProps, inputProps } = EngineUseDateField(
    {
      'aria-label': 'Date',
      ...(invalid || fieldState.isInvalid ? { ['isInvalid']: true } : {}),
      ...(fieldState.isDisabled ? { ['isDisabled']: true } : {}),
      ...(fieldState.isReadOnly ? { ['isReadOnly']: true } : {}),
    },
    fieldState,
    ref,
  )
  return (
    <div {...fieldProps} ref={ref} className="xui-date-picker-field" data-testid="date-picker-input">
      {fieldState.segments.map((segment: EngineDateSegment, index: number) => (
        <DateSegment key={`${segment.type}-${index}`} segment={segment} />
      ))}
      <input {...inputProps} type="hidden" />
    </div>
  )
}

export function DatePickerTrigger({ children = 'Open calendar' }: DatePickerTriggerProps) {
  return (
    <Popover.Trigger className="xui-date-picker-trigger" data-testid="date-picker-trigger">
      {children}
    </Popover.Trigger>
  )
}

export function DatePickerContent(_props: DatePickerContentProps = {}) {
  const { fieldState, today } = useDatePickerContext()
  return (
    <Popover.Content className="xui-date-picker-content" data-testid="date-picker-content">
      <Calendar.Root
        value={fieldState.value === null ? null : formatEngineDate(fieldState.value)}
        today={today}
        onValueChange={(next) => {
          if (next !== null) fieldState.setValue(EngineParseDate(next))
        }}
      >
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
    </Popover.Content>
  )
}

export function DatePickerClear(props: DatePickerClearProps) {
  const { fieldState } = useDatePickerContext()
  return (
    <button
      {...props}
      type="button"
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
