'use client'

import { useState } from 'react'
import { DatePicker, Dialog, Drawer, type XuiDate } from '@xui/react'

function PickerFields({ prefix }: { prefix: string }) {
  const [value, setValue] = useState<XuiDate | null>('2026-03-05')
  return (
    <>
      <DatePicker.Root value={value} onValueChange={setValue} today="2026-03-05">
        <DatePicker.Input data-testid={`${prefix}-input`} />
        <DatePicker.Trigger data-testid={`${prefix}-trigger`}>Choose date</DatePicker.Trigger>
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
      <output data-testid={`${prefix}-value`}>{value ?? ''}</output>
    </>
  )
}

export function DatePickerModalProbe() {
  return (
    <section data-testid="dp-modal-section" aria-label="date picker modal probe">
      <Dialog.Root>
        <Dialog.Trigger data-testid="dp-modal-dialog-open">Open date dialog</Dialog.Trigger>
        <Dialog.Content data-testid="dp-modal-dialog" aria-labelledby="dp-modal-dialog-title">
          <Dialog.Title data-testid="dp-modal-dialog-title" id="dp-modal-dialog-title">
            Date dialog
          </Dialog.Title>
          <PickerFields prefix="dp-modal-dialog" />
        </Dialog.Content>
      </Dialog.Root>
      <Drawer.Root>
        <Drawer.Trigger data-testid="dp-modal-drawer-open">Open date drawer</Drawer.Trigger>
        <Drawer.Content data-testid="dp-modal-drawer" aria-labelledby="dp-modal-drawer-title">
          <Drawer.Title data-testid="dp-modal-drawer-title" id="dp-modal-drawer-title">
            Date drawer
          </Drawer.Title>
          <Drawer.Body>
            <PickerFields prefix="dp-modal-drawer" />
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>
    </section>
  )
}
