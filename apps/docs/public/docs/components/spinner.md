---
name: "Spinner"
nameZh: "加载指示器"
slug: "spinner"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/spinner"
stability: "stable"
since: "1.0.0-rc.0"
summary: "带可访问标签的紧凑加载指示器。"
parts:
  - name: "Spinner"
    props: "SpinnerProps"
    element: "span"
examples:
  - id: "basic"
propDefaults: 
  size: "md"
a11y:
  keyboard:
    - "Spinner is not focusable."
  notes:
    - "Spinner announces a status through its label."
theming:
  classes:
    - ".xui-spinner"
    - ".xui-spinner-indicator"
  dataAttributes:
    - "data-size"
  cssVariables:
    - "--spinner-fg"
related:
  - "alert"
  - "toast"
  - "progress"
  - "skeleton"
---

## Overview

Spinner marks a short wait. It is decorative motion plus a status label, not a progress value.

## Usage

```tsx
import { Spinner } from '@xui/react'

<Spinner label="Loading positions" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/spinner`. Only components that own browser state need a client boundary.

## Props

### `Spinner`

属性类型：`SpinnerProps`。渲染为 `<span>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `size` | 控件尺寸。 | `'sm' \| 'md' \| 'lg'` | `md` |
| `label` | 可见的标签文本。 | `string` | — |

同时接受原生 `<span>` 属性：`id`、`className`、`style`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Spinner is not focusable.**：待补充。

**语义说明**

- 待补充。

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

### basic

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
