---
name: Spinner
slug: spinner
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/spinner"
stability: stable
since: 1.0.0-rc.0
summary: Compact loading indicator with an accessible label.
parts:
  - name: Spinner
    props: SpinnerProps
    element: span
examples:
  - id: basic
    title: Basic usage
    description: Show a compact loading indicator with an accessible label.
  - id: sizes
    title: Three sizes
    description: Compare the sm, md, and lg sizes next to an inline loading label.
  - id: scenes
    title: Loading scenes
    description: Cover a standalone panel, inline text, and a loading button that keeps its size.
propDefaults:
  size: md
a11y:
  keyboard:
    - keys: Not focusable
      description: The spinner itself is not in the tab order.
  notes:
    - Spinner announces status through label; do not leave it as the only unlabeled loading signal.
theming:
  classes:
    - .x-spinner
    - .x-spinner-indicator
  dataAttributes:
    - data-size
  cssVariables:
    - --spinner-fg
    - --spinner-track
related:
  - alert
  - toast
  - progress
  - skeleton
whenToUse:
  - Use when work is loading but no specific progress is available.
  - Use for a compact loading indicator with an accessible label.
  - Use Spinner for activity and Skeleton for structure.
notes:
  - Spinner is not focusable; do not treat it as a button or cancel action.
  - Always provide label so screen readers know what is loading.
  - Use Progress when the completion ratio is known.
  - Avoid many simultaneous spinners; express one overall loading state.
keywords:
  - spinner
  - loading
  - busy
---

## Overview

Spinner marks a short wait. It is decorative motion plus a status label, not a progress value.

## Usage

```tsx
import { Spinner } from '@xunserver/xui'

<Spinner label="Loading positions" />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/spinner`. Only components that own browser state need a client boundary.

## Props

### `Spinner`

Props type: `SpinnerProps`. Renders `<span>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `size` | Control size. | `'sm' \| 'md' \| 'lg'` | `md` |
| `label` | Visible label text. | `string` | — |

Also accepts native `<span>` props: `id`, `className`, `style`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Not focusable**: The spinner itself is not in the tab order.

**Notes**

- Spinner announces status through label; do not leave it as the only unlabeled loading signal.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-spinner`
- `.x-spinner-indicator`

**Data attributes**

- `data-size`

**CSS variables**

- `--spinner-fg`
- `--spinner-track`

## Examples

### Basic usage

Show a compact loading indicator with an accessible label.

Published source: [`docs/examples/spinner/basic.tsx`](../examples/spinner/basic.tsx).

```tsx
import { Spinner } from '@xunserver/xui'

export default function SpinnerBasic() {
  return (
    <div data-testid="example-spinner-basic">
      <Spinner label="Loading positions" />
    </div>
  )
}
```

### Three sizes

Compare the sm, md, and lg sizes next to an inline loading label.

Published source: [`docs/examples/spinner/sizes.tsx`](../examples/spinner/sizes.tsx).

```tsx
import { Spinner } from '@xunserver/xui'

export default function SpinnerSizes() {
  return (
    <div
      data-testid="example-spinner-sizes"
      style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
    >
      <Spinner size="sm" label="Loading compact view" />
      <Spinner label="Loading positions" />
      <Spinner size="lg" label="Loading blotter" />
      <span style={{ fontSize: 'var(--x-font-size-sm)', color: 'var(--x-muted-foreground)' }}>
        Syncing positions…
      </span>
    </div>
  )
}
```

### Loading scenes

Cover a standalone panel, inline text, and a loading button that keeps its size.

Published source: [`docs/examples/spinner/scenes.tsx`](../examples/spinner/scenes.tsx).

```tsx
import { Button, Spinner } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      records: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55',
      recordsText: '\u6b63\u5728\u52a0\u8f7d\u8bb0\u5f55…',
      panel: '\u6b63\u5728\u52a0\u8f7d\u8be6\u60c5\u9762\u677f',
      saving: '\u4fdd\u5b58\u4e2d',
      cancel: '\u53d6\u6d88',
    },
  en: {
      records: 'Loading records',
      recordsText: 'Loading records…',
      panel: 'Loading position panel',
      saving: 'Saving',
      cancel: 'Cancel',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function SpinnerScenes() {
  const t = useP2Copy()
  return (
    <div data-testid="example-spinner-scenes" style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Spinner size="sm" label={t.records} />
        <span style={{ fontSize: 'var(--x-font-size-sm)' }}>{t.recordsText}</span>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 96,
          border: '1px solid var(--x-divider, var(--x-border))',
          borderRadius: 'var(--x-radius-control)',
          backgroundColor: 'var(--x-surface-sunken)',
        }}
      >
        <Spinner size="lg" label={t.panel} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Button loading>{t.saving}</Button>
        <Button variant="outline">{t.cancel}</Button>
      </div>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Alert](../alert.md) — Inline status message with five tones and an optional action.
- [Progress](../progress.md) — Determinate or indeterminate progress indicator.
- [Skeleton](../skeleton.md) — Placeholder shape for content that is still loading.
- [Toast](../toast.md) — Transient notification queue owned by Toast.Provider.
