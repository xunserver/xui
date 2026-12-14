---
name: Dialog
nameZh: 对话框
slug: dialog
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/dialog"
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
  - id: scroll
    title: 长内容滚动
    description: 正文超出视口时只滚动 Body，标题和底部操作保持可见。
  - id: form
    title: 表单与嵌套浮层
    description: 在对话框内组合 Field、Select、Textarea 与 Tooltip，焦点保持在模态内。
  - id: header-close
    title: 文字关闭按钮
    description: 在头部使用较长的文字关闭按钮并保持标题对齐。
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
    - .x-dialog-body
    - .x-dialog-close
    - .x-dialog-content
    - .x-dialog-description
    - .x-dialog-footer
    - .x-dialog-header
    - .x-dialog-overlay
    - .x-dialog-title
    - .x-dialog-trigger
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
import { Dialog } from '@xunserver/xui'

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

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/dialog` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
