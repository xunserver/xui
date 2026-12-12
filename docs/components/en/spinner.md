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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
