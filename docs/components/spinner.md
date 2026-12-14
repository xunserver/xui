---
name: Spinner
nameZh: 加载指示器
slug: spinner
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/spinner"
stability: stable
since: 1.0.0-rc.0
summary: 带可访问标签的紧凑加载指示器。
parts:
  - name: Spinner
    props: SpinnerProps
    element: span
examples:
  - id: basic
    title: 基础用法
    description: 展示一个带可访问标签的紧凑加载指示器。
  - id: sizes
    title: 三种尺寸
    description: 并排展示 sm、md、lg 尺寸，并配合同一行加载文字。
  - id: scenes
    title: 加载场景
    description: 独立面板、行内文字和按钮加载三种场景，按钮尺寸保持稳定。
propDefaults:
  size: md
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 加载指示器本身不进入 Tab 顺序。
  notes:
    - Spinner 通过 label 播报状态；不要让它成为唯一且无文本的加载信号。
theming:
  classes:
    - .x-spinner
    - .x-spinner-indicator
  dataAttributes:
    - data-size
  cssVariables:
    - --spinner-fg
    - --spinner-track
related:
  - alert
  - toast
  - progress
  - skeleton
contentLocale: zh-CN
whenToUse:
  - 需要表达“正在加载”但没有具体进度时使用。
  - 需要紧凑的加载指示器、并带可访问标签时使用。
  - 需要与 Skeleton 区分：Spinner 表达活动，Skeleton 表达结构。
notes:
  - Spinner 不可聚焦；不要把它当作按钮或可取消操作。
  - 必须提供 label，让读屏器知道正在加载什么。
  - 已知进度时用 Progress，而不是无限旋转的 Spinner。
  - 避免同时出现多个 Spinner；优先表达一个整体加载状态。
keywords:
  - 加载指示器
  - 加载
propsZh:
  label: 加载指示器的可访问名称，说明正在加载什么。
---

## Overview

Spinner 是紧凑的加载指示器，通过 `label` 播报正在加载什么。它不可聚焦，也不表达具体进度。

## Usage

无法预知进度时使用；已知完成比例时用 Progress。

```tsx
import { Spinner } from '@xunserver/xui'

<Spinner label="Loading positions" />
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/spinner` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
