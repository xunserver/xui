import { NumberField } from '@xunserver/xui'

export default function NumberFieldBasic() {
  return (
    <div data-testid="example-number-field-basic">
      <NumberField aria-label="Quantity" defaultValue={10} min={0} step={1} />
    </div>
  )
}
