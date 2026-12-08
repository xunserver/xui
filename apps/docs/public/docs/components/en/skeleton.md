---
name: "Skeleton"
slug: "skeleton"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/skeleton"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Placeholder shape for content that is still loading."
parts:
  - name: "Skeleton"
    props: "SkeletonProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  shape: "text"
a11y:
  keyboard:
    - "Skeleton is hidden from assistive technology."
  notes:
    - "Skeletons are aria-hidden; announce loading with a separate status."
theming:
  classes:
    - ".xui-skeleton"
  dataAttributes:
    - "data-shape"
  cssVariables:
    - "--skeleton-bg"
related:
  - "alert"
  - "toast"
  - "progress"
  - "spinner"
---

## Overview

Skeleton reserves space while content loads. It is always hidden from assistive technology.

## Usage

```tsx
import { Skeleton } from '@xui/react'

<Skeleton shape="rect" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/skeleton`. Only components that own browser state need a client boundary.

## Props

### `Skeleton`

Props type: `SkeletonProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `shape` | Visual shape of the element. | `'text' \| 'rect' \| 'circle'` | `text` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Skeleton is hidden from assistive technology.**: Skeleton is hidden from assistive technology.

**Notes**

- Skeletons are aria-hidden; announce loading with a separate status.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-skeleton`

**Data attributes**

- `data-shape`

**CSS variables**

- `--skeleton-bg`

## Examples

### basic

Published source: [`docs/examples/skeleton/basic.tsx`](../examples/skeleton/basic.tsx).

```tsx
import { Skeleton } from '@xui/react'

export default function SkeletonBasic() {
  return (
    <div data-testid="example-skeleton-basic">
      <Skeleton shape="text" />
      <Skeleton shape="rect" />
      <Skeleton shape="circle" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Alert](../alert.md) — Inline status message with five tones and an optional action.
- [Progress](../progress.md) — Determinate or indeterminate progress indicator.
- [Spinner](../spinner.md) — Compact loading indicator with an accessible label.
- [Toast](../toast.md) — Transient notification queue owned by Toast.Provider.
