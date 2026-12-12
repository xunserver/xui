---
name: DropdownMenu
nameZh: 下拉菜单
slug: dropdown-menu
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/dropdown-menu"
stability: stable
since: 1.0.0-rc.0
summary: 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
parts:
  - name: DropdownMenu.Root
    props: DropdownMenuRootProps
    element: div
  - name: DropdownMenu.Trigger
    props: DropdownMenuTriggerProps
    element: button
  - name: DropdownMenu.Content
    props: DropdownMenuContentProps
    element: div
  - name: DropdownMenu.Group
    props: DropdownMenuGroupProps
    element: div
  - name: DropdownMenu.Label
    props: DropdownMenuLabelProps
    element: div
  - name: DropdownMenu.Item
    props: DropdownMenuItemProps
    element: div
  - name: DropdownMenu.CheckboxItem
    props: DropdownMenuCheckboxItemProps
    element: div
  - name: DropdownMenu.RadioGroup
    props: DropdownMenuRadioGroupProps
    element: div
  - name: DropdownMenu.RadioItem
    props: DropdownMenuRadioItemProps
    element: div
  - name: DropdownMenu.Separator
    props: DropdownMenuSeparatorProps
    element: div
  - name: DropdownMenu.Sub
    props: DropdownMenuSubProps
    element: div
  - name: DropdownMenu.SubTrigger
    props: DropdownMenuSubTriggerProps
    element: div
  - name: DropdownMenu.SubContent
    props: DropdownMenuSubContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 由按钮打开菜单，并执行一条命令。
  - id: placement
    title: 定位与对齐
    description: 用 side 与 align 把菜单放到触发器的上方并右对齐。
  - id: states
    title: 完整菜单状态
    description: 展示分组、快捷键、单选、复选、子菜单、禁用与危险项。
  - id: alignment
    title: 对齐样板
    description: 展示带图标、无图标、复选与子菜单项的文字轴对齐。
propDefaults:
  side: bottom
  distance: "4"
  align: start
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 在菜单项之间移动。
    - keys: Enter
      descriptionZh: 执行当前菜单项。
    - keys: Escape
      descriptionZh: 关闭菜单并把焦点还给触发器。
    - keys: Character keys
      descriptionZh: 按文本预输入跳转到匹配项。
  notes:
    - 菜单使用 menu/menuitem 语义；子菜单与父项保持关联。
theming:
  classes:
    - .x-menu-checkbox-item
    - .x-menu-content
    - .x-menu-item
    - .x-menu-item-indicator
    - .x-menu-label
    - .x-menu-radio-item
    - .x-menu-separator
    - .x-menu-shortcut
    - .x-menu-sub-content
    - .x-menu-sub-trigger
    - .x-menu-trigger
  dataAttributes:
    - data-tone
  cssVariables:
    - --menu-bg
    - --menu-border
    - --menu-item-highlight-bg
related:
  - popover
  - dialog
  - tooltip
  - context-menu
contentLocale: zh-CN
whenToUse:
  - 需要按钮触发一组命令、并且命令数量不适合直接铺开时使用。
  - 需要复选、单选或嵌套子菜单时使用。
  - 需要完整的菜单键盘模型（方向键、Escape、预输入）时使用。
notes:
  - 菜单项不是链接；需要导航时通过 render 组合路由链接。
  - 触发按钮应暴露展开状态，并保持可键盘操作。
  - 不要用 DropdownMenu 承载长表单；复杂内容用 Popover 或 Dialog。
  - 危险命令应与普通命令分开，并在文案中说明后果。
keywords:
  - 下拉菜单
  - 菜单
  - 命令
propsZh:
  open: 受控的展开状态。
  defaultOpen: 非受控用法下的初始展开状态。
  onOpenChange: 展开状态变化时返回下一个状态。
  closeOnSelect: 选择菜单项后是否关闭菜单。
---

## 概述
DropdownMenu 由按钮触发，提供完整的菜单键盘模型，并支持复选、单选和嵌套子菜单。菜单项不是链接。

## 用法
需要把一组命令收进按钮菜单时使用；需要导航时通过 `render` 组合链接组件。

