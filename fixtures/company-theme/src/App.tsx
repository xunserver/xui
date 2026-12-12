import { ComponentProbe } from './ComponentProbe.tsx'
import { Phase5Probe } from './Phase5Probe.tsx'
import { Phase6Probe } from './Phase6Probe.tsx'
import { Phase7Probe } from './Phase7Probe.tsx'
import { DataGridProbe } from './DataGridProbe.tsx'
import { DividerProbe } from './DividerProbe.tsx'

const params =
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
const showDataGrid = params?.has('datagrid') ?? false
const showDividerProbe = params?.has('divider') ?? false

export function App() {
  return (
    <div data-x-theme="company" data-x-density="compact" data-testid="theme-scope">
      <h1>XUI company-theme fixture</h1>
      <ComponentProbe />
      {showDividerProbe ? <DividerProbe /> : null}
      <Phase5Probe />
      <Phase6Probe />
      <Phase7Probe />
      {showDataGrid ? <DataGridProbe /> : null}
    </div>
  )
}
