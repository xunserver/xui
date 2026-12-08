'use client'

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useLocale } from '../locale/index.js'
import {
  EngineCreateCalendar,
  EngineParseDate,
  EngineEndOfWeek,
  EngineStartOfMonth,
  EngineStartOfWeek,
  EngineUseCalendar,
  EngineUseCalendarState,
  type EngineCalendarDate,
  type EngineCalendarState,
  type EngineDateValue,
} from '../internal/engine/adapter.js'
import type { XuiDate } from '../shared/date-types.js'
import { formatEngineDate, todayXuiDate } from '../internal/date/civil.js'
import { CalendarContext, type CalendarContextValue, useCalendarContext } from '../internal/calendar/context.js'
import { CalendarDay } from '../internal/calendar/calendar-day.js'

export interface CalendarHeaderProps {
  children?: ReactNode
}

export interface CalendarTitleProps {
  className?: string | undefined
}

export interface CalendarPrevButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {}
export interface CalendarNextButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {}

export interface CalendarGridProps {
  'aria-label'?: string | undefined
}

export interface CalendarRootProps {
  value?: XuiDate | null | undefined
  defaultValue?: XuiDate | null | undefined
  onValueChange?: ((value: XuiDate | null) => void) | undefined
  month?: XuiDate | undefined
  defaultMonth?: XuiDate | undefined
  onMonthChange?: ((month: XuiDate) => void) | undefined
  min?: XuiDate | undefined
  max?: XuiDate | undefined
  isDateDisabled?: ((date: XuiDate) => boolean) | undefined
  today?: XuiDate | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  children?: ReactNode
}

function toEngineDate(value: XuiDate | null | undefined): EngineCalendarDate | null {
  return value === undefined || value === null ? null : EngineParseDate(value)
}

export function CalendarRoot({
  value,
  defaultValue,
  onValueChange,
  month,
  defaultMonth,
  onMonthChange,
  min,
  max,
  isDateDisabled,
  today,
  disabled = false,
  readOnly = false,
  children,
}: CalendarRootProps) {
  const locale = useLocale()
  const [internalValue, setInternalValue] = useState<XuiDate | null>(defaultValue ?? null)
  const isControlled = value !== undefined
  const resolvedValue = isControlled ? value : internalValue
  const pinnedToday = today ?? todayXuiDate()
  const titleId = useId()
  const initialMonth = month ?? defaultMonth ?? resolvedValue ?? pinnedToday
  const [internalMonth, setInternalMonth] = useState(() =>
    formatEngineDate(EngineStartOfMonth(EngineParseDate(initialMonth))),
  )
  const resolvedMonth = month ?? internalMonth
  const lastMonthRef = useRef(formatEngineDate(EngineStartOfMonth(EngineParseDate(resolvedMonth))))
  const programmaticMonthRef = useRef<string | null>(null)
  const initialFocus = toEngineDate(month ?? defaultMonth ?? resolvedValue ?? pinnedToday)
  const lastFocusedRef = useRef(initialFocus)
  const state = EngineUseCalendarState<EngineCalendarDate>({
    value: toEngineDate(resolvedValue),
    ...{ ['isDisabled']: disabled },
    isReadOnly: readOnly,
    locale,
    createCalendar: EngineCreateCalendar,
    ...(toEngineDate(min) === null ? {} : { minValue: toEngineDate(min) }),
    ...(toEngineDate(max) === null ? {} : { maxValue: toEngineDate(max) }),
    ...(isDateDisabled === undefined
      ? {}
      : {
          isDateUnavailable: (date: EngineDateValue) =>
            isDateDisabled(formatEngineDate(date)),
        }),
    ...(initialFocus === null ? {} : { defaultFocusedValue: initialFocus }),
    onChange: (date: EngineCalendarDate | null) => {
      const next = date === null ? null : formatEngineDate(date)
      if (!isControlled) setInternalValue(next)
      onValueChange?.(next)
    },
    onFocusChange: (date: EngineCalendarDate) => {
      const monthValue = formatEngineDate(EngineStartOfMonth(date))
      if (monthValue === lastMonthRef.current) {
        lastFocusedRef.current = date
        return
      }
      if (programmaticMonthRef.current === monthValue) {
        programmaticMonthRef.current = null
        lastMonthRef.current = monthValue
        lastFocusedRef.current = date
        return
      }
      if (month !== undefined) {
        // Controlled month is the display authority. Request the new month and
        // keep focus inside the currently controlled month until the parent
        // updates the prop.
        onMonthChange?.(monthValue)
        if (lastFocusedRef.current !== null) state.setFocusedDate(lastFocusedRef.current)
        return
      }
      lastMonthRef.current = monthValue
      lastFocusedRef.current = date
      setInternalMonth(monthValue)
      onMonthChange?.(monthValue)
    },
  })

  useEffect(() => {
    const currentMonth = formatEngineDate(EngineStartOfMonth(state.visibleRange.start))
    if (currentMonth === resolvedMonth) return
    programmaticMonthRef.current = resolvedMonth
    state.setFocusedDate(EngineParseDate(resolvedMonth))
  }, [resolvedMonth, state])

  const calendar = EngineUseCalendar({ 'aria-labelledby': titleId }, state)
  const context = useMemo<CalendarContextValue>(
    () => ({ state, title: calendar.title, titleId, locale, today: pinnedToday }),
    [calendar.title, locale, pinnedToday, state, titleId],
  )
  return (
    <CalendarContext.Provider value={context}>
      <div
        {...calendar.calendarProps}
        className="xui-calendar"
        data-testid="calendar-root"
        data-disabled={disabled ? '' : undefined}
        data-readonly={readOnly ? '' : undefined}
      >
        {children}
      </div>
    </CalendarContext.Provider>
  )
}

