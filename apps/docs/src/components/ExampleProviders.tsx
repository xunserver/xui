import { useEffect, useState, type ReactNode } from 'react'
import { Toast, Tooltip } from '@xui/react'

export function ExampleProviders({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  return (
    <Tooltip.Provider>
      <Toast.Provider>
        {children}
        {mounted ? <Toast.Viewport /> : null}
      </Toast.Provider>
    </Tooltip.Provider>
  )
}
