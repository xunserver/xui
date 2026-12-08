---
name: Dialog
nameZh: 对话框
slug: dialog
category: overlay
package: "@xui/react"
importPath: "@xui/react/dialog"
stability: stable
since: 1.0.0-rc.0
summary: 带焦点陷阱和必需标题语义的模态对话框。
parts:
  - name: Dialog.Root
    props: DialogRootProps
    element: div
  - name: Dialog.Trigger
    props: DialogTriggerProps
    element: button
  - name: Dialog.Content
    props: DialogContentProps
    element: div
  - name: Dialog.Header
    props: DialogHeaderProps
    element: div
  - name: Dialog.Body
    props: DialogBodyProps
    element: div
  - name: Dialog.Footer
    props: DialogFooterProps
    element: div
  - name: Dialog.Title
    props: DialogTitleProps
    element: h2
  - name: Dialog.Description
    props: DialogDescriptionProps
    element: p
  - name: Dialog.Close
    props: DialogCloseProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 非受控对话框，包含标题、描述和关闭操作。
  - id: controlled
    title: 受控用法
    description: 用 open/onOpenChange 控制开关，并在页面中展示当前状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      descriptionZh: 关闭对话框并把焦点还给触发器。
    - keys: Tab / Shift+Tab
      descriptionZh: 在对话框内部循环移动焦点。
  notes:
    - 必须提供 Dialog.Title；描述会与标题一起被读屏器播报。
theming:
  classes:
    - .xui-dialog-body
    - .xui-dialog-close
    - .xui-dialog-content
    - .xui-dialog-description
    - .xui-dialog-footer
    - .xui-dialog-header
    - .xui-dialog-overlay
    - .xui-dialog-title
  dataAttributes: []
  cssVariables:
    - --dialog-bg
    - --dialog-overlay-bg
related:
  - popover
  - tooltip
  - dropdown-menu
  - context-menu
contentLocale: zh-CN
whenToUse:
  - 需要用户集中注意力完成一件事，且背景交互应暂时停止时使用。
  - 需要表单、确认或详情编辑，并且内容量适合放在一个模态面板中时使用。
  - 需要焦点陷阱、Escape 关闭和归还焦点等完整模态语义时使用。
notes:
  - 破坏性确认用 AlertDialog，它要求明确的 Action/Cancel；侧边大面板用 Drawer。
  - 必须提供 Dialog.Title；没有标题的模态对话框无法获得可靠的可访问名称。
  - 浮层内容较长时让 Dialog.Body 滚动，不要把整个 Content 变成滚动容器。
  - 关闭后焦点会回到触发器；不要手动把焦点移到无关元素。
keywords:
  - 对话框
  - 模态
  - 弹窗
  - dialog
  - modal
  - focus trap
  - overlay
propsZh:
  open: 受控的打开状态。
  defaultOpen: 非受控用法下的初始打开状态。
  onOpenChange: 打开状态变化时返回下一个状态。
---

## Overview

Dialog 是模态表面，会锁定背景交互并把焦点限制在对话框内。它需要 `Dialog.Title`，通常还需要 `Dialog.Description`。

`Dialog.Root` 持有展开状态：常见场景用 `defaultOpen` 非受控使用，或用 `open` 与 `onOpenChange(open)` 受控。`Dialog.Trigger` 和 `Dialog.Close` 更新该状态。Escape 关闭对话框并把焦点还给触发器，Tab 被限制在内部。`Dialog.Content` 渲染到 portal 中，因此触发器和内容不必相邻。

## Usage

非受控用法适合大多数场景；需要从外部控制开关时使用受控用法。

