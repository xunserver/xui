import { Calendar } from '@xunserver/xui'

export default function CalendarBasic() {
  return (
    <div data-testid="example-calendar-basic">
      <Calendar.Root defaultValue="2026-03-05" today="2026-03-05">
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
    </div>
  )
}
