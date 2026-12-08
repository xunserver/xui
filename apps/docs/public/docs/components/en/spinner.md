---
name: "Spinner"
slug: "spinner"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/spinner"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Compact loading indicator with an accessible label."
parts:
  - name: "Spinner"
    props: "SpinnerProps"
    element: "span"
examples:
  - id: "basic"
propDefaults: 
  size: "md"
a11y:
  keyboard:
    - "Spinner is not focusable."
  notes:
    - "Spinner announces a status through its label."
theming:
  classes:
    - ".xui-spinner"
    - ".xui-spinner-indicator"
  dataAttributes:
    - "data-size"
  cssVariables:
    - "--spinner-fg"
related:
  - "alert"
  - "toast"
  - "progress"
  - "skeleton"
---

## Overview

Spinner marks a short wait. It is decorative motion plus a status label, not a progress value.

## Usage

```tsx
import { Spinner } from '@xui/react'

<Spinner label="Loading positions" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/spinner`. Only components that own browser state need a client boundary.

## Props

### `Spinner`

Props type: `SpinnerProps`. Renders `<span>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `size` | Control size. | `'sm' \| 'md' \| 'lg'` | `md` |
| `label` | Visible label text. | `string` | — |

Also accepts native `<span>` props: `id`, `className`, `style`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Spinner is not focusable.**: Spinner is not focusable.

**Notes**

- Spinner announces a status through its label.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-spinner`
- `.xui-spinner-indicator`

**Data attributes**

- `data-size`

**CSS variables**

- `--spinner-fg`

## Examples

### basic

Published source: [`docs/examples/spinner/basic.tsx`](../examples/spinner/basic.tsx).

```tsx
import { Spinner } from '@xui/react'

export default function SpinnerBasic() {
  return (
    <div data-testid="example-spinner-basic">
      <Spinner label="Loading positions" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Alert](../alert.md) — Inline status message with five tones and an optional action.
- [Progress](../progress.md) — Determinate or indeterminate progress indicator.
- [Skeleton](../skeleton.md) — Placeholder shape for content that is still loading.
- [Toast](../toast.md) — Transient notification queue owned by Toast.Provider.
