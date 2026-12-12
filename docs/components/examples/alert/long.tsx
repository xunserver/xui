import { Alert, Button } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      tones: [
        ['neutral', '\u5f53\u524d\u4f7f\u7528\u9ed8\u8ba4\u914d\u7f6e', '\u6b64\u5de5\u4f5c\u533a\u6ca1\u6709\u81ea\u5b9a\u4e49\u8986\u76d6\u9879\u3002'],
        ['info', '\u53d1\u73b0\u65b0\u7248\u672c', '\u91cd\u65b0\u52a0\u8f7d\u540e\u53ef\u4f7f\u7528\u65b0\u7684\u6267\u884c\u5f15\u64ce\u3002'],
        ['success', '\u914d\u7f6e\u5df2\u4fdd\u5b58', '\u65b0\u7684\u7b56\u7565\u8bbe\u7f6e\u5df2\u751f\u6548\u3002'],
        ['warning', '\u8fde\u63a5\u5373\u5c06\u8fc7\u671f', '\u4f1a\u8bdd\u5c06\u5728\u4e94\u5206\u949f\u540e\u7ed3\u675f\uff0c\u8bf7\u4fdd\u5b58\u5de5\u4f5c\u6216\u7ee7\u7eed\u767b\u5f55\u3002'],
        [
          'danger',
          '\u540c\u6b65\u5931\u8d25',
          '\u65e0\u6cd5\u8fde\u63a5\u884c\u60c5\u670d\u52a1\uff0c\u8bf7\u68c0\u67e5\u7f51\u7edc\u5e76\u786e\u8ba4\u4ea4\u6613\u573a\u6240\u53ef\u7528\u540e\u91cd\u8bd5\u3002',
        ],
      ],
      retry: '\u91cd\u8bd5',
    },
  en: {
      tones: [
        ['neutral', 'Using the default profile', 'There are no custom overrides for this workspace.'],
        ['info', 'Update available', 'Reload to use the new execution engine.'],
        ['success', 'Settings saved', 'The new strategy settings are active.'],
        ['warning', 'Connection expiring', 'This session ends in five minutes. Save your work or continue.'],
        [
          'danger',
          'Sync failed',
          'The market data service is unreachable. Check the network, confirm the venue is available, and retry the operation.',
        ],
      ],
      retry: 'Retry',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function AlertLong() {
  const t = useP2Copy()
  return (
    <div data-testid="example-alert-long" style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
      {t.tones.map(([tone, title, body]) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Title>{title}</Alert.Title>
          <Alert.Description>{body}</Alert.Description>
          {tone === 'danger' ? (
            <Alert.Action>
              <Button size="sm" variant="outline">
                {t.retry}
              </Button>
            </Alert.Action>
          ) : null}
        </Alert.Root>
      ))}
    </div>
  )
}
