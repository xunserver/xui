---
name: AlertDialog
nameZh: 警告对话框
slug: alert-dialog
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/alert-dialog"
stability: stable
since: 1.0.0-rc.0
summary: 用于破坏性或不可逆操作的模态确认对话框。
parts:
  - name: AlertDialog.Root
    props: AlertDialogRootProps
    element: div
  - name: AlertDialog.Trigger
    props: AlertDialogTriggerProps
    element: button
  - name: AlertDialog.Content
    props: AlertDialogContentProps
    element: div
  - name: AlertDialog.Header
    props: AlertDialogHeaderProps
    element: div
  - name: AlertDialog.Body
    props: AlertDialogBodyProps
    element: div
  - name: AlertDialog.Footer
    props: AlertDialogFooterProps
    element: div
  - name: AlertDialog.Title
    props: AlertDialogTitleProps
    element: h2
  - name: AlertDialog.Description
    props: AlertDialogDescriptionProps
    element: p
  - name: AlertDialog.Action
    props: AlertDialogActionProps
    element: button
  - name: AlertDialog.Cancel
    props: AlertDialogCancelProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 删除操作前要求用户明确确认或取消。
  - id: destructive
    title: 危险操作
    description: 用危险按钮呈现不可逆操作，并说明后果。
  - id: long
    title: 长标题与窄屏
    description: 长标题、六行说明与危险确认在 320px 和 200% 缩放下保持可达。
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      descriptionZh: 取消并关闭确认框。
    - keys: Tab / Shift+Tab
      descriptionZh: 在确认和取消操作之间循环。
  notes:
    - 标题和描述必须说明操作后果；焦点限制在确认框内。
theming:
  classes:
    - .x-alert-dialog-action
    - .x-alert-dialog-body
    - .x-alert-dialog-cancel
    - .x-alert-dialog-content
    - .x-alert-dialog-description
    - .x-alert-dialog-footer
    - .x-alert-dialog-header
    - .x-alert-dialog-overlay
    - .x-alert-dialog-title
    - .x-alert-dialog-trigger
  dataAttributes: []
  cssVariables:
    - --alert-dialog-bg
    - --alert-dialog-border
related:
  - popover
  - dialog
  - tooltip
  - dropdown-menu
contentLocale: zh-CN
whenToUse:
  - 删除、覆盖、清空等不可逆操作需要二次确认时使用。
  - 需要明确区分确认动作与取消动作，并阻止点击遮罩误关闭时使用。
  - 需要把风险说明放在 Description 中、由读屏器一并播报时使用。
notes:
  - 普通信息展示或可撤销操作不要用 AlertDialog，避免打断用户。
  - 必须提供 Title，并让 Action 的文案直接说明后果（如“删除记录”），不要只写“确定”。
  - AlertDialog 不支持点击外部关闭；这是有意的防误触设计。
  - 需要表单输入时用 Dialog 或 Drawer，确认框不适合承载复杂表单。
keywords:
  - 警告对话框
  - 确认
  - 删除
propsZh:
  open: 受控的打开状态。
  defaultOpen: 非受控用法下的初始打开状态。
  onOpenChange: 打开状态变化时返回下一个状态。
  onDismiss: 请求关闭时调用；确认框不允许点击外部关闭。
  render: 用指定元素渲染触发器或操作按钮，例如路由链接或自定义按钮。
---

## 概述
AlertDialog 强制用户在确认与取消之间做出选择。它用于删除、覆盖等不可逆操作，不用于普通编辑。

## 用法
危险操作前用 AlertDialog 要求明确确认。Action 的文案应直接说明后果。

```tsx
import { AlertDialog } from '@xunserver/xui'

<AlertDialog.Root>
  <AlertDialog.Trigger>Delete</AlertDialog.Trigger>
  <AlertDialog.Content><AlertDialog.Title>Delete trade?</AlertDialog.Title></AlertDialog.Content>
</AlertDialog.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/alert-dialog` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `AlertDialog.Root`

属性类型：`AlertDialogRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的打开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始打开状态。 | `boolean` | — |
| `onOpenChange` | 打开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `AlertDialog.Trigger`

属性类型：`AlertDialogTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用指定元素渲染触发器或操作按钮，例如路由链接或自定义按钮。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `AlertDialog.Content`

