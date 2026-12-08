---
name: Toast
nameZh: 轻提示
slug: toast
category: feedback
package: "@xui/react"
importPath: "@xui/react/toast"
stability: stable
since: 1.0.0-rc.0
summary: 由 Toast.Provider 管理的瞬时通知队列。
parts:
  - name: Toast.Provider
    props: ToastProviderProps
    element: div
  - name: Toast.Viewport
    props: ToastViewportProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 通过 useToast 触发一条带标题和描述的通知。
propDefaults: {}
a11y:
  keyboard:
    - keys: 无焦点移动
      descriptionZh: 通知内容会被播报，但焦点不会自动进入通知。
  notes:
    - 不要把必须操作的控件只放在 Toast 中；焦点不会自动进入通知。
theming:
  classes:
    - .xui-toast
    - .xui-toast-close
    - .xui-toast-content
    - .xui-toast-description
    - .xui-toast-title
    - .xui-toast-viewport
  dataAttributes:
    - data-state
    - data-tone
  cssVariables:
    - --toast-bg
    - --toast-border
related:
  - alert
  - progress
  - spinner
  - skeleton
contentLocale: zh-CN
whenToUse:
  - 操作完成后需要短暂、非阻塞的反馈时使用，例如“已保存”。
  - 需要同时展示标题、描述和可选操作，但不应打断当前任务时使用。
  - 需要由全局 Provider 统一管理通知队列和视口时使用。
notes:
  - 需要用户立即处理或确认的错误用 Alert 或 AlertDialog，不要用会自动消失的 Toast。
  - 不要用 Toast 承载唯一关键信息；它可能被读屏器延后播报或被用户忽略。
  - Provider 的位置由应用决定；在服务端组件中不要直接创建客户端 Toast。
  - 避免高频重复 Toast；同类消息应合并或节流。
keywords:
  - 轻提示
  - 通知
  - 消息
  - toast
  - notification
  - snackbar
propsZh:
  duration: 通知在自动消失前保持可见的时长，单位为毫秒。
  max: 同时保留的通知数量上限；超出时移除最早的通知。
  label: 通知视口的可访问名称。
  container: 承载通知视口的元素；默认为 document.body。
---

## Overview

Toast 展示短暂通知。`Toast.Provider` 持有队列，`useToast` 负责添加通知，`Toast.Viewport` 决定通知出现的位置。

## Usage

在应用根部放置 Provider 和 Viewport，然后在事件处理器中调用 useToast。

```tsx
import { Toast, useToast } from '@xui/react'

<Toast.Provider>
  <Toast.Viewport />
</Toast.Provider>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/toast` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Toast.Provider`

属性类型：`ToastProviderProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |
| `duration` | 通知在自动消失前保持可见的时长，单位为毫秒。 | `number` | — |
| `max` | 同时保留的通知数量上限；超出时移除最早的通知。 | `number` | — |
| `label` | 通知视口的可访问名称。 | `string` | — |

### `Toast.Viewport`

属性类型：`ToastViewportProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `container` | 承载通知视口的元素；默认为 document.body。 | `Element \| DocumentFragment \| null` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **No focus movement**：通知内容会被播报，但焦点不会自动进入通知。

**语义说明**

- 不要把必须操作的控件只放在 Toast 中；焦点不会自动进入通知。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-toast`
- `.xui-toast-close`
- `.xui-toast-content`
- `.xui-toast-description`
- `.xui-toast-title`
- `.xui-toast-viewport`

**数据属性**

- `data-state`
- `data-tone`

**CSS 变量**

- `--toast-bg`
- `--toast-border`

## Examples

### 基础用法

通过 useToast 触发一条带标题和描述的通知。

已发布源码：[`docs/examples/toast/basic.tsx`](../examples/toast/basic.tsx)。

```tsx
import { Button, useToast } from '@xui/react'

function ToastTrigger() {
  const toast = useToast()
  return (
    <Button
      onClick={() =>
        toast.show({
          title: 'Saved',
          description: 'Your changes are stored.',
          tone: 'success',
        })
      }
    >
      Show toast
    </Button>
  )
}

export default function ToastBasic() {
  return (
    <div data-testid="example-toast-basic">
      <ToastTrigger />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
