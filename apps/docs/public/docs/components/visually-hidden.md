---
name: "VisuallyHidden"
nameZh: "视觉隐藏"
slug: "visually-hidden"
category: "utility"
package: "@xui/react"
importPath: "@xui/react/visually-hidden"
stability: "stable"
since: "1.0.0-rc.0"
summary: "在视觉上隐藏内容，同时保持辅助技术可访问。"
parts:
  - name: "VisuallyHidden"
    props: "VisuallyHiddenProps"
    element: "span"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Visually hidden content is not focusable unless it contains focusable elements."
  notes:
    - "Use it for screen-reader-only labels; never use it to hide content from everyone."
theming:
  classes:
    - ".xui-visually-hidden"
  dataAttributes: []
  cssVariables: []
related: []
---

## Overview

VisuallyHidden removes content from the visual layout without removing it from the accessibility tree.

## Usage

```tsx
import { VisuallyHidden } from '@xui/react'

<VisuallyHidden>Open settings</VisuallyHidden>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/visually-hidden`. Only components that own browser state need a client boundary.

## Props

### `VisuallyHidden`

属性类型：`VisuallyHiddenProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Visually hidden content is not focusable unless it contains focusable elements.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-visually-hidden`

**数据属性**

_None._

**CSS 变量**

_None._

## Examples

### basic

已发布源码：[`docs/examples/visually-hidden/basic.tsx`](../examples/visually-hidden/basic.tsx)。

```tsx
import { VisuallyHidden } from '@xui/react'

export default function VisuallyHiddenBasic() {
  return (
    <div data-testid="example-visually-hidden-basic">
      <button type="button" className="xui-icon-button">
        <span aria-hidden="true">⚙</span>
        <VisuallyHidden>Open settings</VisuallyHidden>
      </button>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

_无。_
