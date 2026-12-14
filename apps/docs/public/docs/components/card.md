---
name: Card
nameZh: 卡片
slug: card
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/card"
stability: stable
since: 1.0.0-rc.0
summary: 由页眉、标题、描述、内容和页脚组成的表面容器。
parts:
  - name: Card.Root
    props: CardRootProps
    element: div
  - name: Card.Header
    props: CardHeaderProps
    element: div
  - name: Card.Title
    props: CardTitleProps
    element: h3
  - name: Card.Description
    props: CardDescriptionProps
    element: p
  - name: Card.Content
    props: CardContentProps
    element: div
  - name: Card.Footer
    props: CardFooterProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 用页眉、正文和页脚组织一组相关内容。
  - id: stats
    title: 统计摘要
    description: 带主值、辅助值和页脚的独立统计卡片。
propDefaults: {}
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 卡片本身不进入 Tab 顺序；焦点来自其内容。
  notes:
    - 卡片本身不需要角色；标题层级应与页面结构一致。
theming:
  classes:
    - .x-card
    - .x-card-content
    - .x-card-description
    - .x-card-footer
    - .x-card-header
    - .x-card-title
  dataAttributes: []
  cssVariables:
    - --card-bg
    - --card-border
related:
  - badge
  - avatar
  - kbd
  - separator
contentLocale: zh-CN
whenToUse:
  - 需要把相关内容组织成一个有边界的表面时使用。
  - 需要页眉、标题、描述、正文和页脚等固定区域时使用。
  - 需要在高密度布局中分隔同级信息块时使用。
notes:
  - Card 是表面容器，不是可点击组件；需要整卡点击时把链接或按钮放进标题或独立区域。
  - 不要用 Card 做页面主布局；布局交给 Tailwind 或 Panel。
  - 一个卡片只表达一个主题，不要把多个无关任务塞进同一张卡。
  - 内边距跟随 `--x-card-padding`（12/16/20px）；Header、Content、Footer 默认不再各加一层边框。
  - 缺少某个可选部件时不应留下幽灵内边距或空白条；卡片本身不进入 Tab 顺序。
  - 需要可折叠内容时用 Collapsible，需要模态内容时用 Dialog。
keywords:
  - 卡片
  - 容器
  - 表面
---

## 概述
Card 是有边界的单一内容表面，通常由页眉、标题、描述、正文和页脚组成。内边距跟随 `--x-card-padding`，各 section 没有默认边框或厚阴影；它只组织内容，不是可点击组件。

## 用法
把一组相关内容放进同一张卡片；页面主布局交给 Tailwind 或 Panel。

```tsx
import { Card } from '@xunserver/xui'

<Card.Root>
  <Card.Header><Card.Title>Account</Card.Title></Card.Header>
  <Card.Content>Balance</Card.Content>
</Card.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/card` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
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

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Not focusable**：卡片本身不进入 Tab 顺序；焦点来自其内容。

**语义说明**

- 卡片本身不需要角色；标题层级应与页面结构一致。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-card`
- `.x-card-content`
- `.x-card-description`
- `.x-card-footer`
- `.x-card-header`
- `.x-card-title`

**数据属性**

_None._

**CSS 变量**

- `--card-bg`
- `--card-border`

## 示例
### 基础用法

用页眉、正文和页脚组织一组相关内容。

已发布源码：[`docs/examples/card/basic.tsx`](../examples/card/basic.tsx)。

```tsx
import { Badge, Card } from '@xunserver/xui'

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

### 统计摘要

带主值、辅助值和页脚的独立统计卡片。

已发布源码：[`docs/examples/card/stats.tsx`](../examples/card/stats.tsx)。

```tsx
import { Badge, Card } from '@xunserver/xui'

export default function CardStats() {
  return (
    <div data-testid="example-card-stats" style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Execution stats</Card.Title>
          <Card.Description>Last 24 hours</Card.Description>
        </Card.Header>
        <Card.Content>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            128
          </p>
          <p style={{ margin: 0, color: 'var(--x-muted-foreground)', fontSize: 12 }}>
            124 succeeded / 4 failed
          </p>
        </Card.Content>
        <Card.Footer>
          <a href="#components">View details</a>
        </Card.Footer>
      </Card.Root>
      <Card.Root>
        <Card.Header>
          <Card.Title>Status</Card.Title>
          <Card.Description>Current run</Card.Description>
        </Card.Header>
        <Card.Content>
          <Badge tone="success">Healthy</Badge>
        </Card.Content>
      </Card.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [徽标](./badge.md) — 紧凑的状态标签，支持五种语气。
- [键盘按键](./kbd.md) — 使用等宽字体呈现的键盘按键标签。
- [分割线](./separator.md) — 水平或垂直分隔线，可选择装饰性语义。
