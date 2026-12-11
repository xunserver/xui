import { useState } from 'react'
import { Combobox, Select } from '@xunserver/xui'

const instruments = [
  { value: 'aapl', label: 'Apple' },
  { value: 'msft', label: 'Microsoft' },
]

export function ScopedChoiceProbe() {
  const [symbol, setSymbol] = useState('aapl')
  const [selectOpen, setSelectOpen] = useState(false)
  const [query, setQuery] = useState('')

  return (
    <div>
      <Select.Root
        value={symbol}
        onValueChange={setSymbol}
        open={selectOpen}
        onOpenChange={setSelectOpen}
      >
        <Select.Trigger data-testid="light-select-trigger" aria-label="Light symbol">
          <Select.Value placeholder="Choose a symbol" />
        </Select.Trigger>
        <Select.Content data-testid="light-select-content">
          <Select.Item value="aapl" textValue="Apple">
            Apple
          </Select.Item>
          <Select.Item value="msft" textValue="Microsoft">
            Microsoft
          </Select.Item>
        </Select.Content>
      </Select.Root>

      <Combobox.Root inputValue={query} onInputValueChange={setQuery}>
        <Combobox.Input data-testid="light-combobox-input" aria-label="Light instrument" />
        <Combobox.Content data-testid="light-combobox-content">
          {instruments.map((instrument) => (
            <Combobox.Item key={instrument.value} value={instrument.value}>
              {instrument.label}
            </Combobox.Item>
          ))}
        </Combobox.Content>
      </Combobox.Root>
    </div>
  )
}
