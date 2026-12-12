import { Switch } from '@xunserver/xui'

export default function SwitchStates() {
  return (
    <div data-testid="example-switch-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
      <Switch aria-label="Disabled on" defaultChecked disabled />
      <Switch aria-label="Disabled off" disabled />
    </div>
  )
}
