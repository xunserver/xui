import { useState } from 'react'
import { Dialog } from '@xunserver/xui'

export default function DialogControlled() {
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-dialog-controlled">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger>Open controlled dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Controlled dialog</Dialog.Title>
            <Dialog.Description>Escape calls onOpenChange(false).</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>The parent owns the open state.</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <p role="status">{open ? 'Dialog is open' : 'Dialog is closed'}</p>
    </div>
  )
}
