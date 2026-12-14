---
name: Panel
nameZh: 面板
slug: panel
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/panel"
stability: stable
since: 1.0.0-rc.0
summary: 带可选页眉和可滚动主体的高密度表面容器。
parts:
  - name: Panel.Root
    props: PanelRootProps
    element: div
  - name: Panel.Header
    props: PanelHeaderProps
    element: div
  - name: Panel.Body
    props: PanelBodyProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 480×360 面板，Header 含标题、Badge 与右侧操作，Body 为列表。
  - id: scrolling
    title: Body 独立滚动
    description: 50 行内容在 Body 内滚动，Header 保持可见。
  - id: no-header
    title: 仅正文
    description: 没有 Header 时不产生多余高度或双层内边距。
  - id: header-actions
    title: Header 操作
    description: 5 个 Header 操作在窄容器内保持可达，并与标题共享基线。
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 焦点按正常顺序进入面板内容。
  notes:
    - 面板页眉应使用合适的标题层级；滚动区域要能被键盘访问。
theming:
  classes:
    - .x-panel
    - .x-panel-body
    - .x-panel-header
  dataAttributes: []
  cssVariables:
    - --panel-bg
    - --panel-border
    - --panel-header-bg
related:
  - toolbar
  - resizable
contentLocale: zh-CN
whenToUse:
  - 需要在桌面布局中放置带页眉的高密度表面时使用。
  - 需要主体区域独立滚动、页眉保持可见时使用。
  - 需要把复杂内容分块、但不使用模态时使用。
notes:
  - Panel.Body 自己拥有滚动区域；不要再套一层滚动容器。
  - Panel 是常驻布局容器；需要滑入/滑出时用 Drawer。
  - 页眉中的操作应有清晰层级，避免和主体内容争夺注意力。
  - 需要可调整分栏时用 Resizable 组合 Panel。
keywords:
  - 面板
  - 容器
  - 滚动
---

## 概述
Panel 是桌面布局中的高密度表面，可带页眉，主体区域独立滚动。它是常驻容器，不是模态。

Panel、Header 与 Body 使用连续的 `--x-surface`，不叠加 Card 式外边框和重阴影。Header 使用 `--x-chrome-row-height`（36/40/44px）和 `--x-panel-header-padding-inline`；Body 与 Header 共享左对齐轴，并在 CSS 中拥有 `overflow: auto; min-height: 0` 的滚动区域，不写内联 overflow。

## 用法
需要把复杂内容分块并让主体滚动时使用；需要滑入面板时用 Drawer。

```tsx
import { Panel } from '@xunserver/xui'

<Panel.Root>
  <Panel.Header>Positions</Panel.Header>
  <Panel.Body>Rows</Panel.Body>
</Panel.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/panel` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Panel.Root`

属性类型：`PanelRootProps`。渲染为 `<div>`。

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

### `Panel.Header`

属性类型：`PanelHeaderProps`。渲染为 `<div>`。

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

### `Panel.Body`

属性类型：`PanelBodyProps`。渲染为 `<div>`。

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

- **Tab**：焦点按正常顺序进入面板内容。

**语义说明**

- 面板页眉应使用合适的标题层级；滚动区域要能被键盘访问。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-panel`
- `.x-panel-body`
- `.x-panel-header`

**数据属性**

_None._

**CSS 变量**

- `--panel-bg`
- `--panel-border`
- `--panel-header-bg`

## 示例
### 基础用法

480×360 面板，Header 含标题、Badge 与右侧操作，Body 为列表。

已发布源码：[`docs/examples/panel/basic.tsx`](../examples/panel/basic.tsx)。

```tsx
import { Badge, Button, IconButton, Panel } from '@xunserver/xui'

export default function PanelBasic() {
  return (
    <div data-testid="example-panel-basic" style={{ width: 480, maxWidth: '100%', height: 360 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>
          <span>Strategies</span>
          <Badge tone="neutral">12</Badge>
          <span style={{ marginInlineStart: 'auto', display: 'inline-flex', gap: 4 }}>
            <IconButton label="Refresh" size="sm" variant="ghost">
              <span aria-hidden="true">↻</span>
            </IconButton>
            <Button size="sm" variant="outline">
              New
            </Button>
          </span>
        </Panel.Header>
        <Panel.Body>
          <ul style={{ display: 'grid', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
            {['Mean reversion', 'Momentum', 'Spread monitor', 'Pairs'].map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

### Body 独立滚动

50 行内容在 Body 内滚动，Header 保持可见。

已发布源码：[`docs/examples/panel/scrolling.tsx`](../examples/panel/scrolling.tsx)。

```tsx
import { Panel } from '@xunserver/xui'

const rows = Array.from({ length: 50 }, (_, index) => `Row ${index + 1}`)

export default function PanelScrolling() {
  return (
    <div data-testid="example-panel-scrolling" style={{ width: 480, maxWidth: '100%', height: 260 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>Scrolling body</Panel.Header>
        <Panel.Body>
          <ol style={{ margin: 0, paddingInlineStart: 20 }}>
            {rows.map((row) => (
              <li key={row}>{row}</li>
            ))}
          </ol>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

### 仅正文

没有 Header 时不产生多余高度或双层内边距。

已发布源码：[`docs/examples/panel/no-header.tsx`](../examples/panel/no-header.tsx)。

```tsx
import { Panel } from '@xunserver/xui'

export default function PanelNoHeader() {
  return (
    <div data-testid="example-panel-no-header" style={{ width: 320 }}>
      <Panel.Root>
        <Panel.Body>A body-only panel has no phantom header or double padding.</Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

### Header 操作

5 个 Header 操作在窄容器内保持可达，并与标题共享基线。

已发布源码：[`docs/examples/panel/header-actions.tsx`](../examples/panel/header-actions.tsx)。

```tsx
import { IconButton, Panel, Separator } from '@xunserver/xui'

const actions = [
  { label: 'Refresh', glyph: '↻' },
  { label: 'Filter', glyph: '≡' },
  { label: 'Columns', glyph: '▤' },
  { label: 'Copy', glyph: '⧉' },
  { label: 'Export', glyph: '↥' },
]

export default function PanelHeaderActions() {
  return (
    <div data-testid="example-panel-header-actions" style={{ width: 480, maxWidth: '100%' }}>
      <Panel.Root>
        <Panel.Header>
          <span>Orders</span>
          <span style={{ marginInlineStart: 'auto', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            {actions.slice(0, 3).map((action) => (
              <IconButton key={action.label} label={action.label} size="sm" variant="ghost">
                <span aria-hidden="true">{action.glyph}</span>
              </IconButton>
            ))}
            <Separator orientation="vertical" decorative />
            {actions.slice(3).map((action) => (
              <IconButton key={action.label} label={action.label} size="sm" variant="ghost">
                <span aria-hidden="true">{action.glyph}</span>
              </IconButton>
            ))}
          </span>
        </Panel.Header>
        <Panel.Body>Five header actions stay reachable at narrow widths.</Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [可调整布局](./resizable.md) — 使用明确百分比或像素面板尺寸的分栏布局。
- [工具栏](./toolbar.md) — 用于桌面操作组的漫游焦点工具栏。
