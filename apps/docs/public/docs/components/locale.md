---
name: "Locale"
nameZh: "语言环境"
slug: "locale"
category: "utility"
package: "@xui/react"
importPath: "@xui/react/locale"
stability: "stable"
since: "1.0.0"
summary: "向 XUI 组件提供 BCP 47 语言标签，不改变文档方向。"
parts:
  - name: "LocaleProvider"
    props: "LocaleProviderProps"
    element: "div"
examples:
  - id: "basic"
typeShapes:
  - "LocaleProviderProps"
propDefaults: {}
a11y:
  keyboard:
    - "LocaleProvider adds no focusable element and does not change keyboard order."
  notes:
    - "LocaleProvider adds no DOM wrapper and does not change the document lang or direction."
    - "Future date and number formatting components will read the nearest provider; the default locale is en."
theming:
  classes: []
  dataAttributes: []
  cssVariables: []
related: ["field"]
---

## Overview

`LocaleProvider` supplies a BCP 47 locale tag to XUI components that format dates, times, or numbers. It renders no host element.

## Usage

```tsx
import { LocaleProvider, useLocale } from '@xui/react'

function LocaleLabel() {
  return <span>{useLocale()}</span>
}

<LocaleProvider locale="de-DE">
  <LocaleLabel />
</LocaleProvider>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/locale`. `LocaleProvider` is a client component; a Server Component may render it around server children. Only components that own browser state need a client boundary. `useLocale` is client-only. The provider does not set `lang`, direction, or a time zone.

## Props

### `LocaleProvider`

属性类型：`LocaleProviderProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `locale` | 用于格式化的 BCP 47 语言标签。 | `string` | — |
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

- **LocaleProvider adds no focusable element and does not change keyboard order.**：待补充。

**语义说明**

- 待补充。
- 待补充。

## Theming

LocaleProvider has no classes, data attributes, or CSS variables.

**类名**

_None._

**数据属性**

_None._

**CSS 变量**

_None._

## Examples

### basic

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
