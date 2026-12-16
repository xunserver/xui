---
name: Drawer
nameZh: 抽屉
slug: drawer
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/drawer"
stability: stable
since: 1.0.0-rc.0
summary: 从任意边缘滑入的贴边模态面板。
parts:
  - name: Drawer.Root
    props: DrawerRootProps
    element: div
  - name: Drawer.Trigger
    props: DrawerTriggerProps
    element: button
  - name: Drawer.Content
    props: DrawerContentProps
    element: div
  - name: Drawer.Header
    props: DrawerHeaderProps
    element: div
  - name: Drawer.Body
    props: DrawerBodyProps
    element: div
  - name: Drawer.Footer
    props: DrawerFooterProps
    element: div
  - name: Drawer.Title
    props: DrawerTitleProps
    element: h2
  - name: Drawer.Description
    props: DrawerDescriptionProps
    element: p
  - name: Drawer.Close
    props: DrawerCloseProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 从右侧打开详情面板，并保留页面上下文。
  - id: form-combobox
    title: 表单与组合框
    description: 在抽屉中组合 Field 与 Combobox，演示浮层在模态内的行为。
  - id: left
    title: 左侧抽屉
    description: 使用 side 从容器的另一侧打开抽屉，并保留贴边布局。
  - id: sides
    title: 四个方向
    description: 逐个验证 top、right、bottom、left 的贴边布局、滚动与关闭操作。
  - id: header-close
    title: 文字关闭按钮
    description: 在头部使用较长的文字关闭按钮并保持标题对齐。
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      descriptionZh: 关闭抽屉并把焦点还给触发器。
    - keys: Tab / Shift+Tab
      descriptionZh: 在抽屉内部循环移动焦点。
  notes:
    - 必须提供 Title；关闭后焦点回到触发器。
theming:
  classes:
    - .x-drawer-body
    - .x-drawer-close
    - .x-drawer-content
    - .x-drawer-description
    - .x-drawer-footer
    - .x-drawer-header
    - .x-drawer-overlay
    - .x-drawer-title
    - .x-drawer-trigger
  dataAttributes: []
  cssVariables:
    - --drawer-bg
    - --drawer-border
related:
  - popover
  - dialog
  - tooltip
  - dropdown-menu
contentLocale: zh-CN
whenToUse:
  - 需要从侧边展示详情、筛选或表单，同时保留背景上下文时使用。
  - 内容较长、需要独立滚动区域时使用。
  - 桌面端需要比 Dialog 更宽的编辑面板时使用。
notes:
  - 需要用户必须处理完才能继续的短确认用 Dialog；破坏性确认用 AlertDialog。
  - 必须提供 Title；从任意方向打开时都要保证关闭按钮或 Escape 可达。
  - 抽屉内的表单提交后是否关闭由应用决定；组件不替应用保存草稿。
  - 不要把 Drawer 当作永久侧栏；常驻布局用 Panel 或 Resizable。
keywords:
  - 抽屉
  - 侧边栏
  - 面板
propsZh:
  open: 受控的打开状态。
  defaultOpen: 非受控用法下的初始打开状态。
  onOpenChange: 打开状态变化时返回下一个状态。
  side: 抽屉从哪一侧滑入。
  onDismiss: 请求关闭时调用，通常由 Escape 或关闭操作触发。
  render: 用指定元素渲染触发器或关闭按钮。
---

## 概述
Drawer 是锚定在屏幕边缘的模态面板。它适合筛选、详情或表单，让用户在处理内容时仍能看到页面上下文。

## 用法
从右侧打开抽屉，保留页面上下文。

```tsx
import { Drawer } from '@xunserver/xui'

<Drawer.Root>
  <Drawer.Trigger>Filters</Drawer.Trigger>
  <Drawer.Content side="right"><Drawer.Title>Filters</Drawer.Title></Drawer.Content>
</Drawer.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/drawer` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Drawer.Root`

属性类型：`DrawerRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的打开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始打开状态。 | `boolean` | — |
| `onOpenChange` | 打开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Drawer.Trigger`

属性类型：`DrawerTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用指定元素渲染触发器或关闭按钮。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `Drawer.Content`

