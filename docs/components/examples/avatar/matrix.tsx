import { Avatar } from '@xunserver/xui'

export default function AvatarMatrix() {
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
        <Avatar size="md" name="杨小明" />
        <Avatar size="md" name="杨小明" shape="square" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar size="lg" name="A" />
        <Avatar size="lg" name="A" shape="square" />
      </div>
    </div>
  )
}
