---
name: Locale
slug: locale
category: utility
package: "@xunserver/xui"
importPath: "@xunserver/xui/locale"
stability: stable
since: 1.0.0
summary: Provides a BCP 47 locale tag to XUI components without adding document direction.
parts:
  - name: LocaleProvider
    props: LocaleProviderProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Provide a locale tag to a subtree and show the value a component reads.
typeShapes:
  - LocaleProviderProps
propDefaults: {}
a11y:
  keyboard:
    - keys: Not focusable
      description: LocaleProvider adds no focusable element.
  notes:
    - LocaleProvider does not change the document language; html lang still controls the page.
theming:
  classes: []
  dataAttributes: []
  cssVariables: []
related:
  - field
whenToUse:
  - Use to provide a BCP 47 locale tag to XUI components.
  - Use to override the default locale for a subtree without changing document direction.
  - Use to prepare a shared locale context for future date and number formatting components.
notes:
  - LocaleProvider adds no DOM wrapper and does not change document.lang or dir.
  - The application sets html lang/dir for page-level language and direction.
  - The default locale is en; components use it when no provider is present.
  - Use a valid BCP 47 tag, not a display name.
keywords:
  - locale
  - bcp 47
  - provider
  - language
---

## Overview

`LocaleProvider` supplies a BCP 47 locale tag to XUI components that format dates, times, or numbers. It renders no host element.

## Usage

```tsx
import { LocaleProvider, useLocale } from '@xunserver/xui'

function LocaleLabel() {
  return <span>{useLocale()}</span>
}

<LocaleProvider locale="de-DE">
  <LocaleLabel />
</LocaleProvider>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/locale`. `LocaleProvider` is a client component; a Server Component may render it around server children. Only components that own browser state need a client boundary. `useLocale` is client-only. The provider does not set `lang`, direction, or a time zone.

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

- **Not focusable**: LocaleProvider adds no focusable element.

**Notes**

- LocaleProvider does not change the document language; html lang still controls the page.

## Theming

LocaleProvider has no classes, data attributes, or CSS variables.

**Classes**

_None._

**Data attributes**

_None._

**CSS variables**

_None._

## Examples

### Basic usage

Provide a locale tag to a subtree and show the value a component reads.

Published source: [`docs/examples/locale/basic.tsx`](../examples/locale/basic.tsx).

```tsx
import { Button, LocaleProvider, useLocale } from '@xunserver/xui'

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
