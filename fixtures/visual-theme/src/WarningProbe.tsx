'use client'

import { Tabs, Tooltip } from '@xunserver/xui'

export function WarningProbe() {
  return (
    <div data-testid="warning-probe">
      <Tabs.Root defaultValue="dup">
        <Tabs.List>
          <Tabs.Trigger value="dup">One</Tabs.Trigger>
          <Tabs.Trigger value="dup">Two</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="dup">Panel</Tabs.Content>
      </Tabs.Root>
      <Tooltip.Provider>
        <Tooltip.Root defaultOpen>
          <Tooltip.Trigger>Help</Tooltip.Trigger>
          <Tooltip.Content>
            <button type="button">Focusable</button>
          </Tooltip.Content>
        </Tooltip.Root>
      </Tooltip.Provider>
    </div>
  )
}
