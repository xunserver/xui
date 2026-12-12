---
name: AlertDialog
nameZh: 警告对话框
slug: alert-dialog
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/alert-dialog"
stability: stable
since: 1.0.0-rc.0
summary: 用于破坏性或不可逆操作的模态确认对话框。
parts:
  - name: AlertDialog.Root
    props: AlertDialogRootProps
    element: div
  - name: AlertDialog.Trigger
    props: AlertDialogTriggerProps
    element: button
  - name: AlertDialog.Content
    props: AlertDialogContentProps
    element: div
  - name: AlertDialog.Header
    props: AlertDialogHeaderProps
    element: div
  - name: AlertDialog.Body
    props: AlertDialogBodyProps
    element: div
  - name: AlertDialog.Footer
    props: AlertDialogFooterProps
    element: div
  - name: AlertDialog.Title
    props: AlertDialogTitleProps
    element: h2
  - name: AlertDialog.Description
    props: AlertDialogDescriptionProps
    element: p
  - name: AlertDialog.Action
    props: AlertDialogActionProps
    element: button
  - name: AlertDialog.Cancel
    props: AlertDialogCancelProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 删除操作前要求用户明确确认或取消。
  - id: destructive
    title: 危险操作
    description: 用危险按钮呈现不可逆操作，并说明后果。
  - id: long
    title: 长标题与窄屏
    description: 长标题、六行说明与危险确认在 320px 和 200% 缩放下保持可达。
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      descriptionZh: 取消并关闭确认框。
    - keys: Tab / Shift+Tab
      descriptionZh: 在确认和取消操作之间循环。
  notes:
    - 标题和描述必须说明操作后果；焦点限制在确认框内。
theming:
  classes:
    - .x-alert-dialog-action
    - .x-alert-dialog-body
    - .x-alert-dialog-cancel
    - .x-alert-dialog-content
    - .x-alert-dialog-description
    - .x-alert-dialog-footer
    - .x-alert-dialog-header
    - .x-alert-dialog-overlay
    - .x-alert-dialog-title
    - .x-alert-dialog-trigger
  dataAttributes: []
  cssVariables:
    - --alert-dialog-bg
    - --alert-dialog-border
related:
  - popover
  - dialog
  - tooltip
  - dropdown-menu
contentLocale: zh-CN
whenToUse:
  - 删除、覆盖、清空等不可逆操作需要二次确认时使用。
  - 需要明确区分确认动作与取消动作，并阻止点击遮罩误关闭时使用。
  - 需要把风险说明放在 Description 中、由读屏器一并播报时使用。
notes:
  - 普通信息展示或可撤销操作不要用 AlertDialog，避免打断用户。
  - 必须提供 Title，并让 Action 的文案直接说明后果（如“删除记录”），不要只写“确定”。
  - AlertDialog 不支持点击外部关闭；这是有意的防误触设计。
  - 需要表单输入时用 Dialog 或 Drawer，确认框不适合承载复杂表单。
keywords:
  - 警告对话框
  - 确认
  - 删除
propsZh:
  open: 受控的打开状态。
  defaultOpen: 非受控用法下的初始打开状态。
  onOpenChange: 打开状态变化时返回下一个状态。
  onDismiss: 请求关闭时调用；确认框不允许点击外部关闭。
  render: 用指定元素渲染触发器或操作按钮，例如路由链接或自定义按钮。
---

## Overview

AlertDialog 强制用户在确认与取消之间做出选择。它用于删除、覆盖等不可逆操作，不用于普通编辑。

## Usage

危险操作前用 AlertDialog 要求明确确认。Action 的文案应直接说明后果。

```tsx
import { AlertDialog } from '@xunserver/xui'

<AlertDialog.Root>
  <AlertDialog.Trigger>Delete</AlertDialog.Trigger>
  <AlertDialog.Content><AlertDialog.Title>Delete trade?</AlertDialog.Title></AlertDialog.Content>
</AlertDialog.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/alert-dialog` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
