import { DropdownMenu } from '@xunserver/xui'

export default function DropdownMenuStates() {
  return (
    <div data-testid="example-dropdown-menu-states">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
        <DropdownMenu.Content style={{ minWidth: 232 }}>
          <DropdownMenu.Label>Actions</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText="Open details">
            Open details
            <span className="x-menu-shortcut">↵</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Copy ID">
            Copy ID
            <span className="x-menu-shortcut">Ctrl C</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Rename">Rename</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Label>Display</DropdownMenu.Label>
          <DropdownMenu.CheckboxItem defaultChecked typeaheadText="Show completed">
            Show completed
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.RadioGroup defaultValue="default">
            <DropdownMenu.RadioItem value="compact" typeaheadText="Compact">
              Compact
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="default" typeaheadText="Default">
              Default
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="comfortable" typeaheadText="Comfortable">
              Comfortable
            </DropdownMenu.RadioItem>
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger typeaheadText="Sort by">Sort by</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.RadioGroup defaultValue="created">
                <DropdownMenu.RadioItem value="created" typeaheadText="Created">
                  Created
                </DropdownMenu.RadioItem>
                <DropdownMenu.RadioItem value="name" typeaheadText="Name">
                  Name
                </DropdownMenu.RadioItem>
              </DropdownMenu.RadioGroup>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
          <DropdownMenu.Separator />
          <DropdownMenu.Item disabled typeaheadText="Export">
            Export (unavailable)
          </DropdownMenu.Item>
          <DropdownMenu.Item
            typeaheadText="Delete record"
            {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
          >
            Delete record
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
