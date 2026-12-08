---
name: "Locale"
slug: "locale"
category: "utility"
package: "@xui/react"
importPath: "@xui/react/locale"
stability: "stable"
since: "1.0.0"
summary: "Provides a BCP 47 locale tag to XUI components without adding document direction."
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

Props type: `LocaleProviderProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `locale` | BCP 47 locale tag used for formatting. | `string` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### Type shapes

#### `LocaleProviderProps`

```ts
export interface LocaleProviderProps {
    locale: string;
    children?: ReactNode;
}
```

## Accessibility

The provider adds no focusable element, landmark, or live region. W1 does not add a direction/RTL surface; that remains a recorded gap.

**Keyboard**

- **LocaleProvider adds no focusable element and does not change keyboard order.**: LocaleProvider adds no focusable element and does not change keyboard order.

**Notes**

- LocaleProvider adds no DOM wrapper and does not change the document lang or direction.
- Future date and number formatting components will read the nearest provider; the default locale is en.

## Theming

LocaleProvider has no classes, data attributes, or CSS variables.

**Classes**

_None._

**Data attributes**

_None._

**CSS variables**

_None._

## Examples

### basic

Published source: [`docs/examples/locale/basic.tsx`](../examples/locale/basic.tsx).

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

- [Field](../field.md) — Composes a label, control, description, and error with shared ids and ARIA.
