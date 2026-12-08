---
name: "DescriptionList"
slug: "description-list"
category: "display"
package: "@xui/react"
importPath: "@xui/react/description-list"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Semantic term and description pairs."
parts:
  - name: "DescriptionList.Root"
    props: "DescriptionListRootProps"
    element: "dl"
  - name: "DescriptionList.Term"
    props: "DescriptionListTermProps"
    element: "dt"
  - name: "DescriptionList.Description"
    props: "DescriptionListDescriptionProps"
    element: "dd"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "DescriptionList is not focusable."
  notes:
    - "Use it for read-only key/value summaries, not form inputs."
theming:
  classes:
    - ".xui-description-list"
    - ".xui-description-list-description"
    - ".xui-description-list-term"
  dataAttributes: []
  cssVariables:
    - "--description-list-term-fg"
related:
  - "badge"
  - "avatar"
  - "card"
  - "kbd"
---

## Overview

DescriptionList groups terms and their descriptions as a native `<dl>`.

## Usage

```tsx
import { DescriptionList } from '@xui/react'

<DescriptionList.Root>
  <DescriptionList.Term>Symbol</DescriptionList.Term>
  <DescriptionList.Description>AAPL</DescriptionList.Description>
</DescriptionList.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/description-list`. Only components that own browser state need a client boundary.

## Props

### `DescriptionList.Root`

Props type: `DescriptionListRootProps`. Renders `<dl>`.

No component-specific props. It accepts the native props listed below.

#### Native `<dl>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `DescriptionList.Term`

Props type: `DescriptionListTermProps`. Renders `<dt>`.

No component-specific props. It accepts the native props listed below.

#### Native `<dt>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `DescriptionList.Description`

Props type: `DescriptionListDescriptionProps`. Renders `<dd>`.

No component-specific props. It accepts the native props listed below.

#### Native `<dd>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **DescriptionList is not focusable.**: DescriptionList is not focusable.

**Notes**

- Use it for read-only key/value summaries, not form inputs.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-description-list`
- `.xui-description-list-description`
- `.xui-description-list-term`

**Data attributes**

_None._

**CSS variables**

- `--description-list-term-fg`

## Examples

### basic

Published source: [`docs/examples/description-list/basic.tsx`](../examples/description-list/basic.tsx).

```tsx
import { DescriptionList } from '@xui/react'

export default function DescriptionListBasic() {
  return (
    <div data-testid="example-description-list-basic">
      <DescriptionList.Root>
        <DescriptionList.Term>Symbol</DescriptionList.Term>
        <DescriptionList.Description>AAPL</DescriptionList.Description>
        <DescriptionList.Term>Quantity</DescriptionList.Term>
        <DescriptionList.Description>10</DescriptionList.Description>
      </DescriptionList.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Avatar](../avatar.md) — User image with initials fallback, three sizes, and two shapes.
- [Badge](../badge.md) — Compact status label with five tones.
- [Card](../card.md) — Surface composition with header, title, description, content, and footer.
- [Kbd](../kbd.md) — Keyboard key label with monospace styling.
