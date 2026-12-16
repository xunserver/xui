---
name: Toast
nameZh: 轻提示
slug: toast
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/toast"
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
  - id: tones
    title: 四种语气
    description: 用信息、成功、警告和危险语气区分通知的紧急程度。
  - id: queue
    title: 队列与长文本
    description: 上限 2 条时连续推入三条，验证 FIFO 淘汰与长文本换行。
  - id: container
    title: 自定义容器
    description: 把通知视口挂载到应用提供的容器中。
propDefaults: {}
a11y:
  keyboard:
    - keys: No focus movement
      descriptionZh: 通知内容会被播报，但焦点不会自动进入通知。
  notes:
    - 不要把必须操作的控件只放在 Toast 中；焦点不会自动进入通知。
theming:
  classes:
    - .x-toast
    - .x-toast-close
    - .x-toast-content
    - .x-toast-description
    - .x-toast-title
    - .x-toast-viewport
  dataAttributes:
    - data-state
    - data-tone
  cssVariables:
    - --toast-accent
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
propsZh:
  duration: 通知在自动消失前保持可见的时长，单位为毫秒。
  max: 同时保留的通知数量上限；超出时移除最早的通知。
  label: 通知视口的可访问名称。
  container: 承载通知视口的元素；默认为 document.body。
---

## 概述
Toast 展示短暂通知。`Toast.Provider` 持有队列，`useToast` 负责添加通知，`Toast.Viewport` 决定通知出现的位置。

## 用法
在应用根部放置 Provider 和 Viewport，然后在事件处理器中调用 useToast。

```tsx
import { Toast, useToast } from '@xunserver/xui'

<Toast.Provider>
  <Toast.Viewport />
</Toast.Provider>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/toast` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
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

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **No focus movement**：通知内容会被播报，但焦点不会自动进入通知。

**语义说明**

- 不要把必须操作的控件只放在 Toast 中；焦点不会自动进入通知。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-toast`
- `.x-toast-close`
- `.x-toast-content`
- `.x-toast-description`
- `.x-toast-title`
- `.x-toast-viewport`

**数据属性**

- `data-state`
- `data-tone`

**CSS 变量**

- `--toast-accent`
- `--toast-bg`
- `--toast-border`

## 示例
### 基础用法

通过 useToast 触发一条带标题和描述的通知。

已发布源码：[`docs/examples/toast/basic.tsx`](../examples/toast/basic.tsx)。

```tsx
import { Button, useToast } from '@xunserver/xui'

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

### 四种语气

用信息、成功、警告和危险语气区分通知的紧急程度。

已发布源码：[`docs/examples/toast/tones.tsx`](../examples/toast/tones.tsx)。

```tsx
import { Button, useToast } from '@xunserver/xui'

const tones = [
  { tone: 'info', label: 'Info' },
  { tone: 'success', label: 'Success' },
  { tone: 'warning', label: 'Warning' },
  { tone: 'danger', label: 'Danger' },
] as const

function ToneButtons() {
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {tones.map(({ tone, label }) => (
        <Button
          key={tone}
          size="sm"
          variant="outline"
          onClick={() =>
            toast.show({
              title: `${label} notification`,
              description: `The ${tone} tone keeps its border and accent.`,
              tone,
            })
          }
        >
          {label}
        </Button>
      ))}
    </div>
  )
}

export default function ToastTones() {
  return (
    <div data-testid="example-toast-tones">
      <ToneButtons />
    </div>
  )
}
```

### 队列与长文本

上限 2 条时连续推入三条，验证 FIFO 淘汰与长文本换行。

已发布源码：[`docs/examples/toast/queue.tsx`](../examples/toast/queue.tsx)。

