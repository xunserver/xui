import { Field, NativeSelect } from '@xunserver/xui'

export default function NativeSelectStates() {
  return (
    <div data-testid="example-native-select-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <NativeSelect aria-label="Disabled side" defaultValue="buy" disabled>
        <option value="buy">Buy</option>
        <option value="sell">Sell</option>
      </NativeSelect>
      <Field.Root invalid hasError>
        <Field.Label>Venue</Field.Label>
        <NativeSelect defaultValue="" required aria-invalid>
          <option value="" disabled>
            Choose a venue
          </option>
          <option value="nasdaq">NASDAQ</option>
          <option value="nyse">NYSE</option>
        </NativeSelect>
        <Field.Error>Choose a venue.</Field.Error>
      </Field.Root>
    </div>
  )
}
