import { Separator, Toolbar } from '@xunserver/xui'

export default function SeparatorToolbar() {
  return (
    <div data-testid="example-separator-toolbar">
      <Toolbar.Root aria-label="Records toolbar">
        <Toolbar.Item>Refresh</Toolbar.Item>
        <Toolbar.Item>Filter</Toolbar.Item>
        <Separator orientation="vertical" />
        <Toolbar.Item>View</Toolbar.Item>
        <Separator orientation="vertical" decorative />
        <Toolbar.Item>Export</Toolbar.Item>
      </Toolbar.Root>
      <Separator />
      <p>Content below the horizontal divider.</p>
    </div>
  )
}
