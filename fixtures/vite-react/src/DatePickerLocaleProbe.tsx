'use client'

import { useState } from 'react'
import { DatePicker, LocaleProvider, type XuiDate } from '@xunserver/xui'

const LOCALES = ['en-US', 'ja-JP', 'de-DE'] as const

function LocalePicker({ locale }: { locale: (typeof LOCALES)[number] }) {
  const [value, setValue] = useState<XuiDate | null>(null)
  const [emitted, setEmitted] = useState<string[]>([])
  return (
    <section aria-label={`${locale} date picker`} data-testid={`dp-${locale}`}>
      <LocaleProvider locale={locale}>
        <DatePicker.Root
          today="2026-03-05"
          value={value}
          onValueChange={(next) => {
            setValue(next)
            setEmitted((calls) => (next === null ? [] : [...calls, next]))
          }}
        >
          <DatePicker.Input data-testid={`dp-${locale}-input`} />
          <DatePicker.Trigger />
          <DatePicker.Content />
          <DatePicker.Clear />
        </DatePicker.Root>
      </LocaleProvider>
      <output data-testid={`dp-${locale}-value`}>{value ?? ''}</output>
      <output data-testid={`dp-${locale}-emitted`}>{emitted.join(',')}</output>
    </section>
  )
}

export function DatePickerLocaleProbe() {
  return (
    <section aria-label="date picker locale matrix" data-testid="date-picker-locales">
      {LOCALES.map((locale) => (
        <LocalePicker key={locale} locale={locale} />
      ))}
    </section>
  )
}
