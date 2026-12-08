---
name: Badge
nameZh: 徽标
slug: badge
category: display
package: "@xui/react"
importPath: "@xui/react/badge"
stability: stable
since: 1.0.0-rc.0
summary: 紧凑的状态标签，支持五种语气。
parts:
  - name: Badge
    props: BadgeProps
    element: span
examples:
  - id: basic
    title: 基础用法
    description: 在文本旁展示不同语气的状态徽标。
propDefaults:
  tone: neutral
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 徽标本身不进入 Tab 顺序。
  notes:
    - 状态不能只靠颜色表达，徽标文字应说明含义。
theming:
  classes:
    - .xui-badge
  dataAttributes:
    - data-tone
  cssVariables:
    - --badge-bg
    - --badge-border
    - --badge-fg
related:
  - avatar
  - card
  - kbd
  - separator
contentLocale: zh-CN
whenToUse:
  - 需要在名称、图标或列表项旁展示简短状态时使用。
  - 需要用五种语气表达成功、警告、危险、信息或中性状态时使用。
  - 需要在不增加交互的前提下补充计数或分类时使用。
notes:
  - Badge 是静态文本，不可点击；需要交互时使用按钮或链接。
  - 不要把长句塞进 Badge；超过几个词的状态应改用 Alert 或正文说明。
  - 颜色之外还应提供文字，避免只靠语气区分状态。
  - 计数徽标要说明计数含义，避免读屏器只读到一个数字。
keywords:
  - 徽标
  - 状态
  - 标签
  - badge
  - status
  - count
  - tone
propsZh:
  tone: 语义语气，用于表达成功、警告、危险、信息或中性状态。
---

## Overview

Badge 是紧凑的静态状态标签，支持五种语气，用于在名称或列表项旁补充状态、分类或计数。它不可点击，也不表达交互。

## Usage

在文本旁补充简短状态或计数；较长说明改用 Alert 或正文。

```tsx
import { Badge } from '@xui/react'

<Badge tone="success">Filled</Badge>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/badge` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Badge`

属性类型：`BadgeProps`。渲染为 `<span>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `tone` | 语义语气，用于表达成功、警告、危险、信息或中性状态。 | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `neutral` |

同时接受原生 `<span>` 属性：`id`、`className`、`style`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **不可聚焦**：徽标本身不进入 Tab 顺序。

**语义说明**

- 状态不能只靠颜色表达，徽标文字应说明含义。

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

### 基础用法

在文本旁展示不同语气的状态徽标。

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
