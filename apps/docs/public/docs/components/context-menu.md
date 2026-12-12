---
name: ContextMenu
nameZh: 上下文菜单
slug: context-menu
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/context-menu"
stability: stable
since: 1.0.0-rc.0
summary: 由右键或上下文菜单键在指针位置打开的菜单。
parts:
  - name: ContextMenu.Root
    props: ContextMenuRootProps
    element: div
  - name: ContextMenu.Trigger
    props: ContextMenuTriggerProps
    element: span
  - name: ContextMenu.Content
    props: ContextMenuContentProps
    element: div
  - name: ContextMenu.Group
    props: ContextMenuGroupProps
    element: div
  - name: ContextMenu.Label
    props: ContextMenuLabelProps
    element: div
  - name: ContextMenu.Item
    props: ContextMenuItemProps
    element: div
  - name: ContextMenu.CheckboxItem
    props: ContextMenuCheckboxItemProps
    element: div
  - name: ContextMenu.RadioGroup
    props: ContextMenuRadioGroupProps
    element: div
  - name: ContextMenu.RadioItem
    props: ContextMenuRadioItemProps
    element: div
  - name: ContextMenu.Separator
    props: ContextMenuSeparatorProps
    element: div
  - name: ContextMenu.Sub
    props: ContextMenuSubProps
    element: div
  - name: ContextMenu.SubTrigger
    props: ContextMenuSubTriggerProps
    element: div
  - name: ContextMenu.SubContent
    props: ContextMenuSubContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在目标区域右键打开菜单，并执行一条命令。
  - id: selection
    title: 多选与单选
    description: 在同一菜单中展示复选项和单选项的勾选状态。
  - id: long-label
    title: 长翻译与边缘
    description: 在靠左和靠右的触发区展示长中英文菜单与子菜单，验证视口避让。
propDefaults: {}
a11y:
  keyboard:
    - keys: Context menu key
      descriptionZh: 在焦点位置打开菜单。
    - keys: Arrow keys
      descriptionZh: 在菜单项之间移动。
    - keys: Escape
      descriptionZh: 关闭菜单并把焦点还给触发位置。
  notes:
    - 菜单使用 menu/menuitem 语义；键盘必须能到达同一组命令。
theming:
  classes:
    - .x-context-menu-trigger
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
  - dropdown-menu
contentLocale: zh-CN
whenToUse:
  - 需要在指针位置提供与当前对象相关的操作时使用。
  - 需要右键或上下文菜单键打开一组命令时使用。
  - 需要菜单项包含复选、单选或子菜单时使用。
notes:
  - ContextMenu 由指针位置决定位置，不暴露 side/distance 等定位属性。
  - 菜单项不是链接；需要导航时通过 render 组合链接组件。
  - 必须保证键盘用户也能打开菜单（上下文菜单键或应用提供的替代入口）。
  - 需要按钮触发的菜单用 DropdownMenu；需要模态内容用 Dialog。
keywords:
  - 上下文菜单
  - 右键
  - 菜单
propsZh:
  open: 受控的展开状态。
  defaultOpen: 非受控用法下的初始展开状态。
  onOpenChange: 展开状态变化时返回下一个状态。
  onDismiss: 请求关闭时调用。
---

## 概述
ContextMenu 在指针位置打开一组与当前对象相关的命令，支持复选、单选和子菜单。它的位置由指针决定，不暴露定位属性。

## 用法
需要右键或上下文菜单键打开命令时使用；按钮触发的菜单用 DropdownMenu。

```tsx
import { ContextMenu } from '@xunserver/xui'

<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click this region</ContextMenu.Trigger>
  <ContextMenu.Content><ContextMenu.Item>Copy</ContextMenu.Item></ContextMenu.Content>
</ContextMenu.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/context-menu` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `ContextMenu.Root`

属性类型：`ContextMenuRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 展开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `ContextMenu.Trigger`

属性类型：`ContextMenuTriggerProps`。渲染为 `<span>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |

同时接受原生 `<span>` 属性：`id`、`className`、`style`、`children`。

### `ContextMenu.Content`

