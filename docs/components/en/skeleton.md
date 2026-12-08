---
name: "Skeleton"
slug: "skeleton"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/skeleton"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Placeholder shape for content that is still loading."
parts:
  - name: "Skeleton"
    props: "SkeletonProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  shape: "text"
a11y:
  keyboard:
    - "Skeleton is hidden from assistive technology."
  notes:
    - "Skeletons are aria-hidden; announce loading with a separate status."
theming:
  classes:
    - ".xui-skeleton"
  dataAttributes:
    - "data-shape"
  cssVariables:
    - "--skeleton-bg"
related:
  - "alert"
  - "toast"
  - "progress"
  - "spinner"
---

## Overview

Skeleton reserves space while content loads. It is always hidden from assistive technology.

## Usage

```tsx
import { Skeleton } from '@xui/react'

<Skeleton shape="rect" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/skeleton`. Only components that own browser state need a client boundary.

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
