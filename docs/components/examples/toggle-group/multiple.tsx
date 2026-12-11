import { ToggleGroup } from '@xunserver/xui'

export default function ToggleGroupMultiple() {
  return (
    <div data-testid="example-toggle-group-multiple">
      <ToggleGroup.Root type="multiple" defaultValue={['bold', 'italic']} aria-label="Text style">
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
        <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
        <ToggleGroup.Item value="underline">Underline</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  )
}
