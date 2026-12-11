import { useState } from 'react'
import { Button, Combobox, Drawer, Field } from '@xunserver/xui'

export default function DrawerFormCombobox() {
  const [symbol, setSymbol] = useState('AAPL')
  const [result, setResult] = useState('')
  return (
    <div data-testid="example-drawer-form-combobox">
    <Drawer.Root>
      <Drawer.Trigger>New order</Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>New order</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              setResult(symbol)
            }}
          >
            <Field.Root required>
              <Field.Label>Symbol</Field.Label>
              <Combobox.Root value={symbol} onValueChange={setSymbol}>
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
            <output data-testid="example-drawer-form-result">{result}</output>
          </form>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
    </div>
  )
}
