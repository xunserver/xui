import { Select } from '@xunserver/xui'

export default function SelectBasic() {
  return (
    <div data-testid="example-select-basic">
      <Select.Root defaultValue="aapl">
        <Select.Trigger aria-label="Symbol">
          <Select.Value placeholder="Choose a symbol" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="aapl" textValue="Apple">Apple</Select.Item>
          <Select.Item value="msft" textValue="Microsoft">Microsoft</Select.Item>
          <Select.Item value="nvda" textValue="NVIDIA">NVIDIA</Select.Item>
        </Select.Content>
      </Select.Root>
    </div>
  )
}
