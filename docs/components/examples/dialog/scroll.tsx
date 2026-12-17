import { Dialog } from '@xunserver/xui'

const events = [
  'Submitted · 09:31:02',
  'Validated · 09:31:02',
  'Accepted · 09:31:02',
  'Routed · 09:31:03',
  'Partially filled · 09:31:08',
  'Filled · 09:31:14',
  'Amended · 09:31:20',
  'Cancelled/replaced · 09:31:22',
  'Pending risk · 09:31:30',
  'Risk cleared · 09:31:35',
  'Sent to venue · 09:31:36',
  'Acknowledged · 09:31:37',
  'Working · 09:31:38',
  'Partially executed · 09:31:44',
  'Executed · 09:31:50',
  'Allocated · 09:31:51',
  'Confirmed · 09:31:55',
  'Settled · 16:00:00',
  'Booked to ledger · 16:00:04',
  'Fee applied · 16:00:04',
  'Statement generated · 16:00:09',
  'Reconciled · 16:05:00',
  'Archived · 17:00:00',
  'Audit exported · 17:00:05',
]

export default function DialogScroll() {
  return (
    <div data-testid="example-dialog-scroll">
      <Dialog.Root>
        <Dialog.Trigger>View order history</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Order history</Dialog.Title>
            <Dialog.Description>Every state change for order #4812.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            <ol style={{ display: 'grid', gap: 8, margin: 0, paddingInlineStart: 20 }}>
              {events.map((event) => (
                <li key={event}>{event}</li>
              ))}
            </ol>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
