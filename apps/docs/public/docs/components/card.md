---
name: "Card"
nameZh: "卡片"
slug: "card"
category: "display"
package: "@xui/react"
importPath: "@xui/react/card"
stability: "stable"
since: "1.0.0-rc.0"
summary: "由页眉、标题、描述、内容和页脚组成的表面容器。"
parts:
  - name: "Card.Root"
    props: "CardRootProps"
    element: "div"
  - name: "Card.Header"
    props: "CardHeaderProps"
    element: "div"
  - name: "Card.Title"
    props: "CardTitleProps"
    element: "h3"
  - name: "Card.Description"
    props: "CardDescriptionProps"
    element: "p"
  - name: "Card.Content"
    props: "CardContentProps"
    element: "div"
  - name: "Card.Footer"
    props: "CardFooterProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Card is a container; focus behavior comes from its contents."
  notes:
    - "Card is a surface primitive, not a clickable component."
theming:
  classes:
    - ".xui-card"
    - ".xui-card-content"
    - ".xui-card-description"
    - ".xui-card-footer"
    - ".xui-card-header"
    - ".xui-card-title"
  dataAttributes: []
  cssVariables:
    - "--card-bg"
    - "--card-border"
related:
  - "badge"
  - "avatar"
  - "kbd"
  - "separator"
---

## Overview

Card groups related content on a raised surface. Headings and structure come from the composed parts.

## Usage

```tsx
import { Card } from '@xui/react'

<Card.Root>
  <Card.Header><Card.Title>Account</Card.Title></Card.Header>
  <Card.Content>Balance</Card.Content>
</Card.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/card`. Only components that own browser state need a client boundary.

## Props

### `Card.Root`

属性类型：`CardRootProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

### `Card.Header`

属性类型：`CardHeaderProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

### `Card.Title`

属性类型：`CardTitleProps`。渲染为 `<h3>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h3>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Card.Description`

属性类型：`CardDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Card.Content`

属性类型：`CardContentProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

### `Card.Footer`

属性类型：`CardFooterProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Card is a container; focus behavior comes from its contents.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-card`
- `.xui-card-content`
- `.xui-card-description`
- `.xui-card-footer`
- `.xui-card-header`
- `.xui-card-title`

**数据属性**

_None._

**CSS 变量**

- `--card-bg`
- `--card-border`

## Examples

### basic

已发布源码：[`docs/examples/card/basic.tsx`](../examples/card/basic.tsx)。

```tsx
import { Badge, Card } from '@xui/react'

export default function CardBasic() {
  return (
    <div data-testid="example-card-basic">
      <Card.Root>
        <Card.Header>
          <Card.Title>Account summary</Card.Title>
          <Card.Description>Today</Card.Description>
        </Card.Header>
        <Card.Content>Balance and exposure.</Card.Content>
        <Card.Footer>
          <Badge tone="success">Healthy</Badge>
        </Card.Footer>
      </Card.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [徽标](./badge.md) — 紧凑的状态标签，支持五种语气。
- [键盘按键](./kbd.md) — 使用等宽字体呈现的键盘按键标签。
- [分割线](./separator.md) — 水平或垂直分隔线，可选择装饰性语义。
