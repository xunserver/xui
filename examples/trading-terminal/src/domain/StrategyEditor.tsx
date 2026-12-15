import { useState } from 'react'
import {
  Button,
  Drawer,
  DropdownMenu,
  Field,
  Input,
  NumberField,
  Switch,
  Textarea,
  useToast,
} from '@xunserver/xui'
import { marketData } from '../store/market-data-store.js'

export function StrategyEditor() {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Momentum')
  const [threshold, setThreshold] = useState('1.5')
  const [enabled, setEnabled] = useState(true)
  const [notes, setNotes] = useState(
    'Review simulated momentum entries after each session. This editor only stores demo settings; it never connects to a broker or executes a strategy.',
  )

  function save() {
    marketData.addActivity(
      `Strategy ${name} saved (threshold ${threshold}${enabled ? '' : ', disabled'})`,
      'strategy',
    )
    toast.show({
      title: 'Strategy saved',
      description: `${name} · threshold ${threshold}`,
      tone: 'success',
    })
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
          <Drawer.Title data-testid="strategy-title">Strategy settings · 策略设置</Drawer.Title>
          <Drawer.Description>
            Example-owned strategy settings for the simulation. Nothing is executed.
          </Drawer.Description>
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
          <label className="terminal-switch-row">
            <Switch checked={enabled} onCheckedChange={setEnabled} aria-label="Enabled" />
            Enabled
          </label>
          <Field.Root>
            <Field.Label>Notes</Field.Label>
            <Textarea
              data-testid="strategy-notes"
              rows={28}
              value={notes}
              onChange={(event) => setNotes(event.currentTarget.value)}
            />
          </Field.Root>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger data-testid="strategy-more">Advanced</DropdownMenu.Trigger>
            <DropdownMenu.Content side="bottom" align="start">
              <DropdownMenu.Item>Duplicate</DropdownMenu.Item>
              <DropdownMenu.Item>Archive</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </Drawer.Body>
        <Drawer.Footer className="flex justify-end gap-2">
          <Button variant="ghost" data-testid="strategy-cancel" onClick={() => setOpen(false)}>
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
