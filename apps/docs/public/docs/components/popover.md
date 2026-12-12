---
name: Popover
nameZh: 气泡卡片
slug: popover
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/popover"
stability: stable
since: 1.0.0-rc.0
summary: 锚定在触发器上的非模态浮层。
parts:
  - name: Popover.Root
    props: PopoverRootProps
    element: div
  - name: Popover.Trigger
    props: PopoverTriggerProps
    element: button
  - name: Popover.Content
    props: PopoverContentProps
    element: div
  - name: Popover.Close
    props: PopoverCloseProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 点击触发器打开包含交互内容的气泡卡片。
  - id: controlled
    title: 受控用法
    description: 用 open/onOpenChange 控制浮层，并在外部展示状态。
  - id: placement
    title: 侧向定位
    description: 把气泡卡片放在触发器右侧，并在窄屏上自动避让。
  - id: filter
    title: 快速筛选
    description: 在紧凑气泡中组合复选项与操作按钮，适合轻量筛选。
propDefaults:
  side: bottom
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Escape
      descriptionZh: 关闭浮层并把焦点还给触发器。
    - keys: Tab
      descriptionZh: 在非模态内容中按正常顺序移动焦点。
  notes:
    - 非模态浮层仍必须支持键盘操作；触发器应暴露展开状态。
theming:
  classes:
    - .x-popover-close
    - .x-popover-content
    - .x-popover-trigger
  dataAttributes: []
  cssVariables:
    - --popover-bg
    - --popover-border
related:
  - dialog
  - tooltip
  - dropdown-menu
  - context-menu
contentLocale: zh-CN
whenToUse:
  - 需要点击触发器后展示一组交互内容（筛选、设置、简短表单）时使用。
  - 内容需要承载按钮、输入或链接，而不是纯文字提示时使用。
  - 需要非模态浮层，允许用户继续与页面其他部分交互时使用。
notes:
  - 纯文字说明用 Tooltip；完整模态任务用 Dialog 或 Drawer。
  - Popover 不是菜单；需要键盘菜单语义时用 DropdownMenu 或 ContextMenu。
  - 浮层会自动避让视口；不要再用固定定位覆盖这一行为。
  - 触发器必须能通过键盘打开，并提供明确的展开状态。
keywords:
  - 气泡卡片
  - 浮层
  - 非模态
propsZh:
  open: 受控的打开状态。
  defaultOpen: 非受控用法下的初始打开状态。
  onOpenChange: 打开状态变化时返回下一个状态。
  onDismiss: 请求关闭时调用，通常由 Escape 或外部交互触发。
  side: 浮层相对触发器的首选方向。
  distance: 触发器与浮层之间的距离。
  align: 浮层相对触发器的对齐方式。
  keepInView: 在可能的情况下让浮层保持位于视口内。
  viewportPadding: 浮层与视口边缘保持的最小距离。
---

## 概述
Popover 把可交互的浮层锚定到触发器上。纯文字提示用 Tooltip，完整模态任务用 Dialog；Popover 本身是非模态的。

## 用法
点击触发器打开气泡卡片；内容可以包含按钮、输入等交互元素。

```tsx
import { Popover } from '@xunserver/xui'

<Popover.Root>
  <Popover.Trigger>Details</Popover.Trigger>
  <Popover.Content>Account details</Popover.Content>
</Popover.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/popover` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Popover.Root`

属性类型：`PopoverRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的打开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始打开状态。 | `boolean` | — |
| `onOpenChange` | 打开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `onDismiss` | 请求关闭时调用，通常由 Escape 或外部交互触发。 | `(reason: PopoverDismissReason) => void` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Popover.Trigger`

属性类型：`PopoverTriggerProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<button>` 属性

| 参数 | 说明 |
| --- | --- |
| `type` | 原生输入类型。 |
| `name` | 表单字段名。 |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `disabled` | 禁用控件。 |
| `form` | 关联的表单 id。 |
| `onClick` | 点击事件处理器。 |
| `onFocus` | 原生 focus 事件处理器。 |
| `onBlur` | 原生 blur 事件处理器。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Popover.Content`

属性类型：`PopoverContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `side` | 浮层相对触发器的首选方向。 | `'top' \| 'right' \| 'bottom' \| 'left'` | `bottom` |
| `distance` | 触发器与浮层之间的距离。 | `number` | `4` |
| `align` | 浮层相对触发器的对齐方式。 | `'start' \| 'center' \| 'end'` | `center` |
| `alignmentOffset` | 沿对齐轴方向的偏移量。 | `number` | — |
| `keepInView` | 在可能的情况下让浮层保持位于视口内。 | `boolean` | — |
| `viewportPadding` | 浮层与视口边缘保持的最小距离。 | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Popover.Close`

属性类型：`PopoverCloseProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<button>` 属性

