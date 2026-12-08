---
name: Skeleton
nameZh: 骨架屏
slug: skeleton
category: feedback
package: "@xui/react"
importPath: "@xui/react/skeleton"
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
propDefaults:
  shape: text
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 骨架屏从辅助技术中隐藏。
  notes:
    - Skeleton 本身 aria-hidden；加载状态需要单独的文本或 Spinner 播报。
theming:
  classes:
    - .xui-skeleton
  dataAttributes:
    - data-shape
  cssVariables:
    - --skeleton-bg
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
  - skeleton
  - loading
  - placeholder
---

## Overview

Skeleton 在内容加载期间提供占位形状，帮助保持布局稳定。它对辅助技术隐藏，加载状态需要另外播报。

## Usage

加载结构已知、希望减少布局跳动时使用；短暂加载不要显示 Skeleton。

```tsx
import { Skeleton } from '@xui/react'

<Skeleton shape="rect" />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/skeleton` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Skeleton`

属性类型：`SkeletonProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `shape` | 元素的视觉形状。 | `'text' \| 'rect' \| 'circle'` | `text` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **不可聚焦**：骨架屏从辅助技术中隐藏。

**语义说明**

- Skeleton 本身 aria-hidden；加载状态需要单独的文本或 Spinner 播报。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-skeleton`

**数据属性**

- `data-shape`

**CSS 变量**

- `--skeleton-bg`

## Examples

### 基础用法

在内容加载期间展示占位形状，保持布局稳定。

已发布源码：[`docs/examples/skeleton/basic.tsx`](../examples/skeleton/basic.tsx)。

```tsx
import { Skeleton } from '@xui/react'

export default function SkeletonBasic() {
  return (
    <div data-testid="example-skeleton-basic">
      <Skeleton shape="text" />
      <Skeleton shape="rect" />
      <Skeleton shape="circle" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
