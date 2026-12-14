---
name: DescriptionList
slug: description-list
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/description-list"
stability: stable
since: 1.0.0-rc.0
summary: Semantic term and description pairs.
parts:
  - name: DescriptionList.Root
    props: DescriptionListRootProps
    element: dl
  - name: DescriptionList.Term
    props: DescriptionListTermProps
    element: dt
  - name: DescriptionList.Description
    props: DescriptionListDescriptionProps
    element: dd
examples:
  - id: basic
    title: Basic usage
    description: Show read-only term and description pairs.
  - id: detail
    title: Detail pairs
    description: Eight detail pairs with Badge, Kbd, a link, a long ID, and an empty value.
propDefaults: {}
a11y:
  keyboard:
    - keys: Not focusable
      description: The description list itself is not in the tab order.
  notes:
    - Use native dl/dt/dd structure so screen readers associate terms and descriptions.
theming:
  classes:
    - .x-description-list
    - .x-description-list-description
    - .x-description-list-term
  dataAttributes: []
  cssVariables:
    - --description-list-term-fg
related:
  - badge
  - avatar
  - card
  - kbd
whenToUse:
  - Use for read-only term/value pairs such as order summaries or account details.
  - Use when semantic dl/dt/dd markup fits better than a table.
  - Use to arrange key/value groups inside detail panels or cards.
notes:
  - DescriptionList is read-only and does not carry inputs or editing.
  - Use Table for sortable, comparable columns and DataGrid for large datasets.
  - Every term must have a description; do not use empty dd placeholders.
  - Terms use 12px muted foreground and descriptions use 13px foreground; values can combine Badge, Kbd, and links.
  - Wide detail areas keep two aligned columns and narrow areas stack naturally; layout still belongs to the surrounding container, so do not treat DescriptionList as a grid system.
keywords:
  - description list
  - term
  - definition
---

## Overview

DescriptionList groups terms and their descriptions as a native `<dl>`. Terms use 12px muted foreground, descriptions use 13px foreground, wide areas keep two aligned columns, and narrow areas stack naturally.

## Usage

```tsx
import { DescriptionList } from '@xunserver/xui'

<DescriptionList.Root>
  <DescriptionList.Term>Symbol</DescriptionList.Term>
  <DescriptionList.Description>AAPL</DescriptionList.Description>
</DescriptionList.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/description-list`. Only components that own browser state need a client boundary.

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
