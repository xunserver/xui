import { useState } from 'react'
import { Button, EmptyState } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      title: '\u672a\u627e\u5230\u5339\u914d\u7ed3\u679c',
      description: '\u5c1d\u8bd5\u5176\u4ed6\u5173\u952e\u8bcd\u6216\u6e05\u9664\u7b5b\u9009\u3002',
      clear: '\u6e05\u9664\u7b5b\u9009',
      searchAgain: '\u91cd\u65b0\u641c\u7d22',
      records: ['AAPL · \u4e70\u5165 100', 'MSFT · \u5356\u51fa 40', 'NVDA · \u4e70\u5165 25'],
      restored: '\u5df2\u6062\u590d 3 \u6761\u6a21\u62df\u8bb0\u5f55\u3002',
      empty: '\u5f53\u524d\u7b5b\u9009\u6ca1\u6709\u5339\u914d\u8bb0\u5f55\u3002',
    },
  en: {
      title: 'No matching results',
      description: 'Try another keyword or clear the filter.',
      clear: 'Clear filters',
      searchAgain: 'Search again',
      records: ['AAPL · Buy 100', 'MSFT · Sell 40', 'NVDA · Buy 25'],
      restored: 'Restored 3 simulated records.',
      empty: 'No records match the current filter.',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.1 4.1" strokeLinecap="round" />
    </svg>
  )
}

export default function EmptyStateSearch() {
  const t = useP2Copy()
  const [filtered, setFiltered] = useState(true)

  return (
    <div data-testid="example-empty-state-search">
      {filtered ? (
        <EmptyState.Root>
          <SearchIcon />
          <EmptyState.Title>{t.title}</EmptyState.Title>
          <EmptyState.Description>{t.description}</EmptyState.Description>
          <EmptyState.Actions>
            <Button
              size="sm"
              data-testid="empty-state-clear"
              onClick={() => setFiltered(false)}
            >
              {t.clear}
            </Button>
          </EmptyState.Actions>
        </EmptyState.Root>
      ) : (
        <div data-testid="empty-state-results">
          <ul style={{ margin: '0 0 12px', paddingInlineStart: 20, display: 'grid', gap: 6 }}>
            {t.records.map((record) => (
              <li key={record}>{record}</li>
            ))}
          </ul>
          <p role="status" style={{ margin: '0 0 12px', color: 'var(--x-muted-foreground)' }}>
            {t.restored}
          </p>
          <Button size="sm" variant="outline" onClick={() => setFiltered(true)}>
            {t.searchAgain}
          </Button>
        </div>
      )}
    </div>
  )
}
