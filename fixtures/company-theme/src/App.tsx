import { ComponentProbe } from './ComponentProbe.tsx'
import { Phase5Probe } from './Phase5Probe.tsx'
import { Phase6Probe } from './Phase6Probe.tsx'

export function App() {
  return (
    <div data-xui-theme="company" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI company-theme fixture</h1>
      <ComponentProbe />
      <Phase5Probe />
      <Phase6Probe />
    </div>
  )
}
