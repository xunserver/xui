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
  - avatar
  - profile
  - initials
---

## Overview

Avatar shows a person or entity image and falls back to initials from `name`.

## Usage

```tsx
import { Avatar } from '@xunserver/xui'

<Avatar name="Ada Lovelace" />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/avatar`. Only components that own browser state need a client boundary.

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

- **Not focusable**: The avatar itself is not in the tab order.

**Notes**

- Images need alt text; decorative avatars should use empty alt or be hidden from assistive technology.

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

### Basic usage

Show an image avatar and an initials fallback across sizes and shapes.

Published source: [`docs/examples/avatar/basic.tsx`](../examples/avatar/basic.tsx).

```tsx
import { Avatar } from '@xunserver/xui'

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
