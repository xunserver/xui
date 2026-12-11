import { Field, Input } from '@xunserver/xui'

export default function InputStates() {
  return (
    <div data-testid="example-input-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <Input aria-label="Disabled input" disabled defaultValue="Disabled" />
      <Input aria-label="Read-only input" readOnly defaultValue="Read only" />
      <Field.Root invalid hasError>
        <Field.Label>Invalid input</Field.Label>
        <Input defaultValue="not-an-email" type="email" required />
        <Field.Error>Enter a valid email address.</Field.Error>
      </Field.Root>
    </div>
  )
}
