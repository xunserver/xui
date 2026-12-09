import type { XuiDate } from '../../shared/date-types.js'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function utcDate(value: XuiDate): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year!, month! - 1, day!))
}

export function isXuiDate(value: string): value is XuiDate {
  if (!DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year!, month! - 1, day!))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month! - 1 &&
    date.getUTCDate() === day
  )
}

export function formatXuiDate(date: Date): XuiDate {
  return `${String(date.getUTCFullYear()).padStart(4, '0')}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(
    date.getUTCDate(),
  ).padStart(2, '0')}` as XuiDate
}

export function parseXuiDate(value: string): XuiDate | null {
  return isXuiDate(value) ? value : null
}

export function addDays(value: XuiDate, amount: number): XuiDate {
  const date = utcDate(value)
  date.setUTCDate(date.getUTCDate() + amount)
  return formatXuiDate(date)
}

export function startOfMonth(value: XuiDate): XuiDate {
  return `${value.slice(0, 7)}-01` as XuiDate
}

export function todayXuiDate(): XuiDate {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}` as XuiDate
}


export function formatEngineDate(value: { year: number; month: number; day: number }): XuiDate {
  return `${String(value.year).padStart(4, '0')}-${String(value.month).padStart(2, '0')}-${String(value.day).padStart(2, '0')}` as XuiDate
}
