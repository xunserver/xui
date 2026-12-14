import { Badge } from '@xunserver/xui'

export default function BadgeLong() {
  return (
    <div
      data-testid="example-badge-long"
      style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
    >
      <Badge tone="neutral">1</Badge>
      <Badge tone="neutral">9</Badge>
      <Badge tone="neutral">99</Badge>
      <Badge tone="neutral">999+</Badge>
      <Badge tone="primary">等待交易所确认</Badge>
      <Badge tone="warning">Awaiting exchange confirmation</Badge>
    </div>
  )
}