| 参数 | 说明 |
| --- | --- |
| `type` | 原生输入类型。 |
| `name` | 表单字段名。 |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `disabled` | 禁用控件。 |
| `form` | 关联的表单 id。 |
| `onClick` | 点击事件处理器。 |
| `onFocus` | 原生 focus 事件处理器。 |
| `onBlur` | 原生 blur 事件处理器。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Escape**：关闭浮层并把焦点还给触发器。
- **Tab**：在非模态内容中按正常顺序移动焦点。

**语义说明**

- 非模态浮层仍必须支持键盘操作；触发器应暴露展开状态。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-popover-close`
- `.x-popover-content`
- `.x-popover-trigger`

**数据属性**

_None._

**CSS 变量**

- `--popover-bg`
- `--popover-border`

## 示例
### 基础用法

点击触发器打开包含交互内容的气泡卡片。

已发布源码：[`docs/examples/popover/basic.tsx`](../examples/popover/basic.tsx)。

```tsx
import { Popover } from '@xunserver/xui'

export default function PopoverBasic() {
  return (
    <div data-testid="example-popover-basic">
      <Popover.Root>
        <Popover.Trigger>Account details</Popover.Trigger>
        <Popover.Content aria-label="Account details">
          <p>Margin used: 62%</p>
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
```

### 受控用法

用 open/onOpenChange 控制浮层，并在外部展示状态。

已发布源码：[`docs/examples/popover/controlled.tsx`](../examples/popover/controlled.tsx)。

```tsx
import { useState } from 'react'
import { Popover } from '@xunserver/xui'

export default function PopoverControlled() {
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-popover-controlled">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger>Toggle details</Popover.Trigger>
        <Popover.Content aria-label="Account details">
          <p>Margin used: 62%</p>
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
      <p role="status">{open ? 'Popover is open' : 'Popover is closed'}</p>
    </div>
  )
}
```

### 侧向定位

把气泡卡片放在触发器右侧，并在窄屏上自动避让。

已发布源码：[`docs/examples/popover/placement.tsx`](../examples/popover/placement.tsx)。

```tsx
import { Popover } from '@xunserver/xui'

export default function PopoverPlacement() {
  return (
    <div data-testid="example-popover-placement">
      <Popover.Root>
        <Popover.Trigger>Open order summary</Popover.Trigger>
        <Popover.Content side="right" align="start" aria-label="Order summary">
          <p style={{ margin: 0 }}>Filled 40 of 100 shares at an average of 187.42.</p>
          <p style={{ margin: '8px 0 0', color: 'var(--x-muted-foreground)' }}>
            Remaining quantity stays working until 16:00.
          </p>
          <Popover.Close>Dismiss</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
```

### 快速筛选

在紧凑气泡中组合复选项与操作按钮，适合轻量筛选。

已发布源码：[`docs/examples/popover/filter.tsx`](../examples/popover/filter.tsx)。

```tsx
import { Button, Checkbox, Popover } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u7b5b\u9009',
      title: '\u7b5b\u9009\u6761\u4ef6',
      description: '\u53ea\u663e\u793a\u5339\u914d\u7684\u8bb0\u5f55\u3002',
      open: '\u8fdb\u884c\u4e2d',
      filled: '\u5df2\u6210\u4ea4',
      cancelled: '\u5df2\u53d6\u6d88',
      reset: '\u91cd\u7f6e',
      apply: '\u5e94\u7528',
    },
  en: {
      trigger: 'Filter',
      title: 'Filter conditions',
      description: 'Show only matching records.',
      open: 'Open',
      filled: 'Filled',
      cancelled: 'Cancelled',
      reset: 'Reset',
      apply: 'Apply',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function PopoverFilter() {
  const t = useP2Copy()
  return (
    <div data-testid="example-popover-filter">
      <Popover.Root>
        <Popover.Trigger>{t.trigger}</Popover.Trigger>
        <Popover.Content aria-label={t.title} style={{ minWidth: 260 }}>
          <h3 style={{ margin: 0, fontSize: 'var(--x-font-size-md)' }}>{t.title}</h3>
          <p style={{ margin: '4px 0 12px', color: 'var(--x-muted-foreground)', fontSize: 'var(--x-font-size-sm)' }}>
            {t.description}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox defaultChecked />
              <span>{t.open}</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox defaultChecked />
              <span>{t.filled}</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox />
              <span>{t.cancelled}</span>
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <Popover.Close>{t.reset}</Popover.Close>
            <Button size="sm" variant="primary">
              {t.apply}
            </Button>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [上下文菜单](./context-menu.md) — 由右键或上下文菜单键在指针位置打开的菜单。
- [对话框](./dialog.md) — 带焦点陷阱和必需标题语义的模态对话框。
- [下拉菜单](./dropdown-menu.md) — 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
- [文字提示](./tooltip.md) — 在悬停或聚焦时显示的非交互式浮动提示。
