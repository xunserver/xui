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
  EngineStartOfMonth,
  EngineUseCalendar,
  EngineUseCalendarState,
  EngineLocalTimeZone,
  type EngineCalendarDate,
  type EngineCalendarState,
  type EngineDateValue,
} from '../internal/engine/adapter.js'
import type { XuiDate } from '../shared/date-types.js'
import { formatXuiDate, todayXuiDate } from '../internal/date/civil.js'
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
  required?: boolean | undefined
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
  const initialFocus = toEngineDate(month ?? defaultMonth ?? resolvedValue ?? pinnedToday)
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
            isDateDisabled(formatXuiDate(date.toDate(EngineLocalTimeZone()))),
        }),
    ...(toEngineDate(month) === null ? {} : { focusedValue: toEngineDate(month) }),
    ...(initialFocus === null ? {} : { defaultFocusedValue: initialFocus }),
    onChange: (date: EngineCalendarDate | null) => {
      const next = date === null ? null : formatXuiDate(date.toDate(EngineLocalTimeZone()))
      if (!isControlled) setInternalValue(next)
      onValueChange?.(next)
    },
    onFocusChange: (date: EngineCalendarDate) => {
      onMonthChange?.(formatXuiDate(EngineStartOfMonth(date).toDate(EngineLocalTimeZone())))
    },
  })

  useEffect(() => {
    if (month !== undefined) state.setFocusedDate(EngineParseDate(month))
  }, [month, state])

  const calendar = EngineUseCalendar({ 'aria-label': 'Calendar' }, state)
  const context = useMemo<CalendarContextValue>(
    () => ({ state, title: calendar.title, locale, today: pinnedToday }),
    [calendar.title, locale, pinnedToday, state],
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

export function CalendarTitle(_props: CalendarTitleProps = {}) {
  const { title, locale, state } = useCalendarContext()
  const label = useId()
  const heading = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(state.visibleRange.start.toDate(EngineLocalTimeZone())),
    [locale, state.visibleRange.start],
  )
  void title
  return (
    <h2 className="xui-calendar-title" id={label} aria-live="polite">
      {heading}
    </h2>
  )
}

export function CalendarPrevButton(props: CalendarPrevButtonProps) {
  const { state } = useCalendarContext()
  return (
    <button
      {...props}
      aria-label="Previous month"
      className="xui-calendar-nav"
      type="button"
      disabled={state.isPreviousVisibleRangeInvalid()}
      onClick={() => state.focusPreviousPage()}
    >
      <span aria-hidden="true">‹</span>
    </button>
  )
}

export function CalendarNextButton(props: CalendarNextButtonProps) {
  const { state } = useCalendarContext()
  return (
    <button
      {...props}
      aria-label="Next month"
      className="xui-calendar-nav"
      type="button"
      disabled={state.isNextVisibleRangeInvalid()}
      onClick={() => state.focusNextPage()}
    >
      <span aria-hidden="true">›</span>
    </button>
  )
}

export function CalendarGrid({ 'aria-label': ariaLabel = 'Calendar' }: CalendarGridProps) {
  const { state, locale, today } = useCalendarContext()
  const gridRef = useRef<HTMLDivElement>(null)
  const start = state.visibleRange.start
  const weeks = state.getWeeksInMonth(start)
  const dates = Array.from({ length: weeks }, (_, week) => state.getDatesInWeek(week, start))
  const weekdays = (dates[0] ?? []).map((date: EngineCalendarDate | null) =>
    date === null ? '' : new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date.toDate(EngineLocalTimeZone())),
  )

  useEffect(() => {
    if (!state.isFocused) return
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-date="${formatXuiDate(state.focusedDate.toDate(EngineLocalTimeZone()))}"]`)
      ?.focus()
  }, [state.focusedDate, state.isFocused])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Partial<Record<string, () => void>> = {
      ArrowLeft: () => state.focusPreviousDay(),
      ArrowRight: () => state.focusNextDay(),
      ArrowUp: () => state.focusPreviousRow(),
      ArrowDown: () => state.focusNextRow(),
      Home: () => state.focusSectionStart(),
      End: () => state.focusSectionEnd(),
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
