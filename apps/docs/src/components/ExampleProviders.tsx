import { useEffect, useState, type ReactNode } from 'react'
import { LocaleProvider, Toast, Tooltip } from '@xunserver/xui'

export function ExampleProviders({ children, locale = 'en' }: { children: ReactNode; locale?: string }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  return (
    <LocaleProvider locale={locale}>
      <Tooltip.Provider>
        <Toast.Provider>
          {children}
          {mounted ? <Toast.Viewport /> : null}
        </Toast.Provider>
      </Tooltip.Provider>
    </LocaleProvider>
  )
}
