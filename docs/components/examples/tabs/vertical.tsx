import { Tabs } from '@xunserver/xui'

export default function TabsVertical() {
  return (
    <div data-testid="example-tabs-vertical" style={{ maxWidth: 360 }}>
      <Tabs.Root defaultValue="summary" orientation="vertical">
        <Tabs.List aria-label="Detail sections" style={{ width: 200 }}>
          <Tabs.Trigger value="summary">Summary</Tabs.Trigger>
          <Tabs.Trigger value="execution">Execution</Tabs.Trigger>
          <Tabs.Trigger value="permissions">Permissions</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="summary">Strategy summary and exposure.</Tabs.Content>
        <Tabs.Content value="execution">Execution parameters.</Tabs.Content>
        <Tabs.Content value="permissions">Access and permissions.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
