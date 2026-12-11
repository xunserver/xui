import { useState } from 'react'
import {
  Button,
  Calendar,
  Combobox,
  Dialog,
  Field,
  Input,
  LocaleProvider,
  Popover,
  Select,
  useLocale,
  VisuallyHidden,
} from '@xunserver/xui'
import { DataGrid } from '@xunserver/xui/data-grid'

function LocaleReadout() {
  return <output data-testid="release-locale">{useLocale()}</output>
}

const rows = [
  { id: 'a', name: 'Alpha', value: 10 },
  { id: 'b', name: 'Beta', value: 20 },
]

export function App() {
  const theme = new URLSearchParams(window.location.search).get('theme') ?? 'trading-dark'
  const [fruit, setFruit] = useState('apple')
  const [shortFruit, setShortFruit] = useState('apple')
  const [outsideFruit, setOutsideFruit] = useState('apple')
  return (
    <div
      className="bg-x-surface text-x-foreground"
      data-x-theme={theme}
      data-x-density="compact"
      data-testid="release-root"
    >
      <VisuallyHidden>Release consumer</VisuallyHidden>
      <Calendar.Root today="2026-03-05" defaultValue="2026-03-05">
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
      <LocaleProvider locale="de-DE">
        <LocaleReadout />
      </LocaleProvider>
      <Combobox.Root value={outsideFruit} onValueChange={setOutsideFruit}>
        <Combobox.Input aria-label="Outside fruit" data-testid="release-outside-combobox-input" />
        <Combobox.Content data-testid="release-outside-combobox-content">
          <Combobox.Item value="apple">Apple</Combobox.Item>
          <Combobox.Item value="banana">Banana</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
      <output data-testid="release-outside-combobox-value">{outsideFruit}</output>
      <h1>XUI release consumer</h1>
      <Button data-testid="release-button">Release button</Button>
      <Field.Root required>
        <Field.Label>Name</Field.Label>
        <Input name="name" data-testid="release-input" />
      </Field.Root>
      <Popover.Root>
        <Popover.Trigger data-testid="release-popover-trigger">Popover</Popover.Trigger>
        <Popover.Content data-testid="release-popover">Popover body</Popover.Content>
      </Popover.Root>
      <Select.Root defaultValue="a">
        <Select.Trigger data-testid="release-select" aria-label="Choice">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="a">Alpha</Select.Item>
          <Select.Item value="b">Beta</Select.Item>
        </Select.Content>
      </Select.Root>
      <Dialog.Root>
        <Dialog.Trigger data-testid="release-dialog-trigger">Dialog</Dialog.Trigger>
        <Dialog.Content data-testid="release-dialog">
          <Dialog.Title>Choose fruit</Dialog.Title>
          <Select.Root defaultValue="a">
            <Select.Trigger data-testid="release-dialog-select" aria-label="Dialog choice">
              <Select.Value />
            </Select.Trigger>
            <Select.Content data-testid="release-dialog-select-content">
              <Select.Item value="a">Alpha</Select.Item>
              <Select.Item value="b">Beta</Select.Item>
            </Select.Content>
          </Select.Root>
          <output data-testid="release-dialog-select-value">a</output>
          <Combobox.Root value={fruit} onValueChange={setFruit}>
            <Combobox.Input aria-label="Fruit" />
            <Combobox.Content>
              <Combobox.Item value="apple">Apple</Combobox.Item>
              <Combobox.Item value="banana">Banana</Combobox.Item>
            </Combobox.Content>
          </Combobox.Root>
          <output data-testid="release-fruit">{fruit}</output>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root>
        <Dialog.Trigger data-testid="release-short-trigger">Short dialog</Dialog.Trigger>
        <Dialog.Content data-testid="release-short-content">
          <Dialog.Title>Short choice</Dialog.Title>
          <Select.Root defaultValue="a">
            <Select.Trigger data-testid="release-short-select" aria-label="Short choice">
              <Select.Value />
            </Select.Trigger>
            <Select.Content data-testid="release-short-select-content">
              <Select.Item value="a">Alpha</Select.Item>
              <Select.Item value="b">Beta</Select.Item>
            </Select.Content>
          </Select.Root>
          <Combobox.Root value={shortFruit} onValueChange={setShortFruit}>
            <Combobox.Input aria-label="Short fruit" />
            <Combobox.Content data-testid="release-short-combobox-content">
              <Combobox.Item value="apple">Apple</Combobox.Item>
              <Combobox.Item value="banana">Banana</Combobox.Item>
            </Combobox.Content>
          </Combobox.Root>
          <output data-testid="release-short-fruit">{shortFruit}</output>
        </Dialog.Content>
      </Dialog.Root>
      <div style={{ height: 320 }}>
        <DataGrid
          data-testid="release-grid"
          rows={rows}
          columns={[
            { id: 'name', header: 'Name', accessor: (row) => row.name, sortable: true },
            { id: 'value', header: 'Value', accessor: (row) => row.value, align: 'end' },
          ]}
          getRowId={(row) => row.id}
        />
      </div>
    </div>
  )
}
