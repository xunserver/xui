import { useState } from 'react'
import {
  Button,
  ButtonGroup,
  Checkbox,
  Combobox,
  Dialog,
  Field,
  IconButton,
  Input,
  InputGroup,
  NativeSelect,
  NumberField,
  Popover,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Textarea,
  Toggle,
  ToggleGroup,
} from '@xunserver/xui'

const instruments = [
  { value: 'aapl', label: 'Apple' },
  { value: 'msft', label: 'Microsoft' },
  { value: 'nvda', label: 'NVIDIA' },
]

export function ComponentProbe() {
  const [clicks, setClicks] = useState(0)
  const [symbol, setSymbol] = useState('aapl')
  const [selectOpen, setSelectOpen] = useState(false)
  const [selectedInstrument, setSelectedInstrument] = useState('')
  const [instrumentQuery, setInstrumentQuery] = useState('')
  const [comboboxOpen, setComboboxOpen] = useState(false)
  const [submittedInstrument, setSubmittedInstrument] = useState('')
  const filteredInstruments = instruments.filter((instrument) =>
    instrument.label.toLowerCase().includes(instrumentQuery.toLowerCase()),
  )

  return (
    <section aria-label="component probe">
      <div>
        <Button data-testid="button-default" onClick={() => setClicks((value) => value + 1)}>
          Save
        </Button>
        <Button data-testid="button-primary" variant="primary" size="lg">
          Primary
        </Button>
        <Button
          data-testid="button-loading"
          loading
          onClick={() => setClicks((value) => value + 1)}
        >
          Saving
        </Button>
        <Button data-testid="button-link" render={<a href="#orders" />}>
          Orders
        </Button>
        <Button data-testid="button-tailwind" className="bg-xui-surface">
          Tailwind override
        </Button>
        <output data-testid="click-count">{clicks}</output>
      </div>

      <Field.Root invalid required data-testid="field-root">
        <Field.Label>Email</Field.Label>
        <Input data-testid="field-input" name="email" defaultValue="not-an-email" />
        <Field.Description>We never share it.</Field.Description>
        <Field.Error>Enter a valid email.</Field.Error>
      </Field.Root>

      <Popover.Root>
        <Popover.Trigger data-testid="popover-trigger">Account help</Popover.Trigger>
        <Popover.Content aria-label="Account help" data-testid="popover-content">
          <p>Popover body</p>
          <Popover.Close data-testid="popover-close">Close popover</Popover.Close>
        </Popover.Content>
      </Popover.Root>

      <Dialog.Root>
        <Dialog.Trigger data-testid="dialog-trigger">Open settings</Dialog.Trigger>
        <Dialog.Content data-testid="dialog-content">
          <Dialog.Header>
            <Dialog.Title>Settings</Dialog.Title>
            <Dialog.Description>Change the current workspace settings.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            <Input data-testid="dialog-input" aria-label="Workspace name" defaultValue="Desk" />
            <Dialog.Root>
              <Dialog.Trigger data-testid="nested-dialog-trigger">Open nested</Dialog.Trigger>
              <Dialog.Content data-testid="nested-dialog-content">
                <Dialog.Header>
                  <Dialog.Title>Nested settings</Dialog.Title>
                </Dialog.Header>
                <Dialog.Footer>
                  <Dialog.Close data-testid="nested-dialog-close">Close nested</Dialog.Close>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Root>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close data-testid="dialog-close">Cancel</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>

      <section aria-label="phase 4 controls">
        <div>
          <IconButton data-testid="icon-button" label="Close panel">
            ×
          </IconButton>
          <IconButton data-testid="icon-button-loading" label="Saving" loading>
            ↻
          </IconButton>
          <IconButton data-testid="icon-button-loading-sm" label="Saving small" size="sm" loading>
            ↻
          </IconButton>
          <ButtonGroup data-testid="button-group">
            <Button>One</Button>
            <Button>Two</Button>
          </ButtonGroup>
          <Toggle data-testid="toggle" defaultPressed>
            Bold
          </Toggle>
          <ToggleGroup.Root
            type="single"
            defaultValue="left"
            aria-label="Alignment"
            data-testid="toggle-group"
          >
            <ToggleGroup.Item data-testid="toggle-group-left" value="left">
              Left
            </ToggleGroup.Item>
            <ToggleGroup.Item data-testid="toggle-group-center" value="center">
              Center
            </ToggleGroup.Item>
          </ToggleGroup.Root>
        </div>

        <Field.Root data-testid="phase4-field">
          <Field.Label>Notional</Field.Label>
          <InputGroup.Root>
            <InputGroup.Prefix>$</InputGroup.Prefix>
            <Input data-testid="input-group-input" name="notional" defaultValue="1000" />
            <InputGroup.Suffix>USD</InputGroup.Suffix>
          </InputGroup.Root>
          <Field.Description>Composed notional</Field.Description>
        </Field.Root>
        <Textarea data-testid="textarea" aria-label="Notes" defaultValue="Desk note" />
        <NumberField
          data-testid="number-field"
          aria-label="Quantity"
          defaultValue="5"
          min={0}
          step={1}
        />

        <Checkbox data-testid="checkbox" aria-label="Hedged" defaultChecked="indeterminate" />
        <Switch data-testid="switch" aria-label="Live updates" defaultChecked />
        <RadioGroup data-testid="radio-group" aria-label="Plan" defaultValue="free">
          <Radio data-testid="radio-free" value="free">
            Free
          </Radio>
          <Radio data-testid="radio-pro" value="pro">
            Pro
          </Radio>
        </RadioGroup>

        <NativeSelect data-testid="native-select" aria-label="Side" defaultValue="buy">
          <option value="buy">Buy</option>
          <option value="sell">Sell</option>
        </NativeSelect>

        <Select.Root
          value={symbol}
          onValueChange={setSymbol}
          open={selectOpen}
          onOpenChange={setSelectOpen}
        >
          <Select.Trigger data-testid="select-trigger" aria-label="Symbol">
            <Select.Value placeholder="Choose a symbol" />
          </Select.Trigger>
          <Select.Content data-testid="select-content">
            <Select.Item value="aapl" textValue="Apple">
              Apple
            </Select.Item>
            <Select.Item value="msft" textValue="Microsoft">
              Microsoft
            </Select.Item>
            <Select.Item value="nvda" textValue="NVIDIA">
              NVIDIA
            </Select.Item>
          </Select.Content>
        </Select.Root>
        <output data-testid="select-state">
          {symbol}|{selectOpen ? 'open' : 'closed'}
        </output>

        <form
          data-testid="combobox-form"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            setSubmittedInstrument(String(data.get('instrument') ?? ''))
          }}
        >
          <Combobox.Root
            disabled={typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('combobox-disabled')}
            name="instrument"
            value={selectedInstrument}
            onValueChange={setSelectedInstrument}
            inputValue={instrumentQuery}
            onInputValueChange={setInstrumentQuery}
            onOpenChange={setComboboxOpen}
          >
            <Combobox.Input
              disabled={
                typeof window !== 'undefined' &&
                new URLSearchParams(window.location.search).has('combobox-input-enabled')
                  ? false
                  : undefined
              }
              data-testid="combobox-input"
              aria-label="Instrument"
              placeholder="Search instruments"
            />
            <Combobox.Content data-testid="combobox-content">
              {filteredInstruments.map((instrument) => (
                <Combobox.Item key={instrument.value} value={instrument.value}>
                  {instrument.label}
                </Combobox.Item>
              ))}
            </Combobox.Content>
          </Combobox.Root>
          <button type="submit" data-testid="combobox-submit">
            Submit instrument
          </button>
          <output data-testid="combobox-submitted">{submittedInstrument}</output>
        </form>
        <output data-testid="combobox-state">
          {selectedInstrument}|{instrumentQuery}|{comboboxOpen ? 'open' : 'closed'}
        </output>
      </section>
    </section>
  )
}