属性类型：`AlertDialogContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `onDismiss` | 请求关闭时调用；确认框不允许点击外部关闭。 | `((reason: AlertDialogDismissReason) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `AlertDialog.Header`

属性类型：`AlertDialogHeaderProps`。渲染为 `<div>`。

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

### `AlertDialog.Body`

属性类型：`AlertDialogBodyProps`。渲染为 `<div>`。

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

### `AlertDialog.Footer`

属性类型：`AlertDialogFooterProps`。渲染为 `<div>`。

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

### `AlertDialog.Title`

属性类型：`AlertDialogTitleProps`。渲染为 `<h2>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h2>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `AlertDialog.Description`

属性类型：`AlertDialogDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `AlertDialog.Action`

属性类型：`AlertDialogActionProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用指定元素渲染触发器或操作按钮，例如路由链接或自定义按钮。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `AlertDialog.Cancel`

属性类型：`AlertDialogCancelProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用指定元素渲染触发器或操作按钮，例如路由链接或自定义按钮。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Escape**：取消并关闭确认框。
- **Tab / Shift+Tab**：在确认和取消操作之间循环。

**语义说明**

- 标题和描述必须说明操作后果；焦点限制在确认框内。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-alert-dialog-action`
- `.x-alert-dialog-body`
- `.x-alert-dialog-cancel`
- `.x-alert-dialog-content`
- `.x-alert-dialog-description`
- `.x-alert-dialog-footer`
- `.x-alert-dialog-header`
- `.x-alert-dialog-overlay`
- `.x-alert-dialog-title`
- `.x-alert-dialog-trigger`

**数据属性**

_None._

**CSS 变量**

- `--alert-dialog-bg`
- `--alert-dialog-border`

## 示例
### 基础用法

删除操作前要求用户明确确认或取消。

已发布源码：[`docs/examples/alert-dialog/basic.tsx`](../examples/alert-dialog/basic.tsx)。

```tsx
import { AlertDialog } from '@xunserver/xui'

export default function AlertDialogBasic() {
  return (
    <div data-testid="example-alert-dialog-basic">
      <AlertDialog.Root>
        <AlertDialog.Trigger>Delete trade</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Delete trade?</AlertDialog.Title>
            <AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>Deleting removes the order from the blotter.</AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action>Delete</AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
```

### 危险操作

用危险按钮呈现不可逆操作，并说明后果。

已发布源码：[`docs/examples/alert-dialog/destructive.tsx`](../examples/alert-dialog/destructive.tsx)。

```tsx
import { AlertDialog, Button } from '@xunserver/xui'

export default function AlertDialogDestructive() {
  return (
    <div data-testid="example-alert-dialog-destructive">
      <AlertDialog.Root>
        <AlertDialog.Trigger>Close account</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Close this account?</AlertDialog.Title>
            <AlertDialog.Description>
              Open orders are cancelled and remaining positions are liquidated.
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>
            The account keeps read-only access to statements for 30 days.
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>Keep account</AlertDialog.Cancel>
            <AlertDialog.Action render={<Button variant="danger">Close account</Button>} />
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
```

### 长标题与窄屏

长标题、六行说明与危险确认在 320px 和 200% 缩放下保持可达。

已发布源码：[`docs/examples/alert-dialog/long.tsx`](../examples/alert-dialog/long.tsx)。

```tsx
import { AlertDialog, Button } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u5220\u9664 3 \u6761\u8bb0\u5f55',
      title: '\u5220\u9664\u8fd9\u4e09\u6761\u8bb0\u5f55\u53ca\u5176\u6267\u884c\u5386\u53f2\uff1f',
      description: '\u6b64\u64cd\u4f5c\u65e0\u6cd5\u64a4\u9500\u3002',
      body: '\u8fd9\u4e9b\u8bb0\u5f55\u4f1a\u4ece\u672c\u5730\u8bb0\u5f55\u7c3f\u79fb\u9664\uff0c\u672a\u6210\u4ea4\u8ba2\u5355\u5c06\u88ab\u53d6\u6d88\uff0c\u5173\u8054\u5ba1\u8ba1\u8bb0\u5f55\u4fdd\u7559\u53ea\u8bfb\u5f15\u7528\u4e09\u5341\u5929\u3002\u4e0b\u6e38\u5bf9\u8d26\u5355\u4ecd\u4f1a\u4fdd\u7559\u5df2\u5220\u9664\u6807\u8bc6\u7684\u5f15\u7528\uff0c\u4fbf\u4e8e\u6838\u5bf9\u53d8\u66f4\u3002',
      cancel: '\u53d6\u6d88',
      action: '\u5220\u9664\u8bb0\u5f55',
    },
  en: {
      trigger: 'Delete 3 records',
      title: 'Delete these three records and their execution history?',
      description: 'This cannot be undone.',
      body: 'The records are removed from the local blotter. Open orders are cancelled, and the linked audit entries remain read-only for thirty days. Downstream statements keep a reference to the deleted identifiers so reconciliation can still explain the change.',
      cancel: 'Cancel',
      action: 'Delete records',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function AlertDialogLong() {
  const t = useP2Copy()
  return (
    <div data-testid="example-alert-dialog-long">
      <AlertDialog.Root>
        <AlertDialog.Trigger>{t.trigger}</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t.title}</AlertDialog.Title>
            <AlertDialog.Description>{t.description}</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p style={{ margin: 0 }}>{t.body}</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>{t.cancel}</AlertDialog.Cancel>
            <AlertDialog.Action
              render={<Button variant="danger">{t.action}</Button>}
            />
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [对话框](./dialog.md) — 带焦点陷阱和必需标题语义的模态对话框。
- [下拉菜单](./dropdown-menu.md) — 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
- [文字提示](./tooltip.md) — 在悬停或聚焦时显示的非交互式浮动提示。
