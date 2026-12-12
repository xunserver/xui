import { DropdownMenu } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u64cd\u4f5c',
      actions: '\u64cd\u4f5c',
      openDetails: '\u6253\u5f00\u8be6\u60c5',
      copy: '\u590d\u5236 ID',
      rename: '\u91cd\u547d\u540d',
      display: '\u663e\u793a',
      showCompleted: '\u663e\u793a\u5df2\u5b8c\u6210',
      compact: '\u7d27\u51d1',
      default: '\u9ed8\u8ba4',
      comfortable: '\u8212\u9002',
      sortBy: '\u6392\u5e8f\u65b9\u5f0f',
      created: '\u521b\u5efa\u65f6\u95f4',
      name: '\u540d\u79f0',
      exportDisabled: '\u5bfc\u51fa\uff08\u4e0d\u53ef\u7528\uff09',
      deleteRecord: '\u5220\u9664\u8bb0\u5f55',
    },
  en: {
      trigger: 'Actions',
      actions: 'Actions',
      openDetails: 'Open details',
      copy: 'Copy ID',
      rename: 'Rename',
      display: 'Display',
      showCompleted: 'Show completed',
      compact: 'Compact',
      default: 'Default',
      comfortable: 'Comfortable',
      sortBy: 'Sort by',
      created: 'Created',
      name: 'Name',
      exportDisabled: 'Export (unavailable)',
      deleteRecord: 'Delete record',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function DropdownMenuStates() {
  const t = useP2Copy()
  return (
    <div data-testid="example-dropdown-menu-states">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>{t.trigger}</DropdownMenu.Trigger>
        <DropdownMenu.Content style={{ minWidth: 232 }}>
          <DropdownMenu.Label>{t.actions}</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText={t.openDetails}>
            {t.openDetails}
            <span className="x-menu-shortcut">↵</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText={t.copy}>
            {t.copy}
            <span className="x-menu-shortcut">Ctrl C</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText={t.rename}>{t.rename}</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Label>{t.display}</DropdownMenu.Label>
          <DropdownMenu.CheckboxItem defaultChecked typeaheadText={t.showCompleted}>
            {t.showCompleted}
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.RadioGroup defaultValue="default">
            <DropdownMenu.RadioItem value="compact" typeaheadText={t.compact}>
              {t.compact}
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="default" typeaheadText={t.default}>
              {t.default}
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="comfortable" typeaheadText={t.comfortable}>
              {t.comfortable}
            </DropdownMenu.RadioItem>
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger typeaheadText={t.sortBy}>{t.sortBy}</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.RadioGroup defaultValue="created">
                <DropdownMenu.RadioItem value="created" typeaheadText={t.created}>
                  {t.created}
                </DropdownMenu.RadioItem>
                <DropdownMenu.RadioItem value="name" typeaheadText={t.name}>
                  {t.name}
                </DropdownMenu.RadioItem>
              </DropdownMenu.RadioGroup>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
          <DropdownMenu.Separator />
          <DropdownMenu.Item disabled typeaheadText={t.exportDisabled}>
            {t.exportDisabled}
          </DropdownMenu.Item>
          <DropdownMenu.Item
            typeaheadText={t.deleteRecord}
            {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
          >
            {t.deleteRecord}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
