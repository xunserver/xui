import { Panel } from '@xunserver/xui'

export default function PanelBasic() {
  return (
    <div data-testid="example-panel-basic" style={{ height: 180 }}>
      <Panel.Root>
        <Panel.Header>Positions</Panel.Header>
        <Panel.Body>AAPL 10 · NVDA 4</Panel.Body>
      </Panel.Root>
    </div>
  )
}
