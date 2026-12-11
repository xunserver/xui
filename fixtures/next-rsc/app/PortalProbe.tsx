'use client'

import { useEffect, useState } from 'react'
import { Dialog } from '@xunserver/xui/dialog'
import { Toast, useToast } from '@xunserver/xui/toast'

function ToastTrigger() {
  const { show } = useToast()
  return (
    <button
      type="button"
      data-testid="rsc-toast-trigger"
      onClick={() => show({ title: 'Hydrated toast' })}
    >
      Hydrated toast
    </button>
  )
}

function PortalViewport() {
  const [host, setHost] = useState<HTMLElement | null>(null)
  useEffect(() => {
    const element = document.createElement('div')
    element.dataset.testid = 'rsc-toast-portal'
    document.body.append(element)
    setHost(element)
    return () => element.remove()
  }, [])
  return <Toast.Viewport container={host} />
}

export function PortalProbe() {
  return (
    <Toast.Provider>
      <Dialog.Root>
        <Dialog.Trigger data-testid="rsc-dialog-trigger">Hydrated dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>Hydrated dialog</Dialog.Title>
          <Dialog.Close data-testid="rsc-dialog-close">Close</Dialog.Close>
        </Dialog.Content>
      </Dialog.Root>
      <ToastTrigger />
      <PortalViewport />
    </Toast.Provider>
  )
}
