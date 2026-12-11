import { useState } from 'react'
import { Popover } from '@xunserver/xui'

export default function PopoverControlled() {
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-popover-controlled">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger>Toggle details</Popover.Trigger>
        <Popover.Content aria-label="Account details">
          <p>Margin used: 62%</p>
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
      <p role="status">{open ? 'Popover is open' : 'Popover is closed'}</p>
    </div>
  )
}
