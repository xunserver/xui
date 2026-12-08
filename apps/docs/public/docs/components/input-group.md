---
name: InputGroup
nameZh: 输入框组
slug: input-group
category: forms
package: "@xui/react"
importPath: "@xui/react/input-group"
stability: stable
since: 1.0.0-rc.0
summary: 在输入框周围添加前缀、后缀、附加项和操作。
parts:
  - name: InputGroup.Root
    props: InputGroupRootProps
    element: div
  - name: InputGroup.Prefix
    props: InputGroupPrefixProps
    element: span
  - name: InputGroup.Suffix
    props: InputGroupSuffixProps
    element: span
  - name: InputGroup.Addon
    props: InputGroupAddonProps
    element: span
  - name: InputGroup.Action
    props: InputGroupActionProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在输入框前后组合文本前缀与附加操作。
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 焦点按正常顺序进入输入框与附加操作。
  notes:
    - 前后缀只是视觉辅助；标签和说明仍通过 Field 关联到输入框。
theming:
  classes:
    - .xui-input-group
    - .xui-input-group-action
    - .xui-input-group-addon
    - .xui-input-group-prefix
    - .xui-input-group-suffix
  dataAttributes: []
  cssVariables:
    - --input-group-bg
    - --input-group-border
related:
  - field
  - input
  - textarea
  - number-field
contentLocale: zh-CN
whenToUse:
  - 需要在输入框前后放置前缀、后缀、单位或附加操作时使用。
  - 需要让输入框与按钮、图标或文本形成一个视觉整体时使用。
  - 需要保持原生输入框语义、只增加外层布局时使用。
notes:
  - InputGroup 只负责视觉组合，不持有值，也不改变输入框的原生 API。
  - 前缀/后缀文本不应替代标签；标签仍由 Field 提供。
  - 需要多个独立输入时不要硬塞进一个 InputGroup；使用 Field 组合。
  - 附加按钮必须有可访问名称；不要只用图标表达操作。
keywords:
  - 输入框组
  - 前后缀
  - 附加操作
  - input group
  - prefix
  - suffix
  - addon
---

## Overview

InputGroup 在输入框前后组合前缀、后缀、单位或附加操作，让它们形成一个视觉整体。它只负责组合，不持有值，也不改变原生输入 API。

## Usage

需要前后缀或附加按钮时使用；标签和说明仍由 Field 提供。

```tsx
import { Input, InputGroup } from '@xui/react'

<InputGroup.Root>
  <InputGroup.Prefix>$</InputGroup.Prefix>
  <Input aria-label="Notional" />
  <InputGroup.Suffix>USD</InputGroup.Suffix>
</InputGroup.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/input-group` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `InputGroup.Root`

属性类型：`InputGroupRootProps`。渲染为 `<div>`。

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

### `InputGroup.Prefix`

属性类型：`InputGroupPrefixProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

### `InputGroup.Suffix`

属性类型：`InputGroupSuffixProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

### `InputGroup.Addon`

属性类型：`InputGroupAddonProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

### `InputGroup.Action`

属性类型：`InputGroupActionProps`。渲染为 `<div>`。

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

- **Tab**：焦点按正常顺序进入输入框与附加操作。

**语义说明**

- 前后缀只是视觉辅助；标签和说明仍通过 Field 关联到输入框。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-input-group`
- `.xui-input-group-action`
- `.xui-input-group-addon`
- `.xui-input-group-prefix`
- `.xui-input-group-suffix`

**数据属性**

_None._

**CSS 变量**

- `--input-group-bg`
- `--input-group-border`

## Examples

### 基础用法

在输入框前后组合文本前缀与附加操作。

已发布源码：[`docs/examples/input-group/basic.tsx`](../examples/input-group/basic.tsx)。

```tsx
import { Input, InputGroup } from '@xui/react'

export default function InputGroupBasic() {
  return (
    <div data-testid="example-input-group-basic">
      <InputGroup.Root>
        <InputGroup.Prefix>$</InputGroup.Prefix>
        <Input aria-label="Notional" defaultValue="2500" />
        <InputGroup.Suffix>USD</InputGroup.Suffix>
      </InputGroup.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [表单域](./field.md) — 组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。
- [输入框](./input.md) — 采用 XUI 控件外观的原生文本输入框。
- [数字输入框](./number-field.md) — 具有原生数字语义的数字输入框。
- [多行文本框](./textarea.md) — 采用 XUI 控件外观的原生多行文本输入控件。
