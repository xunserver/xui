'use client'

import { EngineLocalTimeZone, type EngineCalendarDate } from '../engine/adapter.js'
import { formatXuiDate } from '../date/civil.js'
import type { XuiDate } from '../../shared/date-types.js'
import { useCalendarContext } from './context.js'

export function CalendarDay({ date, today }: { date: EngineCalendarDate; today: XuiDate }) {
  const { state, locale } = useCalendarContext()
  const value = formatXuiDate(date.toDate(EngineLocalTimeZone()))
  const disabled = state.isCellDisabled(date) || state.isCellUnavailable(date)
  const selected = state.isSelected(date)
  const focused = state.isCellFocused(date)
  const outsideMonth = date.month !== state.visibleRange.start.month
  const label = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date.toDate(EngineLocalTimeZone()))
  return (
    <div
      role="gridcell"
      tabIndex={focused ? 0 : -1}
      aria-label={label}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-current={value === today ? 'date' : undefined}
      data-date={value}
      data-selected={selected ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-today={value === today ? '' : undefined}
      data-outside-month={outsideMonth ? '' : undefined}
      className="xui-calendar-day"
      onClick={() => {
        if (!disabled) state.selectDate(date)
      }}
      onFocus={() => {
        state.setFocused(true)
        state.setFocusedDate(date)
      }}
    >
      {date.day}
    </div>
  )
}
