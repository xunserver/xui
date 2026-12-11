import { DropdownMenu } from '@xunserver/xui'

export default function DropdownMenuPlacement() {
  return (
    <div data-testid="example-dropdown-menu-placement">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Row actions</DropdownMenu.Trigger>
        <DropdownMenu.Content side="top" align="end">
          <DropdownMenu.Label>Order #4812</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText="Duplicate">Duplicate</DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Move to top">Move to top</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Item typeaheadText="Cancel order" disabled>
            Cancel order
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
