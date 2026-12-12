---
name: Drawer
nameZh: 抽屉
slug: drawer
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/drawer"
stability: stable
since: 1.0.0-rc.0
summary: 从任意边缘滑入的贴边模态面板。
parts:
  - name: Drawer.Root
    props: DrawerRootProps
    element: div
  - name: Drawer.Trigger
    props: DrawerTriggerProps
    element: button
  - name: Drawer.Content
    props: DrawerContentProps
    element: div
  - name: Drawer.Header
    props: DrawerHeaderProps
    element: div
  - name: Drawer.Body
    props: DrawerBodyProps
    element: div
  - name: Drawer.Footer
    props: DrawerFooterProps
    element: div
  - name: Drawer.Title
    props: DrawerTitleProps
    element: h2
  - name: Drawer.Description
    props: DrawerDescriptionProps
    element: p
  - name: Drawer.Close
    props: DrawerCloseProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 从右侧打开详情面板，并保留页面上下文。
  - id: form-combobox
    title: 表单与组合框
    description: 在抽屉中组合 Field 与 Combobox，演示浮层在模态内的行为。
  - id: left
    title: 左侧抽屉
    description: 使用 side 从容器的另一侧打开抽屉，并保留贴边布局。
  - id: sides
    title: 四个方向
    description: 逐个验证 top、right、bottom、left 的贴边布局、滚动与关闭操作。
  - id: header-close
    title: 文字关闭按钮
    description: 在头部使用较长的文字关闭按钮并保持标题对齐。
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      descriptionZh: 关闭抽屉并把焦点还给触发器。
    - keys: Tab / Shift+Tab
      descriptionZh: 在抽屉内部循环移动焦点。
  notes:
    - 必须提供 Title；关闭后焦点回到触发器。
theming:
  classes:
    - .x-drawer-body
    - .x-drawer-close
    - .x-drawer-content
    - .x-drawer-description
    - .x-drawer-footer
    - .x-drawer-header
    - .x-drawer-overlay
    - .x-drawer-title
    - .x-drawer-trigger
  dataAttributes: []
  cssVariables:
    - --drawer-bg
    - --drawer-border
related:
  - popover
  - dialog
  - tooltip
  - dropdown-menu
contentLocale: zh-CN
whenToUse:
  - 需要从侧边展示详情、筛选或表单，同时保留背景上下文时使用。
  - 内容较长、需要独立滚动区域时使用。
  - 桌面端需要比 Dialog 更宽的编辑面板时使用。
notes:
  - 需要用户必须处理完才能继续的短确认用 Dialog；破坏性确认用 AlertDialog。
  - 必须提供 Title；从任意方向打开时都要保证关闭按钮或 Escape 可达。
  - 抽屉内的表单提交后是否关闭由应用决定；组件不替应用保存草稿。
  - 不要把 Drawer 当作永久侧栏；常驻布局用 Panel 或 Resizable。
keywords:
  - 抽屉
  - 侧边栏
  - 面板
propsZh:
  open: 受控的打开状态。
  defaultOpen: 非受控用法下的初始打开状态。
  onOpenChange: 打开状态变化时返回下一个状态。
  side: 抽屉从哪一侧滑入。
  onDismiss: 请求关闭时调用，通常由 Escape 或关闭操作触发。
  render: 用指定元素渲染触发器或关闭按钮。
---

## Overview

Drawer 是锚定在屏幕边缘的模态面板。它适合筛选、详情或表单，让用户在处理内容时仍能看到页面上下文。

## Usage

从右侧打开抽屉，保留页面上下文。

```tsx
import { Drawer } from '@xunserver/xui'

<Drawer.Root>
  <Drawer.Trigger>Filters</Drawer.Trigger>
  <Drawer.Content side="right"><Drawer.Title>Filters</Drawer.Title></Drawer.Content>
</Drawer.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/drawer` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
