import { useState } from 'react'
import { Toolbar } from '@xunserver/xui'

export default function ToolbarStates() {
  const [pressed, setPressed] = useState(false)
  return (
    <div data-testid="example-toolbar-states">
      <Toolbar.Root aria-label="Formatting toolbar">
        <Toolbar.Item>Bold</Toolbar.Item>
        <Toolbar.Item aria-pressed={pressed} onClick={() => setPressed((value) => !value)}>
          Italic
        </Toolbar.Item>
        <Toolbar.Item loading>Saving</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Item disabled>Disabled</Toolbar.Item>
        <Toolbar.Link href="#components">Components</Toolbar.Link>
      </Toolbar.Root>
    </div>
  )
}
