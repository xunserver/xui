# @xui/react

```tsx
import { Button, Dialog, Field, Input, Popover } from '@xui/react'
```

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
```

## Import order is part of the contract

XUI CSS **must** be imported before Tailwind:

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "tailwindcss";
```

`styles.css` declares the cascade layer order
(`theme`, `base`, `xui.tokens`, `xui.base`, `xui.components`) so Tailwind
preflight sorts before XUI component defaults while Tailwind utilities
override them. If Tailwind's layer declaration is parsed first, XUI's
statement appends the `xui.*` layers after `utilities` and utilities stop
winning. `tests/browser/css-layer-order.spec.ts` records both behaviors.
Build-time detection of a wrong order is planned for Phase 8.

## Components in Phase 3

Every component is exported from the root and from an explicit subpath. There
are no wildcard subpaths and no internal imports. `LocaleProvider` and
`useLocale` are available from `@xui/react/locale` for locale-sensitive
components.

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

`Field.Root` owns the control id. Set `controlId` on `Field.Root` to customize
it; `id` on `Field.Root` is the root element's native id. Controls inside
`Field.Root` take the Field control id, so a control-level `id` does not break
the label association.

For Client Component composition, description and error presence is detected
from direct `Field.Description` / `Field.Error` children. Server Components
receive their children as client references, so pass `hasDescription` and
`hasError` explicitly when composing the Field in a Server Component:

```tsx
// app/page.tsx (Server Component)
<Field.Root invalid required hasDescription hasError>
  <Field.Label>Email</Field.Label>
  <Input name="email" />
  <Field.Description>We never share it.</Field.Description>
  <Field.Error>Enter a valid email.</Field.Error>
</Field.Root>
```

Both paths produce the same SSR `aria-describedby` ids; the next-rsc browser
test asserts the id targets exist after hydration.

For a group control such as `RadioGroup`, set `group` on `Field.Root`. The
label then omits `htmlFor` and the group is associated through
`aria-labelledby`:

```tsx
<Field.Root group>
  <Field.Label>Plan</Field.Label>
  <RadioGroup defaultValue="free">
    <Radio value="free">Free</Radio>
  </RadioGroup>
</Field.Root>
```

`invalid` propagates through `aria-invalid` and `data-invalid`;
`Field.Error` renders only while invalid. Browser `:invalid` is not used as the
application's validation timing.

Documented classes: `.xui-field`, `.xui-field-label`, `.xui-field-description`,
`.xui-field-error`.
Documented state: `data-invalid`, `data-required`, `data-disabled`, `data-group`.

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

`Popover` uses the internal high-level floating adapter. Content is portaled
automatically and inherits the nearest `data-xui-theme` / `data-xui-density`
scope, so portaled content keeps the active theme. Parts stay shallow and
namespaced: `Root`, `Trigger`, `Content`, `Close`. Popover is not a Menu or a
Tooltip.

`onDismiss(reason)` reports `'escape'`, `'outside-press'`, or `'focus-out'`
in XUI vocabulary. Engine callback names such as `onEscapeKeyDown`,
`onPointerDownOutside`, `onInteractOutside`, `onOpenAutoFocus`, and
`onCloseAutoFocus` are not part of the public API. The public positioning props are `side`, `distance`, `align`,
`alignmentOffset`, `keepInView`, and `viewportPadding`; engine names such as
`sideOffset`, `alignOffset`, `avoidCollisions`, and `collisionPadding` are not
public. `Tooltip` and the menu surfaces use the same names.

Documented classes: `.xui-popover-trigger`, `.xui-popover-content`,
`.xui-popover-close`.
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
high-level modal adapter. Dialog is always a modal task surface: it does not
expose a `modal` prop, and `Dialog.Content` sets `aria-modal="true"`. Portaled
content inherits the nearest theme scope. `Dialog.Body` is the only scrolling
region and does not seize scroll from an inner scroll container. Dialog does
not manage form submission.

Documented classes: `.xui-dialog-overlay`, `.xui-dialog-content`,
`.xui-dialog-header`, `.xui-dialog-body`, `.xui-dialog-footer`,
`.xui-dialog-title`, `.xui-dialog-description`, `.xui-dialog-close`.
Documented state: `data-state`.
Component variable: `--dialog-bg`.

## Phase 4 components

Phase 4 adds actions, text controls, choice controls, and the select family.
Every export has an explicit subpath (`@xui/react/<name>`).