```tsx
import { DropdownMenu } from '@xunserver/xui'

<DropdownMenu.Root>
  <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
  <DropdownMenu.Content><DropdownMenu.Item>Buy</DropdownMenu.Item></DropdownMenu.Content>
</DropdownMenu.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/dropdown-menu` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `DropdownMenu.Root`

属性类型：`DropdownMenuRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 展开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `DropdownMenu.Trigger`

属性类型：`DropdownMenuTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `DropdownMenu.Content`

属性类型：`DropdownMenuContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `side` | 浮层相对触发器的首选方向。 | `'top' \| 'right' \| 'bottom' \| 'left'` | `bottom` |
| `distance` | 触发器与浮层之间的距离，单位为像素。 | `number` | `4` |
| `align` | 浮层相对于触发器的对齐方式。 | `'start' \| 'center' \| 'end'` | `start` |
| `alignmentOffset` | 沿对齐轴方向的偏移量。 | `number` | — |
| `keepInView` | 在可能的情况下让浮层保持位于视口内。 | `boolean` | — |
| `viewportPadding` | 与视口边缘保持的最小距离。 | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |
| `onDismiss` | 通知被关闭时调用。 | `((reason: DropdownMenuDismissReason) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `DropdownMenu.Group`

属性类型：`DropdownMenuGroupProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

### `DropdownMenu.Label`

属性类型：`DropdownMenuLabelProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

### `DropdownMenu.Item`

属性类型：`DropdownMenuItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `typeaheadText` | 用于键盘预输入匹配的文本。 | `string` | — |
| `closeOnSelect` | 选择菜单项后是否关闭菜单。 | `boolean` | — |
| `onActivate` | 条目被激活时调用。 | `(() => void)` | — |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `DropdownMenu.CheckboxItem`

属性类型：`DropdownMenuCheckboxItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `checked` | 受控的选中状态。 | `boolean \| 'indeterminate'` | — |
| `defaultChecked` | 非受控用法下的初始选中状态。 | `boolean \| 'indeterminate'` | — |
| `onCheckedChange` | 选中状态变化时返回下一个状态。 | `((checked: boolean) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `typeaheadText` | 用于键盘预输入匹配的文本。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `DropdownMenu.RadioGroup`

属性类型：`DropdownMenuRadioGroupProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |
| `defaultValue` | 非受控用法下的初始值。 | `string` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string) => void)` | — |
| `wrapFocus` | 键盘焦点到达末尾后回到第一项。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `DropdownMenu.RadioItem`

属性类型：`DropdownMenuRadioItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `typeaheadText` | 用于键盘预输入匹配的文本。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `DropdownMenu.Separator`

属性类型：`DropdownMenuSeparatorProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

### `DropdownMenu.Sub`

属性类型：`DropdownMenuSubProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `DropdownMenu.SubTrigger`

属性类型：`DropdownMenuSubTriggerProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `typeaheadText` | 用于键盘预输入匹配的文本。 | `string` | — |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `DropdownMenu.SubContent`

属性类型：`DropdownMenuSubContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `align` | 浮层相对于触发器的对齐方式。 | `'start' \| 'end'` | `start` |
| `distance` | 触发器与浮层之间的距离，单位为像素。 | `number` | `4` |
| `alignmentOffset` | 沿对齐轴方向的偏移量。 | `number` | — |
| `keepInView` | 在可能的情况下让浮层保持位于视口内。 | `boolean` | — |
| `viewportPadding` | 与视口边缘保持的最小距离。 | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |
| `onDismiss` | 通知被关闭时调用。 | `((reason: DropdownMenuDismissReason) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Arrow keys**：在菜单项之间移动。
- **Enter**：执行当前菜单项。
- **Escape**：关闭菜单并把焦点还给触发器。
- **Character keys**：按文本预输入跳转到匹配项。

**语义说明**

- 菜单使用 menu/menuitem 语义；子菜单与父项保持关联。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-menu-checkbox-item`
- `.x-menu-content`
- `.x-menu-item`
- `.x-menu-item-indicator`
- `.x-menu-label`
- `.x-menu-radio-item`
- `.x-menu-separator`
- `.x-menu-shortcut`
- `.x-menu-sub-content`
- `.x-menu-sub-trigger`
- `.x-menu-trigger`

