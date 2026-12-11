---
name: Tabs
slug: tabs
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/tabs"
stability: stable
since: 1.0.0-rc.0
summary: Tab list and panels with string identity and manual or automatic activation.
parts:
  - name: Tabs.Root
    props: TabsRootProps
    element: div
  - name: Tabs.List
    props: TabsListProps
    element: div
  - name: Tabs.Trigger
    props: TabsTriggerProps
    element: button
  - name: Tabs.Content
    props: TabsContentProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Three tabs with matching panels identified by string values.
  - id: manual
    title: Manual activation
    description: Arrow keys move focus only; Enter or Space changes the panel.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move focus between tabs.
    - keys: Enter / Space
      description: Activate the panel in manual activation mode.
    - keys: Home / End
      description: Move to the first or last tab.
  notes:
    - Tabs and panels are associated by stable string values; manual activation does not switch content on focus.
theming:
  classes:
    - .xui-tabs
    - .xui-tabs-content
    - .xui-tabs-list
    - .xui-tabs-trigger
  dataAttributes: []
  cssVariables:
    - --tabs-list-bg
    - --tabs-trigger-active-bg
    - --tabs-trigger-fg
related:
  - accordion
  - collapsible
  - breadcrumb
  - pagination
whenToUse:
  - Use to switch between mutually exclusive views in one context when users compare them frequently.
  - Use when the number of tabs is moderate and labels clearly distinguish the content.
  - Use manual activation for heavy panels where moving focus should not immediately switch content.
notes:
  - Tabs are not a router; the application should sync URL-driven navigation itself.
  - Tab values must be stable strings; do not use indexes as identity.
  - Use side navigation or Select when there are too many tabs to discover in a horizontal strip.
  - Every panel needs an explicit tab association; do not rely on visual position.
keywords:
  - tabs
  - tablist
  - panel
---

## Overview

Tabs switch between panels by string value. Nothing is selected until a value or defaultValue is supplied.

## Usage

```tsx
import { Tabs } from '@xunserver/xui'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/tabs`. Only components that own browser state need a client boundary.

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
