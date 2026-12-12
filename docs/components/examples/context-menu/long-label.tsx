import { ContextMenu } from '@xunserver/xui'

const longEnglish =
  'Volume — This is a deliberately long translated menu label with enough words to wrap at a mobile viewport edge.'

export default function ContextMenuLongLabel() {
  return (
    <div
      data-testid="example-context-menu-long-label"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the leading edge</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Volume</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={longEnglish}>{longEnglish}</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item typeaheadText="Copy">Copy</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the trailing edge</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Volume</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={longEnglish}>{longEnglish}</ContextMenu.Item>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText="More">More</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText="Export">
                Export — a deliberately long submenu label that still stays inside the viewport.
              </ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
          <ContextMenu.Item typeaheadText="Delete" {...({ 'data-tone': 'danger' } as Record<string, unknown>)}>
            Delete
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
