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

- `.x-avatar`
- `.x-avatar-fallback`
- `.x-avatar-image`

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

### Sizes and shapes

sm, md, and lg with circle and square; sizes stay fixed across densities.

Published source: [`docs/examples/avatar/matrix.tsx`](../examples/avatar/matrix.tsx).

```tsx
import { Avatar, useLocale } from '@xunserver/xui'

export default function AvatarMatrix() {
  const chinese = useLocale().startsWith('zh')
  const chineseName = '\u6768\u5c0f\u660e'
  return (
    <div
      data-testid="example-avatar-matrix"
      style={{ display: 'grid', gap: 12, justifyItems: 'start' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar size="sm" name="Alex Chen" />
        <Avatar size="sm" name="Alex Chen" shape="square" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar size="md" name={chinese ? chineseName : 'Mei Chen'} />
        <Avatar size="md" name={chinese ? chineseName : 'Mei Chen'} shape="square" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar size="lg" name="A" />
        <Avatar size="lg" name="A" shape="square" />
      </div>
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
