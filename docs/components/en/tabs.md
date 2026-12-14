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
    description: Overview, Orders, and Settings tabs with a thin underline for the selected tab.
  - id: manual
    title: Manual activation
    description: Arrow keys move focus only; Enter or Space changes the panel.
  - id: states
    title: State comparison
    description: Selected, unselected, disabled, and no-default-selection behavior.
  - id: controlled
    title: Controlled switching
    description: External state drives the current tab and repeated clicks stay stable.
  - id: vertical
    title: Vertical tabs
    description: A vertical tab list in a 200px detail column with a direction-aware marker.
  - id: many
    title: Many tabs in a narrow container
    description: Ten tabs, including a long English label, scroll inside the strip without squeezing content.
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
    - .x-tabs
    - .x-tabs-content
    - .x-tabs-list
    - .x-tabs-trigger
  dataAttributes:
    - data-state
    - data-disabled
    - data-orientation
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

The tab row uses `--x-nav-row-height` and shares its text axis with Panel.Header. Selection is stronger text plus a thin underline (a start-edge line when vertical); hover uses only a muted fill. The focus ring and the selection marker stay independent, and switching never changes row height or adjacent tab width.

## Usage

```tsx
import { Tabs } from '@xunserver/xui'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

With many tabs or a narrow container, the strip scrolls inside its own bounds instead of squeezing the content or adding an overflow-menu API.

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
