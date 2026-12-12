import { EmptyState } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      title: '\u65e0\u6743\u67e5\u770b\u6b64\u5185\u5bb9',
      description: '\u8bf7\u5411\u5de5\u4f5c\u533a\u6240\u6709\u8005\u7533\u8bf7\u67e5\u770b\u8fd9\u4e9b\u8bb0\u5f55\u7684\u6743\u9650\u3002',
    },
  en: {
      title: 'You do not have access',
      description: 'Ask a workspace owner for permission to view these records.',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

export default function EmptyStateNoPermission() {
  const t = useP2Copy()
  return (
    <div data-testid="example-empty-state-no-permission">
      <EmptyState.Root>
        <LockIcon />
        <EmptyState.Title>{t.title}</EmptyState.Title>
        <EmptyState.Description>{t.description}</EmptyState.Description>
      </EmptyState.Root>
    </div>
  )
}