**数据属性**

- `data-tone`

**CSS 变量**

- `--menu-bg`
- `--menu-border`
- `--menu-item-highlight-bg`

## 示例
### 基础用法

由按钮打开菜单，并执行一条命令。

已发布源码：[`docs/examples/dropdown-menu/basic.tsx`](../examples/dropdown-menu/basic.tsx)。

```tsx
import { DropdownMenu } from '@xunserver/xui'

export default function DropdownMenuBasic() {
  return (
    <div data-testid="example-dropdown-menu-basic">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Label>Trade</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText="Buy">Buy</DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Sell" disabled>Sell</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.CheckboxItem defaultChecked typeaheadText="Auto">
            Auto refresh
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.RadioGroup defaultValue="day">
            <DropdownMenu.RadioItem value="day" typeaheadText="Day">Day</DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="week" typeaheadText="Week">Week</DropdownMenu.RadioItem>
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger typeaheadText="More">More</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.Item typeaheadText="Export">Export</DropdownMenu.Item>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
```

### 定位与对齐

用 side 与 align 把菜单放到触发器的上方并右对齐。

已发布源码：[`docs/examples/dropdown-menu/placement.tsx`](../examples/dropdown-menu/placement.tsx)。

```tsx
import { DropdownMenu } from '@xunserver/xui'

export default function DropdownMenuPlacement() {
  return (
    <div data-testid="example-dropdown-menu-placement">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Row actions</DropdownMenu.Trigger>
        <DropdownMenu.Content side="top" align="end">
          <DropdownMenu.Label>Order #4812</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText="Duplicate">Duplicate</DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Move to top">Move to top</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Item typeaheadText="Cancel order" disabled>
            Cancel order
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
```

### 完整菜单状态

展示分组、快捷键、单选、复选、子菜单、禁用与危险项。

已发布源码：[`docs/examples/dropdown-menu/states.tsx`](../examples/dropdown-menu/states.tsx)。

```tsx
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
```

### 对齐样板

展示带图标、无图标、复选与子菜单项的文字轴对齐。

已发布源码：[`docs/examples/dropdown-menu/alignment.tsx`](../examples/dropdown-menu/alignment.tsx)。

```tsx
import { DropdownMenu } from '@xunserver/xui'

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

export default function DropdownMenuAlignment() {
  const t = useP2Copy()
  return (
    <div data-testid="example-dropdown-menu-alignment">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>{t.trigger}</DropdownMenu.Trigger>
        <DropdownMenu.Content style={{ minWidth: 220 }}>
          <DropdownMenu.Item typeaheadText={t.icon}>
            <BulletIcon />
            {t.icon}
          </DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText={t.plain}>{t.plain}</DropdownMenu.Item>
          <DropdownMenu.CheckboxItem checked={false} typeaheadText={t.unchecked}>
            {t.unchecked}
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.CheckboxItem checked typeaheadText={t.checked}>
            {t.checked}
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger typeaheadText={t.submenu}>{t.submenu}</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.Item typeaheadText={t.iconSub}>
                <BulletIcon />
                {t.iconSub}
              </DropdownMenu.Item>
              <DropdownMenu.Item typeaheadText={t.plainSub}>{t.plainSub}</DropdownMenu.Item>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger typeaheadText={t.iconSubmenu}>
              <BulletIcon />
              {t.iconSubmenu}
            </DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.Item typeaheadText={t.iconSub}>
                <BulletIcon />
                {t.iconSub}
              </DropdownMenu.Item>
              <DropdownMenu.Item typeaheadText={t.plainSub}>{t.plainSub}</DropdownMenu.Item>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [上下文菜单](./context-menu.md) — 由右键或上下文菜单键在指针位置打开的菜单。
- [对话框](./dialog.md) — 带焦点陷阱和必需标题语义的模态对话框。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
- [文字提示](./tooltip.md) — 在悬停或聚焦时显示的非交互式浮动提示。
