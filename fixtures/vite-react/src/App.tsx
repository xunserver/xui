import { Button, Dialog, Popover } from '@xui/react'
import { ComponentProbe } from './ComponentProbe.tsx'
import { DatePickerModalProbe } from './DatePickerModalProbe.tsx'
import { DataGridProbe } from './DataGridProbe.tsx'
import { DesktopShellProbe } from './DesktopShellProbe.tsx'
import { OverlayProbe } from './OverlayProbe.tsx'
import { Phase5Probe } from './Phase5Probe.tsx'
import { Phase6Probe } from './Phase6Probe.tsx'
import { Phase7Probe } from './Phase7Probe.tsx'
import { ScopedChoiceProbe } from './ScopedChoiceProbe.tsx'

const showDesktopShell =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('shell') === '1'

const probeParams =
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
const probeTheme = probeParams?.get('theme') ?? 'trading-dark'
const probeDensity = probeParams?.get('density') ?? 'compact'

export function App() {
  return (
    <div data-xui-theme="trading-dark" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI vite-react fixture</h1>
      {probeParams?.get('probe') === 'datepicker-modal' ? <DatePickerModalProbe /> : null}
      <div
        data-xui-theme="trading-light"
        data-xui-density="comfortable"
        data-testid="nested-scope"
      >
        nested light / comfortable
        <Button data-testid="button-light" variant="primary">
          Light primary
        </Button>
        <Popover.Root>
          <Popover.Trigger data-testid="light-popover-trigger">Light popover</Popover.Trigger>
          <Popover.Content aria-label="Light popover" data-testid="light-popover-content">
            Light popover body
          </Popover.Content>
        </Popover.Root>
        <Dialog.Root>
          <Dialog.Trigger data-testid="light-dialog-trigger">Light dialog</Dialog.Trigger>
          <Dialog.Content data-testid="light-dialog-content">
            <Dialog.Title>Light dialog</Dialog.Title>
          </Dialog.Content>
        </Dialog.Root>
        <ScopedChoiceProbe />
      </div>
      <div
        className="xui-layer-probe bg-xui-surface text-xui-foreground"
        data-testid="tailwind-probe"
      >
        tailwind bridge and layer precedence
      </div>
      <OverlayProbe />
      <ComponentProbe />
      <div data-xui-theme={probeTheme} data-xui-density={probeDensity} data-testid="datagrid-scope">
        <DataGridProbe />
      </div>
      <Phase5Probe />
      <Phase6Probe />
      <Phase7Probe />
      {showDesktopShell ? <DesktopShellProbe /> : null}
    </div>
  )
}