### IconButton and ButtonGroup

```tsx
<IconButton label="Close panel">×</IconButton>
<ButtonGroup orientation="horizontal">
  <Button>One</Button>
  <Button>Two</Button>
</ButtonGroup>
```

`IconButton` keeps the Button variant/size/loading/render contract and requires
an accessible `label`. `ButtonGroup` is a visual `role="group"` wrapper and
owns no value or selection state.

Documented classes: `.xui-icon-button`, `.xui-button-group`.
Documented state: `data-variant`, `data-size`, `data-loading`, `data-disabled`,
`aria-busy`, `data-orientation`.

### Toggle and ToggleGroup

```tsx
<Toggle pressed={bold} onPressedChange={setBold}>Bold</Toggle>
<ToggleGroup.Root type="single" defaultValue="left" onValueChange={setAlign}>
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
  <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
</ToggleGroup.Root>
```

`Toggle` uses `pressed` / `defaultPressed` / `onPressedChange`, never
`checked`. `ToggleGroup` owns a group `value` (`string` for `type="single"`,
`string[]` for `type="multiple"`). Single-mode items expose radio semantics;
multiple-mode items expose `aria-pressed`.

Documented classes: `.xui-toggle`, `.xui-toggle-group`,
`.xui-toggle-group-item`.
Documented state: `aria-pressed`, `data-state`, `data-variant`, `data-size`,
`data-orientation`, `data-disabled`.

### InputGroup, Textarea, NumberField

```tsx
<Field.Root>
  <Field.Label>Notional</Field.Label>
  <InputGroup.Root>
    <InputGroup.Prefix>$</InputGroup.Prefix>
    <Input name="notional" />
    <InputGroup.Suffix>USD</InputGroup.Suffix>
  </InputGroup.Root>
</Field.Root>

<Textarea name="notes" rows={4} />
<NumberField name="quantity" min={0} max={100} step={1} />
```

`InputGroup` is purely visual (`Root`, `Prefix`, `Suffix`, `Addon`, `Action`)
and never owns a value. `Textarea` is a native `<textarea>`.
`NumberField` is a native numeric `<input type="number">` with tabular-nums;
it is not `PriceInput` and does not parse, format, or own a numeric model. All
three compose with `Field` and keep native React `onChange(event)`.

Documented classes: `.xui-input-group`, `.xui-input-group-prefix`,
`.xui-input-group-suffix`, `.xui-input-group-addon`,
`.xui-input-group-action`, `.xui-textarea`, `.xui-number-field`.
Documented state: `data-invalid`, `data-disabled`.

### Checkbox, Switch, RadioGroup, Radio

```tsx
<Checkbox defaultChecked="indeterminate" onCheckedChange={setState} />
<Switch checked={live} onCheckedChange={setLive} />
<RadioGroup value={plan} onValueChange={setPlan}>
  <Radio value="free">Free</Radio>
  <Radio value="pro">Pro</Radio>
</RadioGroup>
```

`Checkbox` is tri-state: `checked`, `unchecked`, `indeterminate`.
`Switch` is persistent ON/OFF and has no indeterminate state.
`RadioGroup` owns the string `value` / `defaultValue` / `onValueChange`;
`Radio` renders its children as the visible label after the indicator.

`Checkbox` and `Switch` do **not** accept children. Give them a name with
`Field.Label` or `aria-label`; this keeps their fixed-size control box intact.

`Checkbox` and `Switch` accept `name`, `form`, `value`, and `required`. They
render a native hidden form control, participate in `FormData` and native
`required` validation, and use the platform default value `"on"` when `value`
is omitted. Form values come from the checked state, not from any text input.

```tsx
<form>
  <Checkbox name="terms" value="accepted" required />
  <Switch name="live" value="enabled" />
</form>
```

Documented classes: `.xui-checkbox`, `.xui-checkbox-indicator`, `.xui-switch`,
`.xui-switch-thumb`, `.xui-radio-group`, `.xui-radio`,
`.xui-radio-indicator`, `.xui-radio-field`, `.xui-radio-label`.
Documented state: `data-state`, `data-invalid`, `data-disabled`,
`data-orientation`.

### NativeSelect, Select, Combobox

The family is split; these are three different components.

