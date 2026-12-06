import { Button } from '@xui/react'
import { ComponentProbe } from './ComponentProbe.tsx'
import { OverlayProbe } from './OverlayProbe.tsx'

export function App() {
  return (
    <div data-xui-theme="trading-dark" data-xui-density="compact" data-testid="theme-scope">
      <h1>XUI vite-react fixture</h1>
      <div
        data-xui-theme="trading-light"
        data-xui-density="comfortable"
        data-testid="nested-scope"
      >
        nested light / comfortable
        <Button data-testid="button-light" variant="primary">
          Light primary
        </Button>
      </div>
      <div
        className="xui-layer-probe bg-xui-surface text-xui-foreground"
        data-testid="tailwind-probe"
      >
        tailwind bridge and layer precedence
      </div>
      <OverlayProbe />
      <ComponentProbe />
    </div>
  )
}
