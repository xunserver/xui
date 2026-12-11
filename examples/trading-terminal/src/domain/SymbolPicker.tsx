import { useState } from 'react'
import { Combobox } from '@xunserver/xui'
import { useQuote } from '../store/use-market-data.js'

const INSTRUMENTS = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'TSLA', 'META', 'AMD'] as const

export interface SymbolPickerProps {
  value: string
  onChange: (symbol: string) => void
}

export function SymbolPicker({ value, onChange }: SymbolPickerProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const filtered = INSTRUMENTS.filter((symbol) => symbol.toLowerCase().includes(query.toLowerCase()))
  return (
    <Combobox.Root
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next)
      }}
      inputValue={query}
      onInputValueChange={setQuery}
      open={open}
      onOpenChange={setOpen}
    >
      <Combobox.Input
        data-testid="symbol-picker-input"
        aria-label="Symbol"
        placeholder="Search symbol"
        className="w-40"
      />
      <Combobox.Content data-testid="symbol-picker-content" className="min-w-48">
        {filtered.map((symbol) => (
          <SymbolItem key={symbol} symbol={symbol} />
        ))}
      </Combobox.Content>
    </Combobox.Root>
  )
}

function SymbolItem({ symbol }: { symbol: string }) {
  const quote = useQuote(symbol)
  return (
    <Combobox.Item value={symbol}>
      <span className="font-medium">{symbol}</span>
      <span className="ml-2 text-xui-muted-foreground">{quote.name}</span>
    </Combobox.Item>
  )
}