```tsx
<NativeSelect name="side" onChange={(event) => setSide(event.target.value)}>
  <option value="buy">Buy</option>
  <option value="sell">Sell</option>
</NativeSelect>

<Select.Root value={symbol} onValueChange={setSymbol} open={open} onOpenChange={setOpen}>
  <Select.Trigger aria-label="Symbol">
    <Select.Value placeholder="Choose a symbol" />
  </Select.Trigger>
  <Select.Content distance={8} alignmentOffset={0}>
    <Select.Item value="aapl" textValue="Apple">Apple</Select.Item>
  </Select.Content>
</Select.Root>

<Combobox.Root
  name="instrument"
  value={instrument}
  onValueChange={setInstrument}
  inputValue={query}
  onInputValueChange={setQuery}
  open={open}
  onOpenChange={setOpen}
>
  <Combobox.Input aria-label="Instrument" />
  <Combobox.Content>
    <Combobox.Item value="aapl">Apple</Combobox.Item>
  </Combobox.Content>
</Combobox.Root>
```

- `NativeSelect` is the native `<select>` with native React `onChange`.
- `Select` owns `value` plus `open`; item identity is `value` / `textValue` /
  `children`. Typeahead is supported. It is **not** a search input and has no
  `searchable` prop. Content positioning uses `side`, `distance`, `align`,
  `alignmentOffset`, `keepInView`, and `viewportPadding`.
- `Combobox` supports `Root disabled`; Root disabled wins over an `Input disabled={false}` override, both the visible and hidden inputs are disabled, and a disabled control is omitted from form submission. `Combobox.Input` does not accept `name`; `Root name` carries the selected value. `Combobox` owns a selected `value`, an `inputValue`, and `open` separately.
  Filtering policy and async fetching are application-owned. The content owns
  collection scroll (§34). It is not `<Select searchable />`.
- `Combobox.Root` accepts `name` and `form`. It renders a hidden input carrying
  only the selected `value`; the query `inputValue` is never submitted.
- Select and Combobox content are portaled and inherit the nearest
  `data-xui-theme` / `data-xui-density` scope.

Documented classes: `.xui-native-select`, `.xui-select-trigger`,
`.xui-select-value`, `.xui-select-content`, `.xui-select-item`,
`.xui-combobox-input`, `.xui-combobox-content`, `.xui-combobox-item`.
Documented state: `data-invalid`, `data-disabled`.
Component variables: `--native-select-*`, `--select-*`, `--combobox-*`.

### Behavior-engine state attributes

The behavior engine emits `data-state` values that the XUI CSS uses:

```text
Toggle       on | off
Checkbox     checked | unchecked | indeterminate
Switch       checked | unchecked
Radio        checked | unchecked
Select       open | closed
Popover      open | closed
Dialog       open | closed
```

`data-side` / `data-align` describe floating placement. These attributes are
rendered by the engine for styling and are tested as current behavior, but the
React props (`pressed`, `checked`, group `value`, `open`) remain the public
state contract. Do not infer application state from engine attributes.

## Client boundaries

`Button`, `IconButton`, `Input`, `Textarea`, `NumberField`, `NativeSelect`,
`Field`, `Popover`, `Dialog`, `Toggle`, `ToggleGroup`, `Checkbox`, `Switch`,
`RadioGroup`, `Select`, and `Combobox` carry their own `'use client'`
directive. Importing them from a Server Component does not require the consumer
to add `'use client'` to repair packaging. `VisuallyHidden`, `ButtonGroup`, and
`InputGroup` stay server-compatible.

Namespaced compound objects (`Field`, `Popover`, `Dialog`, `ToggleGroup`,
`Select`, `Combobox`) are constructed in their server-safe `index.ts` modules
from parts exported by the client modules. A Server Component can therefore
dereference `Field.Root` and render it directly; the parts themselves remain
client components.

```tsx
// app/page.tsx (Server Component)
import { Field, Input } from '@xui/react'

export default function Page() {
  return (
    <Field.Root invalid>
      <Field.Label>Email</Field.Label>
      <Input name="email" />
      <Field.Description>We never share it.</Field.Description>
      <Field.Error>Enter a valid email.</Field.Error>
    </Field.Root>
  )
}
```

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
- Overlays use the engine's high-level Popover and Dialog through the internal
  `floating.tsx` and `modal.tsx` adapters (ADR `PRIM-002`). XUI does not
  maintain a parallel low-level Portal/Position/Focus/Dismiss/Layer/Presence/
  ScrollLock layer; unused low-level wrappers were removed.
- Interactive modules carry `'use client'` themselves. No module touches
  `window`, `document`, `localStorage`, `ResizeObserver`, or global listeners at
  module top level.

