import { Badge, Table } from '@xunserver/xui'
import { useActivity } from '../store/use-market-data.js'
import type { ActivityKind } from '../store/types.js'

const TONES: Record<ActivityKind, 'neutral' | 'primary' | 'success' | 'warning'> = {
  order: 'primary',
  strategy: 'warning',
  system: 'neutral',
  refresh: 'success',
}

export function LogPanel() {
  const activity = useActivity()
  return (
    <div
      className="h-full overflow-auto"
      data-scroll-owner="log"
      role="region"
      aria-label="Activity log"
      tabIndex={0}
      data-testid="log-panel"
    >
      <Table.Root className="terminal-log-table" aria-label="Activity log">
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col" className="terminal-log-time">
              Time
            </Table.Head>
            <Table.Head scope="col" className="terminal-log-kind">
              Kind
            </Table.Head>
            <Table.Head scope="col">Event</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {activity.slice(0, 100).map((event) => (
            <Table.Row key={event.id} data-testid="log-row">
              <Table.Cell className="terminal-log-time tabular-nums">
                <time dateTime={new Date(event.at).toISOString()} title={new Date(event.at).toISOString()}>
                  {new Date(event.at).toISOString().slice(11, 19)}
                </time>
              </Table.Cell>
              <Table.Cell className="terminal-log-kind">
                <Badge tone={TONES[event.kind]}>{event.kind}</Badge>
              </Table.Cell>
              <Table.Cell className="terminal-log-message">{event.message}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  )
}
