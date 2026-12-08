---
name: "DescriptionList"
nameZh: "描述列表"
slug: "description-list"
category: "display"
package: "@xui/react"
importPath: "@xui/react/description-list"
stability: "stable"
since: "1.0.0-rc.0"
summary: "语义化的术语与描述配对列表。"
parts:
  - name: "DescriptionList.Root"
    props: "DescriptionListRootProps"
    element: "dl"
  - name: "DescriptionList.Term"
    props: "DescriptionListTermProps"
    element: "dt"
  - name: "DescriptionList.Description"
    props: "DescriptionListDescriptionProps"
    element: "dd"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "DescriptionList is not focusable."
  notes:
    - "Use it for read-only key/value summaries, not form inputs."
theming:
  classes:
    - ".xui-description-list"
    - ".xui-description-list-description"
    - ".xui-description-list-term"
  dataAttributes: []
  cssVariables:
    - "--description-list-term-fg"
related:
  - "badge"
  - "avatar"
  - "card"
  - "kbd"
---

## Overview

DescriptionList groups terms and their descriptions as a native `<dl>`.

## Usage

```tsx
import { DescriptionList } from '@xui/react'

<DescriptionList.Root>
  <DescriptionList.Term>Symbol</DescriptionList.Term>
  <DescriptionList.Description>AAPL</DescriptionList.Description>
</DescriptionList.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/description-list`. Only components that own browser state need a client boundary.

## Props

### `DescriptionList.Root`

属性类型：`DescriptionListRootProps`。渲染为 `<dl>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<dl>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `DescriptionList.Term`

属性类型：`DescriptionListTermProps`。渲染为 `<dt>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<dt>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `DescriptionList.Description`

属性类型：`DescriptionListDescriptionProps`。渲染为 `<dd>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<dd>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **DescriptionList is not focusable.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-description-list`
- `.xui-description-list-description`
- `.xui-description-list-term`

**数据属性**

_None._

**CSS 变量**

- `--description-list-term-fg`

## Examples

### basic

已发布源码：[`docs/examples/description-list/basic.tsx`](../examples/description-list/basic.tsx)。

```tsx
import { DescriptionList } from '@xui/react'

export default function DescriptionListBasic() {
  return (
    <div data-testid="example-description-list-basic">
      <DescriptionList.Root>
        <DescriptionList.Term>Symbol</DescriptionList.Term>
        <DescriptionList.Description>AAPL</DescriptionList.Description>
        <DescriptionList.Term>Quantity</DescriptionList.Term>
        <DescriptionList.Description>10</DescriptionList.Description>
      </DescriptionList.Root>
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