属性类型：`DrawerContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `side` | 抽屉从哪一侧滑入。 | `'top' \| 'right' \| 'bottom' \| 'left'` | — |
| `onDismiss` | 请求关闭时调用，通常由 Escape 或关闭操作触发。 | `((reason: DrawerDismissReason) => void)` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Drawer.Header`

属性类型：`DrawerHeaderProps`。渲染为 `<div>`。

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

### `Drawer.Body`

属性类型：`DrawerBodyProps`。渲染为 `<div>`。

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

### `Drawer.Footer`

属性类型：`DrawerFooterProps`。渲染为 `<div>`。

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

### `Drawer.Title`

属性类型：`DrawerTitleProps`。渲染为 `<h2>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h2>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Drawer.Description`

属性类型：`DrawerDescriptionProps`。渲染为 `<p>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<p>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Drawer.Close`

属性类型：`DrawerCloseProps`。渲染为 `<button>`。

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

- **Escape**：关闭抽屉并把焦点还给触发器。
- **Tab / Shift+Tab**：在抽屉内部循环移动焦点。

**语义说明**

- 必须提供 Title；关闭后焦点回到触发器。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-drawer-body`
- `.x-drawer-close`
- `.x-drawer-content`
- `.x-drawer-description`
- `.x-drawer-footer`
- `.x-drawer-header`
- `.x-drawer-overlay`
- `.x-drawer-title`
- `.x-drawer-trigger`

**数据属性**

_None._

**CSS 变量**

- `--drawer-bg`
- `--drawer-border`

## 示例
### 基础用法

从右侧打开详情面板，并保留页面上下文。

已发布源码：[`docs/examples/drawer/basic.tsx`](../examples/drawer/basic.tsx)。

```tsx
import { Drawer } from '@xunserver/xui'

export default function DrawerBasic() {
  return (
    <div data-testid="example-drawer-basic">
      <Drawer.Root>
        <Drawer.Trigger>Open filters</Drawer.Trigger>
        <Drawer.Content side="right">
          <Drawer.Header>
            <Drawer.Title>Filters</Drawer.Title>
            <Drawer.Description>Refine the blotter.</Drawer.Description>
          </Drawer.Header>
          <Drawer.Body>Venue and symbol filters.</Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>Close</Drawer.Close>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </div>
  )
}
```

### 表单与组合框

在抽屉中组合 Field 与 Combobox，演示浮层在模态内的行为。

已发布源码：[`docs/examples/drawer/form-combobox.tsx`](../examples/drawer/form-combobox.tsx)。

```tsx
import { useState } from 'react'
import { Button, Combobox, Drawer, Field } from '@xunserver/xui'

export default function DrawerFormCombobox() {
  const [symbol, setSymbol] = useState('AAPL')
  const [result, setResult] = useState('')
  return (
    <div data-testid="example-drawer-form-combobox">
    <Drawer.Root>
      <Drawer.Trigger>New order</Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>New order</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              setResult(symbol)
            }}
          >
            <Field.Root required>
              <Field.Label>Symbol</Field.Label>
              <Combobox.Root value={symbol} onValueChange={setSymbol}>
                <Combobox.Input aria-label="Symbol" />
                <Combobox.Content>
                  <Combobox.Item value="AAPL">AAPL</Combobox.Item>
                  <Combobox.Item value="MSFT">MSFT</Combobox.Item>
                  <Combobox.Item value="NVDA">NVDA</Combobox.Item>
                </Combobox.Content>
              </Combobox.Root>
              <Field.Error>Choose a symbol.</Field.Error>
            </Field.Root>
            <Button type="submit">Review order</Button>
            <output data-testid="example-drawer-form-result">{result}</output>
          </form>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
    </div>
  )
}
```

### 左侧抽屉

使用 side 从容器的另一侧打开抽屉，并保留贴边布局。

已发布源码：[`docs/examples/drawer/left.tsx`](../examples/drawer/left.tsx)。

```tsx
import { Drawer } from '@xunserver/xui'

