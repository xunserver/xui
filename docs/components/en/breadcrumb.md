---
name: Breadcrumb
slug: breadcrumb
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/breadcrumb"
stability: stable
since: 1.0.0-rc.0
summary: Semantic trail of links ending in the current page.
parts:
  - name: Breadcrumb.Root
    props: BreadcrumbRootProps
    element: nav
  - name: Breadcrumb.List
    props: BreadcrumbListProps
    element: ol
  - name: Breadcrumb.Item
    props: BreadcrumbItemProps
    element: li
  - name: Breadcrumb.Link
    props: BreadcrumbLinkProps
    element: a
  - name: Breadcrumb.Page
    props: BreadcrumbPageProps
    element: span
  - name: Breadcrumb.Separator
    props: BreadcrumbSeparatorProps
    element: li
examples:
  - id: basic
    title: Basic usage
    description: A three-level Workspace / Strategies / Mean reversion path with low-noise arrow separators.
  - id: long-path
    title: Long path in a narrow container
    description: Six levels and an 80-character ID wrap naturally in a 240px container while keeping the current page and nearest parent.
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      description: Move through path links in normal tab order.
  notes:
    - The current page uses aria-current="page"; the breadcrumb container needs an accessible name.
theming:
  classes:
    - .x-breadcrumb
    - .x-breadcrumb-item
    - .x-breadcrumb-link
    - .x-breadcrumb-list
    - .x-breadcrumb-page
    - .x-breadcrumb-separator
  dataAttributes:
    - data-state
  cssVariables:
    - --breadcrumb-current-fg
    - --breadcrumb-fg
related:
  - tabs
  - accordion
  - collapsible
  - pagination
whenToUse:
  - Use to show the current location and a return path in hierarchical pages.
  - Use when pages are deep and users may arrive from an external link.
  - Use when the current page should stay non-interactive and expose aria-current.
notes:
  - Breadcrumb is not primary navigation; keep top-level entries in the header or side navigation.
  - The current page must not be a link; mark it with Breadcrumb.Page and aria-current.
  - Match the real information architecture; do not add fake levels.
  - On narrow screens keep the last two levels rather than squeezing the full path into one line.
keywords:
  - breadcrumb
  - navigation
  - current page
---

## Overview

Breadcrumb shows the path to the current page. Intermediate items are links; the final item is a page marker.

The trail uses 12px secondary text and 4px gaps, with 28px control height for links and the current page. The current page is distinguished by 600 weight, foreground color, and `aria-current`, not color alone. Separators stay `aria-hidden` and out of the tab order.

## Usage

`Breadcrumb.Separator` defaults to `/`. Pass a legal glyph such as `›` through `children` for a lighter arrow; no icon runtime or new prop is added.

```tsx
import { Breadcrumb } from '@xunserver/xui'

<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item><Breadcrumb.Link href="/components/">Components</Breadcrumb.Link></Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item><Breadcrumb.Page>Button</Breadcrumb.Page></Breadcrumb.Item>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/breadcrumb`. Only components that own browser state need a client boundary.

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
