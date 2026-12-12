import { Button, Spinner } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      records: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55',
      recordsText: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55…',
      panel: '\u6b63\u5728\u52a0\u8f7d\u8be6\u60c5\u9762\u677f',
      saving: '\u4fdd\u5b58\u4e2d',
      cancel: '\u53d6\u6d88',
    },
  en: {
      records: 'Loading records',
      recordsText: 'Loading records…',
      panel: 'Loading position panel',
      saving: 'Saving',
      cancel: 'Cancel',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function SpinnerScenes() {
  const t = useP2Copy()
  return (
    <div data-testid="example-spinner-scenes" style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Spinner size="sm" label={t.records} />
        <span style={{ fontSize: 'var(--x-font-size-sm)' }}>{t.recordsText}</span>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 96,
          border: '1px solid var(--x-divider, var(--x-border))',
          borderRadius: 'var(--x-radius-control)',
          backgroundColor: 'var(--x-surface-sunken)',
        }}
      >
        <Spinner size="lg" label={t.panel} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button loading>{t.saving}</Button>
        <Button variant="outline">{t.cancel}</Button>
      </div>
    </div>
  )
}
