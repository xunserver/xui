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

## Overview

Toast 展示短暂通知。`Toast.Provider` 持有队列，`useToast` 负责添加通知，`Toast.Viewport` 决定通知出现的位置。

## Usage

在应用根部放置 Provider 和 Viewport，然后在事件处理器中调用 useToast。

```tsx
import { Toast, useToast } from '@xunserver/xui'

<Toast.Provider>
  <Toast.Viewport />
</Toast.Provider>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/toast` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