No component-local CSS variable is a global registry: each component maps the
semantic token contract into the few variables it owns.

## Overlay and navigation

Phase 5 adds `Tooltip`, `DropdownMenu`, `ContextMenu`, `AlertDialog`, `Drawer`,
`Tabs`, `Accordion`, and `Collapsible`. Each compound namespace is assembled in
a server-safe `index.ts`; every part is also exported individually and carries
its own `'use client'` boundary. Import forms:

```tsx
import { Tabs, TabsRoot } from '@xui/react'
import { TabsList } from '@xui/react/tabs'
```

Portaled overlays capture the nearest `data-xui-theme` / `data-xui-density`
scope at their **Root**. A hidden anchor rendered at the Root's mount location
covers the no-Trigger path, including a controlled `open` opened from outside
the Root; a rendered Trigger's capture takes priority over that anchor. Capture
happens at mount: changing theme or density after mount does not re-capture
(remount the overlay root, or the Toast viewport, to move it). The
`data-xui-scope-anchor` attribute is an internal marker, not public API.

### Tooltip

Parts: `Provider`, `Root`, `Trigger`, `Content`. Classes:
`.xui-tooltip-trigger`, `.xui-tooltip-content`. States: normalized
`data-state="open|closed"` plus documented `data-side` / `data-align`. Local
variables: `--tooltip-bg`, `--tooltip-fg`, `--tooltip-border`.

Tooltip content is **non-interactive**. It must not host buttons, links,
inputs, selects, textareas, or other focusable controls; Popover and menus are
the interactive surfaces. Tooltip is dismissed by pointer leave, Escape, or
blur, is not focus-trapped, and never locks scroll.

### DropdownMenu and ContextMenu

Parts: `Root`, `Trigger`, `Content`, `Group`, `Label`, `Item`, `CheckboxItem`,
`RadioGroup`, `RadioItem`, `Separator`, `Sub`, `SubTrigger`, `SubContent`
(`ContextMenu.Trigger` is a right-click region). Classes: `.xui-menu-trigger`,
`.xui-context-menu-trigger`, `.xui-menu-content`, `.xui-menu-item`,
`.xui-menu-checkbox-item`, `.xui-menu-radio-item`, `.xui-menu-indicator`,
`.xui-menu-sub-trigger`, `.xui-menu-sub-content`. States: `data-state`,
`data-highlighted`, `data-disabled`, `data-side`, `data-align`. Local variables:
`--menu-bg`, `--menu-border`, `--menu-item-highlight-bg`.

A menu is **not a select**: selecting an item performs an action through
`onActivate`; there is no menu `value` and no form value is written. Items
support `render={<Element />}`, `typeaheadText`, and `closeOnSelect`. Menus are
modal by default; the `modal` prop is not exposed.

### AlertDialog

Parts: `Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`,
`Description`, `Action`, `Cancel`. It has no `Close` part. Classes:
`.xui-alert-dialog-overlay`, `-content`, `-header`, `-body`, `-footer`,
`-title`, `-description`, `-action`, `-cancel`. Local variables:
`--alert-dialog-bg`, `--alert-dialog-border`.

Outside pointer-down does not dismiss an AlertDialog; Escape closes it as an
explicit cancel. Action visual intent comes from a composed `Button` (for
example `render={<Button variant="danger" />}`). It is not a notification
component and has no default danger chrome.

### Drawer

Parts: `Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`,
`Description`, `Close`. Classes: `.xui-drawer-overlay`, `-content`, `-header`,
`-body`, `-footer`, `-title`, `-description`, `-close`. States: `data-state`
and `data-side="top|right|bottom|left"`. Local variables: `--drawer-bg`,
`--drawer-border`.

Drawer is an edge-attached **modal** task surface. It is **not** a Sidebar, a
DockPanel, or a persistent Inspector. It has no resize or dock props and does
not participate in layout; closing removes the portal and restores focus.

### Tabs

Parts: `Root`, `List`, `Trigger`, `Content`. Classes: `.xui-tabs`,
`.xui-tabs-list`, `.xui-tabs-trigger`, `.xui-tabs-content`. States:
`data-state="active|inactive"`, `data-orientation`, `data-disabled`. Local
variables: `--tabs-list-bg`, `--tabs-trigger-fg`, `--tabs-trigger-active-bg`.

