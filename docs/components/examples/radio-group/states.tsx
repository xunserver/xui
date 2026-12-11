import { Radio, RadioGroup } from '@xunserver/xui'

export default function RadioGroupStates() {
  return (
    <div data-testid="example-radio-group-states" style={{ display: 'grid', gap: 12 }}>
      <RadioGroup defaultValue="limit" aria-label="Order type">
        <Radio value="market">Market</Radio>
        <Radio value="limit">Limit</Radio>
        <Radio value="stop">Stop</Radio>
      </RadioGroup>
      <RadioGroup defaultValue="day" disabled aria-label="Disabled order type">
        <Radio value="day">Day</Radio>
        <Radio value="gtc">GTC</Radio>
      </RadioGroup>
      <RadioGroup orientation="horizontal" defaultValue="buy" aria-label="Side">
        <Radio value="buy">Buy</Radio>
        <Radio value="sell">Sell</Radio>
      </RadioGroup>
    </div>
  )
}
