import { useState } from 'react'
import { DatePicker, type XuiDate } from '@xui/react'

export default function DatePickerBasic() {
  const [value, setValue] = useState<XuiDate | null>('2026-03-05')
  return (
    <div data-testid="example-date-picker-basic">
      <DatePicker.Root value={value} onValueChange={setValue} today="2026-03-05">
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
      <output data-testid="example-date-picker-value">{value ?? ''}</output>
    </div>
  )
}
