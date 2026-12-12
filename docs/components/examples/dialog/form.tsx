import { Button, Dialog, Field, Input, Select, Textarea, Tooltip } from '@xunserver/xui'
import { IconButton } from '@xunserver/xui'

export default function DialogForm() {
  return (
    <div data-testid="example-dialog-form">
      <Dialog.Root>
        <Dialog.Trigger>Edit strategy</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Edit strategy name</Dialog.Title>
            <Dialog.Description>Changes take effect after saving.</Dialog.Description>
            <Dialog.Close aria-label="Close">×</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>Name</Field.Label>
                <Input defaultValue="Momentum strategy A" />
              </Field.Root>
              <Field.Root>
                <Field.Label>Venue</Field.Label>
                <Select.Root defaultValue="nasdaq">
                  <Select.Trigger aria-label="Venue">
                    <Select.Value placeholder="Venue" />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value="nasdaq">NASDAQ</Select.Item>
                    <Select.Item value="nyse">NYSE</Select.Item>
                    <Select.Item value="arca">ARCA</Select.Item>
                  </Select.Content>
                </Select.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>Notes</Field.Label>
                <Textarea rows={3} placeholder="Add an execution note" />
              </Field.Root>
              <Tooltip.Root>
                <Tooltip.Trigger
                  render={
                    <IconButton label="Help" variant="ghost" size="sm">
                      ?
                    </IconButton>
                  }
                />
                <Tooltip.Content>Nested tooltips stay inside the modal layer.</Tooltip.Content>
              </Tooltip.Root>
            </div>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Cancel</Dialog.Close>
            <Button variant="primary">Save</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
