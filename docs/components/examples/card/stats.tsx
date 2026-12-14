import { Badge, Card } from '@xunserver/xui'

export default function CardStats() {
  return (
    <div data-testid="example-card-stats" style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Execution stats</Card.Title>
          <Card.Description>Last 24 hours</Card.Description>
        </Card.Header>
        <Card.Content>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            128
          </p>
          <p style={{ margin: 0, color: 'var(--x-muted-foreground)', fontSize: 12 }}>
            124 succeeded / 4 failed
          </p>
        </Card.Content>
        <Card.Footer>
          <a href="#components">View details</a>
        </Card.Footer>
      </Card.Root>
      <Card.Root>
        <Card.Header>
          <Card.Title>Status</Card.Title>
          <Card.Description>Current run</Card.Description>
        </Card.Header>
        <Card.Content>
          <Badge tone="success">Healthy</Badge>
        </Card.Content>
      </Card.Root>
    </div>
  )
}
