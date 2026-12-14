import { Button, Checkbox, Popover } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u7b5b\u9009',
      title: '\u7b5b\u9009\u6761\u4ef6',
      description: '\u53ea\u663e\u793a\u5339\u914d\u7684\u8bb0\u5f55\u3002',
      open: '\u8fdb\u884c\u4e2d',
      filled: '\u5df2\u6210\u4ea4',
      cancelled: '\u5df2\u53d6\u6d88',
      reset: '\u91cd\u7f6e',
      apply: '\u5e94\u7528',
    },
  en: {
      trigger: 'Filter',
      title: 'Filter conditions',
      description: 'Show only matching records.',
      open: 'Open',
      filled: 'Filled',
      cancelled: 'Cancelled',
      reset: 'Reset',
      apply: 'Apply',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function PopoverFilter() {
  const t = useP2Copy()
  return (
    <div data-testid="example-popover-filter">
      <Popover.Root>
        <Popover.Trigger>{t.trigger}</Popover.Trigger>
        <Popover.Content aria-label={t.title} style={{ minWidth: 260 }}>
          <h3 style={{ margin: 0, fontSize: 'var(--x-font-size-md)' }}>{t.title}</h3>
          <p style={{ margin: '4px 0 12px', color: 'var(--x-muted-foreground)', fontSize: 'var(--x-font-size-sm)' }}>
            {t.description}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox defaultChecked />
              <span>{t.open}</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox defaultChecked />
              <span>{t.filled}</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox />
              <span>{t.cancelled}</span>
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <Popover.Close>{t.reset}</Popover.Close>
            <Button size="sm" variant="primary">
              {t.apply}
            </Button>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
