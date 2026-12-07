import { Radio, RadioGroup } from '@xui/react'

export default function RadioGroupBasic() {
  return (
    <div data-testid="example-radio-group-basic">
      <RadioGroup defaultValue="free" aria-label="Plan">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
    </div>
  )
}
