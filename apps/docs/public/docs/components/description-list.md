---
name: DescriptionList
nameZh: 描述列表
slug: description-list
category: display
package: "@xui/react"
importPath: "@xui/react/description-list"
stability: stable
since: 1.0.0-rc.0
summary: 语义化的术语与描述配对列表。
parts:
  - name: DescriptionList.Root
    props: DescriptionListRootProps
    element: dl
  - name: DescriptionList.Term
    props: DescriptionListTermProps
    element: dt
  - name: DescriptionList.Description
    props: DescriptionListDescriptionProps
    element: dd
examples:
  - id: basic
    title: 基础用法
    description: 展示一组术语与描述配对的只读信息。
propDefaults: {}
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 描述列表本身不进入 Tab 顺序。
  notes:
    - 使用原生 dl/dt/dd 结构，让读屏器正确关联术语与描述。
theming:
  classes:
    - .xui-description-list
    - .xui-description-list-description
    - .xui-description-list-term
  dataAttributes: []
  cssVariables:
    - --description-list-term-fg
related:
  - badge
  - avatar
  - card
  - kbd
contentLocale: zh-CN
whenToUse:
  - 需要展示只读的术语与值配对（如订单摘要、账户信息）时使用。
  - 需要语义化的 dl/dt/dd 结构而不是表格时使用。
  - 需要在详情面板或卡片中排列多组键值时使用。
notes:
  - DescriptionList 是只读展示，不承载输入或编辑。
  - 需要可排序、可比较的多列数据时用 Table；需要批量数据时用 DataGrid。
  - 术语与描述必须一一对应，不要用空 dd 占位。
  - 布局由外部容器控制；不要把 DescriptionList 当作网格系统。
keywords:
  - 描述列表
  - 键值
  - 详情
  - description list
  - term
  - definition
---

## Overview

DescriptionList 用语义化的 `dl`、`dt`、`dd` 展示只读的术语与描述配对，适合订单摘要、账户信息等键值场景。

## Usage

需要只读的键值展示时使用；可排序、可比较的多列数据用 Table。

```tsx
import { DescriptionList } from '@xui/react'

<DescriptionList.Root>
  <DescriptionList.Term>Symbol</DescriptionList.Term>
  <DescriptionList.Description>AAPL</DescriptionList.Description>
</DescriptionList.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/description-list` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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

- **不可聚焦**：描述列表本身不进入 Tab 顺序。

**语义说明**

- 使用原生 dl/dt/dd 结构，让读屏器正确关联术语与描述。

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

### 基础用法

展示一组术语与描述配对的只读信息。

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
