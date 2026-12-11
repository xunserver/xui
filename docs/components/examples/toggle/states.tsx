import { Toggle } from '@xunserver/xui'

export default function ToggleStates() {
  return (
    <div data-testid="example-toggle-states" style={{ display: 'flex', gap: 8 }}>
      <Toggle defaultPressed>Bold</Toggle>
      <Toggle>Italic</Toggle>
      <Toggle variant="outline" defaultPressed>
        Outline on
      </Toggle>
      <Toggle disabled>Disabled</Toggle>
    </div>
  )
}
