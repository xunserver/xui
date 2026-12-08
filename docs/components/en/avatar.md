---
name: Avatar
slug: avatar
category: display
package: "@xui/react"
importPath: "@xui/react/avatar"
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
propDefaults:
  size: md
  shape: circle
a11y:
  keyboard:
    - keys: 不可聚焦
      description: The avatar itself is not in the tab order.
  notes:
    - Images need alt text; decorative avatars should use empty alt or be hidden from assistive technology.
theming:
  classes:
    - .xui-avatar
    - .xui-avatar-fallback
    - .xui-avatar-image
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
  - Avatar itself is not focusable or clickable; place it inside a button or link when it opens an account menu.
  - Hide purely decorative avatars from assistive technology to avoid repeating the name.
  - Do not carry critical state in an Avatar; use Badge or separate text.
keywords:
  - 头像
  - 用户
  - 首字母
  - avatar
  - profile
  - initials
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
