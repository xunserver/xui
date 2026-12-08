---
name: "Alert"
nameZh: "警告提示"
slug: "alert"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/alert"
stability: "stable"
since: "1.0.0-rc.0"
summary: "内联状态提示，支持五种语气和可选操作。"
parts:
  - name: "Alert.Root"
    props: "AlertRootProps"
    element: "div"
  - name: "Alert.Title"
    props: "AlertTitleProps"
    element: "p"
  - name: "Alert.Description"
    props: "AlertDescriptionProps"
    element: "p"
  - name: "Alert.Action"
    props: "AlertActionProps"
    element: "div"
examples:
  - id: "basic"
  - id: "tones"
propDefaults: 
  tone: "neutral"
a11y:
  keyboard:
    - "An action inside Alert is a normal focusable control."
  notes:
    - "Alert is inline content; use Toast for transient notifications."
theming:
  classes:
    - ".xui-alert"
    - ".xui-alert-action"
    - ".xui-alert-description"
    - ".xui-alert-title"
  dataAttributes:
    - "data-tone"
  cssVariables:
    - "--alert-bg"
    - "--alert-border"
    - "--alert-dialog-bg"
    - "--alert-dialog-border"
related:
  - "toast"
  - "progress"
  - "spinner"
  - "skeleton"
---

## Overview

Alert keeps a status message in the page flow. Tones are neutral, info, success, warning, and danger.

## Usage

```tsx
import { Alert } from '@xui/react'

<Alert.Root tone="warning">
  <Alert.Title>Session expiring</Alert.Title>
  <Alert.Description>Your session ends in five minutes.</Alert.Description>
</Alert.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/alert`. Only components that own browser state need a client boundary.

## Props

### `Alert.Root`

属性类型：`AlertRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `tone` | 语义色彩语气。 | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `neutral` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Alert.Title`

属性类型：`AlertTitleProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Alert.Description`

属性类型：`AlertDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Alert.Action`

属性类型：`AlertActionProps`。渲染为 `<div>`。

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

- **An action inside Alert is a normal focusable control.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-alert`
- `.xui-alert-action`
- `.xui-alert-description`
- `.xui-alert-title`

**数据属性**

- `data-tone`

**CSS 变量**

- `--alert-bg`
- `--alert-border`
- `--alert-dialog-bg`
- `--alert-dialog-border`

## Examples

### basic

已发布源码：[`docs/examples/alert/basic.tsx`](../examples/alert/basic.tsx)。

```tsx
import { Alert, Button } from '@xui/react'

export default function AlertBasic() {
  return (
    <div data-testid="example-alert-basic">
      <Alert.Root tone="warning">
        <Alert.Title>Session expiring</Alert.Title>
        <Alert.Description>Your session ends in five minutes.</Alert.Description>
        <Alert.Action>
          <Button size="sm">Stay signed in</Button>
        </Alert.Action>
      </Alert.Root>
    </div>
  )
}
```

### tones

已发布源码：[`docs/examples/alert/tones.tsx`](../examples/alert/tones.tsx)。

```tsx
import { Alert } from '@xui/react'

export default function AlertTones() {
  return (
    <div data-testid="example-alert-tones" style={{ display: 'grid', gap: 8 }}>
      {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((tone) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Title>{tone}</Alert.Title>
          <Alert.Description>The {tone} tone.</Alert.Description>
        </Alert.Root>
      ))}
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
- [轻提示](./toast.md) — 由 Toast.Provider 管理的瞬时通知队列。
