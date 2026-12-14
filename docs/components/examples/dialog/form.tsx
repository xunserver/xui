import { Button, Combobox, Dialog, Field, IconButton, Input, Select, Textarea, Tooltip } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u7f16\u8f91\u7b56\u7565',
      title: '\u7f16\u8f91\u7b56\u7565\u540d\u79f0',
      description: '\u4fdd\u5b58\u540e\u751f\u6548\u3002',
      close: '\u5173\u95ed',
      name: '\u540d\u79f0',
      nameValue: '\u52a8\u91cf\u7b56\u7565 A',
      symbol: '\u6807\u7684',
      venue: '\u4ea4\u6613\u573a\u6240',
      notes: '\u5907\u6ce8',
      notesPlaceholder: '\u6dfb\u52a0\u6267\u884c\u5907\u6ce8',
      help: '\u5e2e\u52a9',
      tooltip: '\u5d4c\u5957 Tooltip \u4fdd\u6301\u5728\u6a21\u6001\u5c42\u5185\u3002',
      cancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
    },
  en: {
      trigger: 'Edit strategy',
      title: 'Edit strategy name',
      description: 'Changes take effect after saving.',
      close: 'Close',
      name: 'Name',
      nameValue: 'Momentum strategy A',
      symbol: 'Symbol',
      venue: 'Venue',
      notes: 'Notes',
      notesPlaceholder: 'Add an execution note',
      help: 'Help',
      tooltip: 'Nested tooltips stay inside the modal layer.',
      cancel: 'Cancel',
      save: 'Save',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function DialogForm() {
  const t = useP2Copy()
  return (
    <div data-testid="example-dialog-form">
      <Dialog.Root>
        <Dialog.Trigger>{t.trigger}</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{t.title}</Dialog.Title>
            <Dialog.Description>{t.description}</Dialog.Description>
            <Dialog.Close aria-label={t.close}>×</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>{t.name}</Field.Label>
                <Input defaultValue={t.nameValue} />
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.venue}</Field.Label>
                <Select.Root defaultValue="nasdaq">
                  <Select.Trigger aria-label={t.venue}>
                    <Select.Value placeholder={t.venue} />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value="nasdaq">NASDAQ</Select.Item>
                    <Select.Item value="nyse">NYSE</Select.Item>
                    <Select.Item value="arca">ARCA</Select.Item>
                  </Select.Content>
                </Select.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.symbol}</Field.Label>
                <Combobox.Root defaultValue="AAPL" defaultInputValue="AAPL">
                  <Combobox.Input aria-label={t.symbol} placeholder={t.symbol} />
                  <Combobox.Content>
                    <Combobox.Item value="AAPL">AAPL</Combobox.Item>
                    <Combobox.Item value="MSFT">MSFT</Combobox.Item>
                    <Combobox.Item value="NVDA">NVDA</Combobox.Item>
                  </Combobox.Content>
                </Combobox.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.notes}</Field.Label>
                <Textarea rows={3} placeholder={t.notesPlaceholder} />
              </Field.Root>
              <Tooltip.Root>
                <Tooltip.Trigger
                  render={
                    <IconButton label={t.help} variant="ghost" size="sm">
                      ?
                    </IconButton>
                  }
                />
                <Tooltip.Content>{t.tooltip}</Tooltip.Content>
              </Tooltip.Root>
            </div>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>{t.cancel}</Dialog.Close>
            <Button variant="primary">{t.save}</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