Tabs identity is the caller-supplied string `value`; there is no numeric index
and `onValueChange` receives the string. Tabs do **not** implicitly select the
first child: with neither `value` nor `defaultValue`, no tab is selected.
Inactive panels stay **mounted and hidden** with the native `hidden` attribute,
which removes them from the focus order and the accessibility tree while
preserving local state. Tabs are not routing.

### Accordion and Collapsible

Accordion parts: `Root`, `Item`, `Header`, `Trigger`, `Indicator`, `Content`
(`selectionMode="single" | "multiple"`, `allowCollapse` on single). Collapsible
parts: `Root`, `Trigger`, `Indicator`, `Content` (`keepMounted`). Classes:
`.xui-accordion*`, `.xui-collapsible*`. Local variables: `--accordion-bg`,
`--accordion-trigger-hover-bg`, `--collapsible-trigger-hover-bg`.

Accordion item identity is a string `value`; values must be unique and
duplicates warn in development. Collapsible has no value identity; its state is
the boolean `open`.


## Desktop foundation

Phase 6 adds `Toolbar`, `Panel`, `Resizable`, and `Table`. Every part is a
`'use client'` module exported individually; the namespaces are assembled in
server-safe `index.ts` modules. There are no Workspace APIs, no docking
manager, and no DataGrid behavior in these components.

### Toolbar

Parts: `Root`, `Item`, `Link`, `Separator`. Classes: `.xui-toolbar`,
`.xui-toolbar-item`, `.xui-toolbar-link`, `.xui-toolbar-separator`. States:
`data-orientation`, plus Button's `data-disabled` / `data-loading`. Local
variables: `--toolbar-bg`, `--toolbar-border`.

`Root` is a named `role="toolbar"` with roving focus. `Item` composes the XUI
`Button` (`ghost`/`sm` by default), so its visual states and density come from
the Button contract. `Link` is for navigation-like actions. `Separator`
defaults to the opposite orientation of the root.

### Panel

Parts: `Root`, `Header`, `Body`. Classes: `.xui-panel`, `.xui-panel-header`,
`.xui-panel-body`. Local variables: `--panel-bg`, `--panel-border`,
`--panel-header-bg`.

Panel is a visual surface. Panel does not resize, collapse, dock, drag, or own
tabs; it also does not load data or steal scroll. `Panel.Body` intentionally
has no `overflow` declaration (§34).

### Resizable

Parts: `Root`, `Panel`, `Handle`. Classes: `.xui-resizable-root`,
`.xui-resizable-panel`, `.xui-resizable-handle`. States: `data-orientation`,
`data-disabled`. Local variables: `--resizable-handle-bg`,
`--resizable-handle-active-bg`.

Sizes use explicit units only: `"30%"`, `"240px"`, or `"20rem"`. Numeric sizes
are rejected by the type and by a development-time check. `Panel` requires an
`id`, which is the persistence identity. `onLayoutChange` is the high-frequency,
per-pointer-move callback; `onLayoutCommit` fires after a pointer release or a
keyboard resize settles with `{ isUserInteraction }` for persistence/analytics.
Persistence itself is application-owned: store the commit record and pass it
back as `initialLayout`.

Resizable does not dock, detach, or float; it is linear nested splits only.
Pointer movement changes DOM/CSS geometry without rerendering the application
subtree, and heavy children observe their own viewport with `ResizeObserver`.
The resize engine is an implementation detail (LAYOUT-001) and is not a peer
dependency.

### Table

Parts: `Root`, `Header`, `Body`, `Footer`, `Row`, `Head`, `Cell`, `Caption`.
Classes: `.xui-table`, `.xui-table-header`, `.xui-table-body`,
`.xui-table-footer`, `.xui-table-row`, `.xui-table-head`, `.xui-table-cell`,
`.xui-table-caption`. Local variables: `--table-header-bg`,
`--table-row-hover-bg`.

Table is native semantic HTML (`table > thead > tr > th`, `tbody > tr > td`).
Table is not a DataGrid: it has no sorting, filtering, selection, column state,
virtualization, sticky header, or data props. Horizontal overflow belongs to the
application's single scroll container; Table never sets `overflow`.

## Supporting components

Phase 7 completes the §22 Core catalog with `Alert`, `Toast`, `Progress`,
`Spinner`, `Skeleton`, `EmptyState`, `Badge`, `Avatar`, `Card`, `Kbd`,
`Separator`, `DescriptionList`, `Breadcrumb`, and `Pagination`. They are
native-first and use existing semantic tokens only; there are no trading domain semantics, no domain tokens, and no Engine
dependencies.

