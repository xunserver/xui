import { Tabs } from '@xunserver/xui'

export default function TabsStates() {
  return (
    <div data-testid="example-tabs-states" style={{ display: 'grid', gap: 20 }}>
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Tab states">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
          <Tabs.Trigger value="disabled" disabled>
            Disabled
          </Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Overview panel.</Tabs.Content>
        <Tabs.Content value="activity">Activity panel.</Tabs.Content>
        <Tabs.Content value="disabled">Disabled panel.</Tabs.Content>
        <Tabs.Content value="settings">Settings panel.</Tabs.Content>
      </Tabs.Root>

      <Tabs.Root>
        <Tabs.List aria-label="Tabs without a default value">
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="one">First panel.</Tabs.Content>
        <Tabs.Content value="two">Second panel.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
