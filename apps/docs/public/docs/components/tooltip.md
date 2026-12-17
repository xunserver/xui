---
name: Tooltip
nameZh: 文字提示
slug: tooltip
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/tooltip"
stability: stable
since: 1.0.0-rc.0
summary: 在悬停或聚焦时显示的非交互式浮动提示。
parts:
  - name: Tooltip.Provider
    props: TooltipProviderProps
    element: div
  - name: Tooltip.Root
    props: TooltipRootProps
    element: div
  - name: Tooltip.Trigger
    props: TooltipTriggerProps
    element: button
  - name: Tooltip.Content
    props: TooltipContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在悬停或聚焦触发器时显示简短提示。
  - id: sides
    title: 四个方向
    description: 用 side 指定提示出现在触发器的上方、右侧、下方或左侧。
  - id: alignment
    title: 对齐与偏移
    description: 用 align 调整对齐，并用 start 对齐配合 alignmentOffset 演示 24px 偏移。
  - id: edge
    title: 边缘避让
    description: 在左右边缘展示长提示，翻转或位移后箭头仍指向触发器。
propDefaults:
  side: top
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Focus
      descriptionZh: 触发器获得焦点时显示提示。
    - keys: Escape
      descriptionZh: 关闭提示。
  notes:
    - 提示通过 aria-describedby 关联触发器；内容不可交互。
theming:
  classes:
    - .x-tooltip-arrow
    - .x-tooltip-content
    - .x-tooltip-trigger
  dataAttributes:
    - data-side
  cssVariables:
    - --tooltip-bg
    - --tooltip-border
    - --tooltip-fg
related:
  - popover
  - dialog
  - dropdown-menu
  - context-menu
contentLocale: zh-CN
whenToUse:
  - 需要在悬停或聚焦时补充简短说明时使用。
  - 需要解释图标按钮或不熟悉的控件时使用。
  - 需要非交互、不会阻挡当前任务的提示时使用。
notes:
  - Tooltip 内容不可交互；需要按钮或输入时用 Popover。
  - 不要用 Tooltip 承载关键信息或唯一标签；它可能无法被触屏用户看到。
  - 触发器必须可聚焦，Tooltip 才能在键盘用户处出现。
  - Escape 应关闭 Tooltip，避免遮挡内容。
keywords:
  - 文字提示
  - 提示
  - 悬停
propsZh:
  delay: 浮层打开前的延迟时间。
  skipDelay: 后续浮层跳过打开延迟。
  side: 提示相对触发器的首选方向。
  distance: 触发器与提示之间的距离。
  align: 提示相对触发器的对齐方式。
  keepInView: 在可能的情况下让提示保持位于视口内。
  viewportPadding: 提示与视口边缘保持的最小距离。
---

## 概述
Tooltip 在悬停或聚焦时显示非交互式简短提示，通过 `aria-describedby` 与触发器关联。它不承载按钮或输入。

## 用法
需要解释图标或补充短说明时使用；需要交互内容时用 Popover。

```tsx
import { Tooltip } from '@xunserver/xui'

<Tooltip.Root>
  <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
  <Tooltip.Content>Short hint</Tooltip.Content>
</Tooltip.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/tooltip` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Tooltip.Provider`

属性类型：`TooltipProviderProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `delay` | 浮层打开前的延迟时间。 | `number` | — |
| `skipDelay` | 后续浮层跳过打开延迟。 | `number` | — |
| `hoverableContent` | 指针移入内容区域时是否保持浮层打开。 | `boolean` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Tooltip.Root`

属性类型：`TooltipRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 展开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Tooltip.Trigger`

属性类型：`TooltipTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `Tooltip.Content`

属性类型：`TooltipContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `side` | 提示相对触发器的首选方向。 | `'top' \| 'right' \| 'bottom' \| 'left'` | `top` |
| `distance` | 触发器与提示之间的距离。 | `number` | `4` |
| `align` | 提示相对触发器的对齐方式。 | `'start' \| 'center' \| 'end'` | `center` |
| `alignmentOffset` | 沿对齐轴方向的偏移量。 | `number` | — |
| `keepInView` | 在可能的情况下让提示保持位于视口内。 | `boolean` | — |
| `viewportPadding` | 提示与视口边缘保持的最小距离。 | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Focus**：触发器获得焦点时显示提示。
- **Escape**：关闭提示。

**语义说明**

- 提示通过 aria-describedby 关联触发器；内容不可交互。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-tooltip-arrow`
- `.x-tooltip-content`
- `.x-tooltip-trigger`

**数据属性**

- `data-side`

**CSS 变量**

