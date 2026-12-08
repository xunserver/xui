---
name: VisuallyHidden
nameZh: 视觉隐藏
slug: visually-hidden
category: utility
package: "@xui/react"
importPath: "@xui/react/visually-hidden"
stability: stable
since: 1.0.0-rc.0
summary: 在视觉上隐藏内容，同时保持辅助技术可访问。
parts:
  - name: VisuallyHidden
    props: VisuallyHiddenProps
    element: span
examples:
  - id: basic
    title: 基础用法
    description: 提供只对辅助技术可见的文本。
propDefaults: {}
a11y:
  keyboard:
    - keys: 不改变顺序
      descriptionZh: 隐藏内容中的可聚焦元素仍进入 Tab 顺序。
  notes:
    - 只对辅助技术隐藏；可聚焦子元素仍会进入焦点顺序。
theming:
  classes:
    - .xui-visually-hidden
  dataAttributes: []
  cssVariables: []
related: []
contentLocale: zh-CN
whenToUse:
  - 需要给图标按钮、输入框或区域提供只对读屏器可见的名称时使用。
  - 需要补充上下文、但不想在视觉上重复文案时使用。
  - 需要跳过链接或状态文本只对辅助技术可见时使用。
notes:
  - 不要用它隐藏所有人都不该看到的内容；那应该直接不渲染。
  - VisuallyHidden 内部的链接和按钮仍然可聚焦；隐藏内容时要注意焦点顺序。
  - 需要视觉隐藏但保留布局空间时，使用不同的工具类，不要用 VisuallyHidden。
  - 不要把关键说明只放在 VisuallyHidden 中；视觉用户也需要理解界面。
keywords:
  - 视觉隐藏
  - 读屏器
  - sr only
  - visually hidden
  - accessible name
---

## Overview

VisuallyHidden 只在视觉上隐藏内容，仍保留给辅助技术。它常用于图标按钮名称、跳过链接或补充上下文。

## Usage

需要只对读屏器可见的文本时使用；不要用它隐藏所有人都不该看到的内容。

```tsx
import { VisuallyHidden } from '@xui/react'

<VisuallyHidden>Open settings</VisuallyHidden>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/visually-hidden` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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

- **不改变顺序**：隐藏内容中的可聚焦元素仍进入 Tab 顺序。

**语义说明**

- 只对辅助技术隐藏；可聚焦子元素仍会进入焦点顺序。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-visually-hidden`

**数据属性**

_None._

**CSS 变量**

_None._

## Examples

### 基础用法

提供只对辅助技术可见的文本。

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
