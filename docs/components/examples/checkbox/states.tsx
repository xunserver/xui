import { Checkbox } from '@xunserver/xui'

export default function CheckboxStates() {
  return (
    <div data-testid="example-checkbox-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <Checkbox aria-label="Unchecked" />
      <Checkbox aria-label="Checked" defaultChecked />
      <Checkbox aria-label="Indeterminate" defaultChecked="indeterminate" />
      <Checkbox aria-label="Disabled checked" defaultChecked disabled />
      <Checkbox aria-label="Disabled unchecked" disabled />
    </div>
  )
}
