import { Phase5Probe } from './Phase5Probe.tsx'
import { Phase6Probe } from './Phase6Probe.tsx'
import { Phase7Probe } from './Phase7Probe.tsx'
import { WarningProbe } from './WarningProbe.tsx'

const showWarnings =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('warnings') === '1'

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
    </div>
  )
}
