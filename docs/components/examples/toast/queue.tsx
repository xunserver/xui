import { Button, Toast, useToast } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      addThree: '\u8fde\u7eed\u6dfb\u52a0\u4e09\u6761',
      longText: '\u957f\u6587\u672c',
      shortDuration: '\u77ed\u65f6\u901a\u77e5',
      exportStarted: '\u5bfc\u51fa\u5df2\u5f00\u59cb',
      first: '\u7b2c\u4e00\u6761',
      unstable: '\u8fde\u63a5\u4e0d\u7a33\u5b9a',
      second: '\u7b2c\u4e8c\u6761',
      syncFailed: '\u540c\u6b65\u5931\u8d25',
      third: '\u7b2c\u4e09\u6761',
      longTitle: '\u957f\u901a\u77e5',
      longBody:
        '\u8fd9\u6761\u8f83\u957f\u7684\u901a\u77e5\u7528\u4e8e\u9a8c\u8bc1\u5173\u95ed\u6309\u94ae\u4e0d\u4f1a\u4e0e\u7a84\u5c4f\u6362\u884c\u6587\u5b57\u78b0\u649e\u3002',
      unbroken: '\u65e0\u7a7a\u683c\u6807\u8bc6\u7b26',
      unbrokenTitle: '\u65e0\u7a7a\u683c\u8bb0\u5f55\u6807\u8bc6',
      unbrokenBody: 'X'.repeat(100),
      saved: '\u5df2\u4fdd\u5b58',
      providerLabel: '\u961f\u5217\u4e0e\u957f\u6587\u672c \u2014 \u901a\u77e5',
    },
  en: {
      addThree: 'Add three',
      longText: 'Long text',
      shortDuration: 'Short duration',
      exportStarted: 'Export started',
      first: 'First',
      unstable: 'Connection unstable',
      second: 'Second',
      syncFailed: 'Sync failed',
      third: 'Third',
      longTitle: 'Long notification',
      longBody:
        'This longer notification verifies that the close action never collides with wrapping text on a narrow viewport.',
      unbroken: 'Unbroken ID',
      unbrokenTitle: 'Unbroken record ID',
      unbrokenBody: 'X'.repeat(100),
      saved: 'Saved',
      providerLabel: 'Queue and long text \u2014 Notifications',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function QueueButtons() {
  const t = useP2Copy()
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button
        size="sm"
        data-testid="toast-queue-add"
        onClick={() => {
          toast.show({ title: t.exportStarted, description: t.first, tone: 'info', duration: 20000 })
          toast.show({ title: t.unstable, description: t.second, tone: 'warning', duration: 20000 })
          toast.show({ title: t.syncFailed, description: t.third, tone: 'danger', duration: 20000 })
        }}
      >
        {t.addThree}
      </Button>
      <Button
        size="sm"
        variant="outline"
        data-testid="toast-queue-long"
        onClick={() =>
          toast.show({
            title: t.longTitle,
            description: t.longBody,
            tone: 'warning',
            duration: 20000,
          })
        }
      >
        {t.longText}
      </Button>
      <Button
        size="sm"
        variant="outline"
        data-testid="toast-queue-unbroken"
        onClick={() =>
          toast.show({
            title: t.unbrokenTitle,
            description: t.unbrokenBody,
            tone: 'danger',
            duration: 20000,
          })
        }
      >
        {t.unbroken}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        data-testid="toast-queue-short"
        onClick={() => toast.show({ title: t.saved, tone: 'success', duration: 800 })}
      >
        {t.shortDuration}
      </Button>
    </div>
  )
}

export default function ToastQueue() {
  const t = useP2Copy()
  return (
    <div data-testid="example-toast-queue">
      <Toast.Provider max={2} duration={5000} label={t.providerLabel}>
        <QueueButtons />
        <Toast.Viewport />
      </Toast.Provider>
    </div>
  )
}
