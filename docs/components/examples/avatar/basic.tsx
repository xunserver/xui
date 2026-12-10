import { Avatar } from '@xui/react'

export default function AvatarBasic() {
  return (
    <div data-testid="example-avatar-basic">
      <Avatar name="Ada Lovelace" size="md" />
      <Avatar name="Grace Hopper" size="lg" shape="square" />
    </div>
  )
}