属性类型：`ContextMenuContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `onDismiss` | 请求关闭时调用。 | `((reason: ContextMenuDismissReason) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ContextMenu.Group`

属性类型：`ContextMenuGroupProps`。渲染为 `<div>`。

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

### `ContextMenu.Label`

属性类型：`ContextMenuLabelProps`。渲染为 `<div>`。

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

### `ContextMenu.Item`

属性类型：`ContextMenuItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `typeaheadText` | 用于键盘预输入匹配的文本。 | `string` | — |
| `closeOnSelect` | 选择菜单项后是否关闭菜单。 | `boolean` | — |
| `onActivate` | 条目被激活时调用。 | `(() => void)` | — |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ContextMenu.CheckboxItem`

属性类型：`ContextMenuCheckboxItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `checked` | 受控的选中状态。 | `boolean \| 'indeterminate'` | — |
| `defaultChecked` | 非受控用法下的初始选中状态。 | `boolean \| 'indeterminate'` | — |
| `onCheckedChange` | 选中状态变化时返回下一个状态。 | `((checked: boolean) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `typeaheadText` | 用于键盘预输入匹配的文本。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ContextMenu.RadioGroup`

属性类型：`ContextMenuRadioGroupProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |
| `defaultValue` | 非受控用法下的初始值。 | `string` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string) => void)` | — |
| `wrapFocus` | 键盘焦点到达末尾后回到第一项。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ContextMenu.RadioItem`

属性类型：`ContextMenuRadioItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `typeaheadText` | 用于键盘预输入匹配的文本。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ContextMenu.Separator`

属性类型：`ContextMenuSeparatorProps`。渲染为 `<div>`。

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

### `ContextMenu.Sub`

属性类型：`ContextMenuSubProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `ContextMenu.SubTrigger`

属性类型：`ContextMenuSubTriggerProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `typeaheadText` | 用于键盘预输入匹配的文本。 | `string` | — |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `ContextMenu.SubContent`

属性类型：`ContextMenuSubContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `align` | 浮层相对于触发器的对齐方式。 | `'start' \| 'end'` | — |
| `distance` | 触发器与浮层之间的距离，单位为像素。 | `number` | — |
| `alignmentOffset` | 沿对齐轴方向的偏移量。 | `number` | — |
| `keepInView` | 在可能的情况下让浮层保持位于视口内。 | `boolean` | — |
| `viewportPadding` | 与视口边缘保持的最小距离。 | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Context menu key**：在焦点位置打开菜单。
- **Arrow keys**：在菜单项之间移动。
- **Escape**：关闭菜单并把焦点还给触发位置。

**语义说明**

- 菜单使用 menu/menuitem 语义；键盘必须能到达同一组命令。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-context-menu-trigger`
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

在目标区域右键打开菜单，并执行一条命令。

已发布源码：[`docs/examples/context-menu/basic.tsx`](../examples/context-menu/basic.tsx)。

```tsx
import { ContextMenu } from '@xunserver/xui'

export default function ContextMenuBasic() {
  return (
    <div data-testid="example-context-menu-basic">
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click this region</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item typeaheadText="Copy">Copy</ContextMenu.Item>
          <ContextMenu.Item typeaheadText="Paste" disabled>Paste</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText="More">More</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText="Export">Export</ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
```

### 多选与单选

在同一菜单中展示复选项和单选项的勾选状态。

已发布源码：[`docs/examples/context-menu/selection.tsx`](../examples/context-menu/selection.tsx)。

```tsx
import { ContextMenu } from '@xunserver/xui'

export default function ContextMenuSelection() {
  return (
    <div data-testid="example-context-menu-selection">
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the order row</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Columns</ContextMenu.Label>
          <ContextMenu.CheckboxItem defaultChecked typeaheadText="Price">
            Price
          </ContextMenu.CheckboxItem>
          <ContextMenu.CheckboxItem typeaheadText="Volume">Volume</ContextMenu.CheckboxItem>
          <ContextMenu.Separator />
          <ContextMenu.RadioGroup defaultValue="today">
            <ContextMenu.RadioItem value="today" typeaheadText="Today">
              Today
            </ContextMenu.RadioItem>
            <ContextMenu.RadioItem value="week" typeaheadText="This week">
              This week
            </ContextMenu.RadioItem>
          </ContextMenu.RadioGroup>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
```

### 长翻译与边缘

在靠左和靠右的触发区展示长中英文菜单与子菜单，验证视口避让。

已发布源码：[`docs/examples/context-menu/long-label.tsx`](../examples/context-menu/long-label.tsx)。

```tsx
import { ContextMenu } from '@xunserver/xui'

const longEnglish =
  'Volume — This is a deliberately long translated menu label with enough words to wrap at a mobile viewport edge.'

export default function ContextMenuLongLabel() {
  return (
    <div
      data-testid="example-context-menu-long-label"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the leading edge</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Volume</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={longEnglish}>{longEnglish}</ContextMenu.Item>
          <ContextMenu.Item typeaheadText="常量成交量">这是一个用于验证窄屏换行与视口避让的较长中文菜单项说明</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item typeaheadText="Copy">Copy</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the trailing edge</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Volume</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={longEnglish}>{longEnglish}</ContextMenu.Item>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText="More">More</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText="Export">
                Export — a deliberately long submenu label that still stays inside the viewport.
              </ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
          <ContextMenu.Item typeaheadText="Delete" {...({ 'data-tone': 'danger' } as Record<string, unknown>)}>
            Delete
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [对话框](./dialog.md) — 带焦点陷阱和必需标题语义的模态对话框。
- [下拉菜单](./dropdown-menu.md) — 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
- [文字提示](./tooltip.md) — 在悬停或聚焦时显示的非交互式浮动提示。
