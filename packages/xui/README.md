# @xunserver/xui

```tsx
import { Button, Dialog, Field, Input, Popover } from '@xunserver/xui'
```

```css
@import "@xunserver/xui/theme/trading-dark.css";
@import "@xunserver/xui/styles.css";
```

## Import order is part of the contract

XUI CSS **must** be imported before Tailwind:

```css
@import "@xunserver/xui/theme/trading-dark.css";
@import "@xunserver/xui/styles.css";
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
`useLocale` are available from `@xunserver/xui/locale` for locale-sensitive
components.

```tsx
import { Button } from '@xunserver/xui/button'
import { Input } from '@xunserver/xui/input'
import { Field } from '@xunserver/xui/field'
import { Popover } from '@xunserver/xui/popover'
import { Dialog } from '@xunserver/xui/dialog'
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
Every export has an explicit subpath (`@xunserver/xui/<name>`).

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
import { Field, Input } from '@xunserver/xui'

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
`packages/xui/src/internal/`. That directory is **not** part of the package
export map: consumers cannot import `@xunserver/xui/internal/*`, and no internal
module is re-exported from `@xunserver/xui`.

- The only composition API is `render={<Element />}`. XUI owns prop merging, ref
  merging, event composition, and ARIA preservation.
- Controlled overlays use the §13 vocabulary: `open` / `defaultOpen` /
  `onOpenChange`.
- React Context carries only locale, direction, portal container, and stable
  service references. It never carries visual tokens.
- The behavior engine is an implementation dependency of `@xunserver/xui`, not a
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
import { Tabs, TabsRoot } from '@xunserver/xui'
import { TabsList } from '@xunserver/xui/tabs'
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

## Theme, Tailwind, and DataGrid

The single package carries the former theme, Tailwind bridge, and DataGrid
entries. Import only the subpaths you use; DataGrid remains a beta subsystem
inside the same version line and is never a root export.

### Theme CSS

Official XUI theme CSS. There is no JavaScript entry.

### Imports

Applications import XUI CSS before Tailwind so the first `@layer` statement
registers XUI layers before Tailwind's `utilities` layer:

```css
@import "@xunserver/xui/theme/trading-dark.css";
@import "@xunserver/xui/styles.css";
@import "tailwindcss";
@import "@xunserver/xui/tailwind";
```

`trading-light.css` is the opt-in light companion. Import it as well if the
application uses `data-xui-theme="trading-light"`.

### Scoping

Theme and density are CSS-cascade scoped. They are never carried by React
Context and nested scopes work:

```html
<div data-xui-theme="trading-dark" data-xui-density="compact">
  <div data-xui-theme="trading-light" data-xui-density="comfortable">...</div>
</div>
```

Default theme: `trading-dark`. Default density: `compact` (also applied when
the density attribute is absent).

### Token layers

- `tokens.css` — reference palette, spacing, radii, type scale, motion, and
  density control heights. Reference tokens are internal inputs.
- `trading-dark.css` / `trading-light.css` — the public semantic token
  contract, plus optional trading domain tokens (`market-up`, `profit`,
  `buy`, ...). Core packages never read domain tokens.

A company theme imports `@xunserver/xui/theme/tokens.css` and supplies the complete
semantic set under its own `data-xui-theme` value. It does not need to import
the official trading theme files.

### Tailwind bridge

Optional Tailwind CSS v4 bridge for the XUI semantic token contract.

```css
@import "@xunserver/xui/theme/trading-dark.css";
@import "@xunserver/xui/styles.css";
@import "tailwindcss";
@import "@xunserver/xui/tailwind";
```

The bridge only claims namespaced utilities:

```text
bg-xui-background
bg-xui-surface
text-xui-foreground
border-xui-border
rounded-xui-control
shadow-xui-floating
font-xui-mono
```

It never claims generic names such as `bg-primary` or `text-muted`. Core
`@xunserver/xui` works without this package; Tailwind is an integration layer,
not a Core dependency.

### DataGrid beta

`0.x` beta. DataGrid is a separate high-performance subsystem, not an advanced
`Table`. Core `Table` remains a semantic, non-virtualized HTML table and does not
depend on this package.

```css
@import "@xunserver/xui/theme/trading-dark.css";
@import "@xunserver/xui/styles.css";
@import "@xunserver/xui/data-grid/styles.css";
```

The stylesheet is separate from Core. The grid owns its scroll viewport; do not
wrap it in a generic ScrollArea.

### Minimal grid

