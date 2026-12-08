---
name: "Progress"
nameZh: "进度条"
slug: "progress"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/progress"
stability: "stable"
since: "1.0.0-rc.0"
summary: "确定或不确定的进度指示器。"
parts:
  - name: "Progress"
    props: "ProgressProps"
    element: "progress"
examples:
  - id: "basic"
propDefaults: 
  max: "100"
a11y:
  keyboard:
    - "Progress is not focusable."
  notes:
    - "Omit value for indeterminate progress; provide label for its accessible name."
theming:
  classes:
    - ".xui-progress"
  dataAttributes:
    - "data-state"
  cssVariables:
    - "--progress-bar"
    - "--progress-track"
related:
  - "alert"
  - "toast"
  - "spinner"
  - "skeleton"
---

## Overview

Progress reports task completion. Omit `value` when the duration is unknown.

## Usage

```tsx
import { Progress } from '@xui/react'

<Progress value={60} max={100} label="Upload" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/progress`. Only components that own browser state need a client boundary.

## Props

### `Progress`

属性类型：`ProgressProps`。渲染为 `<progress>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `number` | — |
| `max` | 可选的最大值。 | `number` | `100` |
| `label` | 可见的标签文本。 | `string` | — |

同时接受原生 `<progress>` 属性：`value`、`max`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Progress is not focusable.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-progress`

**数据属性**

- `data-state`

**CSS 变量**

- `--progress-bar`
- `--progress-track`

## Examples

### basic

已发布源码：[`docs/examples/progress/basic.tsx`](../examples/progress/basic.tsx)。

```tsx
import { Progress } from '@xui/react'

export default function ProgressBasic() {
  return (
    <div data-testid="example-progress-basic">
      <Progress value={60} max={100} label="Upload progress" />
      <Progress label="Indeterminate progress" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
