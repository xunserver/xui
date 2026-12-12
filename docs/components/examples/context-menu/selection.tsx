import { ContextMenu } from '@xunserver/xui'

export default function ContextMenuSelection() {
  return (
    <div data-testid="example-context-menu-selection">
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the order row</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Columns</ContextMenu.Label>
          <ContextMenu.CheckboxItem defaultChecked typeaheadText="Price">
            Price
          </ContextMenu.CheckboxItem>
          <ContextMenu.CheckboxItem typeaheadText="Volume">Volume</ContextMenu.CheckboxItem>
          <ContextMenu.Separator />
          <ContextMenu.RadioGroup defaultValue="today">
            <ContextMenu.RadioItem value="today" typeaheadText="Today">
              Today
            </ContextMenu.RadioItem>
            <ContextMenu.RadioItem value="week" typeaheadText="This week">
              This week
            </ContextMenu.RadioItem>
          </ContextMenu.RadioGroup>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
