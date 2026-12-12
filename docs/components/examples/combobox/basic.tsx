import { Combobox } from '@xunserver/xui'

export default function ComboboxBasic() {
  return (
    <div data-testid="example-combobox-basic">
      <Combobox.Root>
        <Combobox.Input aria-label="Instrument" placeholder="Filter instruments" />
        <Combobox.Content>
          <Combobox.Item value="aapl">Apple</Combobox.Item>
          <Combobox.Item value="msft">Microsoft</Combobox.Item>
          <Combobox.Item value="nvda">NVIDIA</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
    </div>
  )
}