```tsx
import { useState } from 'react'
import { Dialog } from '@xui/react'

// Uncontrolled
<Dialog.Root>
  <Dialog.Trigger>Edit trade</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Header><Dialog.Title>Edit trade</Dialog.Title></Dialog.Header>
    <Dialog.Body>Quantity: 10 shares</Dialog.Body>
    <Dialog.Footer><Dialog.Close>Cancel</Dialog.Close></Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>

// Controlled
const [open, setOpen] = useState(false)
<Dialog.Root open={open} onOpenChange={setOpen}>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Content>…</Dialog.Content>
</Dialog.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/dialog` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Dialog.Root`

属性类型：`DialogRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的打开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始打开状态。 | `boolean` | — |
| `onOpenChange` | 打开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Dialog.Trigger`

属性类型：`DialogTriggerProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<button>` 属性

| 参数 | 说明 |
| --- | --- |
| `type` | 原生输入类型。 |
| `name` | 表单字段名。 |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `disabled` | 禁用控件。 |
| `form` | 关联的表单 id。 |
| `onClick` | 点击事件处理器。 |
| `onFocus` | 原生 focus 事件处理器。 |
| `onBlur` | 原生 blur 事件处理器。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Dialog.Content`

属性类型：`DialogContentProps`。渲染为 `<div>`。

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

### `Dialog.Header`

属性类型：`DialogHeaderProps`。渲染为 `<div>`。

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

### `Dialog.Body`

属性类型：`DialogBodyProps`。渲染为 `<div>`。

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

### `Dialog.Footer`

属性类型：`DialogFooterProps`。渲染为 `<div>`。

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

### `Dialog.Title`

属性类型：`DialogTitleProps`。渲染为 `<h2>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h2>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Dialog.Description`

属性类型：`DialogDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Dialog.Close`

属性类型：`DialogCloseProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<button>` 属性

| 参数 | 说明 |
| --- | --- |
| `type` | 原生输入类型。 |
| `name` | 表单字段名。 |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `disabled` | 禁用控件。 |
| `form` | 关联的表单 id。 |
| `onClick` | 点击事件处理器。 |
| `onFocus` | 原生 focus 事件处理器。 |
| `onBlur` | 原生 blur 事件处理器。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Escape**：关闭对话框并把焦点还给触发器。
- **Tab / Shift+Tab**：在对话框内部循环移动焦点。

**语义说明**

- 必须提供 Dialog.Title；描述会与标题一起被读屏器播报。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-dialog-body`
- `.xui-dialog-close`
- `.xui-dialog-content`
- `.xui-dialog-description`
- `.xui-dialog-footer`
- `.xui-dialog-header`
- `.xui-dialog-overlay`
- `.xui-dialog-title`

**数据属性**

_None._

**CSS 变量**

- `--dialog-bg`
- `--dialog-overlay-bg`

## Examples

### 基础用法

非受控对话框，包含标题、描述和关闭操作。

已发布源码：[`docs/examples/dialog/basic.tsx`](../examples/dialog/basic.tsx)。

```tsx
import { Dialog } from '@xui/react'

export default function DialogBasic() {
  return (
    <div data-testid="example-dialog-basic">
      <Dialog.Root>
        <Dialog.Trigger>Edit trade</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Edit trade</Dialog.Title>
            <Dialog.Description>Update the quantity for this order.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>Quantity: 10 shares</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Cancel</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

### 受控用法

用 open/onOpenChange 控制开关，并在页面中展示当前状态。

已发布源码：[`docs/examples/dialog/controlled.tsx`](../examples/dialog/controlled.tsx)。

```tsx
import { useState } from 'react'
import { Dialog } from '@xui/react'

export default function DialogControlled() {
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-dialog-controlled">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger>Open controlled dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Controlled dialog</Dialog.Title>
            <Dialog.Description>Escape calls onOpenChange(false).</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>The parent owns the open state.</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <p role="status">{open ? 'Dialog is open' : 'Dialog is closed'}</p>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [上下文菜单](./context-menu.md) — 由右键或上下文菜单键在指针位置打开的菜单。
- [下拉菜单](./dropdown-menu.md) — 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
- [文字提示](./tooltip.md) — 在悬停或聚焦时显示的非交互式浮动提示。
