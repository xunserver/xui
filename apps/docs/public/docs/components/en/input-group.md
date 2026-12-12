---
name: InputGroup
slug: input-group
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/input-group"
stability: stable
since: 1.0.0-rc.0
summary: Adds prefixes, suffixes, addons, and actions around an input.
parts:
  - name: InputGroup.Root
    props: InputGroupRootProps
    element: div
  - name: InputGroup.Prefix
    props: InputGroupPrefixProps
    element: span
  - name: InputGroup.Suffix
    props: InputGroupSuffixProps
    element: span
  - name: InputGroup.Addon
    props: InputGroupAddonProps
    element: span
  - name: InputGroup.Action
    props: InputGroupActionProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Compose a text prefix and attached action around an input.
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      description: Focus moves through the input and attached actions in normal order.
  notes:
    - Prefixes and suffixes are visual aids; Field still connects the label and description to the input.
theming:
  classes:
    - .x-input-group
    - .x-input-group-action
    - .x-input-group-addon
    - .x-input-group-prefix
    - .x-input-group-suffix
  dataAttributes: []
  cssVariables:
    - --input-group-bg
    - --input-group-border
related:
  - field
  - input
  - textarea
  - number-field
whenToUse:
  - Use for prefixes, suffixes, units, or attached actions around an input.
  - Use to visually join an input with a button, icon, or text.
  - Use when the native input semantics should stay intact and only the wrapper changes.
notes:
  - InputGroup is visual composition only; it does not own the value or change the native input API.
  - Prefix or suffix text does not replace a label; Field still provides the label.
  - Do not cram multiple independent inputs into one InputGroup; compose them with Field.
  - Attached buttons need accessible names; do not rely on an icon alone.
  - A focused child action paints its full outline outside the rounded group boundary.
keywords:
  - input group
  - prefix
  - suffix
  - addon
---

## Overview

InputGroup decorates one control with fixed text or an action. It does not create a second input.

## Usage

```tsx
import { Input, InputGroup } from '@xunserver/xui'

<InputGroup.Root>
  <InputGroup.Prefix>$</InputGroup.Prefix>
  <Input aria-label="Notional" />
  <InputGroup.Suffix>USD</InputGroup.Suffix>
</InputGroup.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/input-group`. Only components that own browser state need a client boundary.

## Props

### `InputGroup.Root`

Props type: `InputGroupRootProps`. Renders `<div>`.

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

### `InputGroup.Prefix`

Props type: `InputGroupPrefixProps`. Renders `<span>`.

No component-specific props. It accepts the native props listed below.

#### Native `<span>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `children` | Element children. |

### `InputGroup.Suffix`

Props type: `InputGroupSuffixProps`. Renders `<span>`.

No component-specific props. It accepts the native props listed below.

#### Native `<span>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `children` | Element children. |

### `InputGroup.Addon`

Props type: `InputGroupAddonProps`. Renders `<span>`.

No component-specific props. It accepts the native props listed below.

#### Native `<span>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `children` | Element children. |

### `InputGroup.Action`

Props type: `InputGroupActionProps`. Renders `<div>`.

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

- **Tab**: Focus moves through the input and attached actions in normal order.

**Notes**

- Prefixes and suffixes are visual aids; Field still connects the label and description to the input.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-input-group`
- `.x-input-group-action`
- `.x-input-group-addon`
- `.x-input-group-prefix`
- `.x-input-group-suffix`

**Data attributes**

_None._

**CSS variables**

- `--input-group-bg`
- `--input-group-border`

## Examples

### Basic usage

Compose a text prefix and attached action around an input.

Published source: [`docs/examples/input-group/basic.tsx`](../examples/input-group/basic.tsx).

```tsx
import { Input, InputGroup } from '@xunserver/xui'

export default function InputGroupBasic() {
  return (
    <div data-testid="example-input-group-basic">
      <InputGroup.Root>
        <InputGroup.Prefix>$</InputGroup.Prefix>
        <Input aria-label="Notional" defaultValue="2500" />
        <InputGroup.Suffix>USD</InputGroup.Suffix>
      </InputGroup.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Field](../field.md) — Composes a label, control, description, and error with shared ids and ARIA.
- [Input](../input.md) — Native text input with the XUI control surface.
- [NumberField](../number-field.md) — Numeric input with native number semantics.
- [Textarea](../textarea.md) — Native multi-line text control.
