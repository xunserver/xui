import { Separator } from '@xunserver/xui'

export default function SeparatorBasic() {
  return (
    <div data-testid="example-separator-basic" style={{ display: 'flex', gap: 12 }}>
      <span>Left</span>
      <Separator orientation="vertical" />
      <span>Right</span>
      <Separator />
    </div>
  )
}
