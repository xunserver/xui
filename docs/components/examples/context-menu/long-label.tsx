import { ContextMenu } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      leading: '\u53f3\u952e\u70b9\u51fb\u5de6\u4fa7\u533a\u57df',
      trailing: '\u53f3\u952e\u70b9\u51fb\u53f3\u4fa7\u533a\u57df',
      label: '\u6210\u4ea4\u91cf',
      longLabel:
        '\u6210\u4ea4\u91cf — \u8fd9\u662f\u4e00\u6761\u7528\u4e8e\u9a8c\u8bc1\u7a84\u5c4f\u6362\u884c\u7684\u8f83\u957f\u7ffb\u8bd1\u83dc\u5355\u9879\uff0c\u5305\u542b\u8db3\u591f\u591a\u7684\u6587\u5b57\u4ee5\u6d4b\u8bd5\u89c6\u53e3\u8fb9\u7f18\u3002',
      copy: '\u590d\u5236',
      more: '\u66f4\u591a',
      exportLabel: '\u5bfc\u51fa — \u4e00\u6761\u8f83\u957f\u4f46\u4ecd\u4fdd\u6301\u5728\u89c6\u53e3\u5185\u7684\u5b50\u83dc\u5355\u6807\u7b7e\u3002',
      deleteLabel: '\u5220\u9664',
    },
  en: {
      leading: 'Right-click the leading edge',
      trailing: 'Right-click the trailing edge',
      label: 'Volume',
      longLabel:
        'Volume — This is a deliberately long translated menu label with enough words to wrap at a mobile viewport edge.',
      copy: 'Copy',
      more: 'More',
      exportLabel: 'Export — a deliberately long submenu label that still stays inside the viewport.',
      deleteLabel: 'Delete',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function ContextMenuLongLabel() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-context-menu-long-label"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>{t.leading}</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>{t.label}</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={t.longLabel}>{t.longLabel}</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item typeaheadText={t.copy}>{t.copy}</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>{t.trailing}</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>{t.label}</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={t.longLabel}>{t.longLabel}</ContextMenu.Item>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText={t.more}>{t.more}</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText={t.exportLabel}>{t.exportLabel}</ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
          <ContextMenu.Item
            typeaheadText={t.deleteLabel}
            {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
          >
            {t.deleteLabel}
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
