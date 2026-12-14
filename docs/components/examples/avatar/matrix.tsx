import { Avatar, useLocale } from '@xunserver/xui'

export default function AvatarMatrix() {
  const chinese = useLocale().startsWith('zh')
  const chineseName = '\u6768\u5c0f\u660e'
  return (
    <div
      data-testid="example-avatar-matrix"
      style={{ display: 'grid', gap: 12, justifyItems: 'start' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar size="sm" name="Alex Chen" />
        <Avatar size="sm" name="Alex Chen" shape="square" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar size="md" name={chinese ? chineseName : 'Mei Chen'} />
        <Avatar size="md" name={chinese ? chineseName : 'Mei Chen'} shape="square" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar size="lg" name="A" />
        <Avatar size="lg" name="A" shape="square" />
      </div>
    </div>
  )
}
