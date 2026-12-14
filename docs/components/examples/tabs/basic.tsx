import { Tabs } from '@xunserver/xui'

export default function TabsBasic() {
  return (
    <div data-testid="example-tabs-basic">
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Strategy views">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Positions and exposure.</Tabs.Content>
        <Tabs.Content value="orders">Working and filled orders.</Tabs.Content>
        <Tabs.Content value="settings">Execution preferences.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