- `--tooltip-bg`
- `--tooltip-border`
- `--tooltip-fg`

## 示例
### 基础用法

在悬停或聚焦触发器时显示简短提示。

已发布源码：[`docs/examples/tooltip/basic.tsx`](../examples/tooltip/basic.tsx)。

```tsx
import { Tooltip } from '@xunserver/xui'

export default function TooltipBasic() {
  return (
    <div data-testid="example-tooltip-basic">
      <Tooltip.Root>
        <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
        <Tooltip.Content>Shortcuts are listed in the help menu.</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}
```

### 四个方向

用 side 指定提示出现在触发器的上方、右侧、下方或左侧。

已发布源码：[`docs/examples/tooltip/sides.tsx`](../examples/tooltip/sides.tsx)。

```tsx
import { Tooltip } from '@xunserver/xui'

const sides = [
  { side: 'top', label: 'Top' },
  { side: 'right', label: 'Right' },
  { side: 'bottom', label: 'Bottom' },
  { side: 'left', label: 'Left' },
] as const

export default function TooltipSides() {
  return (
    <div
      data-testid="example-tooltip-sides"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
    >
      {sides.map(({ side, label }) => (
        <Tooltip.Root key={side}>
          <Tooltip.Trigger>{label}</Tooltip.Trigger>
          <Tooltip.Content side={side}>{`Tooltip on the ${side}`}</Tooltip.Content>
        </Tooltip.Root>
      ))}
    </div>
  )
}
```

### 对齐与偏移

用 align 调整对齐，并用 start 对齐配合 alignmentOffset 演示 24px 偏移。

已发布源码：[`docs/examples/tooltip/alignment.tsx`](../examples/tooltip/alignment.tsx)。

```tsx
import { Tooltip } from '@xunserver/xui'

const placements = [
  { align: 'start', label: 'Start', alignmentOffset: 0, width: 0 },
  { align: 'center', label: 'Center', alignmentOffset: 0, width: 0 },
  { align: 'end', label: 'End', alignmentOffset: 0, width: 0 },
  { align: 'start', label: 'Offset', alignmentOffset: 24, width: 140 },
] as const

export default function TooltipAlignment() {
  return (
    <div
      data-testid="example-tooltip-alignment"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 8,
        paddingInline: 'var(--x-space-6)',
      }}
    >
      {placements.map(({ align, label, alignmentOffset, width }) => {
        const boxStyle = width > 0 ? { width } : undefined
        return (
          <Tooltip.Root key={label}>
            <Tooltip.Trigger style={boxStyle}>{label}</Tooltip.Trigger>
            <Tooltip.Content
              side="top"
              align={align}
              alignmentOffset={alignmentOffset}
              style={boxStyle}
            >
              {`Aligned ${align}${alignmentOffset === 0 ? '' : ` with a ${alignmentOffset}px offset`}.`}
            </Tooltip.Content>
          </Tooltip.Root>
        )
      })}
    </div>
  )
}
```

### 边缘避让

在左右边缘展示长提示，翻转或位移后箭头仍指向触发器。

已发布源码：[`docs/examples/tooltip/edge.tsx`](../examples/tooltip/edge.tsx)。

```tsx
import { Tooltip, useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
    leading: '\u5de6\u8fb9\u7f18',
    trailing: '\u53f3\u8fb9\u7f18',
    long: '\u5c06\u6307\u9488\u60ac\u505c\u5728\u8fb9\u7f18\u89e6\u53d1\u5668\u4e0a\u65f6\uff0c\u957f\u63d0\u793a\u4f1a\u5411\u89c6\u53e3\u4e2d\u5fc3\u65b9\u5411\u8c03\u6574\uff0c\u5e76\u4fdd\u6301\u5b8c\u6574\u53ef\u8bfb\u3002',
  },
  en: {
    leading: 'Leading edge',
    trailing: 'Trailing edge',
    long: 'A long tooltip with enough words to shift toward the viewport center at the leading edge.',
  },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function TooltipEdge() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-tooltip-edge"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <Tooltip.Root>
        <Tooltip.Trigger>{t.leading}</Tooltip.Trigger>
        <Tooltip.Content side="top">{t.long}</Tooltip.Content>
      </Tooltip.Root>
      <Tooltip.Root>
        <Tooltip.Trigger>{t.trailing}</Tooltip.Trigger>
        <Tooltip.Content side="top">{t.long}</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [上下文菜单](./context-menu.md) — 由右键或上下文菜单键在指针位置打开的菜单。
- [对话框](./dialog.md) — 带焦点陷阱和必需标题语义的模态对话框。
- [下拉菜单](./dropdown-menu.md) — 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
