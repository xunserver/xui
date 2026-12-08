---
name: "Badge"
nameZh: "徽标"
slug: "badge"
category: "display"
package: "@xui/react"
importPath: "@xui/react/badge"
stability: "stable"
since: "1.0.0-rc.0"
summary: "紧凑的状态标签，支持五种语气。"
parts:
  - name: "Badge"
    props: "BadgeProps"
    element: "span"
examples:
  - id: "basic"
propDefaults: 
  tone: "neutral"
a11y:
  keyboard:
    - "Badge is not focusable."
  notes:
    - "Badge is static text and does not imply interactivity."
theming:
  classes:
    - ".xui-badge"
  dataAttributes:
    - "data-tone"
  cssVariables:
    - "--badge-bg"
    - "--badge-border"
    - "--badge-fg"
related:
  - "avatar"
  - "card"
  - "kbd"
  - "separator"
---

## Overview

Badge labels a short status or category. Tones are neutral, primary, success, warning, and danger.

## Usage

```tsx
import { Badge } from '@xui/react'

<Badge tone="success">Filled</Badge>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/badge`. Only components that own browser state need a client boundary.

## Props

### `Badge`

属性类型：`BadgeProps`。渲染为 `<span>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `tone` | 语义色彩语气。 | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `neutral` |

同时接受原生 `<span>` 属性：`id`、`className`、`style`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Badge is not focusable.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-badge`

**数据属性**

- `data-tone`

**CSS 变量**

- `--badge-bg`
- `--badge-border`
- `--badge-fg`

## Examples

### basic

已发布源码：[`docs/examples/badge/basic.tsx`](../examples/badge/basic.tsx)。

```tsx
import { Badge } from '@xui/react'

export default function BadgeBasic() {
  return (
    <div data-testid="example-badge-basic">
      <Badge tone="neutral">Neutral</Badge> <Badge tone="primary">Primary</Badge>{' '}
      <Badge tone="success">Filled</Badge> <Badge tone="warning">Partial</Badge>{' '}
      <Badge tone="danger">Rejected</Badge>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [卡片](./card.md) — 由页眉、标题、描述、内容和页脚组成的表面容器。
- [键盘按键](./kbd.md) — 使用等宽字体呈现的键盘按键标签。
- [分割线](./separator.md) — 水平或垂直分隔线，可选择装饰性语义。
