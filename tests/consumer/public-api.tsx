import { Button, Dialog, Field, Input, Popover, VisuallyHidden } from '@xui/react'
import { Button as SubpathButton } from '@xui/react/button'
import { Dialog as SubpathDialog } from '@xui/react/dialog'
import { Field as SubpathField } from '@xui/react/field'
import { Input as SubpathInput } from '@xui/react/input'
import { Popover as SubpathPopover } from '@xui/react/popover'

export const hidden = <VisuallyHidden>Screen reader only</VisuallyHidden>
export const button = (
  <Button variant="primary" size="lg" loading>
    Save
  </Button>
)
export const linkButton = <Button render={<a href="/orders" />}>Orders</Button>
export const subpathButton = <SubpathButton>Save</SubpathButton>

export const field = (
  <Field.Root invalid required disabled>
    <Field.Label>Email</Field.Label>
    <Input name="email" onChange={(event) => event.target.value} />
    <Field.Description>We never share it.</Field.Description>
    <Field.Error>Enter a valid email.</Field.Error>
  </Field.Root>
)
export const subpathField = <SubpathField.Root />
export const subpathInput = <SubpathInput name="email" />

export const popover = (
  <Popover.Root defaultOpen={false} onOpenChange={(open) => void open}>
    <Popover.Trigger>Open</Popover.Trigger>
    <Popover.Content side="bottom" align="start" aria-label="Help">
      <Popover.Close>Close</Popover.Close>
    </Popover.Content>
  </Popover.Root>
)
export const subpathPopover = <SubpathPopover.Root />

export const dialog = (
  <Dialog.Root>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Settings</Dialog.Title>
        <Dialog.Description>Workspace settings</Dialog.Description>
      </Dialog.Header>
      <Dialog.Body>Body</Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close>Cancel</Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
)
export const subpathDialog = <SubpathDialog.Root />

// @ts-expect-error -- internal subpaths are not exported
import { composeRender } from '@xui/react/internal/composition/render.js'

// @ts-expect-error -- the public contract does not accept asChild
export const asChild = <VisuallyHidden asChild />

// @ts-expect-error -- the public contract does not accept as
export const asAlias = <VisuallyHidden as="div" />

// @ts-expect-error -- Button has no business variants
export const buyButton = <Button variant="buy" />

// @ts-expect-error -- Button has no color prop
export const colorButton = <Button color="red" />

// @ts-expect-error -- Input has no label prop
export const labelInput = <Input label="Email" />

// @ts-expect-error -- Field does not own value/dirty/touched state
export const dirtyField = <Field.Root dirty />

// @ts-expect-error -- compound parts are namespaced, not flat value exports
import { FieldRoot } from '@xui/react/field'

// @ts-expect-error -- unknown Dialog part
export const unknownPart = <Dialog.Nope />
