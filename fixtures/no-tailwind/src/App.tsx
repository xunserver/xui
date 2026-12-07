import { ComponentProbe } from './ComponentProbe.tsx'
import { Phase5Probe } from './Phase5Probe.tsx'
import { Phase6Probe } from './Phase6Probe.tsx'
import { Phase7Probe } from './Phase7Probe.tsx'
import { DataGridProbe } from './DataGridProbe.tsx'

const showDataGrid =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('datagrid')

export function App() {
  return (
    <div data-xui-theme="trading-dark" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI no-tailwind fixture</h1>
      <div className="bg-xui-surface" data-testid="no-tailwind-probe">
        no Tailwind utilities
      </div>
      <ComponentProbe />
      <Phase5Probe />
      <Phase6Probe />
      <Phase7Probe />
      {showDataGrid ? <DataGridProbe /> : null}
    </div>
  )
}