```tsx
import { Button, Toast, useToast } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      addThree: '\u8fde\u7eed\u6dfb\u52a0\u4e09\u6761',
      longText: '\u957f\u6587\u672c',
      shortDuration: '\u77ed\u65f6\u901a\u77e5',
      exportStarted: '\u5bfc\u51fa\u5df2\u5f00\u59cb',
      first: '\u7b2c\u4e00\u6761',
      unstable: '\u8fde\u63a5\u4e0d\u7a33\u5b9a',
      second: '\u7b2c\u4e8c\u6761',
      syncFailed: '\u540c\u6b65\u5931\u8d25',
      third: '\u7b2c\u4e09\u6761',
      longTitle: '\u957f\u901a\u77e5',
      longBody:
        '\u8fd9\u6761\u8f83\u957f\u7684\u901a\u77e5\u7528\u4e8e\u9a8c\u8bc1\u5173\u95ed\u6309\u94ae\u4e0d\u4f1a\u4e0e\u7a84\u5c4f\u6362\u884c\u6587\u5b57\u78b0\u649e\u3002',
      unbroken: '\u65e0\u7a7a\u683c\u6807\u8bc6\u7b26',
      unbrokenTitle: '\u65e0\u7a7a\u683c\u8bb0\u5f55\u6807\u8bc6',
      unbrokenBody: 'X'.repeat(100),
      saved: '\u5df2\u4fdd\u5b58',
      providerLabel: '\u961f\u5217\u4e0e\u957f\u6587\u672c \u2014 \u901a\u77e5',
    },
  en: {
      addThree: 'Add three',
      longText: 'Long text',
      shortDuration: 'Short duration',
      exportStarted: 'Export started',
      first: 'First',
      unstable: 'Connection unstable',
      second: 'Second',
      syncFailed: 'Sync failed',
      third: 'Third',
      longTitle: 'Long notification',
      longBody:
        'This longer notification verifies that the close action never collides with wrapping text on a narrow viewport.',
      unbroken: 'Unbroken ID',
      unbrokenTitle: 'Unbroken record ID',
      unbrokenBody: 'X'.repeat(100),
      saved: 'Saved',
      providerLabel: 'Queue and long text \u2014 Notifications',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function QueueButtons() {
  const t = useP2Copy()
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button
        size="sm"
        data-testid="toast-queue-add"
        onClick={() => {
          toast.show({ title: t.exportStarted, description: t.first, tone: 'info', duration: 20000 })
          toast.show({ title: t.unstable, description: t.second, tone: 'warning', duration: 20000 })
          toast.show({ title: t.syncFailed, description: t.third, tone: 'danger', duration: 20000 })
        }}
      >
        {t.addThree}
      </Button>
      <Button
        size="sm"
        variant="outline"
        data-testid="toast-queue-long"
        onClick={() =>
          toast.show({
            title: t.longTitle,
            description: t.longBody,
            tone: 'warning',
            duration: 20000,
          })
        }
      >
        {t.longText}
      </Button>
      <Button
        size="sm"
        variant="outline"
        data-testid="toast-queue-unbroken"
        onClick={() =>
          toast.show({
            title: t.unbrokenTitle,
            description: t.unbrokenBody,
            tone: 'danger',
            duration: 20000,
          })
        }
      >
        {t.unbroken}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        data-testid="toast-queue-short"
        onClick={() => toast.show({ title: t.saved, tone: 'success', duration: 800 })}
      >
        {t.shortDuration}
      </Button>
    </div>
  )
}

export default function ToastQueue() {
  const t = useP2Copy()
  return (
    <div data-testid="example-toast-queue">
      <Toast.Provider max={2} duration={5000} label={t.providerLabel}>
        <QueueButtons />
        <Toast.Viewport />
      </Toast.Provider>
    </div>
  )
}
```

### 自定义容器

把通知视口挂载到应用提供的容器中。

已发布源码：[`docs/examples/toast/container.tsx`](../examples/toast/container.tsx)。

```tsx
import { useState } from 'react'
import { Button, Toast, useToast } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u5728\u81ea\u5b9a\u4e49\u5bb9\u5668\u4e2d\u901a\u77e5',
      unbroken: '\u65e0\u7a7a\u683c\u957f\u6807\u8bc6\u7b26',
      unbrokenTitle: '\u65e0\u7a7a\u683c\u8bb0\u5f55\u6807\u8bc6',
      unbrokenBody: 'X'.repeat(100),
      title: '\u5df2\u4fdd\u5b58',
      description: '\u901a\u77e5\u4f4d\u4e8e\u81ea\u5b9a\u4e49\u5bb9\u5668\u5185\u3002',
      containerLabel: '\u81ea\u5b9a\u4e49\u901a\u77e5\u5bb9\u5668',
      providerLabel: '\u81ea\u5b9a\u4e49\u5bb9\u5668 \u2014 \u901a\u77e5',
    },
  en: {
      trigger: 'Notify in custom container',
      unbroken: 'Unbroken ID',
      unbrokenTitle: 'Unbroken record ID',
      unbrokenBody: 'X'.repeat(100),
      title: 'Saved',
      description: 'The notification is inside the custom container.',
      containerLabel: 'Custom notification container',
      providerLabel: 'Custom container \u2014 Notifications',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function ContainerButtons() {
  const t = useP2Copy()
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button
        size="sm"
        data-testid="toast-container-long"
        onClick={() =>
          toast.show({
            title: t.unbrokenTitle,
            description: t.unbrokenBody,
            tone: 'danger',
            duration: 20000,
          })
        }
      >
        {t.unbroken}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          toast.show({ title: t.title, description: t.description, tone: 'success', duration: 5000 })
        }
      >
        {t.trigger}
      </Button>
    </div>
  )
}

export default function ToastContainer() {
  const t = useP2Copy()
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  return (
    <div data-testid="example-toast-container">
      <Toast.Provider max={2} duration={5000} label={t.providerLabel}>
        <ContainerButtons />
        <div
          ref={setContainer}
          data-testid="toast-custom-container"
          aria-label={t.containerLabel}
          style={{
            position: 'relative',
            minHeight: 80,
            marginBlockStart: 12,
            border: '1px dashed var(--x-border)',
            borderRadius: 'var(--x-radius-control)',
          }}
        >
          {container === null ? null : <Toast.Viewport container={container} />}
        </div>
      </Toast.Provider>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [警告提示](./alert.md) — 内联状态提示，支持五种语气和可选操作。
- [进度条](./progress.md) — 确定或不确定的进度指示器。
- [骨架屏](./skeleton.md) — 内容加载期间的占位形状。
- [加载指示器](./spinner.md) — 带可访问标签的紧凑加载指示器。
