import { Badge, useLocale } from '@xunserver/xui'

export default function BadgeLong() {
  const chinese = useLocale().startsWith('zh')
  const longCopy = chinese ? '\u7b49\u5f85\u4ea4\u6613\u6240\u786e\u8ba4' : 'Awaiting exchange confirmation'
  return (
    <div
      data-testid="example-badge-long"
      style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
    >
      <Badge tone="neutral">1</Badge>
      <Badge tone="neutral">9</Badge>
      <Badge tone="neutral">99</Badge>
      <Badge tone="neutral">999+</Badge>
      <Badge tone="primary">{longCopy}</Badge>
      <Badge tone="warning">{longCopy}</Badge>
    </div>
  )
}