export const CalendarHeader = ({ children }: CalendarHeaderProps) => (
  <div className="xui-calendar-header">
    <CalendarPrevButton />
    <CalendarTitle />
    <CalendarNextButton />
    {children}
  </div>
)

export function CalendarTitle({ className }: CalendarTitleProps = {}) {
  const { titleId, locale, state } = useCalendarContext()
  const heading = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(state.visibleRange.start.toDate('UTC')),
    [locale, state.visibleRange.start],
  )
  return (
    <h2 className={['xui-calendar-title', className].filter(Boolean).join(' ')} id={titleId} aria-live="polite">
      {heading}
    </h2>
  )
}

export function CalendarPrevButton({
  className,
  onClick,
  disabled: disabledProp,
  'aria-label': ariaLabel,
  ...props
}: CalendarPrevButtonProps) {
  const { state } = useCalendarContext()
  return (
    <button
      {...props}
      aria-label={ariaLabel ?? 'Previous month'}
      className={['xui-calendar-nav', className].filter(Boolean).join(' ')}
      type="button"
      disabled={disabledProp || state.isDisabled || state.isPreviousVisibleRangeInvalid()}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) state.focusPreviousPage()
      }}
    >
      <span aria-hidden="true">‹</span>
    </button>
  )
}

export function CalendarNextButton({
  className,
  onClick,
  disabled: disabledProp,
  'aria-label': ariaLabel,
  ...props
}: CalendarNextButtonProps) {
  const { state } = useCalendarContext()
  return (
    <button
      {...props}
      aria-label={ariaLabel ?? 'Next month'}
      className={['xui-calendar-nav', className].filter(Boolean).join(' ')}
      type="button"
      disabled={disabledProp || state.isDisabled || state.isNextVisibleRangeInvalid()}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) state.focusNextPage()
      }}
    >
      <span aria-hidden="true">›</span>
    </button>
  )
}

export function CalendarGrid({ 'aria-label': ariaLabel = 'Calendar' }: CalendarGridProps) {
  const { state, locale, today, titleId } = useCalendarContext()
  const gridRef = useRef<HTMLDivElement>(null)
  const start = state.visibleRange.start
  const weeks = state.getWeeksInMonth(start)
  const dates = Array.from({ length: weeks }, (_, week) => state.getDatesInWeek(week, start))
  const weekdays = (dates[0] ?? []).map((date: EngineCalendarDate | null) =>
    date === null ? '' : new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(date.toDate('UTC')),
  )

  useEffect(() => {
    if (!state.isFocused) return
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-date="${formatEngineDate(state.focusedDate)}"]`)
      ?.focus()
  }, [state.focusedDate, state.isFocused])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (state.isDisabled) return
    const moves: Partial<Record<string, () => void>> = {
      ArrowLeft: () => state.focusPreviousDay(),
      ArrowRight: () => state.focusNextDay(),
      ArrowUp: () => state.focusPreviousRow(),
      ArrowDown: () => state.focusNextRow(),
      Home: () => state.setFocusedDate(EngineStartOfWeek(state.focusedDate, locale)),
      End: () => state.setFocusedDate(EngineEndOfWeek(state.focusedDate, locale)),
    }
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault()
      if (event.key === 'PageUp') {
        event.shiftKey ? state.focusPreviousSection(true) : state.focusPreviousSection()
      } else {
        event.shiftKey ? state.focusNextSection(true) : state.focusNextSection()
      }
      return
    }
    const move = moves[event.key]
    if (move !== undefined) {
      event.preventDefault()
      move()
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      state.selectFocusedDate()
    }
  }

  return (
    <div
      ref={gridRef}
      className="xui-calendar-grid"
      role="grid"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel === 'Calendar' ? titleId : undefined}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <div role="row" className="xui-calendar-weekdays">
        {weekdays.map((weekday: string, index: number) => (
          <div key={`${weekday}-${index}`} role="columnheader" aria-label={weekday}>
            {weekday}
          </div>
        ))}
      </div>
      {dates.map((week, weekIndex) => (
        <div role="row" key={weekIndex} className="xui-calendar-week">
          {week.map((date: EngineCalendarDate | null, dayIndex: number) =>
            date === null ? (
              <div key={dayIndex} role="gridcell" aria-disabled="true" />
            ) : (
              <CalendarDay key={dayIndex} date={date} today={today} />
            ),
          )}
        </div>
      ))}
    </div>
  )
}