export default function DrawerLeft() {
  return (
    <div data-testid="example-drawer-left">
      <Drawer.Root>
        <Drawer.Trigger>Open watchlist</Drawer.Trigger>
        <Drawer.Content side="left">
          <Drawer.Header>
            <Drawer.Title>Watchlist</Drawer.Title>
            <Drawer.Description>Pinned symbols for this session.</Drawer.Description>
          </Drawer.Header>
          <Drawer.Body>
            <ul style={{ display: 'grid', gap: 8, margin: 0, paddingInlineStart: 20 }}>
              <li>AAPL · Apple</li>
              <li>MSFT · Microsoft</li>
              <li>NVDA · NVIDIA</li>
            </ul>
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>Close</Drawer.Close>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </div>
  )
}
```

### 四个方向

逐个验证 top、right、bottom、left 的贴边布局、滚动与关闭操作。

已发布源码：[`docs/examples/drawer/sides.tsx`](../examples/drawer/sides.tsx)。

```tsx
import { Button, Drawer } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      sides: { top: '\u9876\u90e8', right: '\u53f3\u4fa7', bottom: '\u5e95\u90e8', left: '\u5de6\u4fa7' },
      open: (side: string) => `\u6253\u5f00${side}\u62bd\u5c49`,
      title: (side: string) => `${side}\u62bd\u5c49`,
      description: '\u6bcf\u6761\u8fb9\u4fdd\u6301\u81ea\u5df1\u7684\u8fdb\u5165\u65b9\u5411\u3002',
      close: '\u5173\u95ed',
      body: (side: string) =>
        `\u9762\u677f\u8d34\u5408${side}\u8fb9\u7f18\uff0c\u6ca1\u6709\u591a\u4f59\u5916\u8fb9\u8ddd\u6216\u53cc\u5c42\u8fb9\u6846\u3002\u6b63\u6587\u6eda\u52a8\u65f6\u6807\u9898\u4e0e\u5e95\u90e8\u64cd\u4f5c\u4fdd\u6301\u53ef\u8fbe\u3002`,
      parameter: (index: number) => `\u6267\u884c\u53c2\u6570 ${index}`,
      cancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
    },
  en: {
      sides: { top: 'top', right: 'right', bottom: 'bottom', left: 'left' },
      open: (side: string) => `Open ${side}`,
      title: (side: string) => `${side} drawer`,
      description: 'Each edge keeps its own entry direction.',
      close: 'Close',
      body: (side: string) =>
        `The panel is attached to the ${side} edge without an extra outer margin or a second border. Header and footer actions stay reachable while the body scrolls.`,
      parameter: (index: number) => `Execution parameter ${index}`,
      cancel: 'Cancel',
      save: 'Save',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

const sides = ['top', 'right', 'bottom', 'left'] as const

export default function DrawerSides() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-drawer-sides"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
    >
      {sides.map((side) => (
        <Drawer.Root key={side}>
          <Drawer.Trigger>{t.open(t.sides[side])}</Drawer.Trigger>
          <Drawer.Content side={side}>
            <Drawer.Header>
              <Drawer.Title>{t.title(t.sides[side])}</Drawer.Title>
              <Drawer.Description>{t.description}</Drawer.Description>
              <Drawer.Close aria-label={t.close}>×</Drawer.Close>
            </Drawer.Header>
            <Drawer.Body>
              <p style={{ margin: 0 }}>{t.body(t.sides[side])}</p>
              {Array.from({ length: 24 }, (_, index) => (
                <p key={index} style={{ margin: '8px 0 0' }}>
                  {t.parameter(index + 1)}
                </p>
              ))}
            </Drawer.Body>
            <Drawer.Footer>
              <Drawer.Close>{t.cancel}</Drawer.Close>
              <Button variant="primary">{t.save}</Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Root>
      ))}
    </div>
  )
}
```

### 文字关闭按钮

在头部使用较长的文字关闭按钮并保持标题对齐。

已发布源码：[`docs/examples/drawer/header-close.tsx`](../examples/drawer/header-close.tsx)。

```tsx
import { Button, Drawer } from '@xunserver/xui'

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

export default function DrawerHeaderClose() {
  const t = useP2Copy()
  return (
    <div data-testid="example-drawer-header-close">
      <Drawer.Root>
        <Drawer.Trigger>{t.drawerTrigger}</Drawer.Trigger>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>{t.drawerTitle}</Drawer.Title>
            <Drawer.Close data-testid="drawer-header-close">{t.drawerClose}</Drawer.Close>
          </Drawer.Header>
          <Drawer.Body>{t.drawerBody}</Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>{t.footerCancel}</Drawer.Close>
            <Button variant="primary">{t.drawerSave}</Button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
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
