import { Toolbar } from '@xunserver/xui'

export default function ToolbarVertical() {
  return (
    <div data-testid="example-toolbar-vertical">
      <Toolbar.Root aria-label="Vertical editor toolbar" orientation="vertical">
        <Toolbar.Item aria-label="Bold">B</Toolbar.Item>
        <Toolbar.Item aria-label="Italic">I</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Item aria-label="Align left">L</Toolbar.Item>
        <Toolbar.Item aria-label="Align center">C</Toolbar.Item>
        <Toolbar.Item aria-label="Align right" disabled>
          R
        </Toolbar.Item>
      </Toolbar.Root>
    </div>
  )
}
