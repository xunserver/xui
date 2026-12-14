import { Collapsible, Panel } from '@xunserver/xui'

const regions = ['Venue routing', 'Rate limits', 'Audit trail']

export default function CollapsibleIndependent() {
  return (
    <div data-testid="example-collapsible-independent" style={{ maxWidth: 360 }}>
      <Panel.Root>
        <Panel.Header>Advanced details</Panel.Header>
        <Panel.Body>
          <div style={{ display: 'grid', gap: 8 }}>
            {regions.map((region) => (
              <Collapsible.Root key={region}>
                <Collapsible.Trigger>
                  <span>{region}</span>
                  <Collapsible.Indicator />
                </Collapsible.Trigger>
                <Collapsible.Content>
                  {region} settings are independent of the other regions.
                </Collapsible.Content>
              </Collapsible.Root>
            ))}
          </div>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
