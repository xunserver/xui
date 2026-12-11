import type { XDate } from '../../shared/date-types.js'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function utcDate(value: XDate): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year!, month! - 1, day!))
}

export function isXDate(value: string): value is XDate {
  if (!DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year!, month! - 1, day!))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month! - 1 &&
    date.getUTCDate() === day
  )
}

export function formatXDate(date: Date): XDate {
  return `${String(date.getUTCFullYear()).padStart(4, '0')}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(
    date.getUTCDate(),
  ).padStart(2, '0')}` as XDate
}

export function parseXDate(value: string): XDate | null {
  return isXDate(value) ? value : null
}

export function addDays(value: XDate, amount: number): XDate {
  const date = utcDate(value)
  date.setUTCDate(date.getUTCDate() + amount)
  return formatXDate(date)
}

export function startOfMonth(value: XDate): XDate {
  return `${value.slice(0, 7)}-01` as XDate
}

export function todayXDate(): XDate {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}` as XDate
}


export function formatEngineDate(value: { year: number; month: number; day: number }): XDate {
  return `${String(value.year).padStart(4, '0')}-${String(value.month).padStart(2, '0')}-${String(value.day).padStart(2, '0')}` as XDate
}
