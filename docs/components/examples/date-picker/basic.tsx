import { DatePicker } from '@xui/react'

export default function DatePickerBasic() {
  return (
    <div data-testid="example-date-picker-basic">
      <DatePicker.Root defaultValue="2026-03-05" today="2026-03-05">
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
    </div>
  )
}
