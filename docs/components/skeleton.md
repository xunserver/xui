---
name: Skeleton
nameZh: 骨架屏
slug: skeleton
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/skeleton"
stability: stable
since: 1.0.0-rc.0
summary: 内容加载期间的占位形状。
parts:
  - name: Skeleton
    props: SkeletonProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在内容加载期间展示占位形状，保持布局稳定。
  - id: card
    title: 加载卡片
    description: 组合圆形、文本和矩形骨架，模拟一条正在加载的头寸。
  - id: list
    title: 列表占位
    description: 五行头像、主次文字与右侧数值占位，和真实行高一致。
propDefaults:
  shape: text
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 骨架屏从辅助技术中隐藏。
  notes:
    - Skeleton 本身 aria-hidden；加载状态需要单独的文本或 Spinner 播报。
theming:
  classes:
    - .x-skeleton
  dataAttributes:
    - data-shape
  cssVariables:
    - --skeleton-bg
    - --skeleton-highlight
related:
  - alert
  - toast
  - progress
  - spinner
contentLocale: zh-CN
whenToUse:
  - 内容正在加载、需要保持布局稳定时使用。
  - 需要占位形状接近最终内容、减少跳动时使用。
  - 需要与 Spinner 区分：Skeleton 表达结构，Spinner 表达活动。
notes:
  - Skeleton 对辅助技术隐藏；加载状态必须另外用文本或 Spinner 播报。
  - 占位形状应与真实内容大致一致，不要制造错误预期。
  - 加载完成后及时移除 Skeleton，避免与真实内容重叠。
  - 短于一帧的加载不要显示 Skeleton，避免闪烁。
keywords:
  - 骨架屏
  - 加载占位
---

## Overview

Skeleton 在内容加载期间提供占位形状，帮助保持布局稳定。它对辅助技术隐藏，加载状态需要另外播报。

## Usage

加载结构已知、希望减少布局跳动时使用；短暂加载不要显示 Skeleton。

```tsx
import { Skeleton } from '@xunserver/xui'

<Skeleton shape="rect" />
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/skeleton` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
