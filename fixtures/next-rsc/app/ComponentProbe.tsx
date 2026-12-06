'use client'

import { useState } from 'react'
import { Button, Dialog, Field, Input, Popover } from '@xui/react'

export function ComponentProbe() {
  const [clicks, setClicks] = useState(0)

  return (
    <section aria-label="component probe">
      <div>
        <Button data-testid="button-default" onClick={() => setClicks((value) => value + 1)}>
          Save
        </Button>
        <Button data-testid="button-primary" variant="primary" size="lg">
          Primary
        </Button>
        <Button
          data-testid="button-loading"
          loading
          onClick={() => setClicks((value) => value + 1)}
        >
          Saving
        </Button>
        <Button data-testid="button-link" render={<a href="#orders" />}>
          Orders
        </Button>
        <Button data-testid="button-tailwind" className="bg-xui-surface">
          Tailwind override
        </Button>
        <output data-testid="click-count">{clicks}</output>
      </div>

      <Field.Root invalid required data-testid="field-root">
        <Field.Label>Email</Field.Label>
        <Input data-testid="field-input" name="email" defaultValue="not-an-email" />
        <Field.Description>We never share it.</Field.Description>
        <Field.Error>Enter a valid email.</Field.Error>
      </Field.Root>

      <Popover.Root>
        <Popover.Trigger data-testid="popover-trigger">Account help</Popover.Trigger>
        <Popover.Content aria-label="Account help" data-testid="popover-content">
          <p>Popover body</p>
          <Popover.Close data-testid="popover-close">Close popover</Popover.Close>
        </Popover.Content>
      </Popover.Root>

      <Dialog.Root>
        <Dialog.Trigger data-testid="dialog-trigger">Open settings</Dialog.Trigger>
        <Dialog.Content data-testid="dialog-content">
          <Dialog.Header>
            <Dialog.Title>Settings</Dialog.Title>
            <Dialog.Description>Change the current workspace settings.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            <Input data-testid="dialog-input" aria-label="Workspace name" defaultValue="Desk" />
            <Dialog.Root>
              <Dialog.Trigger data-testid="nested-dialog-trigger">Open nested</Dialog.Trigger>
              <Dialog.Content data-testid="nested-dialog-content">
                <Dialog.Header>
                  <Dialog.Title>Nested settings</Dialog.Title>
                </Dialog.Header>
                <Dialog.Footer>
                  <Dialog.Close data-testid="nested-dialog-close">Close nested</Dialog.Close>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Root>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close data-testid="dialog-close">Cancel</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </section>
  )
}
