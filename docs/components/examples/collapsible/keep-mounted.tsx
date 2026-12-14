import { useState } from 'react'
import { Button, Collapsible, Field, Input } from '@xunserver/xui'

export default function CollapsibleKeepMounted() {
  const [open, setOpen] = useState(false)
  return (
    <div data-testid="example-collapsible-keep-mounted" style={{ width: '100%', maxWidth: 520 }}>
      <Collapsible.Root open={open} onOpenChange={setOpen}>
        <Collapsible.Trigger>
          <span>Advanced options</span>
          <Collapsible.Indicator />
        </Collapsible.Trigger>
        <Collapsible.Content keepMounted>
          <Field.Root>
            <Field.Label>Reference</Field.Label>
            <Input data-testid="example-collapsible-input" defaultValue="example" />
            <Field.Description>
              The value stays mounted while the region is closed.
            </Field.Description>
          </Field.Root>
        </Collapsible.Content>
      </Collapsible.Root>
      <Button
        size="sm"
        variant="outline"
        data-testid="example-collapsible-external"
        onClick={() => setOpen((current) => !current)}
      >
        Toggle externally
      </Button>
    </div>
  )
}
