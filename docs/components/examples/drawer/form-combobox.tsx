import { Button, Combobox, Drawer, Field } from '@xui/react'

export default function DrawerFormCombobox() {
  return (
    <div data-testid="example-drawer-form-combobox">
    <Drawer.Root>
      <Drawer.Trigger>New order</Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>New order</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body>
          <form noValidate>
            <Field.Root required>
              <Field.Label>Symbol</Field.Label>
              <Combobox.Root defaultValue="AAPL">
                <Combobox.Input aria-label="Symbol" />
                <Combobox.Content>
                  <Combobox.Item value="AAPL">AAPL</Combobox.Item>
                  <Combobox.Item value="MSFT">MSFT</Combobox.Item>
                  <Combobox.Item value="NVDA">NVDA</Combobox.Item>
                </Combobox.Content>
              </Combobox.Root>
              <Field.Error>Choose a symbol.</Field.Error>
            </Field.Root>
            <Button type="submit">Review order</Button>
          </form>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
    </div>
  )
}
