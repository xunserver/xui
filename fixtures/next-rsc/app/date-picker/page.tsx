import { DatePicker } from '@xunserver/xui/date-picker'

export default function DatePickerPage() {
  return (
    <main>
      <h1>DatePicker RSC</h1>
      <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05">
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
    </main>
  )
}
