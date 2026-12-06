import { ComponentProbe } from './ComponentProbe.tsx'

export function App() {
  return (
    <div data-xui-theme="company" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI company-theme fixture</h1>
      <ComponentProbe />
    </div>
  )
}
