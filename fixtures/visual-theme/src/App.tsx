import { Phase5Probe } from './Phase5Probe.tsx'
import { Phase6Probe } from './Phase6Probe.tsx'
import { Phase7Probe } from './Phase7Probe.tsx'
import { DataGridProbe } from './DataGridProbe.tsx'
import { WarningProbe } from './WarningProbe.tsx'

const showWarnings =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('warnings') === '1'

const probeParams =
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
const showDataGrid = probeParams?.has('datagrid') === true
const probeTheme = probeParams?.get('theme') ?? 'trading-dark'
const probeDensity = probeParams?.get('density') ?? 'compact'

export function App() {
  return (
    <div data-xui-theme="trading-dark" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI visual-theme fixture</h1>
      {showWarnings ? (
        <WarningProbe />
      ) : (
        <>
          <Phase5Probe />
          <Phase6Probe />
          <Phase7Probe />
        </>
      )}
      {showDataGrid ? (
        <div data-xui-theme={probeTheme} data-xui-density={probeDensity} data-testid="datagrid-scope">
          <DataGridProbe />
        </div>
      ) : null}
    </div>
  )
}
