import { AlertDialog, Button } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u5220\u9664 3 \u6761\u8bb0\u5f55',
      title: '\u5220\u9664\u8fd9\u4e09\u6761\u8bb0\u5f55\u53ca\u5176\u6267\u884c\u5386\u53f2\uff1f',
      description: '\u6b64\u64cd\u4f5c\u65e0\u6cd5\u64a4\u9500\u3002',
      body: '\u8fd9\u4e9b\u8bb0\u5f55\u4f1a\u4ece\u672c\u5730\u8bb0\u5f55\u7c3f\u79fb\u9664\uff0c\u672a\u6210\u4ea4\u8ba2\u5355\u5c06\u88ab\u53d6\u6d88\uff0c\u5173\u8054\u5ba1\u8ba1\u8bb0\u5f55\u4fdd\u7559\u53ea\u8bfb\u5f15\u7528\u4e09\u5341\u5929\u3002\u4e0b\u6e38\u5bf9\u8d26\u5355\u4ecd\u4f1a\u4fdd\u7559\u5df2\u5220\u9664\u6807\u8bc6\u7684\u5f15\u7528\uff0c\u4fbf\u4e8e\u6838\u5bf9\u53d8\u66f4\u3002',
      cancel: '\u53d6\u6d88',
      action: '\u5220\u9664\u8bb0\u5f55',
    },
  en: {
      trigger: 'Delete 3 records',
      title: 'Delete these three records and their execution history?',
      description: 'This cannot be undone.',
      body: 'The records are removed from the local blotter. Open orders are cancelled, and the linked audit entries remain read-only for thirty days. Downstream statements keep a reference to the deleted identifiers so reconciliation can still explain the change.',
      cancel: 'Cancel',
      action: 'Delete records',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function AlertDialogLong() {
  const t = useP2Copy()
  return (
    <div data-testid="example-alert-dialog-long">
      <AlertDialog.Root>
        <AlertDialog.Trigger>{t.trigger}</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t.title}</AlertDialog.Title>
            <AlertDialog.Description>{t.description}</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p style={{ margin: 0 }}>{t.body}</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>{t.cancel}</AlertDialog.Cancel>
            <AlertDialog.Action
              render={<Button variant="danger">{t.action}</Button>}
            />
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
