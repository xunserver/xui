import { Checkbox } from '@xui/react'

export default function CheckboxBasic() {
  return (
    <div data-testid="example-checkbox-basic">
      <Checkbox aria-label="Hedge position" defaultChecked="indeterminate" />
    </div>
  )
}
