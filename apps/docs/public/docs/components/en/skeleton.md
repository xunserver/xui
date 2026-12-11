---
name: Skeleton
slug: skeleton
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/skeleton"
stability: stable
since: 1.0.0-rc.0
summary: Placeholder shape for content that is still loading.
parts:
  - name: Skeleton
    props: SkeletonProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Show placeholder shapes during loading to keep the layout stable.
  - id: card
    title: Loading card
    description: Combine circle, text, and rect skeletons to stand in for a loading position.
propDefaults:
  shape: text
a11y:
  keyboard:
    - keys: Not focusable
      description: Skeleton is hidden from assistive technology.
  notes:
    - Skeleton is aria-hidden; loading needs a separate text or Spinner announcement.
theming:
  classes:
    - .xui-skeleton
  dataAttributes:
    - data-shape
  cssVariables:
    - --skeleton-bg
    - --skeleton-highlight
related:
  - alert
  - toast
  - progress
  - spinner
whenToUse:
  - Use while content loads and the layout should stay stable.
  - Use when placeholder shapes should resemble the final content and reduce jumping.
  - Use Skeleton for structure and Spinner for activity.
notes:
  - Skeleton is hidden from assistive technology; announce loading separately with text or Spinner.
  - Placeholder shapes should roughly match the real content and not create false expectations.
  - Remove Skeleton as soon as content arrives so it never overlaps real content.
  - Do not show Skeleton for loads shorter than a frame; it only flickers.
keywords:
  - skeleton
  - loading
  - placeholder
---

## Overview

Skeleton reserves space while content loads. It is always hidden from assistive technology.

## Usage

```tsx
import { Skeleton } from '@xunserver/xui'

<Skeleton shape="rect" />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/skeleton`. Only components that own browser state need a client boundary.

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

- **Not focusable**: Skeleton is hidden from assistive technology.

**Notes**

- Skeleton is aria-hidden; loading needs a separate text or Spinner announcement.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-skeleton`

**Data attributes**

- `data-shape`

**CSS variables**

- `--skeleton-bg`
- `--skeleton-highlight`

## Examples

### Basic usage

Show placeholder shapes during loading to keep the layout stable.

Published source: [`docs/examples/skeleton/basic.tsx`](../examples/skeleton/basic.tsx).

```tsx
import { Skeleton } from '@xunserver/xui'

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

### Loading card

Combine circle, text, and rect skeletons to stand in for a loading position.

Published source: [`docs/examples/skeleton/card.tsx`](../examples/skeleton/card.tsx).

```tsx
import { Skeleton } from '@xunserver/xui'

export default function SkeletonCard() {
  return (
    <div
      data-testid="example-skeleton-card"
      aria-busy="true"
      aria-label="Loading position"
      style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
    >
      <Skeleton shape="circle" />
      <div style={{ display: 'grid', gap: 6, flex: '1 1 auto' }}>
        <Skeleton shape="text" style={{ width: '48%' }} />
        <Skeleton shape="text" style={{ width: '72%' }} />
        <Skeleton shape="rect" style={{ height: '3rem' }} />
      </div>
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
