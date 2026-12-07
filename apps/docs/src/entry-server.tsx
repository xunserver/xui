import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App, renderRouteTitle } from './App'

export function render(path: string): string {
  return renderToString(
    <StrictMode>
      <App path={path} />
    </StrictMode>,
  )
}

export function titleFor(path: string): string {
  return renderRouteTitle(path)
}
