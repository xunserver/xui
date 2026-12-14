import { useState } from 'react'
import { Button, Tabs } from '@xunserver/xui'

export default function TabsControlled() {
  const [value, setValue] = useState('overview')
  return (
    <div data-testid="example-tabs-controlled" style={{ display: 'grid', gap: 12 }}>
      <Tabs.Root value={value} onValueChange={setValue}>
        <Tabs.List aria-label="Controlled tabs">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Overview panel.</Tabs.Content>
        <Tabs.Content value="orders">Orders panel.</Tabs.Content>
        <Tabs.Content value="settings">Settings panel.</Tabs.Content>
      </Tabs.Root>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button size="sm" variant="outline" onClick={() => setValue('orders')}>
          Select orders
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue('overview')}>
          Select overview
        </Button>
      </div>
      <p data-testid="example-tabs-controlled-value">Selected: {value}</p>
    </div>
  )
}
