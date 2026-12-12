import { ContextMenu } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u64cd\u4f5c',
      icon: '\u5e26\u56fe\u6807\u9879',
      plain: '\u666e\u901a\u9879',
      unchecked: '\u672a\u9009\u4e2d',
      checked: '\u5df2\u9009\u4e2d',
      submenu: '\u5b50\u83dc\u5355',
      iconSubmenu: '\u56fe\u6807\u5b50\u83dc\u5355',
      iconSub: '\u5b50\u83dc\u5355\u56fe\u6807\u9879',
      plainSub: '\u5b50\u83dc\u5355\u666e\u901a\u9879',
    },
  en: {
      trigger: 'Actions',
      icon: 'Icon item',
      plain: 'Plain item',
      unchecked: 'Unchecked',
      checked: 'Checked',
      submenu: 'Submenu',
      iconSubmenu: 'Icon submenu',
      iconSub: 'Icon sub item',
      plainSub: 'Plain sub item',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function BulletIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="4" fill="currentColor" />
    </svg>
  )
}

export default function ContextMenuAlignment() {
  const t = useP2Copy()
  return (
    <div data-testid="example-context-menu-alignment">
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>{t.trigger}</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item typeaheadText={t.icon}>
            <BulletIcon />
            {t.icon}
          </ContextMenu.Item>
          <ContextMenu.Item typeaheadText={t.plain}>{t.plain}</ContextMenu.Item>
          <ContextMenu.CheckboxItem checked={false} typeaheadText={t.unchecked}>
            {t.unchecked}
          </ContextMenu.CheckboxItem>
          <ContextMenu.CheckboxItem checked typeaheadText={t.checked}>
            {t.checked}
          </ContextMenu.CheckboxItem>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText={t.submenu}>{t.submenu}</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText={t.iconSub}>
                <BulletIcon />
                {t.iconSub}
              </ContextMenu.Item>
              <ContextMenu.Item typeaheadText={t.plainSub}>{t.plainSub}</ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
