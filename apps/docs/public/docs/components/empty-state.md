---
name: "EmptyState"
nameZh: "空状态"
slug: "empty-state"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/empty-state"
stability: "stable"
since: "1.0.0-rc.0"
summary: "由标题、描述和操作组成的空结果状态。"
parts:
  - name: "EmptyState.Root"
    props: "EmptyStateRootProps"
    element: "div"
  - name: "EmptyState.Title"
    props: "EmptyStateTitleProps"
    element: "h2"
  - name: "EmptyState.Description"
    props: "EmptyStateDescriptionProps"
    element: "p"
  - name: "EmptyState.Actions"
    props: "EmptyStateActionsProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Actions are normal focusable controls."
  notes:
    - "EmptyState explains why content is absent and what to do next."
theming:
  classes:
    - ".xui-empty-state"
    - ".xui-empty-state-actions"
    - ".xui-empty-state-description"
    - ".xui-empty-state-title"
  dataAttributes: []
  cssVariables:
    - "--empty-state-fg"
related:
  - "alert"
  - "toast"
  - "progress"
  - "spinner"
---

## Overview

EmptyState replaces an empty table or list with an explanation and next action.

## Usage

```tsx
import { EmptyState } from '@xui/react'

<EmptyState.Root>
  <EmptyState.Title>No positions</EmptyState.Title>
  <EmptyState.Description>Open a position to begin.</EmptyState.Description>
</EmptyState.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/empty-state`. Only components that own browser state need a client boundary.

## Props

### `EmptyState.Root`

属性类型：`EmptyStateRootProps`。渲染为 `<div>`。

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

### `EmptyState.Title`

属性类型：`EmptyStateTitleProps`。渲染为 `<h2>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h2>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `EmptyState.Description`

属性类型：`EmptyStateDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `EmptyState.Actions`

属性类型：`EmptyStateActionsProps`。渲染为 `<div>`。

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

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Actions are normal focusable controls.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-empty-state`
- `.xui-empty-state-actions`
- `.xui-empty-state-description`
- `.xui-empty-state-title`

**数据属性**

_None._

**CSS 变量**

- `--empty-state-fg`

## Examples

### basic

已发布源码：[`docs/examples/empty-state/basic.tsx`](../examples/empty-state/basic.tsx)。

```tsx
import { Button, EmptyState } from '@xui/react'

export default function EmptyStateBasic() {
  return (
    <div data-testid="example-empty-state-basic">
      <EmptyState.Root>
        <EmptyState.Title>No positions</EmptyState.Title>
        <EmptyState.Description>Open a position to begin.</EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm">New order</Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
