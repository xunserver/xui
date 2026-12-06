# @xui/react

```tsx
import { Button, Dialog, Field, Input, Popover } from '@xui/react'
```

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
```

Applications import theme CSS separately from `@xui/theme`, and import XUI CSS
before Tailwind:

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
```

`styles.css` declares the cascade layer order
(`theme`, `base`, `xui.tokens`, `xui.base`, `xui.components`) so Tailwind
preflight sorts before XUI component defaults while Tailwind utilities
override them.

## Components in Phase 3

Every component is exported from the root and from an explicit subpath. There
are no wildcard subpaths and no internal imports.

```tsx
import { Button } from '@xui/react/button'
import { Input } from '@xui/react/input'
import { Field } from '@xui/react/field'
import { Popover } from '@xui/react/popover'
import { Dialog } from '@xui/react/dialog'
```

### Button

```tsx
<Button variant="primary" size="md">Save</Button>
<Button variant="danger">Delete</Button>
<Button loading>Saving</Button>
<Button render={<a href="/orders" />}>Orders</Button>
```

- Variants: `primary | secondary | outline | ghost | danger`. Default `secondary`.
- Sizes: `xs | sm | md | lg`. Default `md`.
- Native `type="button"` by default. `loading` sets `aria-busy="true"` and
  `data-loading`, blocks activation, keeps focus, and is **not** the native
  `disabled` state.
- The only composition API is `render={<Element />}`. `as`, `asChild`, and
  `component` are not part of the contract.
- `Button` does not accept `color`, `block`, `icon`, `iconPosition`, `rounded`,
  or `elevation`.

Documented class: `.xui-button`.
Documented state: `data-variant`, `data-size`, `data-loading`, `data-disabled`.
Component variables: `--button-bg`, `--button-fg`, `--button-border`.

### Input

```tsx
<Input name="symbol" onChange={(event) => setSymbol(event.target.value)} />
```

`Input` is a native `<input>` and keeps the native React API. It has no
`label`, `error`, `prefix`, or `suffix` props.

Documented class: `.xui-input`.
Documented state: `data-invalid`, `data-disabled`.
Component variables: `--input-bg`, `--input-fg`, `--input-border`.

### Field

```tsx
<Field.Root invalid required>
  <Field.Label>Email</Field.Label>
  <Input name="email" />
  <Field.Description>We never share it.</Field.Description>
  <Field.Error>Enter a valid email.</Field.Error>
</Field.Root>
```

`Field` owns the label, description, error, generated IDs, ARIA relationships,
and `required` / `disabled` / `invalid` propagation. It does **not** own value,
dirty, touched, validation schema, or submit state. `Input` reads the Field
context, so placing it inside `Field.Root` is enough.

`invalid` propagates through `aria-invalid` and `data-invalid`;
`Field.Error` renders only while invalid. Browser `:invalid` is not used as the
application's validation timing.

Documented classes: `.xui-field`, `.xui-field-label`, `.xui-field-description`,
`.xui-field-error`.
Documented state: `data-invalid`, `data-required`, `data-disabled`.

### Popover

```tsx
<Popover.Root>
  <Popover.Trigger>Account help</Popover.Trigger>
  <Popover.Content side="bottom" align="start" aria-label="Account help">
    <p>Popover body</p>
    <Popover.Close>Close</Popover.Close>
  </Popover.Content>
</Popover.Root>
```

`Popover` uses the internal portal, position, dismiss, presence, and focus
adapters. Content is portaled automatically. Parts stay shallow and namespaced:
`Root`, `Trigger`, `Content`, `Close`. Popover is not a Menu or a Tooltip.

Documented classes: `.xui-popover-trigger`, `.xui-popover-content`,
`.xui-popover-close`.
Documented state: `data-state`, `data-side`, `data-align`.
Component variables: `--popover-bg`, `--popover-border`.

### Dialog

```tsx
<Dialog.Root>
  <Dialog.Trigger>Open settings</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Settings</Dialog.Title>
      <Dialog.Description>Change the current workspace settings.</Dialog.Description>
    </Dialog.Header>
    <Dialog.Body>
      <Input aria-label="Workspace name" />
    </Dialog.Body>
    <Dialog.Footer>
      <Dialog.Close>Cancel</Dialog.Close>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
```

Parts: `Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`,
`Description`, `Close`. `Title` is part of the accessibility contract and
provides the dialog's accessible name. Focus trap/restore, Escape dismissal,
outside press, scroll lock, and nested-layer behavior come from the internal
modal adapter. `Dialog.Body` is the only scrolling region and does not seize
scroll from an inner scroll container. Dialog does not manage form submission.

Documented classes: `.xui-dialog-overlay`, `.xui-dialog-content`,
`.xui-dialog-header`, `.xui-dialog-body`, `.xui-dialog-footer`,
`.xui-dialog-title`, `.xui-dialog-description`, `.xui-dialog-close`.
Documented state: `data-state`.
Component variable: `--dialog-bg`.

## Client boundaries

`Button`, `Input`, `Field`, `Popover`, and `Dialog` carry their own
`'use client'` directive. Importing them from a Server Component does not
require the consumer to add `'use client'` to repair packaging. `VisuallyHidden`
stays server-compatible.

Namespaced compound objects such as `Field.Root` and `Dialog.Root` must be
rendered inside a Client Component; a Server Component can import the module
and pass it to a client demo, but cannot dereference the namespace object
itself.

## Internal boundary

Composition, state, context, and overlay infrastructure lives under
`packages/react/src/internal/`. That directory is **not** part of the package
export map: consumers cannot import `@xui/react/internal/*`, and no internal
module is re-exported from `@xui/react`.

- The only composition API is `render={<Element />}`. XUI owns prop merging, ref
  merging, event composition, and ARIA preservation.
- Controlled overlays use the §13 vocabulary: `open` / `defaultOpen` /
  `onOpenChange`.
- React Context carries only locale, direction, portal container, and stable
  service references. It never carries visual tokens.
- The behavior engine is an implementation dependency of `@xui/react`, not a
  peer dependency. Engine packages, types, CSS variables, data attributes, and
  instances are not part of the public contract.
- Interactive modules carry `'use client'` themselves. No module touches
  `window`, `document`, `localStorage`, `ResizeObserver`, or global listeners at
  module top level.

No component-local CSS variable is a global registry: each component maps the
semantic token contract into the few variables it owns.
