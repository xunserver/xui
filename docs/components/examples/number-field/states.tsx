import { Field, NumberField } from '@xunserver/xui'

export default function NumberFieldStates() {
  return (
    <div data-testid="example-number-field-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <NumberField aria-label="Disabled quantity" disabled defaultValue={10} />
      <NumberField aria-label="Read-only quantity" readOnly defaultValue={25} />
      <Field.Root invalid hasError>
        <Field.Label>Invalid quantity</Field.Label>
        <NumberField defaultValue={-1} min={0} required />
        <Field.Error>Quantity must be zero or greater.</Field.Error>
      </Field.Root>
    </div>
  )
}
