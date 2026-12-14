import { Button, Dialog } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u6253\u5f00\u5bf9\u8bdd\u6846',
      title: '\u5bf9\u8bdd\u6846\u6807\u9898',
      description: '\u5934\u90e8\u5173\u95ed\u6309\u94ae\u53ef\u4ee5\u627f\u8f7d\u8f83\u957f\u7684\u6587\u5b57\u6807\u7b7e\u3002',
      close: '\u53d6\u6d88\u5e76\u8fd4\u56de\u4e0a\u4e00\u9875',
      body: '\u5173\u95ed\u6309\u94ae\u4e0e\u6807\u9898\u9996\u884c\u5bf9\u9f50\uff0c\u957f\u6807\u7b7e\u5728\u7a84\u5c4f\u4e0a\u81ea\u7136\u6362\u884c\uff0c\u4e0d\u4f1a\u8986\u76d6\u6807\u9898\u3002',
      footerCancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
      drawerTrigger: '\u6253\u5f00\u62bd\u5c49',
      drawerTitle: '\u62bd\u5c49\u6807\u9898',
      drawerClose: '\u53d6\u6d88\u5e76\u5173\u95ed\u62bd\u5c49',
      drawerBody: '\u62bd\u5c49\u5934\u90e8\u7684\u6587\u5b57\u5173\u95ed\u6309\u94ae\u4e0e\u6807\u9898\u5171\u4eab\u7f51\u683c\u5217\uff0c\u957f\u6807\u7b7e\u4e0d\u4f1a\u8d8a\u51fa\u6309\u94ae\u3002',
      drawerSave: '\u4fdd\u5b58\u8bbe\u7f6e',
    },
  en: {
      trigger: 'Open dialog',
      title: 'Dialog title',
      description: 'The header close action can carry a longer text label.',
      close: 'Cancel and go back',
      body: 'The close action aligns to the first title line, wraps naturally on narrow screens, and never covers the title.',
      footerCancel: 'Cancel',
      save: 'Save',
      drawerTrigger: 'Open drawer',
      drawerTitle: 'Drawer title',
      drawerClose: 'Cancel and close drawer',
      drawerBody: 'The text close action shares the header grid with the title, so a long label stays inside the button.',
      drawerSave: 'Save settings',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function DialogHeaderClose() {
  const t = useP2Copy()
  return (
    <div data-testid="example-dialog-header-close">
      <Dialog.Root>
        <Dialog.Trigger>{t.trigger}</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{t.title}</Dialog.Title>
            <Dialog.Description>{t.description}</Dialog.Description>
            <Dialog.Close data-testid="dialog-header-close">{t.close}</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>{t.body}</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>{t.footerCancel}</Dialog.Close>
            <Button variant="primary">{t.save}</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
