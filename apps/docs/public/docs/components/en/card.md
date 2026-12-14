---
name: Card
slug: card
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/card"
stability: stable
since: 1.0.0-rc.0
summary: Surface composition with header, title, description, content, and footer.
parts:
  - name: Card.Root
    props: CardRootProps
    element: div
  - name: Card.Header
    props: CardHeaderProps
    element: div
  - name: Card.Title
    props: CardTitleProps
    element: h3
  - name: Card.Description
    props: CardDescriptionProps
    element: p
  - name: Card.Content
    props: CardContentProps
    element: div
  - name: Card.Footer
    props: CardFooterProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Organize related content with a header, body, and footer.
  - id: stats
    title: Statistics summary
    description: A standalone statistics card with a main value, helper text, and footer.
propDefaults: {}
a11y:
  keyboard:
    - keys: Not focusable
      description: The card itself is not focusable; focus comes from its contents.
  notes:
    - Card needs no role; keep heading levels consistent with the page structure.
theming:
  classes:
    - .x-card
    - .x-card-content
    - .x-card-description
    - .x-card-footer
    - .x-card-header
    - .x-card-title
  dataAttributes: []
  cssVariables:
    - --card-bg
    - --card-border
related:
  - badge
  - avatar
  - kbd
  - separator
whenToUse:
  - Use to group related content into a bounded surface.
  - Use when you need fixed regions such as header, title, description, body, and footer.
  - Use to separate peer information blocks in dense layouts.
notes:
  - Card is a surface container, not a clickable component; put links or buttons in the title or a dedicated area.
  - Do not use Card for page layout; leave layout to Tailwind or Panel.
  - One card should express one topic; do not mix unrelated tasks.
  - Padding follows `--x-card-padding` (12/16/20px); Header, Content, and Footer add no default section borders.
  - Missing optional parts should leave no ghost padding or empty strip; the card itself is not a tab stop.
  - Use Collapsible for collapsible content and Dialog for modal content.
keywords:
  - card
  - surface
  - content
---

## Overview

Card groups related content on a single content surface. Padding follows `--x-card-padding`, sections have no default borders or heavy shadow, and headings and structure come from the composed parts.

## Usage

```tsx
import { Card } from '@xunserver/xui'

<Card.Root>
  <Card.Header><Card.Title>Account</Card.Title></Card.Header>
  <Card.Content>Balance</Card.Content>
</Card.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/card`. Only components that own browser state need a client boundary.

## Props

### `Card.Root`

Props type: `CardRootProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Card.Header`

Props type: `CardHeaderProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Card.Title`

Props type: `CardTitleProps`. Renders `<h3>`.

No component-specific props. It accepts the native props listed below.

#### Native `<h3>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Card.Description`

Props type: `CardDescriptionProps`. Renders `<p>`.

No component-specific props. It accepts the native props listed below.

#### Native `<p>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Card.Content`

Props type: `CardContentProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Card.Footer`

Props type: `CardFooterProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Not focusable**: The card itself is not focusable; focus comes from its contents.

**Notes**

- Card needs no role; keep heading levels consistent with the page structure.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-card`
- `.x-card-content`
- `.x-card-description`
- `.x-card-footer`
- `.x-card-header`
- `.x-card-title`

**Data attributes**

_None._

**CSS variables**

- `--card-bg`
- `--card-border`

## Examples

### Basic usage

Organize related content with a header, body, and footer.

Published source: [`docs/examples/card/basic.tsx`](../examples/card/basic.tsx).

```tsx
import { Badge, Card } from '@xunserver/xui'

export default function CardBasic() {
  return (
    <div data-testid="example-card-basic">
      <Card.Root>
        <Card.Header>
          <Card.Title>Account summary</Card.Title>
          <Card.Description>Today</Card.Description>
        </Card.Header>
        <Card.Content>Balance and exposure.</Card.Content>
        <Card.Footer>
          <Badge tone="success">Healthy</Badge>
        </Card.Footer>
      </Card.Root>
    </div>
  )
}
```

### Statistics summary

A standalone statistics card with a main value, helper text, and footer.

Published source: [`docs/examples/card/stats.tsx`](../examples/card/stats.tsx).

```tsx
import { Badge, Card } from '@xunserver/xui'

export default function CardStats() {
  return (
    <div data-testid="example-card-stats" style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Execution stats</Card.Title>
          <Card.Description>Last 24 hours</Card.Description>
        </Card.Header>
        <Card.Content>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            128
          </p>
          <p style={{ margin: 0, color: 'var(--x-muted-foreground)', fontSize: 12 }}>
            124 succeeded / 4 failed
          </p>
        </Card.Content>
        <Card.Footer>
          <a href="#components">View details</a>
        </Card.Footer>
      </Card.Root>
      <Card.Root>
        <Card.Header>
          <Card.Title>Status</Card.Title>
          <Card.Description>Current run</Card.Description>
        </Card.Header>
        <Card.Content>
          <Badge tone="success">Healthy</Badge>
        </Card.Content>
      </Card.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Avatar](../avatar.md) — User image with initials fallback, three sizes, and two shapes.
- [Badge](../badge.md) — Compact status label with five tones.
- [Kbd](../kbd.md) — Keyboard key label with monospace styling.
- [Separator](../separator.md) — Horizontal or vertical rule with optional decorative semantics.
