---
name: ToggleGroup
slug: toggle-group
category: actions
package: "@xunserver/xui"
importPath: "@xunserver/xui/toggle-group"
stability: stable
since: 1.0.0-rc.0
summary: Groups toggles with single or multiple selection.
parts:
  - name: ToggleGroup.Root (single)
    props: ToggleGroupSingleProps
    element: div
  - name: ToggleGroup.Root (multiple)
    props: ToggleGroupMultipleProps
    element: div
  - name: ToggleGroup.Item
    props: ToggleGroupItemProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: A single-select toggle group with one pressed button at a time.
  - id: multiple
    title: Multiple selection
    description: Multiple mode allows several pressed buttons at once.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move focus within the group.
    - keys: Enter / Space
      description: Toggle the pressed state of the focused item.
  notes:
    - Each toggle uses aria-pressed; the group needs an accessible name.
theming:
  classes:
    - .xui-toggle-group
    - .xui-toggle-group-item
  dataAttributes:
    - data-orientation
    - data-size
    - data-variant
  cssVariables:
    - --toggle-bg
    - --toggle-border
    - --toggle-fg
related:
  - button
  - icon-button
  - button-group
  - toggle
whenToUse:
  - Use to organize a set of toggle buttons into single or multiple selection.
  - Use when arrow keys should move within the group and pressed state should persist.
  - Use ToggleGroup for state; use Tabs when panels must switch.
notes:
  - Single mode allows one pressed item; multiple mode allows any number.
  - ToggleGroup does not own panel content; use Tabs to switch views.
  - Every toggle needs an accessible name, especially icon-only items.
  - Do not use ToggleGroup as a toolbar; use Toolbar for roving-focus action groups.
keywords:
  - toggle group
  - segmented
  - pressed
---

## Overview

ToggleGroup coordinates pressed items. Single mode keeps one value; multiple mode keeps an array of values.

## Usage

```tsx
import { ToggleGroup } from '@xunserver/xui'

<ToggleGroup.Root type="single" defaultValue="left">
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
</ToggleGroup.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/toggle-group`. Only components that own browser state need a client boundary.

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
