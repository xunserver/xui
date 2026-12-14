---
name: Panel
nameZh: 面板
slug: panel
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/panel"
stability: stable
since: 1.0.0-rc.0
summary: 带可选页眉和可滚动主体的高密度表面容器。
parts:
  - name: Panel.Root
    props: PanelRootProps
    element: div
  - name: Panel.Header
    props: PanelHeaderProps
    element: div
  - name: Panel.Body
    props: PanelBodyProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 480×360 面板，Header 含标题、Badge 与右侧操作，Body 为列表。
  - id: scrolling
    title: Body 独立滚动
    description: 50 行内容在 Body 内滚动，Header 保持可见。
  - id: no-header
    title: 仅正文
    description: 没有 Header 时不产生多余高度或双层内边距。
  - id: header-actions
    title: Header 操作
    description: 5 个 Header 操作在窄容器内保持可达，并与标题共享基线。
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 焦点按正常顺序进入面板内容。
  notes:
    - 面板页眉应使用合适的标题层级；滚动区域要能被键盘访问。
theming:
  classes:
    - .x-panel
    - .x-panel-body
    - .x-panel-header
  dataAttributes: []
  cssVariables:
    - --panel-bg
    - --panel-border
    - --panel-header-bg
related:
  - toolbar
  - resizable
contentLocale: zh-CN
whenToUse:
  - 需要在桌面布局中放置带页眉的高密度表面时使用。
  - 需要主体区域独立滚动、页眉保持可见时使用。
  - 需要把复杂内容分块、但不使用模态时使用。
notes:
  - Panel.Body 自己拥有滚动区域；不要再套一层滚动容器。
  - Panel 是常驻布局容器；需要滑入/滑出时用 Drawer。
  - 页眉中的操作应有清晰层级，避免和主体内容争夺注意力。
  - 需要可调整分栏时用 Resizable 组合 Panel。
keywords:
  - 面板
  - 容器
  - 滚动
---

## Overview

Panel 是桌面布局中的高密度表面，可带页眉，主体区域独立滚动。它是常驻容器，不是模态。

Panel、Header 与 Body 使用连续的 `--x-surface`，不叠加 Card 式外边框和重阴影。Header 使用 `--x-chrome-row-height`（36/40/44px）和 `--x-panel-header-padding-inline`；Body 与 Header 共享左对齐轴，并在 CSS 中拥有 `overflow: auto; min-height: 0` 的滚动区域，不写内联 overflow。

## Usage

需要把复杂内容分块并让主体滚动时使用；需要滑入面板时用 Drawer。

```tsx
import { Panel } from '@xunserver/xui'

<Panel.Root>
  <Panel.Header>Positions</Panel.Header>
  <Panel.Body>Rows</Panel.Body>
</Panel.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/panel` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