- `Alert` is a static feedback band (`Root`, `Title`, `Description`, `Action`) with a semantic `tone`. Danger uses `role="alert"`; other tones use `role="status"`. Alert is not an AlertDialog.
- `Toast` is a queue plus a live region (`Provider`, `Viewport`, `useToast`). Toast never steals focus, is not a Dialog, and is not modal. The viewport is a labelled positioning region (`role="region"` with no `aria-live`); each toast is its own live region (`role="status"` normally, `role="alert"`/assertive for danger). Dismiss with the close button; auto-dismiss uses `duration`; `max={0}` disables toasts; there is no `onDismiss` callback in v1. Toast density is N/A: its typography and padding are not density-driven, so visual coverage uses compact across themes. The viewport can portal into an app-provided `container`; it captures the nearest `data-xui-theme`/`data-xui-density` at its mount location and applies that scope inside the portal, and that captured scope wins over the container's ancestors.
- `Progress` is a native `<progress>` (determinate with `value`, indeterminate without). `Spinner` and `Skeleton` are decorative (Spinner exposes `role="status"` with a label; Skeleton is `aria-hidden` by default).
- `EmptyState` (`Root`, `Title`, `Description`, `Actions`) composes outside any layout component.
- `Badge` has semantic tones (neutral/primary/success/warning/danger), never PnL colors. `Avatar` renders an image with an initials fallback. `Kbd` is a native `<kbd>`. `Separator` is a native `<hr>` for horizontal and an ARIA separator for vertical; `decorative` removes it from the accessibility tree.
- `Card` (`Root`, `Header`, `Title`, `Description`, `Content`, `Footer`) is a surface; Card is not a layout DSL. Use Tailwind for layout. `DescriptionList` renders native `dl`/`dt`/`dd`.
- `Breadcrumb` (`Root`, `List`, `Item`, `Link`, `Page`, `Separator`) renders a named `nav` + `ol`; `Link` supports `render={<a />}` composition and `Page` carries `aria-current="page"`. It is not routing.
- `Pagination` is a controlled page control: `page`, `pageCount`, `onPageChange`, `siblingCount`; page buttons are native buttons with `aria-current="page"`, previous/next are disabled at the boundaries, and ellipses are non-focusable.

These components do not add Workspace APIs, DataGrid behavior, or new token roles.

## Runtime and implementation notes

- **Bundler consumption.** XUI is consumed through a bundler (Vite, Next, webpack, etc.). Development warnings are gated by the literal `process.env.NODE_ENV` expression so bundlers replace it at build time; production bundles contain no dev-warning bodies. A no-bundler native ESM browser is not a supported target.
- **Engine DOM details.** Primitive engines may leave the following in SSR or hydrated markup; they are implementation details, not public API: generated ids prefixed `radix-`, `data-radix-collection-item`, `animation-duration:0s` on Tabs content, and inline positioning/`pointer-events` styles on `aria-hidden` internal inputs. The accepted range is exactly those; XUI rejects engine class names, engine-prefixed data attributes other than `data-radix-collection-item`, engine-prefixed custom properties, and engine types in public declarations. The public contract remains documented `.xui-*` classes, documented `data-*` states, and documented CSS variables.
- **Escape ownership.** When XUI owns Escape for the top overlay, it calls `preventDefault()` and `stopImmediatePropagation()`. Document-level Escape listeners registered after XUI do not run for that event; applications that must observe it should listen in the capture phase or check `defaultPrevented`. Within XUI, once a layer handles an Escape event, lower XUI layers do not close for that same event (the stack marks the event as handled).
- **Toast scope capture.** `Toast.Viewport` captures the nearest `data-xui-theme`/`data-xui-density` at mount and carries it through the portal. Dynamic theme or density changes after mount are not re-captured; remount the viewport (for example with a `key`) to move it to a new scope.
- **Menu submenu timing.** Submenus are supported with hover-only or keyboard-only input. Mixing a hover-opened submenu with a keyboard Escape inside the hover delay is explicitly unsupported; use keyboard-only interaction for deterministic Escape ownership.
- **Controlled close.** `onOpenChange(false)` is emitted once per Escape even when the engine and XUI both request the close.


Source files and internal `.d.ts` files ship with the package for debugging and declaration resolution. They are implementation details, are not exported by any entry, and are not public API; do not deep-import them.
