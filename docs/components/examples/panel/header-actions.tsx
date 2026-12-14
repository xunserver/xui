import { IconButton, Panel, Separator } from '@xunserver/xui'

const actions = [
  { label: 'Refresh', glyph: '↻' },
  { label: 'Filter', glyph: '≡' },
  { label: 'Columns', glyph: '▤' },
  { label: 'Copy', glyph: '⧉' },
  { label: 'Export', glyph: '↥' },
]

export default function PanelHeaderActions() {
  return (
    <div data-testid="example-panel-header-actions" style={{ width: 480, maxWidth: '100%' }}>
      <Panel.Root>
        <Panel.Header>
          <span>Orders</span>
          <span style={{ marginInlineStart: 'auto', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            {actions.slice(0, 3).map((action) => (
              <IconButton key={action.label} label={action.label} size="sm" variant="ghost">
                <span aria-hidden="true">{action.glyph}</span>
              </IconButton>
            ))}
            <Separator orientation="vertical" decorative />
            {actions.slice(3).map((action) => (
              <IconButton key={action.label} label={action.label} size="sm" variant="ghost">
                <span aria-hidden="true">{action.glyph}</span>
              </IconButton>
            ))}
          </span>
        </Panel.Header>
        <Panel.Body>Five header actions stay reachable at narrow widths.</Panel.Body>
      </Panel.Root>
    </div>
  )
}
