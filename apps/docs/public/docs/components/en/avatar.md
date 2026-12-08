---
name: "Avatar"
slug: "avatar"
category: "display"
package: "@xui/react"
importPath: "@xui/react/avatar"
stability: "stable"
since: "1.0.0-rc.0"
summary: "User image with initials fallback, three sizes, and two shapes."
parts:
  - name: "Avatar"
    props: "AvatarProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  size: "md"
  shape: "circle"
a11y:
  keyboard:
    - "Avatar is not focusable."
  notes:
    - "Provide alt with the image and name for the initials fallback."
theming:
  classes:
    - ".xui-avatar"
    - ".xui-avatar-fallback"
    - ".xui-avatar-image"
  dataAttributes:
    - "data-shape"
    - "data-size"
  cssVariables:
    - "--avatar-bg"
    - "--avatar-fg"
related:
  - "badge"
  - "card"
  - "kbd"
  - "separator"
---

## Overview

Avatar shows a person or entity image and falls back to initials from `name`.

## Usage

```tsx
import { Avatar } from '@xui/react'

<Avatar name="Ada Lovelace" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/avatar`. Only components that own browser state need a client boundary.

## Props

### `Avatar`

Props type: `AvatarProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `src` | Image source URL. | `string` | — |
| `alt` | Alternative text for the image. | `string` | — |
| `name` | Form field name submitted with the form. | `string` | — |
| `size` | Control size. | `'sm' \| 'md' \| 'lg'` | `md` |
| `shape` | Visual shape of the element. | `'circle' \| 'square'` | `circle` |
| `onError` | Called when the image fails to load. | `ReactEventHandler<HTMLImageElement>` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Avatar is not focusable.**: Avatar is not focusable.

**Notes**

- Provide alt with the image and name for the initials fallback.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-avatar`
- `.xui-avatar-fallback`
- `.xui-avatar-image`

**Data attributes**

- `data-shape`
- `data-size`

**CSS variables**

- `--avatar-bg`
- `--avatar-fg`

## Examples

### basic

Published source: [`docs/examples/avatar/basic.tsx`](../examples/avatar/basic.tsx).

```tsx
import { Avatar } from '@xui/react'

export default function AvatarBasic() {
  return (
    <div data-testid="example-avatar-basic">
      <Avatar name="Ada Lovelace" size="md" />
      <Avatar name="Grace Hopper" size="lg" shape="square" />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Badge](../badge.md) — Compact status label with five tones.
- [Card](../card.md) — Surface composition with header, title, description, content, and footer.
- [Kbd](../kbd.md) — Keyboard key label with monospace styling.
- [Separator](../separator.md) — Horizontal or vertical rule with optional decorative semantics.
