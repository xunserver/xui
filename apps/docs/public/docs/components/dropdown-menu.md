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
    - .xui-menu-checkbox-item
    - .xui-menu-content
    - .xui-menu-item
    - .xui-menu-item-indicator
    - .xui-menu-label
    - .xui-menu-radio-item
    - .xui-menu-separator
    - .xui-menu-sub-content
    - .xui-menu-sub-trigger
    - .xui-menu-trigger
  dataAttributes: []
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

- `.xui-menu-checkbox-item`
- `.xui-menu-content`
- `.xui-menu-item`
- `.xui-menu-item-indicator`
- `.xui-menu-label`
- `.xui-menu-radio-item`
- `.xui-menu-separator`
- `.xui-menu-sub-content`
- `.xui-menu-sub-trigger`
- `.xui-menu-trigger`

**数据属性**

_None._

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

## 相关组件
相关组件列在组件页面上。

- [上下文菜单](./context-menu.md) — 由右键或上下文菜单键在指针位置打开的菜单。
- [对话框](./dialog.md) — 带焦点陷阱和必需标题语义的模态对话框。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
- [文字提示](./tooltip.md) — 在悬停或聚焦时显示的非交互式浮动提示。
