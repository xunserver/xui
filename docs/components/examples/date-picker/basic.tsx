import { useState } from 'react'
import { DatePicker, Field, type XuiDate } from '@xunserver/xui'

export default function DatePickerBasic() {
  const [value, setValue] = useState<XuiDate | null>('2026-03-05')
  return (
    <div data-testid="example-date-picker-basic">
      <Field.Root>
        <Field.Label>Due date</Field.Label>
        <DatePicker.Root value={value} onValueChange={setValue} today="2026-03-05">
          <DatePicker.Input />
          <DatePicker.Trigger />
          <DatePicker.Content />
          <DatePicker.Clear />
        </DatePicker.Root>
        <Field.Description>Uses Field for the label and help text wiring.</Field.Description>
      </Field.Root>
      <output data-testid="example-date-picker-value">{value ?? ''}</output>
    </div>
  )
}
