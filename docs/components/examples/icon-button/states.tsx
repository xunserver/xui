import { IconButton } from '@xunserver/xui'

export default function IconButtonStates() {
  return (
    <div data-testid="example-icon-button-states" style={{ display: 'flex', gap: 8 }}>
      <IconButton label="Refresh" variant="outline">
        ↻
      </IconButton>
      <IconButton label="Saving" loading>
        ↻
      </IconButton>
      <IconButton label="Delete" variant="danger" disabled>
        ×
      </IconButton>
      <IconButton label="Close" size="sm">
        ×
      </IconButton>
    </div>
  )
}
