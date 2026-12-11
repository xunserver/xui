import { Tabs } from '@xunserver/xui'

export default function TabsManual() {
  return (
    <div data-testid="example-tabs-manual">
      <Tabs.Root defaultValue="overview" activationMode="manual">
        <Tabs.List aria-label="Position views">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Positions and exposure.</Tabs.Content>
        <Tabs.Content value="activity">Recent fills.</Tabs.Content>
        <Tabs.Content value="orders">Working orders.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
