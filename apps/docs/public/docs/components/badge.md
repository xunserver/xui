---
name: Badge
nameZh: 徽标
slug: badge
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/badge"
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
  - id: long
    title: 长文本与计数
    description: 长中文、长英文和计数徽标保持稳定高度。
propDefaults:
  tone: neutral
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 徽标本身不进入 Tab 顺序。
  notes:
    - 状态不能只靠颜色表达，徽标文字应说明含义。
theming:
  classes:
    - .x-badge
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
  - 高度固定为 20px、字号 11px、细圆角与 6px 水平内边距；长文本不强行变高。
  - 不要把长句塞进 Badge；超过几个词的状态应改用 Alert 或正文说明。
  - 颜色之外还应提供文字，避免只靠语气区分状态。
  - 计数徽标要说明计数含义，避免读屏器只读到一个数字。
  - "#80 的 `info` 语气映射到现有公开 union 的 `primary`；不新增 `info` prop 值。"
keywords:
  - 徽标
  - 状态
  - 标签
propsZh:
  tone: 语义语气，用于表达成功、警告、危险、信息或中性状态。
---

## 概述
Badge 是紧凑的静态状态标签，支持 `neutral/primary/success/warning/danger` 五种语气，用于在名称或列表项旁补充状态、分类或计数。它使用 20px 高、11px 字号和低饱和语义表面，不可点击，也不表达交互。

## 用法
在文本旁补充简短状态或计数；较长说明改用 Alert 或正文。

```tsx
import { Badge } from '@xunserver/xui'

<Badge tone="success">Filled</Badge>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/badge` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Badge`

属性类型：`BadgeProps`。渲染为 `<span>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `tone` | 语义语气，用于表达成功、警告、危险、信息或中性状态。 | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `neutral` |

同时接受原生 `<span>` 属性：`id`、`className`、`style`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Not focusable**：徽标本身不进入 Tab 顺序。

**语义说明**

- 状态不能只靠颜色表达，徽标文字应说明含义。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-badge`

**数据属性**

- `data-tone`

**CSS 变量**

- `--badge-bg`
- `--badge-border`
- `--badge-fg`

## 示例
### 基础用法

在文本旁展示不同语气的状态徽标。

已发布源码：[`docs/examples/badge/basic.tsx`](../examples/badge/basic.tsx)。

```tsx
import { Badge } from '@xunserver/xui'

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

### 长文本与计数

长中文、长英文和计数徽标保持稳定高度。

已发布源码：[`docs/examples/badge/long.tsx`](../examples/badge/long.tsx)。

```tsx
import { Badge, useLocale } from '@xunserver/xui'

export default function BadgeLong() {
  const chinese = useLocale().startsWith('zh')
  const longCopy = chinese ? '\u7b49\u5f85\u4ea4\u6613\u6240\u786e\u8ba4' : 'Awaiting exchange confirmation'
  return (
    <div
      data-testid="example-badge-long"
      style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
    >
      <Badge tone="neutral">1</Badge>
      <Badge tone="neutral">9</Badge>
      <Badge tone="neutral">99</Badge>
      <Badge tone="neutral">999+</Badge>
      <Badge tone="primary">{longCopy}</Badge>
      <Badge tone="warning">{longCopy}</Badge>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [卡片](./card.md) — 由页眉、标题、描述、内容和页脚组成的表面容器。
- [键盘按键](./kbd.md) — 使用等宽字体呈现的键盘按键标签。
- [分割线](./separator.md) — 水平或垂直分隔线，可选择装饰性语义。
