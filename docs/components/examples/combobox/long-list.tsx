import { Combobox } from '@xunserver/xui'

const instruments = Array.from({ length: 24 }, (_, index) => ({
  value: `instrument-${index + 1}`,
  label:
    index === 23
      ? 'A very long instrument name used to verify narrow viewport scrolling and wrapping'
      : `Instrument ${index + 1}`,
}))

export default function ComboboxLongList() {
  return (
    <div data-testid="example-combobox-long-list" style={{ maxWidth: 320 }}>
      <Combobox.Root>
        <Combobox.Input aria-label="Long list instrument" placeholder="Filter 24 instruments" />
        <Combobox.Content>
          {instruments.map((instrument) => (
            <Combobox.Item key={instrument.value} value={instrument.value}>
              {instrument.label}
            </Combobox.Item>
          ))}
        </Combobox.Content>
      </Combobox.Root>
    </div>
  )
}
