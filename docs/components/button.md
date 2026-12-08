---
name: Button
nameZh: 按钮
slug: button
category: actions
package: "@xui/react"
importPath: "@xui/react/button"
stability: stable
since: 1.0.0-rc.0
summary: 主要操作控件，提供五种变体和四种尺寸。
parts:
  - name: Button
    props: ButtonProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 最简的主操作按钮，使用默认的 secondary 变体。
  - id: variants
    title: 五种变体
    description: 用不同变体表达操作层级；primary 只留给当前区域最重要的动作。
  - id: states
    title: 禁用与加载
    description: 展示禁用和加载状态；加载时保留宽度并阻止重复提交。
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 触发按钮的默认操作。
  notes:
    - 加载状态会设置 aria-busy 并阻止激活。
    - 只有图标的按钮必须提供可访问名称。
theming:
  classes:
    - .xui-button
  dataAttributes:
    - data-disabled
    - data-loading
    - data-size
    - data-variant
  cssVariables:
    - --button-bg
    - --button-border
    - --button-fg
related:
  - icon-button
  - button-group
  - toggle
  - toggle-group
contentLocale: zh-CN
whenToUse:
  - 提交表单、确认操作或触发即时动作时使用；一个区域通常只放一个主要按钮。
  - 需要在 primary、secondary、outline、ghost、danger 之间表达操作层级时使用。
  - 需要 xs、sm、md、lg 四档尺寸匹配工具栏、表单或面板密度时使用。
  - 操作需要加载反馈时使用 loading，而不是禁用后另加说明文案。
notes:
  - 只有图标的按钮请用 IconButton，它强制提供可访问名称并保持方形点击区。
  - 多个相关操作需要贴合排列时用 ButtonGroup；需要保持按下状态时用 Toggle。
  - danger 只用于删除、清空等破坏性操作，不要用它表达普通强调。
  - 不要用 Button 模拟链接；需要导航时使用链接元素或通过 render 组合路由组件。
  - 同一视觉层级不要堆叠多个 primary，否则用户无法判断主操作。
keywords:
  - 按钮
  - 主按钮
  - 操作
  - submit
  - action
  - primary
  - danger
  - loading
propsZh:
  variant: 视觉层级。primary 表示当前区域的主操作，danger 只用于破坏性动作。
  size: 控件高度与内边距档位，用于匹配工具栏、表单或面板密度。
  loading: 显示加载状态并阻止重复激活；按钮宽度保持不变。
  render: 用指定元素替代默认的 button，例如组合路由链接。
---

## Overview

Button 是标准操作控件。它默认渲染原生 `button`，需要与路由链接等元素组合时通过 `render` 替换。

## Usage

最常见的用法是放置一个主操作按钮。默认变体是 secondary，需要强调时显式使用 primary。

```tsx
import { Button } from '@xui/react'

<Button variant="primary">Save changes</Button>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/button` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
