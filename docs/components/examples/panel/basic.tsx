import { Badge, Button, IconButton, Panel } from '@xunserver/xui'

export default function PanelBasic() {
  return (
    <div data-testid="example-panel-basic" style={{ width: 480, maxWidth: '100%', height: 360 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>
          <span>Strategies</span>
          <Badge tone="neutral">12</Badge>
          <span style={{ marginInlineStart: 'auto', display: 'inline-flex', gap: 4 }}>
            <IconButton label="Refresh" size="sm" variant="ghost">
              <span aria-hidden="true">↻</span>
            </IconButton>
            <Button size="sm" variant="outline">
              New
            </Button>
          </span>
        </Panel.Header>
        <Panel.Body>
          <ul style={{ display: 'grid', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
            {['Mean reversion', 'Momentum', 'Spread monitor', 'Pairs'].map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
