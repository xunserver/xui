import { ContextMenu } from '@xunserver/xui'

export default function ContextMenuBasic() {
  return (
    <div data-testid="example-context-menu-basic">
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click this region</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item typeaheadText="Copy">Copy</ContextMenu.Item>
          <ContextMenu.Item typeaheadText="Paste" disabled>Paste</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText="More">More</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText="Export">Export</ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