```tsx
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

type Trade = { id: string; symbol: string; price: number; venue: string }

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 100 },
]

export function Blotter({ rows }: { rows: Trade[] }) {
  return (
    <div style={{ height: 400 }}>
      <DataGrid
        aria-label="Trade blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        rowHeight={32}
        selectionMode="multiple"
      />
    </div>
  )
}
```

Row identity is always `getRowId(row)`, never the row index. Duplicate row IDs
throw. Fixed row height is required in 0.x.

### Geometry, density, and client boundary

Grid geometry is fixed in 0.x: `rowHeight` controls body rows (default 32 px) and
the header is 36 px via CSS. `data-xui-density` changes control sizing elsewhere
but deliberately does not resize the grid. `DataGrid` is a Client Component
(`'use client'`); mount it inside a Client Component in Next.js and keep its
props reference-stable.

### Performance contract

Memoize `rows`, `columns`, `getRowId`, the `realtime` object/store, and the state
slices you pass. Stable references let the grid skip sorting, row-ID, and column
model work. `getRowId` is read through a ref so selection or resize does not
rebuild row IDs; its behavior must stay stable. A parent re-render re-runs the
grid renderer, so avoid recreating columns or rows on every parent render.

### Controlled state

```tsx
const [state, setState] = useState<DataGridState>({
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
})

<DataGrid state={state} onStateChange={setState} {...props} />
```

`state` may be partial; omitted keys stay uncontrolled. `onStateChange` receives
the normalized full state. Sorting cycles none → ascending → descending → none.
Shift-click adds a secondary sort. Clicking a row or pressing Space toggles
selection according to `selectionMode`. `columnPinning.left` and `.right` are
membership sets; their array order is not semantic. Render order follows
`columnOrder` and the source column order.

### Manual / server sorting

```tsx
<DataGrid
  rows={serverRows}
  manualSorting
  state={{ sorting }}
  onStateChange={(next) => {
    setSorting(next.sorting)
    void fetchRows({ sorting: next.sorting })
  }}
  {...props}
/>
```

`manualSorting` keeps the incoming row order. The grid still reports sorting
state and `aria-sort`; the application owns the request.

### Imperative handle

```tsx
const grid = useRef<DataGridHandle>(null)

grid.current?.focusCell('trade-0042', 'price')
grid.current?.scrollToRow('trade-0042', { align: 'center' })
grid.current?.setColumnPinned('symbol', 'left')
grid.current?.setColumnVisibility('venue', false)
grid.current?.setColumnSize('price', 180)
grid.current?.setColumnOrder(['symbol', 'price', 'venue'])
grid.current?.moveColumn('venue', 0)
grid.current?.getVisibleRange()
```

Column visibility, ordering, pinning, and sizing are state/handle-driven in 0.x.
There is no built-in toolbar. Pointer drag resizes columns and reorders headers.

### Keyboard

The grid has one roving tab stop. The focused cell is the tab stop while it is
mounted; otherwise the first mounted row's first visible cell is the tab stop, so
scrolling never removes the grid from the tab order. The viewport is tabbable
only when the grid has no cells (empty or all columns hidden). Arrow keys move
one cell. Home / End move within the row, Ctrl+Meta+Home / End move to the grid
edges, PageUp / PageDown move by the viewport. Space toggles row selection and
Enter calls `onRowActivate`. Header buttons and controls inside cells keep native
Enter/Space activation; the grid navigator ignores events from interactive
elements. Keyboard and pointer interaction are the Immediate scheduling lane;
realtime paint never blocks them. Realtime publication and resize-derived state
use the frame lane. Row reordering after sorting uses React's deferred lane, so
`aria-sort` and focus commit before the expensive reorder. `handle.element` is the
scroll viewport.

### Realtime cells

XUI does not own the application store. Pass an app-owned store compatible with
`useSyncExternalStore`:

```ts
import type { DataGridRealtimeStore } from '@xunserver/xui/data-grid'

const store: DataGridRealtimeStore<number> = {
  subscribe({ rowId, columnId }, listener) {
    return appStore.subscribe(`${rowId}:${columnId}`, listener)
  },
  getSnapshot({ rowId, columnId }) {
    return appStore.get(`${rowId}:${columnId}`)
  },
}

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol' },
  {
    id: 'price',
    header: 'Price',
    cell: ({ realtimeValue, value }) => String(realtimeValue ?? value),
  },
]

<DataGrid
  rows={rows}
  columns={columns}
  getRowId={(row) => row.id}
  realtime={{ store, columnIds: ['price'] }}
  active={panelIsActive}
/>
```

