---
name: Dialog
nameZh: 对话框
slug: dialog
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/dialog"
stability: stable
since: 1.0.0-rc.0
summary: 带焦点陷阱和必需标题语义的模态对话框。
parts:
  - name: Dialog.Root
    props: DialogRootProps
    element: div
  - name: Dialog.Trigger
    props: DialogTriggerProps
    element: button
  - name: Dialog.Content
    props: DialogContentProps
    element: div
  - name: Dialog.Header
    props: DialogHeaderProps
    element: div
  - name: Dialog.Body
    props: DialogBodyProps
    element: div
  - name: Dialog.Footer
    props: DialogFooterProps
    element: div
  - name: Dialog.Title
    props: DialogTitleProps
    element: h2
  - name: Dialog.Description
    props: DialogDescriptionProps
    element: p
  - name: Dialog.Close
    props: DialogCloseProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 非受控对话框，包含标题、描述和关闭操作。
  - id: controlled
    title: 受控用法
    description: 用 open/onOpenChange 控制开关，并在页面中展示当前状态。
  - id: scroll
    title: 长内容滚动
    description: 正文超出视口时只滚动 Body，标题和底部操作保持可见。
  - id: form
    title: 表单与嵌套浮层
    description: 在对话框内组合 Field、Select、Textarea 与 Tooltip，焦点保持在模态内。
  - id: header-close
    title: 文字关闭按钮
    description: 在头部使用较长的文字关闭按钮并保持标题对齐。
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      descriptionZh: 关闭对话框并把焦点还给触发器。
    - keys: Tab / Shift+Tab
      descriptionZh: 在对话框内部循环移动焦点。
  notes:
    - 必须提供 Dialog.Title；描述会与标题一起被读屏器播报。
theming:
  classes:
    - .x-dialog-body
    - .x-dialog-close
    - .x-dialog-content
    - .x-dialog-description
    - .x-dialog-footer
    - .x-dialog-header
    - .x-dialog-overlay
    - .x-dialog-title
    - .x-dialog-trigger
  dataAttributes: []
  cssVariables:
    - --dialog-bg
    - --dialog-overlay-bg
related:
  - popover
  - tooltip
  - dropdown-menu
  - context-menu
contentLocale: zh-CN
whenToUse:
  - 需要用户集中注意力完成一件事，且背景交互应暂时停止时使用。
  - 需要表单、确认或详情编辑，并且内容量适合放在一个模态面板中时使用。
  - 需要焦点陷阱、Escape 关闭和归还焦点等完整模态语义时使用。
notes:
  - 破坏性确认用 AlertDialog，它要求明确的 Action/Cancel；侧边大面板用 Drawer。
  - 必须提供 Dialog.Title；没有标题的模态对话框无法获得可靠的可访问名称。
  - 浮层内容较长时让 Dialog.Body 滚动，不要把整个 Content 变成滚动容器。
  - 关闭后焦点会回到触发器；不要手动把焦点移到无关元素。
keywords:
  - 对话框
  - 模态
  - 弹窗
propsZh:
  open: 受控的打开状态。
  defaultOpen: 非受控用法下的初始打开状态。
  onOpenChange: 打开状态变化时返回下一个状态。
---

## 概述
Dialog 是模态表面，会锁定背景交互并把焦点限制在对话框内。它需要 `Dialog.Title`，通常还需要 `Dialog.Description`。

`Dialog.Root` 持有展开状态：常见场景用 `defaultOpen` 非受控使用，或用 `open` 与 `onOpenChange(open)` 受控。`Dialog.Trigger` 和 `Dialog.Close` 更新该状态。Escape 关闭对话框并把焦点还给触发器，Tab 被限制在内部。`Dialog.Content` 渲染到 portal 中，因此触发器和内容不必相邻。

## 用法
非受控用法适合大多数场景；需要从外部控制开关时使用受控用法。

