---
name: "Separator"
nameZh: "分割线"
slug: "separator"
category: "display"
package: "@xui/react"
importPath: "@xui/react/separator"
stability: "stable"
since: "1.0.0-rc.0"
summary: "水平或垂直分隔线，可选择装饰性语义。"
parts:
  - name: "Separator"
    props: "SeparatorProps"
    element: "hr"
examples:
  - id: "basic"
propDefaults: 
  orientation: "horizontal"
  decorative: "false"
a11y:
  keyboard:
    - "Separator is not focusable."
  notes:
    - "Set decorative when the rule carries no semantic separation."
theming:
  classes:
    - ".xui-separator"
    - ".xui-separator-horizontal"
    - ".xui-separator-vertical"
  dataAttributes:
    - "data-orientation"
  cssVariables:
    - "--separator-color"
related:
  - "badge"
  - "avatar"
  - "card"
  - "kbd"
---

## Overview

Separator divides content. Non-decorative separators expose a separator role.

## Usage

```tsx
import { Separator } from '@xui/react'

<Separator />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/separator`. Only components that own browser state need a client boundary.

## Props

### `Separator`

属性类型：`SeparatorProps`。渲染为 `<hr>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | `horizontal` |
| `decorative` | 为 true 时从辅助技术中隐藏该分割线。 | `boolean` | `false` |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Separator is not focusable.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-separator`
- `.xui-separator-horizontal`
- `.xui-separator-vertical`

**数据属性**

- `data-orientation`

**CSS 变量**

- `--separator-color`

## Examples

### basic

已发布源码：[`docs/examples/separator/basic.tsx`](../examples/separator/basic.tsx)。

```tsx
import { Separator } from '@xui/react'

export default function SeparatorBasic() {
  return (
    <div data-testid="example-separator-basic" style={{ display: 'flex', gap: 12 }}>
      <span>Left</span>
      <Separator orientation="vertical" />
      <span>Right</span>
      <Separator />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [徽标](./badge.md) — 紧凑的状态标签，支持五种语气。
- [卡片](./card.md) — 由页眉、标题、描述、内容和页脚组成的表面容器。
- [键盘按键](./kbd.md) — 使用等宽字体呈现的键盘按键标签。
