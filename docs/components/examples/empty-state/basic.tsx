import { Button, EmptyState } from '@xunserver/xui'

export default function EmptyStateBasic() {
  return (
    <div data-testid="example-empty-state-basic">
      <EmptyState.Root>
        <EmptyState.Title>No positions</EmptyState.Title>
        <EmptyState.Description>Open a position to begin.</EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm">New order</Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  )
}
