import { Tooltip, useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
    leading: '\u5de6\u8fb9\u7f18',
    trailing: '\u53f3\u8fb9\u7f18',
    long: '\u5c06\u6307\u9488\u60ac\u505c\u5728\u8fb9\u7f18\u89e6\u53d1\u5668\u4e0a\u65f6\uff0c\u957f\u63d0\u793a\u4f1a\u5411\u89c6\u53e3\u4e2d\u5fc3\u65b9\u5411\u8c03\u6574\uff0c\u5e76\u4fdd\u6301\u5b8c\u6574\u53ef\u8bfb\u3002',
  },
  en: {
    leading: 'Leading edge',
    trailing: 'Trailing edge',
    long: 'A long tooltip with enough words to shift toward the viewport center at the leading edge.',
  },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function TooltipEdge() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-tooltip-edge"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <Tooltip.Root>
        <Tooltip.Trigger>{t.leading}</Tooltip.Trigger>
        <Tooltip.Content side="top">{t.long}</Tooltip.Content>
      </Tooltip.Root>
      <Tooltip.Root>
        <Tooltip.Trigger>{t.trailing}</Tooltip.Trigger>
        <Tooltip.Content side="top">{t.long}</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}
