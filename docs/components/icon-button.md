---
name: IconButton
nameZh: 图标按钮
slug: icon-button
category: actions
package: "@xui/react"
importPath: "@xui/react/icon-button"
stability: stable
since: 1.0.0-rc.0
summary: 方形操作控件，必须提供可访问名称。
parts:
  - name: IconButton
    props: IconButtonProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 只放图标，并通过 label 提供可访问名称。
  - id: states
    title: 禁用与加载
    description: 展示禁用和加载状态，点击区尺寸保持不变。
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 激活图标按钮。
  notes:
    - label 提供可访问名称，图标本身不应作为唯一信息来源。
theming:
  classes:
    - .xui-icon-button
  dataAttributes:
    - data-disabled
    - data-loading
    - data-size
    - data-variant
  cssVariables:
    - --icon-button-bg
    - --icon-button-border
    - --icon-button-fg
related:
  - button
  - button-group
  - toggle
  - toggle-group
contentLocale: zh-CN
whenToUse:
  - 空间紧张、动作含义可由通用图标清楚表达时使用，例如关闭、更多、上一页。
  - 工具栏或表格行内需要方形点击区时使用。
  - 需要与 Button 共享变体和尺寸体系、但只放图标时使用。
notes:
  - 必须通过 label 或 aria-label 提供可访问名称；没有名称的图标按钮对屏幕阅读器不可用。
  - 首次出现或含义不直观的图标应配合 Tooltip，而不是只靠图形猜测。
  - 需要文字与图标并排时用 Button；需要保持按下状态时用 Toggle 或 ToggleGroup。
  - 不要把 IconButton 当作纯装饰元素；它始终是可聚焦、可激活的控件。
keywords:
  - 图标按钮
  - 图标
  - 关闭
  - 更多
  - icon
  - square
  - toolbar
propsZh:
  label: 必需的可访问名称，供屏幕阅读器读出图标按钮的用途。
  variant: 视觉层级，与 Button 的变体含义一致。
  size: 方形点击区尺寸，与 Button 的尺寸档位一致。
  loading: 显示加载状态并阻止重复激活。
---

## Overview

IconButton 是只放一个图标的紧凑按钮。必需的 `label` 属性为它提供可访问名称；没有名称的图标按钮不可用。

## Usage

图标按钮必须提供 `label`。下面是最小用法：

```tsx
import { IconButton } from '@xui/react'

<IconButton label="Close panel">×</IconButton>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/icon-button` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