```tsx
import { useState } from 'react'
import { Dialog } from '@xunserver/xui'

// Uncontrolled
<Dialog.Root>
  <Dialog.Trigger>Edit trade</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Header><Dialog.Title>Edit trade</Dialog.Title></Dialog.Header>
    <Dialog.Body>Quantity: 10 shares</Dialog.Body>
    <Dialog.Footer><Dialog.Close>Cancel</Dialog.Close></Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>

// Controlled
const [open, setOpen] = useState(false)
<Dialog.Root open={open} onOpenChange={setOpen}>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Content>…</Dialog.Content>
</Dialog.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/dialog` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Dialog.Root`

属性类型：`DialogRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的打开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始打开状态。 | `boolean` | — |
| `onOpenChange` | 打开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Dialog.Trigger`

属性类型：`DialogTriggerProps`。渲染为 `<button>`。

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

### `Dialog.Content`

属性类型：`DialogContentProps`。渲染为 `<div>`。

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

### `Dialog.Header`

属性类型：`DialogHeaderProps`。渲染为 `<div>`。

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

### `Dialog.Body`

属性类型：`DialogBodyProps`。渲染为 `<div>`。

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

### `Dialog.Footer`

属性类型：`DialogFooterProps`。渲染为 `<div>`。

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

### `Dialog.Title`

属性类型：`DialogTitleProps`。渲染为 `<h2>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h2>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Dialog.Description`

属性类型：`DialogDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Dialog.Close`

属性类型：`DialogCloseProps`。渲染为 `<button>`。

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

- **Escape**：关闭对话框并把焦点还给触发器。
- **Tab / Shift+Tab**：在对话框内部循环移动焦点。

**语义说明**

- 必须提供 Dialog.Title；描述会与标题一起被读屏器播报。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-dialog-body`
- `.x-dialog-close`
- `.x-dialog-content`
- `.x-dialog-description`
- `.x-dialog-footer`
- `.x-dialog-header`
- `.x-dialog-overlay`
- `.x-dialog-title`
- `.x-dialog-trigger`

**数据属性**

_None._

**CSS 变量**

- `--dialog-bg`
- `--dialog-overlay-bg`

## 示例
### 基础用法

非受控对话框，包含标题、描述和关闭操作。

已发布源码：[`docs/examples/dialog/basic.tsx`](../examples/dialog/basic.tsx)。

```tsx
import { Dialog } from '@xunserver/xui'

export default function DialogBasic() {
  return (
    <div data-testid="example-dialog-basic">
      <Dialog.Root>
        <Dialog.Trigger>Edit trade</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Edit trade</Dialog.Title>
            <Dialog.Description>Update the quantity for this order.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>Quantity: 10 shares</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Cancel</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

### 受控用法

用 open/onOpenChange 控制开关，并在页面中展示当前状态。

已发布源码：[`docs/examples/dialog/controlled.tsx`](../examples/dialog/controlled.tsx)。

```tsx
import { useState } from 'react'
import { Dialog } from '@xunserver/xui'

export default function DialogControlled() {
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-dialog-controlled">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger>Open controlled dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Controlled dialog</Dialog.Title>
            <Dialog.Description>Escape calls onOpenChange(false).</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>The parent owns the open state.</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <p role="status">{open ? 'Dialog is open' : 'Dialog is closed'}</p>
    </div>
  )
}
```

### 长内容滚动

正文超出视口时只滚动 Body，标题和底部操作保持可见。

已发布源码：[`docs/examples/dialog/scroll.tsx`](../examples/dialog/scroll.tsx)。

```tsx
import { Dialog } from '@xunserver/xui'

