---
name: Separator
nameZh: 分割线
slug: separator
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/separator"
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
  - id: toolbar
    title: 工具条分隔
    description: 在工具栏组之间使用 1px 垂直分隔线，并区分装饰与非装饰语义。
propDefaults:
  orientation: horizontal
  decorative: "false"
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 分隔线本身不进入 Tab 顺序。
  notes:
    - 装饰性分隔线应设置 decorative，避免无意义的语义输出。
theming:
  classes:
    - .x-separator
    - .x-separator-horizontal
    - .x-separator-vertical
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
  - 线条为 1px 低噪声装饰色；不使用默认 hr 的双线、阴影或额外内外边距。
  - 垂直分隔线在工具条内保持 16–20px 的视觉长度并光学居中，不顶住上下边缘。
  - Separator 不负责间距；间距仍由布局控制。
  - 不要用多条分隔线模拟表格边框；表格用 Table。
  - 垂直分隔线需要父容器有明确高度。
keywords:
  - 分割线
  - 分隔
propsZh:
  orientation: 分隔线的方向：水平或垂直。
  decorative: 为 true 时从辅助技术中隐藏该分隔线。
---

## 概述
Separator 用 1px 水平或垂直分隔线划分内容区域。垂直线在工具条内保持 16–20px 并光学居中；纯装饰分隔线应设置 `decorative`，避免读屏器读出无意义的分隔符。

## 用法
需要表达内容分隔时使用；不要用分隔线模拟表格边框。

```tsx
import { Separator } from '@xunserver/xui'

<Separator />
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/separator` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Separator`

属性类型：`SeparatorProps`。渲染为 `<hr>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `orientation` | 分隔线的方向：水平或垂直。 | `'horizontal' \| 'vertical'` | `horizontal` |
| `decorative` | 为 true 时从辅助技术中隐藏该分隔线。 | `boolean` | `false` |

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Not focusable**：分隔线本身不进入 Tab 顺序。

**语义说明**

- 装饰性分隔线应设置 decorative，避免无意义的语义输出。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-separator`
- `.x-separator-horizontal`
- `.x-separator-vertical`

**数据属性**

- `data-orientation`

**CSS 变量**

- `--separator-color`

## 示例
### 基础用法

用水平与垂直分隔线划分内容区域。

已发布源码：[`docs/examples/separator/basic.tsx`](../examples/separator/basic.tsx)。

```tsx
import { Separator } from '@xunserver/xui'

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

### 工具条分隔

在工具栏组之间使用 1px 垂直分隔线，并区分装饰与非装饰语义。

已发布源码：[`docs/examples/separator/toolbar.tsx`](../examples/separator/toolbar.tsx)。

```tsx
import { Separator, Toolbar } from '@xunserver/xui'

export default function SeparatorToolbar() {
  return (
    <div data-testid="example-separator-toolbar">
      <Toolbar.Root aria-label="Records toolbar">
        <Toolbar.Item>Refresh</Toolbar.Item>
        <Toolbar.Item>Filter</Toolbar.Item>
        <Separator orientation="vertical" />
        <Toolbar.Item>View</Toolbar.Item>
        <Separator orientation="vertical" decorative />
        <Toolbar.Item>Export</Toolbar.Item>
      </Toolbar.Root>
      <Separator />
      <p>Content below the horizontal divider.</p>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [头像](./avatar.md) — 用户头像，支持首字母回退、三种尺寸和两种形状。
- [徽标](./badge.md) — 紧凑的状态标签，支持五种语气。
- [卡片](./card.md) — 由页眉、标题、描述、内容和页脚组成的表面容器。
- [键盘按键](./kbd.md) — 使用等宽字体呈现的键盘按键标签。
