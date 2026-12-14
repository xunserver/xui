import { Progress } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      complete: (value: number | string) => `\u5b8c\u6210 ${value}%`,
      steps: '3 / 12 \u6b65',
      indeterminate: '\u4e0d\u786e\u5b9a',
      ledger: '\u6b63\u5728\u6838\u5bf9\u8d26\u672c',
    },
  en: {
      complete: (value: number | string) => `${value}% complete`,
      steps: '3 of 12 steps',
      indeterminate: 'Indeterminate',
      ledger: 'Reconciling ledger',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

const values = [0, 1, 5, 25, 60, 99, 100]

export default function ProgressLow() {
  const t = useP2Copy()
  return (
    <div data-testid="example-progress-low" style={{ display: 'grid', gap: 10, maxWidth: 260 }}>
      {values.map((value) => (
        <div key={value} style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
            {`${value}%`}
          </span>
          <Progress value={value} max={100} label={t.complete(value)} />
        </div>
      ))}
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
          {t.steps}
        </span>
        <Progress value={3} max={12} label={t.steps} />
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        <span style={{ fontSize: 'var(--x-font-size-xs)', color: 'var(--x-muted-foreground)' }}>
          {t.indeterminate}
        </span>
        <Progress label={t.ledger} />
      </div>
    </div>
  )
}
