---
name: "Progress"
slug: "progress"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/progress"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Determinate or indeterminate progress indicator."
parts:
  - name: "Progress"
    props: "ProgressProps"
    element: "progress"
examples:
  - id: "basic"
propDefaults: 
  max: "100"
a11y:
  keyboard:
    - "Progress is not focusable."
  notes:
    - "Omit value for indeterminate progress; provide label for its accessible name."
theming:
  classes:
    - ".xui-progress"
  dataAttributes:
    - "data-state"
  cssVariables:
    - "--progress-bar"
    - "--progress-track"
related:
  - "alert"
  - "toast"
  - "spinner"
  - "skeleton"
---

## Overview

Progress reports task completion. Omit `value` when the duration is unknown.

## Usage

```tsx
import { Progress } from '@xui/react'

<Progress value={60} max={100} label="Upload" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/progress`. Only components that own browser state need a client boundary.

## Props

### `Progress`

Props type: `ProgressProps`. Renders `<progress>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `number` | — |
| `max` | Maximum selectable value. | `number` | `100` |
| `label` | Visible label text. | `string` | — |

Also accepts native `<progress>` props: `value`, `max`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Progress is not focusable.**: Progress is not focusable.

**Notes**

- Omit value for indeterminate progress; provide label for its accessible name.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-progress`

**Data attributes**

- `data-state`

**CSS variables**

- `--progress-bar`
- `--progress-track`

## Examples

### basic

Published source: [`docs/examples/progress/basic.tsx`](../examples/progress/basic.tsx).

```tsx
import { Progress } from '@xui/react'

export default function ProgressBasic() {
  return (
    <div data-testid="example-progress-basic">
      <Progress value={60} max={100} label="Upload progress" />
      <Progress label="Indeterminate progress" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Alert](../alert.md) — Inline status message with five tones and an optional action.
- [Skeleton](../skeleton.md) — Placeholder shape for content that is still loading.
- [Spinner](../spinner.md) — Compact loading indicator with an accessible label.
- [Toast](../toast.md) — Transient notification queue owned by Toast.Provider.
