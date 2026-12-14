---
name: Avatar
slug: avatar
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/avatar"
stability: stable
since: 1.0.0-rc.0
summary: User image with initials fallback, three sizes, and two shapes.
parts:
  - name: Avatar
    props: AvatarProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Show an image avatar and an initials fallback across sizes and shapes.
  - id: matrix
    title: Sizes and shapes
    description: sm, md, and lg with circle and square; sizes stay fixed across densities.
propDefaults:
  size: md
  shape: circle
a11y:
  keyboard:
    - keys: Not focusable
      description: The avatar itself is not in the tab order.
  notes:
    - Images need alt text; decorative avatars should use empty alt or be hidden from assistive technology.
theming:
  classes:
    - .x-avatar
    - .x-avatar-fallback
    - .x-avatar-image
  dataAttributes:
    - data-shape
    - data-size
  cssVariables:
    - --avatar-bg
    - --avatar-fg
related:
  - badge
  - card
  - kbd
  - separator
whenToUse:
  - Use to represent a user or entity in lists, comments, or account areas.
  - Use when a missing or broken image needs an initials or placeholder fallback.
  - Use the three sizes and two shapes to match different densities.
notes:
  - Provide alt for the image; the initials fallback should derive a stable short form from the name.
  - sm/md/lg are fixed at 20/28/36px and independent of density; changing size never changes the API.
  - Avatar itself is not focusable or clickable; place it inside a button or link when it opens an account menu.
  - Hide purely decorative avatars from assistive technology to avoid repeating the name.
  - "Images use object-fit: cover; the fallback uses a neutral low-saturation surface with readable foreground."
  - "Known limitation: changing src after an image failure does not retry; the initials fallback remains (same as ce807e4) and the box stays stable."
  - Do not carry critical state in an Avatar; use Badge or separate text.
keywords:
  - avatar
  - profile
  - initials
---

## Overview

Avatar shows a person or entity image and falls back to initials from `name`. Sizes are fixed at 20/28/36px and stay independent of density; circle and square shapes share the same surface and foreground.

## Usage

```tsx
import { Avatar } from '@xunserver/xui'

<Avatar name="Ada Lovelace" />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/avatar`. Only components that own browser state need a client boundary.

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
