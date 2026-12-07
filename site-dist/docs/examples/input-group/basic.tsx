import { Input, InputGroup } from '@xui/react'

export default function InputGroupBasic() {
  return (
    <div data-testid="example-input-group-basic">
      <InputGroup.Root>
        <InputGroup.Prefix>$</InputGroup.Prefix>
        <Input aria-label="Notional" defaultValue="2500" />
        <InputGroup.Suffix>USD</InputGroup.Suffix>
      </InputGroup.Root>
    </div>
  )
}
