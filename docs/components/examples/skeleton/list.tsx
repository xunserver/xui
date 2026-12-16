import { Skeleton } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: { label: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55' },
  en: { label: 'Loading records' },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function SkeletonList() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-skeleton-list"
      role="status"
      aria-busy="true"
      aria-label={t.label}
      style={{ display: 'grid', gap: 10, maxWidth: 420 }}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          style={{
            display: 'grid',
            gridTemplateColumns: '2.5rem minmax(0, 1fr) 3rem',
            alignItems: 'center',
            gap: 8,
            minHeight: 40,
          }}
        >
          <Skeleton shape="circle" />
          <div style={{ display: 'grid', gap: 4 }}>
            <Skeleton shape="text" style={{ width: `${58 + (index % 3) * 8}%` }} />
            <Skeleton shape="text" style={{ width: `${32 + (index % 2) * 6}%` }} />
          </div>
          <Skeleton shape="text" style={{ width: '100%' }} />
        </div>
      ))}
    </div>
  )
}
