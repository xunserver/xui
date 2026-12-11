import { useState } from 'react'
import {
  Button,
  Drawer,
  DropdownMenu,
  Field,
  Input,
  NumberField,
  Switch,
  useToast,
} from '@xunserver/xui'
import { marketData } from '../store/market-data-store.js'

export function StrategyEditor() {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Momentum')
  const [threshold, setThreshold] = useState('1.5')
  const [enabled, setEnabled] = useState(true)

  function save() {
    marketData.addActivity(`Strategy ${name} saved (threshold ${threshold})`, 'strategy')
    toast.show({ title: 'Strategy saved', description: `${name} · threshold ${threshold}`, tone: 'success' })
    setOpen(false)
  }

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger
        data-testid="strategy-trigger"
        render={<Button variant="secondary" size="sm" />}
      >
        Strategy
      </Drawer.Trigger>
      <Drawer.Content data-testid="strategy-drawer">
        <Drawer.Header>
          <Drawer.Title>Strategy editor</Drawer.Title>
          <Drawer.Description>Example-owned strategy settings.</Drawer.Description>
        </Drawer.Header>
        <Drawer.Body className="flex flex-col gap-3">
          <Field.Root>
            <Field.Label>Name</Field.Label>
            <Input
              data-testid="strategy-name"
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
            />
          </Field.Root>
          <Field.Root>
            <Field.Label>Threshold</Field.Label>
            <NumberField
              data-testid="strategy-threshold"
              value={threshold}
              step="0.1"
              onChange={(event) => setThreshold(event.currentTarget.value)}
            />
          </Field.Root>
          <label className="flex items-center gap-2">
            <Switch checked={enabled} onCheckedChange={setEnabled} aria-label="Enabled" />
            Enabled
          </label>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger data-testid="strategy-more">Advanced</DropdownMenu.Trigger>
            <DropdownMenu.Content side="bottom" align="start">
              <DropdownMenu.Item>Duplicate</DropdownMenu.Item>
              <DropdownMenu.Item>Archive</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </Drawer.Body>
        <Drawer.Footer className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button data-testid="strategy-save" onClick={save}>
            Save
          </Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  )
}
