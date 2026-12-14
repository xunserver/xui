import { Panel } from '@xunserver/xui'

export default function PanelNoHeader() {
  return (
    <div data-testid="example-panel-no-header" style={{ width: 320 }}>
      <Panel.Root>
        <Panel.Body>A body-only panel has no phantom header or double padding.</Panel.Body>
      </Panel.Root>
    </div>
  )
}
