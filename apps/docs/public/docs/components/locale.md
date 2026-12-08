---
name: Locale
nameZh: 语言环境
slug: locale
category: utility
package: "@xui/react"
importPath: "@xui/react/locale"
stability: stable
since: 1.0.0
summary: 向 XUI 组件提供 BCP 47 语言标签，不改变文档方向。
parts:
  - name: LocaleProvider
    props: LocaleProviderProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在子树中提供语言标签，并展示组件读取到的值。
typeShapes:
  - LocaleProviderProps
propDefaults: {}
a11y:
  keyboard:
    - keys: 不可聚焦
      descriptionZh: LocaleProvider 不添加可聚焦元素。
  notes:
    - LocaleProvider 不修改文档语言；整页语言仍由 html lang 决定。
theming:
  classes: []
  dataAttributes: []
  cssVariables: []
related:
  - field
contentLocale: zh-CN
whenToUse:
  - 需要向 XUI 组件提供 BCP 47 语言标签时使用。
  - 需要在子树中覆盖默认语言、但不改变文档方向时使用。
  - 需要为未来的日期、数字格式化组件准备统一语言上下文时使用。
notes:
  - LocaleProvider 不添加 DOM 包裹，也不修改 document.lang 或 dir。
  - 需要整页语言与方向时由应用设置 html lang/dir，不要依赖 LocaleProvider。
  - 默认语言是 en；没有 Provider 时组件使用默认值。
  - 语言标签必须是有效 BCP 47；不要传入展示名称。
keywords:
  - 语言环境
  - 本地化
  - locale
  - bcp 47
  - provider
  - language
propsZh:
  locale: 传给子树的 BCP 47 语言标签，例如 zh-CN 或 de-DE。
---

## Overview

LocaleProvider 向子树提供 BCP 47 语言标签，不添加 DOM 包裹，也不修改文档的 `lang` 或 `dir`。默认语言是 `en`。

## Usage

需要为组件提供语言上下文时使用；整页语言与方向仍由应用设置 `html lang/dir`。

```tsx
import { LocaleProvider, useLocale } from '@xui/react'

function LocaleLabel() {
  return <span>{useLocale()}</span>
}

<LocaleProvider locale="de-DE">
  <LocaleLabel />
</LocaleProvider>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/locale` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `LocaleProvider`

属性类型：`LocaleProviderProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `locale` | 传给子树的 BCP 47 语言标签，例如 zh-CN 或 de-DE。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### 类型结构

#### `LocaleProviderProps`

```ts
export interface LocaleProviderProps {
    locale: string;
    children?: ReactNode;
}
```

## Accessibility

The provider adds no focusable element, landmark, or live region. W1 does not add a direction/RTL surface; that remains a recorded gap.

**键盘**

- **不可聚焦**：LocaleProvider 不添加可聚焦元素。

**语义说明**

- LocaleProvider 不修改文档语言；整页语言仍由 html lang 决定。

## Theming

LocaleProvider has no classes, data attributes, or CSS variables.

**类名**

_None._

**数据属性**

_None._

**CSS 变量**

_None._

## Examples

### 基础用法

在子树中提供语言标签，并展示组件读取到的值。

已发布源码：[`docs/examples/locale/basic.tsx`](../examples/locale/basic.tsx)。

```tsx
import { Button, LocaleProvider, useLocale } from '@xui/react'

function LocaleReadout() {
  return <span data-testid="locale-example-value">{useLocale()}</span>
}

export default function LocaleBasic() {
  return (
    <div data-testid="example-locale-basic">
      <LocaleProvider locale="de-DE">
        <Button>
          Locale: <LocaleReadout />
        </Button>
      </LocaleProvider>
    </div>
  )
}
```

## Related

Field owns label, description, error, invalid, disabled, and required semantics.

- [表单域](./field.md) — 组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。
