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
  - id: list
    title: List skeleton
    description: Five rows of avatar, primary/secondary text, and a trailing value that match the real row height.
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
    - .x-skeleton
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

- `.x-skeleton`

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
      role="status"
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

### List skeleton

Five rows of avatar, primary/secondary text, and a trailing value that match the real row height.

Published source: [`docs/examples/skeleton/list.tsx`](../examples/skeleton/list.tsx).

```tsx
import { Skeleton } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: { label: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55' },
  en: { label: 'Loading records' },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function SkeletonList() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-skeleton-list"
      role="status"
      aria-busy="true"
      aria-label={t.label}
      style={{ display: 'grid', gap: 10, maxWidth: 420 }}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          style={{
            display: 'grid',
            gridTemplateColumns: '2.5rem minmax(0, 1fr) 3rem',
            alignItems: 'center',
            gap: 8,
            minHeight: 40,
          }}
        >
          <Skeleton shape="circle" />
          <div style={{ display: 'grid', gap: 4 }}>
            <Skeleton shape="text" style={{ width: `${58 + (index % 3) * 8}%` }} />
            <Skeleton shape="text" style={{ width: `${32 + (index % 2) * 6}%` }} />
          </div>
          <Skeleton shape="text" style={{ width: '100%' }} />
        </div>
      ))}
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
