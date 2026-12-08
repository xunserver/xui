---
name: "Card"
slug: "card"
category: "display"
package: "@xui/react"
importPath: "@xui/react/card"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Surface composition with header, title, description, content, and footer."
parts:
  - name: "Card.Root"
    props: "CardRootProps"
    element: "div"
  - name: "Card.Header"
    props: "CardHeaderProps"
    element: "div"
  - name: "Card.Title"
    props: "CardTitleProps"
    element: "h3"
  - name: "Card.Description"
    props: "CardDescriptionProps"
    element: "p"
  - name: "Card.Content"
    props: "CardContentProps"
    element: "div"
  - name: "Card.Footer"
    props: "CardFooterProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Card is a container; focus behavior comes from its contents."
  notes:
    - "Card is a surface primitive, not a clickable component."
theming:
  classes:
    - ".xui-card"
    - ".xui-card-content"
    - ".xui-card-description"
    - ".xui-card-footer"
    - ".xui-card-header"
    - ".xui-card-title"
  dataAttributes: []
  cssVariables:
    - "--card-bg"
    - "--card-border"
related:
  - "badge"
  - "avatar"
  - "kbd"
  - "separator"
---

## Overview

Card groups related content on a raised surface. Headings and structure come from the composed parts.

## Usage

```tsx
import { Card } from '@xui/react'

<Card.Root>
  <Card.Header><Card.Title>Account</Card.Title></Card.Header>
  <Card.Content>Balance</Card.Content>
</Card.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/card`. Only components that own browser state need a client boundary.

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
