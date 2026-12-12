import { Table } from '@xunserver/xui'
import { useActivity } from '../store/use-market-data.js'

export function LogPanel() {
  const activity = useActivity()
  return (
    <div
      className="h-full overflow-auto"
      data-scroll-owner="log"
      role="region"
      aria-label="Activity log"
      tabIndex={0}
    >
      <Table.Root aria-label="Activity log">
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">Time</Table.Head>
            <Table.Head scope="col">Kind</Table.Head>
            <Table.Head scope="col">Event</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {activity.slice(0, 100).map((event) => (
            <Table.Row key={event.id}>
              <Table.Cell className="whitespace-nowrap tabular-nums">
                {new Date(event.at).toISOString().slice(11, 19)}
              </Table.Cell>
              <Table.Cell>{event.kind}</Table.Cell>
              <Table.Cell>{event.message}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  )
}
