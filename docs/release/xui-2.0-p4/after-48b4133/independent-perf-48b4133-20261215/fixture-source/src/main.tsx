import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fixture.css'
import { ShowcaseApp } from './ShowcaseApp'
import { PerfApp } from './PerfApp'

const timing = (window as unknown as { __fixtureTiming: Record<string, unknown> }).__fixtureTiming ?? {}
timing.moduleStart = performance.now()
timing.userAgent = navigator.userAgent
timing.devicePixelRatio = window.devicePixelRatio
timing.viewport = { width: window.innerWidth, height: window.innerHeight }
;(window as unknown as { __fixtureTiming: Record<string, unknown> }).__fixtureTiming = timing

const mode = new URLSearchParams(window.location.search).get('mode') ?? 'showcase'
const container = document.getElementById('root')
if (container === null) throw new Error('missing #root')
createRoot(container).render(
  <StrictMode>
    {mode === 'perf' ? <PerfApp /> : <ShowcaseApp />}
  </StrictMode>,
)
