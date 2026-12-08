---
name: Breadcrumb
slug: breadcrumb
category: navigation
package: "@xui/react"
importPath: "@xui/react/breadcrumb"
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
    description: Show the path from the root to the current page, with the current page not linked.
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      description: Move through path links in normal tab order.
  notes:
    - The current page uses aria-current="page"; the breadcrumb container needs an accessible name.
theming:
  classes:
    - .xui-breadcrumb
    - .xui-breadcrumb-item
    - .xui-breadcrumb-link
    - .xui-breadcrumb-list
    - .xui-breadcrumb-page
    - .xui-breadcrumb-separator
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
  - 面包屑
  - 路径
  - 层级
  - breadcrumb
  - navigation
  - current page
---

## Overview

Breadcrumb shows the path to the current page. Intermediate items are links; the final item is a page marker.

## Usage

```tsx
import { Breadcrumb } from '@xui/react'

<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item><Breadcrumb.Link href="/components/">Components</Breadcrumb.Link></Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item><Breadcrumb.Page>Button</Breadcrumb.Page></Breadcrumb.Item>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/breadcrumb`. Only components that own browser state need a client boundary.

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
