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

### `Breadcrumb.Root`

Props type: `BreadcrumbRootProps`. Renders `<nav>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `aria-label` | Accessible name when no visible label is available. | `string` | — |

Also accepts native `<nav>` props: `aria-label`, `className`, `children`.

### `Breadcrumb.List`

Props type: `BreadcrumbListProps`. Renders `<ol>`.

No component-specific props. It accepts the native props listed below.

#### Native `<ol>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `Breadcrumb.Item`

Props type: `BreadcrumbItemProps`. Renders `<li>`.

No component-specific props. It accepts the native props listed below.

#### Native `<li>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `Breadcrumb.Link`

Props type: `BreadcrumbLinkProps`. Renders `<a>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<a>` props: `href`, `target`, `rel`, `download`, `onClick`, `className`, `children`.

### `Breadcrumb.Page`

Props type: `BreadcrumbPageProps`. Renders `<span>`.

No component-specific props. It accepts the native props listed below.

#### Native `<span>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `children` | Element children. |

### `Breadcrumb.Separator`

Props type: `BreadcrumbSeparatorProps`. Renders `<li>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

Also accepts native `<li>` props: `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Tab**: Move through path links in normal tab order.

**Notes**

- The current page uses aria-current="page"; the breadcrumb container needs an accessible name.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-breadcrumb`
- `.x-breadcrumb-item`
- `.x-breadcrumb-link`
- `.x-breadcrumb-list`
- `.x-breadcrumb-page`
- `.x-breadcrumb-separator`

**Data attributes**

- `data-state`

**CSS variables**

- `--breadcrumb-current-fg`
- `--breadcrumb-fg`

## Examples

### Basic usage

A three-level Workspace / Strategies / Mean reversion path with low-noise arrow separators.

Published source: [`docs/examples/breadcrumb/basic.tsx`](../examples/breadcrumb/basic.tsx).

```tsx
import { Breadcrumb } from '@xunserver/xui'

export default function BreadcrumbBasic() {
  return (
    <div data-testid="example-breadcrumb-basic">
      <Breadcrumb.Root aria-label="Breadcrumb: basic path">
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#workspace">Workspace</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#strategies">Strategies</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Page>Mean reversion</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    </div>
  )
}
```

### Long path in a narrow container

Six levels and an 80-character ID wrap naturally in a 240px container while keeping the current page and nearest parent.

Published source: [`docs/examples/breadcrumb/long-path.tsx`](../examples/breadcrumb/long-path.tsx).

```tsx
import { Fragment } from 'react'
import { Breadcrumb } from '@xunserver/xui'

const path = [
  { label: 'Workspace', href: '#workspace' },
  { label: 'Strategies', href: '#strategies' },
  { label: 'Execution and risk controls', href: '#execution' },
  { label: 'Reconciliation history', href: '#history' },
  { label: 'STR-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E', href: '#strategy' },
]

export default function BreadcrumbLongPath() {
  return (
    <div data-testid="example-breadcrumb-long-path" style={{ maxWidth: 240 }}>
      <Breadcrumb.Root aria-label="Breadcrumb: long path">
        <Breadcrumb.List>
          {path.map((item) => (
            <Fragment key={item.href}>
              <Breadcrumb.Item>
                <Breadcrumb.Link href={item.href}>{item.label}</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator>{'›'}</Breadcrumb.Separator>
            </Fragment>
          ))}
          <Breadcrumb.Item>
            <Breadcrumb.Page>Overview</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Accordion](../accordion.md) — Disclosure list with single or multiple expanded items.
- [Collapsible](../collapsible.md) — Single disclosure region with an explicit trigger and content.
- [Pagination](../pagination.md) — Page navigation with ellipsis, previous, and next controls.
- [Tabs](../tabs.md) — Tab list and panels with string identity and manual or automatic activation.
