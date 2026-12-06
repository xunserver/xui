// @vitest-environment jsdom
import { act, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DirectionProvider,
  useDirection,
} from '../../packages/react/src/internal/context/direction.tsx'
import { LocaleProvider, useLocale } from '../../packages/react/src/internal/context/locale.tsx'
import {
  PortalContainerProvider,
  usePortalContainer,
} from '../../packages/react/src/internal/context/portal-container.tsx'
import { ServicesProvider, useServices } from '../../packages/react/src/internal/context/services.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return {
    container,
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('allowed context topics', () => {
  it('provides direction, locale, portal container, and stable services', () => {
    const portalContainer = document.createElement('div')
    const services = Object.freeze({ scrollLock: { lock: vi.fn() } })
    function Probe() {
      const direction = useDirection()
      const locale = useLocale()
      const container = usePortalContainer()
      const receivedServices = useServices()
      return (
        <span
          data-direction={direction}
          data-locale={locale}
          data-container={container === portalContainer ? 'same' : 'different'}
          data-services={receivedServices === services ? 'same' : 'different'}
        />
      )
    }
    const view = render(
      <DirectionProvider direction="rtl">
        <LocaleProvider locale="de-DE">
          <PortalContainerProvider container={portalContainer}>
            <ServicesProvider services={services}>
              <Probe />
            </ServicesProvider>
          </PortalContainerProvider>
        </LocaleProvider>
      </DirectionProvider>,
    )
    const probe = view.container.querySelector('span')!
    expect(probe.dataset.direction).toBe('rtl')
    expect(probe.dataset.locale).toBe('de-DE')
    expect(probe.dataset.container).toBe('same')
    expect(probe.dataset.services).toBe('same')
    view.unmount()
  })

  it('uses ltr and en defaults without providers', () => {
    function Probe() {
      return <span data-direction={useDirection()} data-locale={useLocale()} />
    }
    const view = render(<Probe />)
    const probe = view.container.querySelector('span')!
    expect(probe.dataset.direction).toBe('ltr')
    expect(probe.dataset.locale).toBe('en')
    view.unmount()
  })
})