- A cell subscribes to `(rowId, columnId)`, never to the whole `rows[]`.
- `getSnapshot` must return a stable reference while the value is unchanged, as
  `useSyncExternalStore` requires. During SSR the scheduler delegates to
  `getServerSnapshot` when the store provides it.
- Store updates mark dirty keys; `requestAnimationFrame` publishes each dirty key
  once with the latest snapshot. No fixed-timer display scheduler.
- `active={false}` (or a hidden document) pauses visual publication but keeps the
  app store subscriptions. Reactivation publishes the latest snapshot once.
- The grid never unsubscribes application WebSockets or domain sources.
- The documented fixture is
  `fixtures/vite-react/src/DataGridProbe.tsx`; it drives a separate quotes grid
  from a per-key external store and exposes the live subscription count.

### DOM and ARIA

The grid uses `div` + ARIA grid semantics: `role="grid"`, `aria-rowcount`,
`aria-colcount`, `role="row"`, `role="columnheader"`, `role="gridcell"`,
`aria-sort`, `aria-selected`, `aria-colindex`, and a sticky header row. The
scroll viewport is the only scroll owner.

Stable classes:

```text
.xui-data-grid
.xui-data-grid-viewport
.xui-data-grid-header
.xui-data-grid-header-cell
.xui-data-grid-sort
.xui-data-grid-resize-handle
.xui-data-grid-body
.xui-data-grid-row
.xui-data-grid-cell
.xui-data-grid-empty
```

Stable state attributes: `data-selection-mode`, `data-column-id`, `data-row-id`,
`data-row-index`, `data-row-parity`, `data-pinned`, `data-selected`,
`data-focused`, `data-align`. Component variables use the `--data-grid-*` prefix
and map semantic `--xui-*` tokens only. Rows use `data-row-parity` for stable
zebra striping, so scrolling does not shift the stripes. Row hover uses
`--xui-surface-raised`; `data-focused` is present only while a cell actually has
focus, so the grid does not paint an initial focus ring.

### Benchmark

The frozen scenario is in `bench/scenario.json`: 100,000 rows × 12 columns,
28 px rows, 1440 × 900 viewport, fixed-row virtualization, local numeric sort,
two realtime columns, and 6,000 updates (30 publications/second × 1,000 keys ×
20%). `pnpm bench:data-grid:check` compares calibrated timings to
`bench/baseline.json` with a documented 50% tolerance and requires measured
structural metrics (mounted rows, scheduler subscription counts, coalescing) to
match exactly. It also measures selection + resize model work on an already
sorted dataset without re-running the sort. CI runs the check; the component
tests assert the rendered per-cell subscription path directly.

### Engine boundary

TanStack Virtual is the only engine in 0.x. It is imported only by
`src/engine/adapter.ts`. `use-grid-virtualizer` exposes a narrow XUI interface
(items, total size, viewport height, visible range, scroll-to-index), so the
component does not consume engine objects. `overscan` is an XUI prop meaning the
extra rows rendered above and below the viewport, not an engine passthrough.
Public declarations expose only `DataGridColumn<T>`, `DataGridState`,
`DataGridHandle`, and the realtime store types; no engine types appear in
`dist/index.d.ts`. The engine decision and the deferred TanStack Table evaluation
are recorded in
[`docs/adr/GRID-001-data-grid-engine.md`](../../docs/adr/GRID-001-data-grid-engine.md).

### Deferred in 0.x

Cell editing, range selection, clipboard, grouping/aggregation, TreeGrid, dynamic
row height, column virtualization, a built-in column toolbar, keyboard column
resize/reorder, CSS containment, and server pagination are not part of the beta.


### Runtime identity and interactive cells

- `getRowId` is read through a ref: changing the function identity between
  renders does not rebuild the row-ID map. Changing the **row data** or its IDs
  still updates selection and focus by ID; keep IDs stable for a given logical
  row.
- Cell content may contain its own focusable controls. Those controls keep
  native activation and do not select or activate the row; the grid keyboard
  handler only claims keys that originate on grid cells, not on nested
  interactive elements.
- The grid has one tab stop: the viewport in an empty grid, or the roving body
  cell. Header sort buttons and resize separators are `tabIndex={-1}`; focus a
  header cell from the first body row with ArrowUp, move between header cells
  with Left/Right, and enter its controls with ArrowDown/Enter/Space. From the
  sort button ArrowRight moves to the resize handle; ArrowLeft/Right adjust the
  width and ArrowUp returns to the sort button.
- The column resize separator exposes `aria-valuenow`/`valuemin`/`valuemax`,
  `aria-orientation`, and an accessible name; the ARIA bounds are the resolved
  column limits. Left/Right adjust the width by 16px and clamp.
