import { useState } from 'react'
import { Select } from '@xunserver/xui'

export default function SelectControlled() {
  const [value, setValue] = useState('aapl')
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-select-controlled">
      <Select.Root value={value} onValueChange={setValue} open={open} onOpenChange={setOpen}>
        <Select.Trigger aria-label="Symbol">
          <Select.Value placeholder="Choose a symbol" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="aapl" textValue="Apple">Apple</Select.Item>
          <Select.Item value="msft" textValue="Microsoft">Microsoft</Select.Item>
          <Select.Item value="nvda" textValue="NVIDIA">NVIDIA</Select.Item>
        </Select.Content>
      </Select.Root>
      <p role="status">
        Selected {value}; {open ? 'open' : 'closed'}
      </p>
    </div>
  )
}
