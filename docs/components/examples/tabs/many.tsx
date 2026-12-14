import { Tabs } from '@xunserver/xui'

const labels = [
  'Overview',
  'Orders',
  'Settings',
  'Advanced execution parameters and risk controls',
  'Audit log',
  'Allocations',
  'Fills',
  'Positions',
  'Reconciliation',
  'Reports',
]

export default function TabsMany() {
  return (
    <div data-testid="example-tabs-many" style={{ maxWidth: 360, minWidth: 0 }}>
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Many tabs">
          {labels.map((label, index) => (
            <Tabs.Trigger key={label} value={index === 0 ? 'overview' : `tab-${index}`}>
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {labels.map((label, index) => (
          <Tabs.Content key={label} value={index === 0 ? 'overview' : `tab-${index}`}>
            {label} panel.
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  )
}
