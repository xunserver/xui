---
name: Alert
nameZh: 警告提示
slug: alert
category: feedback
package: "@xui/react"
importPath: "@xui/react/alert"
stability: stable
since: 1.0.0-rc.0
summary: 内联状态提示，支持五种语气和可选操作。
parts:
  - name: Alert.Root
    props: AlertRootProps
    element: div
  - name: Alert.Title
    props: AlertTitleProps
    element: p
  - name: Alert.Description
    props: AlertDescriptionProps
    element: p
  - name: Alert.Action
    props: AlertActionProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在页面内展示一条带标题和说明的状态提示。
  - id: tones
    title: 五种语气
    description: 用不同语气区分信息、成功、警告、危险和中性提示。
propDefaults:
  tone: neutral
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 按正常顺序聚焦提示中的操作。
  notes:
    - 紧急提示应使用合适的 live region 语义；普通说明不要抢占读屏器焦点。
theming:
  classes:
    - .xui-alert
    - .xui-alert-action
    - .xui-alert-description
    - .xui-alert-title
  dataAttributes:
    - data-tone
  cssVariables:
    - --alert-bg
    - --alert-border
    - --alert-dialog-bg
    - --alert-dialog-border
related:
  - toast
  - progress
  - spinner
  - skeleton
contentLocale: zh-CN
whenToUse:
  - 需要在页面内持续展示状态、警告或说明，且不打断当前任务时使用。
  - 需要五种语气区分信息、成功、警告、危险和中性提示时使用。
  - 需要在提示中放一个明确操作（如重试、查看详情）时使用。
notes:
  - 短暂反馈用 Toast；需要用户确认的错误用 AlertDialog，不要用 Alert 代替。
  - Alert 是内联内容，不会自动消失；需要关闭时由应用提供关闭按钮。
  - 危险语气只用于真正需要用户注意的风险，不要用它表达普通强调。
  - 提示中的操作仍是普通可聚焦控件，不要嵌套另一个交互区域。
keywords:
  - 警告提示
  - 提示
  - 状态
  - alert
  - banner
  - inline message
  - tone
propsZh:
  tone: 语义语气：信息、成功、警告、危险或中性。
---

## Overview

Alert 是页面内的状态提示，支持信息、成功、警告、危险和中性五种语气，并可附带一个操作。它不会自动消失，也不会打断当前任务。

## Usage

在表单、设置或数据区域旁持续展示说明或风险时使用 Alert；短暂反馈交给 Toast。

```tsx
import { Alert } from '@xui/react'

<Alert.Root tone="warning">
  <Alert.Title>Session expiring</Alert.Title>
  <Alert.Description>Your session ends in five minutes.</Alert.Description>
</Alert.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/alert` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Alert.Root`

属性类型：`AlertRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `tone` | 语义语气：信息、成功、警告、危险或中性。 | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `neutral` |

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

- **Tab**：按正常顺序聚焦提示中的操作。

**语义说明**

- 紧急提示应使用合适的 live region 语义；普通说明不要抢占读屏器焦点。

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

### 基础用法

在页面内展示一条带标题和说明的状态提示。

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

### 五种语气

用不同语气区分信息、成功、警告、危险和中性提示。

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
