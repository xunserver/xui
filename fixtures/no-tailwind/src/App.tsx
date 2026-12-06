import { ComponentProbe } from './ComponentProbe.tsx'

export function App() {
  return (
    <div data-xui-theme="trading-dark" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI no-tailwind fixture</h1>
      <div className="bg-xui-surface" data-testid="no-tailwind-probe">
        no Tailwind utilities
      </div>
      <ComponentProbe />
    </div>
  )
}
