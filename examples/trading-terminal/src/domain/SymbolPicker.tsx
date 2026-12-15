import { useState } from 'react'
import { Combobox } from '@xunserver/xui'
import { useQuote } from '../store/use-market-data.js'

const INSTRUMENTS = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'TSLA', 'META', 'AMD'] as const

const LONG_NAMES: Record<string, string> = {
  AAPL: 'Apple Inc.',
  MSFT: 'Microsoft Corporation',
  NVDA: 'NVIDIA Corporation',
  AMZN: 'Amazon.com, Inc.',
  GOOGL: 'Alphabet Inc. Class A',
  TSLA: 'Tesla, Inc.',
  META: 'Meta Platforms, Inc.',
  AMD: 'Advanced Micro Devices, Inc.',
}

export interface SymbolPickerProps {
  value: string
  onChange: (symbol: string) => void
}

export function SymbolPicker({ value, onChange }: SymbolPickerProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const needle = query.trim().toLowerCase()
  const filtered = INSTRUMENTS.filter((symbol) => {
    const longName = LONG_NAMES[symbol] ?? ''
    return (
      symbol.toLowerCase().includes(needle) || longName.toLowerCase().includes(needle)
    )
  })
  return (
    <Combobox.Root
      value={value}
      onValueChange={(next) => {
        if (next !== null) {
          onChange(next)
          setQuery('')
          setOpen(false)
        }
      }}
      inputValue={query}
      onInputValueChange={(next) => {
        setQuery(next)
        if (!open) setOpen(true)
      }}
      open={open}
      onOpenChange={setOpen}
    >
      <Combobox.Input
        data-testid="symbol-picker-input"
        aria-label="Search symbol"
        placeholder="Search symbol"
        className="terminal-symbol-picker"
      />
      <Combobox.Content data-testid="symbol-picker-content" className="min-w-56">
        {filtered.map((symbol) => (
          <SymbolItem key={symbol} symbol={symbol} />
        ))}
        {filtered.length === 0 ? (
          <p className="terminal-symbol-empty" role="status" data-testid="symbol-picker-empty">
            No matching symbols
          </p>
        ) : null}
      </Combobox.Content>
    </Combobox.Root>
  )
}

function SymbolItem({ symbol }: { symbol: string }) {
  const quote = useQuote(symbol)
  return (
    <Combobox.Item value={symbol} data-testid={`symbol-option-${symbol}`}>
      <span className="font-medium">{symbol}</span>
      <span className="terminal-symbol-name">{LONG_NAMES[symbol] ?? quote.name}</span>
    </Combobox.Item>
  )
}
