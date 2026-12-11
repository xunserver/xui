import { useState } from 'react'
import { Combobox } from '@xunserver/xui'

export default function ComboboxControlled() {
  const [value, setValue] = useState('')
  const [inputValue, setInputValue] = useState('')

  return (
    <div data-testid="example-combobox-controlled">
      <Combobox.Root
        value={value}
        onValueChange={setValue}
        inputValue={inputValue}
        onInputValueChange={setInputValue}
      >
        <Combobox.Input aria-label="Instrument" placeholder="Filter instruments" />
        <Combobox.Content>
          <Combobox.Item value="aapl">Apple</Combobox.Item>
          <Combobox.Item value="msft">Microsoft</Combobox.Item>
          <Combobox.Item value="nvda">NVIDIA</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
      <p role="status">
        Query {inputValue || '(empty)'}; selected {value || '(none)'}
      </p>
    </div>
  )
}
