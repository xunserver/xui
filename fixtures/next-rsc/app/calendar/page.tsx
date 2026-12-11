import { Calendar } from '@xunserver/xui/calendar'

export default function CalendarPage() {
  return (
    <main>
      <h1>Calendar RSC</h1>
      <Calendar.Root today="2026-03-05" defaultValue="2026-03-05">
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
    </main>
  )
}
