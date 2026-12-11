---
name: Textarea
slug: textarea
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/textarea"
stability: stable
since: 1.0.0-rc.0
summary: Native multi-line text control.
parts:
  - name: Textarea
    props: TextareaProps
    element: textarea
examples:
  - id: basic
    title: Basic usage
    description: Enter multiple lines with a native textarea.
  - id: states
    title: States
    description: Show disabled and read-only states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Native text input
      description: Use the browser multi-line text editing behavior.
  notes:
    - Provide a label through Field or aria-label; associate error text with the control.
theming:
  classes:
    - .xui-textarea
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --textarea-bg
    - --textarea-border
    - --textarea-fg
related:
  - field
  - input
  - input-group
  - number-field
whenToUse:
  - Use for multi-line text such as notes, descriptions, or messages.
  - Use when native textarea wrapping, selection, and form behavior are required.
  - Use with Field to provide a label, description, and error.
notes:
  - Use Input for single-line text, Select for fixed options, and NumberField for numbers.
  - Textarea is native; control it with value/defaultValue and native onChange.
  - When limiting length, show a remaining count instead of relying only on maxLength.
  - If users can resize it, make sure the layout does not break adjacent content.
keywords:
  - textarea
  - multiline
  - text
---

## Overview

Textarea is a native multi-line input with the XUI control surface.

## Usage

```tsx
import { Textarea } from '@xunserver/xui'

<Textarea aria-label="Notes" rows={3} />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/textarea`. Only components that own browser state need a client boundary.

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
