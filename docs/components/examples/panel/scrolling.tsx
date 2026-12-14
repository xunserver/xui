import { Panel } from '@xunserver/xui'

const rows = Array.from({ length: 50 }, (_, index) => `Row ${index + 1}`)

export default function PanelScrolling() {
  return (
    <div data-testid="example-panel-scrolling" style={{ width: 480, maxWidth: '100%', height: 260 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>Scrolling body</Panel.Header>
        <Panel.Body>
          <ol style={{ margin: 0, paddingInlineStart: 20 }}>
            {rows.map((row) => (
              <li key={row}>{row}</li>
            ))}
          </ol>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