const events = [
  'Submitted · 09:31:02',
  'Validated · 09:31:02',
  'Accepted · 09:31:02',
  'Routed · 09:31:03',
  'Partially filled · 09:31:08',
  'Filled · 09:31:14',
  'Amended · 09:31:20',
  'Cancelled/replaced · 09:31:22',
  'Pending risk · 09:31:30',
  'Risk cleared · 09:31:35',
  'Sent to venue · 09:31:36',
  'Acknowledged · 09:31:37',
  'Working · 09:31:38',
  'Partially executed · 09:31:44',
  'Executed · 09:31:50',
  'Allocated · 09:31:51',
  'Confirmed · 09:31:55',
  'Settled · 16:00:00',
  'Booked to ledger · 16:00:04',
  'Fee applied · 16:00:04',
  'Statement generated · 16:00:09',
  'Reconciled · 16:05:00',
  'Archived · 17:00:00',
  'Audit exported · 17:00:05',
]

export default function DialogScroll() {
  return (
    <div data-testid="example-dialog-scroll">
      <Dialog.Root>
        <Dialog.Trigger>View order history</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Order history</Dialog.Title>
            <Dialog.Description>Every state change for order #4812.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            <ol style={{ display: 'grid', gap: 8, margin: 0, paddingInlineStart: 20 }}>
              {events.map((event) => (
                <li key={event}>{event}</li>
              ))}
            </ol>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

### 表单与嵌套浮层

在对话框内组合 Field、Select、Textarea 与 Tooltip，焦点保持在模态内。

已发布源码：[`docs/examples/dialog/form.tsx`](../examples/dialog/form.tsx)。

```tsx
import { Button, Combobox, Dialog, Field, IconButton, Input, Select, Textarea, Tooltip } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u7f16\u8f91\u7b56\u7565',
      title: '\u7f16\u8f91\u7b56\u7565\u540d\u79f0',
      description: '\u4fdd\u5b58\u540e\u751f\u6548\u3002',
      close: '\u5173\u95ed',
      name: '\u540d\u79f0',
      nameValue: '\u52a8\u91cf\u7b56\u7565 A',
      symbol: '\u6807\u7684',
      venue: '\u4ea4\u6613\u573a\u6240',
      notes: '\u5907\u6ce8',
      notesPlaceholder: '\u6dfb\u52a0\u6267\u884c\u5907\u6ce8',
      help: '\u5e2e\u52a9',
      tooltip: '\u5d4c\u5957 Tooltip \u4fdd\u6301\u5728\u6a21\u6001\u5c42\u5185\u3002',
      cancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
    },
  en: {
      trigger: 'Edit strategy',
      title: 'Edit strategy name',
      description: 'Changes take effect after saving.',
      close: 'Close',
      name: 'Name',
      nameValue: 'Momentum strategy A',
      symbol: 'Symbol',
      venue: 'Venue',
      notes: 'Notes',
      notesPlaceholder: 'Add an execution note',
      help: 'Help',
      tooltip: 'Nested tooltips stay inside the modal layer.',
      cancel: 'Cancel',
      save: 'Save',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function DialogForm() {
  const t = useP2Copy()
  return (
    <div data-testid="example-dialog-form">
      <Dialog.Root>
        <Dialog.Trigger>{t.trigger}</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{t.title}</Dialog.Title>
            <Dialog.Description>{t.description}</Dialog.Description>
            <Dialog.Close aria-label={t.close}>×</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>{t.name}</Field.Label>
                <Input defaultValue={t.nameValue} />
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.venue}</Field.Label>
                <Select.Root defaultValue="nasdaq">
                  <Select.Trigger aria-label={t.venue}>
                    <Select.Value placeholder={t.venue} />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value="nasdaq">NASDAQ</Select.Item>
                    <Select.Item value="nyse">NYSE</Select.Item>
                    <Select.Item value="arca">ARCA</Select.Item>
                  </Select.Content>
                </Select.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.symbol}</Field.Label>
                <Combobox.Root defaultValue="AAPL" defaultInputValue="AAPL">
                  <Combobox.Input aria-label={t.symbol} placeholder={t.symbol} />
                  <Combobox.Content>
                    <Combobox.Item value="AAPL">AAPL</Combobox.Item>
                    <Combobox.Item value="MSFT">MSFT</Combobox.Item>
                    <Combobox.Item value="NVDA">NVDA</Combobox.Item>
                  </Combobox.Content>
                </Combobox.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.notes}</Field.Label>
                <Textarea rows={3} placeholder={t.notesPlaceholder} />
              </Field.Root>
              <Tooltip.Root>
                <Tooltip.Trigger
                  render={
                    <IconButton label={t.help} variant="ghost" size="sm">
                      ?
                    </IconButton>
                  }
                />
                <Tooltip.Content>{t.tooltip}</Tooltip.Content>
              </Tooltip.Root>
            </div>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>{t.cancel}</Dialog.Close>
            <Button variant="primary">{t.save}</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

### 文字关闭按钮

在头部使用较长的文字关闭按钮并保持标题对齐。

已发布源码：[`docs/examples/dialog/header-close.tsx`](../examples/dialog/header-close.tsx)。

```tsx
import { Button, Dialog } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u6253\u5f00\u5bf9\u8bdd\u6846',
      title: '\u5bf9\u8bdd\u6846\u6807\u9898',
      description: '\u5934\u90e8\u5173\u95ed\u6309\u94ae\u53ef\u4ee5\u627f\u8f7d\u8f83\u957f\u7684\u6587\u5b57\u6807\u7b7e\u3002',
      close: '\u53d6\u6d88\u5e76\u8fd4\u56de\u4e0a\u4e00\u9875',
      body: '\u5173\u95ed\u6309\u94ae\u4e0e\u6807\u9898\u9996\u884c\u5bf9\u9f50\uff0c\u957f\u6807\u7b7e\u5728\u7a84\u5c4f\u4e0a\u81ea\u7136\u6362\u884c\uff0c\u4e0d\u4f1a\u8986\u76d6\u6807\u9898\u3002',
      footerCancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
      drawerTrigger: '\u6253\u5f00\u62bd\u5c49',
      drawerTitle: '\u62bd\u5c49\u6807\u9898',
      drawerClose: '\u53d6\u6d88\u5e76\u5173\u95ed\u62bd\u5c49',
      drawerBody: '\u62bd\u5c49\u5934\u90e8\u7684\u6587\u5b57\u5173\u95ed\u6309\u94ae\u4e0e\u6807\u9898\u5171\u4eab\u7f51\u683c\u5217\uff0c\u957f\u6807\u7b7e\u4e0d\u4f1a\u8d8a\u51fa\u6309\u94ae\u3002',
      drawerSave: '\u4fdd\u5b58\u8bbe\u7f6e',
    },
  en: {
      trigger: 'Open dialog',
      title: 'Dialog title',
      description: 'The header close action can carry a longer text label.',
      close: 'Cancel and go back',
      body: 'The close action aligns to the first title line, wraps naturally on narrow screens, and never covers the title.',
      footerCancel: 'Cancel',
      save: 'Save',
      drawerTrigger: 'Open drawer',
      drawerTitle: 'Drawer title',
      drawerClose: 'Cancel and close drawer',
      drawerBody: 'The text close action shares the header grid with the title, so a long label stays inside the button.',
      drawerSave: 'Save settings',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function DialogHeaderClose() {
  const t = useP2Copy()
  return (
    <div data-testid="example-dialog-header-close">
      <Dialog.Root>
        <Dialog.Trigger>{t.trigger}</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{t.title}</Dialog.Title>
            <Dialog.Description>{t.description}</Dialog.Description>
            <Dialog.Close data-testid="dialog-header-close">{t.close}</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>{t.body}</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>{t.footerCancel}</Dialog.Close>
            <Button variant="primary">{t.save}</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [上下文菜单](./context-menu.md) — 由右键或上下文菜单键在指针位置打开的菜单。
- [下拉菜单](./dropdown-menu.md) — 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
- [文字提示](./tooltip.md) — 在悬停或聚焦时显示的非交互式浮动提示。
