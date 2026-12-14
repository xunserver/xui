import { Collapsible, Field, Input } from '@xunserver/xui'

export default function CollapsibleBasic() {
  return (
    <div data-testid="example-collapsible-basic" style={{ width: '100%', maxWidth: 520 }}>
      <Collapsible.Root>
        <Collapsible.Trigger>
          <span>Advanced options</span>
          <Collapsible.Indicator />
        </Collapsible.Trigger>
        <Collapsible.Content>
          <div style={{ display: 'grid', gap: 12 }}>
            <Field.Root>
              <Field.Label>Timeout</Field.Label>
              <Input defaultValue="30" inputMode="numeric" />
            </Field.Root>
            <Field.Root>
              <Field.Label>Retry limit</Field.Label>
              <Input defaultValue="3" inputMode="numeric" />
            </Field.Root>
            <Field.Root>
              <Field.Label>Notes</Field.Label>
              <Input placeholder="Optional execution notes" />
            </Field.Root>
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}
