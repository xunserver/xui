---
name: Separator
nameZh: 分割线
slug: separator
category: display
package: "@xui/react"
importPath: "@xui/react/separator"
stability: stable
since: 1.0.0-rc.0
summary: 水平或垂直分隔线，可选择装饰性语义。
parts:
  - name: Separator
    props: SeparatorProps
    element: hr
examples:
  - id: basic
    title: 基础用法
    description: 用水平与垂直分隔线划分内容区域。
propDefaults:
  orientation: horizontal
  decorative: "false"
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: 分隔线本身不进入 Tab 顺序。
  notes:
    - 装饰性分隔线应设置 decorative，避免无意义的语义输出。
theming:
  classes:
    - .xui-separator
    - .xui-separator-horizontal
    - .xui-separator-vertical
  dataAttributes:
    - data-orientation
  cssVariables:
    - --separator-color
related:
  - badge
  - avatar
  - card
  - kbd
contentLocale: zh-CN
whenToUse:
  - 需要在内容块之间表达视觉分隔时使用。
  - 需要水平或垂直分隔线、并与布局方向一致时使用。
  - 需要在语义上分隔两组内容、而不是纯装饰时使用。
notes:
  - 纯装饰分隔线设置 decorative，避免读屏器读出无意义的分隔符。
  - Separator 不负责间距；间距仍由布局控制。
  - 不要用多条分隔线模拟表格边框；表格用 Table。
  - 垂直分隔线需要父容器有明确高度。
keywords:
  - 分割线
  - 分隔
  - separator
  - divider
  - rule
propsZh:
  orientation: 分隔线的方向：水平或垂直。
  decorative: 为 true 时从辅助技术中隐藏该分隔线。
---

## Overview

Separator 用水平或垂直分隔线划分内容区域。纯装饰分隔线应设置 `decorative`，避免读屏器读出无意义的分隔符。

## Usage

需要表达内容分隔时使用；不要用分隔线模拟表格边框。

```tsx
import { Separator } from '@xui/react'

<Separator />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/separator` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Separator`

属性类型：`SeparatorProps`。渲染为 `<hr>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `orientation` | 分隔线的方向：水平或垂直。 | `'horizontal' \| 'vertical'` | `horizontal` |
| `decorative` | 为 true 时从辅助技术中隐藏该分隔线。 | `boolean` | `false` |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **不可聚焦**：分隔线本身不进入 Tab 顺序。

**语义说明**

- 装饰性分隔线应设置 decorative，避免无意义的语义输出。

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

### 基础用法

用水平与垂直分隔线划分内容区域。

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
