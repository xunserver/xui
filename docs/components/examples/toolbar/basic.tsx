import { Toolbar } from '@xunserver/xui'

export default function ToolbarBasic() {
  return (
    <div data-testid="example-toolbar-basic">
      <Toolbar.Root aria-label="Editor toolbar">
        <Toolbar.Item>Bold</Toolbar.Item>
        <Toolbar.Item>Italic</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Link href="#components">Components</Toolbar.Link>
      </Toolbar.Root>
    </div>
  )
}
