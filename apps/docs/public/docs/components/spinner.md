---
name: Spinner
nameZh: 加载指示器
slug: spinner
category: feedback
package: "@xui/react"
importPath: "@xui/react/spinner"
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
propDefaults:
  size: md
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 加载指示器本身不进入 Tab 顺序。
  notes:
    - Spinner 通过 label 播报状态；不要让它成为唯一且无文本的加载信号。
theming:
  classes:
    - .xui-spinner
    - .xui-spinner-indicator
  dataAttributes:
    - data-size
  cssVariables:
    - --spinner-fg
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
  - spinner
  - loading
  - busy
propsZh:
  label: 加载指示器的可访问名称，说明正在加载什么。
---

## Overview

Spinner 是紧凑的加载指示器，通过 `label` 播报正在加载什么。它不可聚焦，也不表达具体进度。

## Usage

无法预知进度时使用；已知完成比例时用 Progress。

```tsx
import { Spinner } from '@xui/react'

<Spinner label="Loading positions" />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/spinner` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Spinner`

属性类型：`SpinnerProps`。渲染为 `<span>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `size` | 控件尺寸。 | `'sm' \| 'md' \| 'lg'` | `md` |
| `label` | 加载指示器的可访问名称，说明正在加载什么。 | `string` | — |

同时接受原生 `<span>` 属性：`id`、`className`、`style`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **不可聚焦**：加载指示器本身不进入 Tab 顺序。

**语义说明**

- Spinner 通过 label 播报状态；不要让它成为唯一且无文本的加载信号。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-spinner`
- `.xui-spinner-indicator`

**数据属性**

- `data-size`

**CSS 变量**

- `--spinner-fg`

## Examples

### 基础用法

展示一个带可访问标签的紧凑加载指示器。

已发布源码：[`docs/examples/spinner/basic.tsx`](../examples/spinner/basic.tsx)。

```tsx
import { Spinner } from '@xui/react'

export default function SpinnerBasic() {
  return (
    <div data-testid="example-spinner-basic">
      <Spinner label="Loading positions" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
