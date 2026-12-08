---
name: "Skeleton"
nameZh: "骨架屏"
slug: "skeleton"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/skeleton"
stability: "stable"
since: "1.0.0-rc.0"
summary: "内容加载期间的占位形状。"
parts:
  - name: "Skeleton"
    props: "SkeletonProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  shape: "text"
a11y:
  keyboard:
    - "Skeleton is hidden from assistive technology."
  notes:
    - "Skeletons are aria-hidden; announce loading with a separate status."
theming:
  classes:
    - ".xui-skeleton"
  dataAttributes:
    - "data-shape"
  cssVariables:
    - "--skeleton-bg"
related:
  - "alert"
  - "toast"
  - "progress"
  - "spinner"
---

## Overview

Skeleton reserves space while content loads. It is always hidden from assistive technology.

## Usage

```tsx
import { Skeleton } from '@xui/react'

<Skeleton shape="rect" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/skeleton`. Only components that own browser state need a client boundary.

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

- **Skeleton is hidden from assistive technology.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-skeleton`

**数据属性**

- `data-shape`

**CSS 变量**

- `--skeleton-bg`

## Examples

### basic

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
