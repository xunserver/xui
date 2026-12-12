---
name: Switch
slug: switch
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/switch"
stability: stable
since: 1.0.0-rc.0
summary: Persistent on/off control with switch semantics.
parts:
  - name: Switch
    props: SwitchProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Associate a label with a switch that applies immediately.
  - id: states
    title: States
    description: Show on, off, and disabled states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Space
      description: Toggle the switch.
  notes:
    - Use role=switch and aria-checked; the label should explain the effect of enabling it.
theming:
  classes:
    - .x-switch
    - .x-switch-thumb
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --switch-bg
    - --switch-thumb
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use for a persistent toggle that applies immediately, such as enabling notifications.
  - Use when switch semantics fit better than choice semantics.
  - Use for controlled or uncontrolled boolean state.
notes:
  - Switch uses role=switch and has no indeterminate state; use Checkbox mixed for partial selection.
  - Use Checkbox when the choice should apply only after the user saves.
  - Associate a label with the switch and explain the effect of turning it on.
  - Toggle feedback should be immediate; roll back and explain when an async change fails.
  - In RTL the checked thumb moves left; both LTR and RTL keep both states inside the track.
keywords:
  - switch
  - toggle
  - on off
---

## Overview

Switch turns a persistent setting on or off. Use Checkbox for form choices and Toggle for pressed actions.

## Usage

```tsx
import { Switch } from '@xunserver/xui'

<Switch aria-label="Live updates" defaultChecked />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/switch`. Only components that own browser state need a client boundary.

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
