---
name: "DropdownMenu"
nameZh: "下拉菜单"
slug: "dropdown-menu"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/dropdown-menu"
stability: "stable"
since: "1.0.0-rc.0"
summary: "由按钮触发的菜单，支持复选、单选和嵌套子菜单。"
parts:
  - name: "DropdownMenu.Root"
    props: "DropdownMenuRootProps"
    element: "div"
  - name: "DropdownMenu.Trigger"
    props: "DropdownMenuTriggerProps"
    element: "button"
  - name: "DropdownMenu.Content"
    props: "DropdownMenuContentProps"
    element: "div"
  - name: "DropdownMenu.Group"
    props: "DropdownMenuGroupProps"
    element: "div"
  - name: "DropdownMenu.Label"
    props: "DropdownMenuLabelProps"
    element: "div"
  - name: "DropdownMenu.Item"
    props: "DropdownMenuItemProps"
    element: "div"
  - name: "DropdownMenu.CheckboxItem"
    props: "DropdownMenuCheckboxItemProps"
    element: "div"
  - name: "DropdownMenu.RadioGroup"
    props: "DropdownMenuRadioGroupProps"
    element: "div"
  - name: "DropdownMenu.RadioItem"
    props: "DropdownMenuRadioItemProps"
    element: "div"
  - name: "DropdownMenu.Separator"
    props: "DropdownMenuSeparatorProps"
    element: "div"
  - name: "DropdownMenu.Sub"
    props: "DropdownMenuSubProps"
    element: "div"
  - name: "DropdownMenu.SubTrigger"
    props: "DropdownMenuSubTriggerProps"
    element: "div"
  - name: "DropdownMenu.SubContent"
    props: "DropdownMenuSubContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  side: "bottom"
  distance: "4"
  align: "start"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Arrow keys move, Enter activates, Escape closes, typeahead jumps to items."
  notes:
    - "Menu items are not links; compose a link with render when navigation is needed."
theming:
  classes:
    - ".xui-menu-checkbox-item"
    - ".xui-menu-content"
    - ".xui-menu-item"
    - ".xui-menu-item-indicator"
    - ".xui-menu-label"
    - ".xui-menu-radio-item"
    - ".xui-menu-separator"
    - ".xui-menu-sub-content"
    - ".xui-menu-sub-trigger"
    - ".xui-menu-trigger"
  dataAttributes: []
  cssVariables:
    - "--menu-bg"
    - "--menu-border"
    - "--menu-item-highlight-bg"
related:
  - "popover"
  - "dialog"
  - "tooltip"
  - "context-menu"
---

## Overview

DropdownMenu is an action menu attached to a button. It supports checkbox items, radio groups, and nested submenus.

## Usage

```tsx
import { DropdownMenu } from '@xui/react'

<DropdownMenu.Root>
  <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
  <DropdownMenu.Content><DropdownMenu.Item>Buy</DropdownMenu.Item></DropdownMenu.Content>
</DropdownMenu.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/dropdown-menu`. Only components that own browser state need a client boundary.

## Props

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

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Arrow keys move, Enter activates, Escape closes, typeahead jumps to items.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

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

## Examples

### basic

已发布源码：[`docs/examples/dropdown-menu/basic.tsx`](../examples/dropdown-menu/basic.tsx)。

```tsx
import { DropdownMenu } from '@xui/react'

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

## Related

Related components are listed on the component page.

- [上下文菜单](./context-menu.md) — 由右键或上下文菜单键在指针位置打开的菜单。
- [对话框](./dialog.md) — 带焦点陷阱和必需标题语义的模态对话框。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
- [文字提示](./tooltip.md) — 在悬停或聚焦时显示的非交互式浮动提示。
