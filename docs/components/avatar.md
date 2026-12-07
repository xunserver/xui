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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
