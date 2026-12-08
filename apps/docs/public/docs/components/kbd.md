---
name: "Kbd"
nameZh: "键盘按键"
slug: "kbd"
category: "display"
package: "@xui/react"
importPath: "@xui/react/kbd"
stability: "stable"
since: "1.0.0-rc.0"
summary: "使用等宽字体呈现的键盘按键标签。"
parts:
  - name: "Kbd"
    props: "KbdProps"
    element: "kbd"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Kbd is not focusable."
  notes:
    - "Kbd is explanatory text, not a shortcut handler."
theming:
  classes:
    - ".xui-kbd"
  dataAttributes: []
  cssVariables:
    - "--kbd-bg"
    - "--kbd-border"
related:
  - "badge"
  - "avatar"
  - "card"
  - "separator"
---

## Overview

Kbd renders a key or shortcut label. It does not register keyboard handlers.

## Usage

```tsx
import { Kbd } from '@xui/react'

<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/kbd`. Only components that own browser state need a client boundary.

## Props

### `Kbd`

属性类型：`KbdProps`。渲染为 `<kbd>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<kbd>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Kbd is not focusable.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-kbd`

**数据属性**

_None._

**CSS 变量**

- `--kbd-bg`
- `--kbd-border`

## Examples

### basic

已发布源码：[`docs/examples/kbd/basic.tsx`](../examples/kbd/basic.tsx)。

```tsx
import { Kbd } from '@xui/react'

export default function KbdBasic() {
  return (
    <div data-testid="example-kbd-basic">
      <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [徽标](./badge.md) — 紧凑的状态标签，支持五种语气。
- [卡片](./card.md) — 由页眉、标题、描述、内容和页脚组成的表面容器。
- [分割线](./separator.md) — 水平或垂直分隔线，可选择装饰性语义。
