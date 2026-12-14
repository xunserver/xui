import { useState } from 'react'
import { Accordion, Field, Input, Switch, Textarea } from '@xunserver/xui'

export default function AccordionSettings() {
  // Accordion has no keepMounted API at the ce807e4 baseline; the application
  // owns the field state so closing and reopening a section preserves it.
  const [displayName, setDisplayName] = useState('Mean reversion')
  const [description, setDescription] = useState('Daily reversion strategy.')
  return (
    <div data-testid="example-accordion-settings" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="general" allowCollapse>
        <Accordion.Item value="general">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>General settings</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>Display name</Field.Label>
                <Input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
                <Field.Description>Shown in the strategy list.</Field.Description>
              </Field.Root>
              <Field.Root>
                <Field.Label>Description</Field.Label>
                <Textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              </Field.Root>
            </div>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="execution">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Execution parameters</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>Quantity</Field.Label>
                <Input defaultValue="120" inputMode="decimal" />
              </Field.Root>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Switch defaultChecked />
                <span>Auto refresh</span>
              </label>
            </div>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="risk">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Risk limits</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <Field.Root>
              <Field.Label>Daily loss limit</Field.Label>
              <Input defaultValue="2,500.00" inputMode="decimal" />
              <Field.Description>Orders pause when the limit is reached.</Field.Description>
            </Field.Root>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
