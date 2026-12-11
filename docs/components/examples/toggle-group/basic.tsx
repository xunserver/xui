import { ToggleGroup } from '@xunserver/xui'

export default function ToggleGroupBasic() {
  return (
    <div data-testid="example-toggle-group-basic">
      <ToggleGroup.Root type="single" defaultValue="left" aria-label="Alignment">
        <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
        <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
        <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  )
}
