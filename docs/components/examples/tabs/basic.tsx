import { Tabs } from '@xunserver/xui'

export default function TabsBasic() {
  return (
    <div data-testid="example-tabs-basic">
      <Tabs.Root defaultValue="overview">
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Positions and exposure.</Tabs.Content>
        <Tabs.Content value="activity">Recent fills.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
