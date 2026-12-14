---
name: Resizable
nameZh: 可调整布局
slug: resizable
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/resizable"
stability: stable
since: 1.0.0-rc.0
summary: 使用明确百分比或像素面板尺寸的分栏布局。
parts:
  - name: Resizable.Root
    props: ResizableRootProps
    element: div
  - name: Resizable.Panel
    props: ResizablePanelProps
    element: div
  - name: Resizable.Handle
    props: ResizableHandleProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 两个可拖拽调整尺寸的面板，使用明确单位。
  - id: nested
    title: 嵌套分栏
    description: 在分栏中再嵌套分栏，展示复杂桌面布局。
  - id: vertical
    title: 垂直分栏
    description: 上下两个面板，手柄方向与键盘操作一致。
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 调整聚焦手柄对应的面板尺寸。
    - keys: Home / End
      descriptionZh: 把面板尺寸移到最小或最大。
  notes:
    - 调整手柄使用 separator 语义并暴露 aria-valuenow/min/max；键盘必须可调整。
theming:
  classes:
    - .x-resizable-handle
    - .x-resizable-panel
    - .x-resizable-root
  dataAttributes:
    - data-disabled
    - data-orientation
  cssVariables:
    - --resizable-handle-active-bg
    - --resizable-handle-bg
related:
  - toolbar
  - panel
contentLocale: zh-CN
whenToUse:
  - 需要用户调整分栏尺寸、并记住或上报布局时使用。
  - 需要百分比、像素或 rem 明确尺寸的面板布局时使用。
  - 需要嵌套分栏或可折叠面板时使用。
notes:
  - 尺寸必须带明确单位（%、px、rem）；无单位数字不会被猜测。
  - 布局持久化属于应用；XUI 不保存布局。
  - 键盘用户必须能用方向键调整手柄；Home/End 移到极限。
  - 静止手柄是 1px 低噪声分隔线；可操作命中区约 9px，不靠粗圆柱或永久高亮表达可拖动。
  - 相邻 Panel 共用一条接缝；不要为每一个 Pane 再包一层厚重卡片。
  - 不要用 Resizable 做普通栅格；固定布局交给 Tailwind。
keywords:
  - 可调整布局
  - 分栏
  - 拖拽
propsZh:
  initialLayout: 非受控分栏布局的初始面板尺寸。
  initialSize: 面板的初始尺寸。
  onLayoutChange: 面板调整尺寸过程中持续调用。
  onLayoutCommit: 一次调整尺寸交互结束时调用一次。
---

## Overview

Resizable 提供可拖拽调整尺寸的分栏布局，尺寸必须带明确单位（`%`、`px` 或 `rem`）。静止时只有 1px 分隔线，指针命中区扩展到约 9px；支持横向、纵向与嵌套分栏，布局持久化属于应用。

## Usage

需要用户调整面板尺寸时使用；固定布局交给 Tailwind。

```tsx
import { Resizable } from '@xunserver/xui'

<Resizable.Root>
  <Resizable.Panel id="left" initialSize="40%">Left</Resizable.Panel>
  <Resizable.Handle aria-label="Resize panels" />
  <Resizable.Panel id="right">Right</Resizable.Panel>
</Resizable.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/resizable` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
