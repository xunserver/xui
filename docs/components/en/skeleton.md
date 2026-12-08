---
name: Skeleton
slug: skeleton
category: feedback
package: "@xui/react"
importPath: "@xui/react/skeleton"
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
propDefaults:
  shape: text
a11y:
  keyboard:
    - keys: 不可聚焦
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
  - 骨架屏
  - 加载占位
  - skeleton
  - loading
  - placeholder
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
