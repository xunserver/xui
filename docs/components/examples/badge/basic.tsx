import { Badge } from '@xunserver/xui'

export default function BadgeBasic() {
  return (
    <div data-testid="example-badge-basic">
      <Badge tone="neutral">Neutral</Badge> <Badge tone="primary">Primary</Badge>{' '}
      <Badge tone="success">Filled</Badge> <Badge tone="warning">Partial</Badge>{' '}
      <Badge tone="danger">Rejected</Badge>
    </div>
  )
}
