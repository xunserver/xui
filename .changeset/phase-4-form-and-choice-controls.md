---
"@xui/react": minor
---

Add the Phase 4 form and choice controls: `IconButton`, `ButtonGroup`,
`Toggle`, `ToggleGroup`, `InputGroup`, `Textarea`, `NumberField`, tri-state
`Checkbox`, `Switch`, `RadioGroup`/`Radio`, `NativeSelect`, `Select`, and
`Combobox`. Add explicit subpath exports, component-local CSS variables mapped
from semantic tokens, and state vocabulary that keeps `pressed`, `checked`,
group `value`, and the separate Select/Combobox state shapes distinct.

Close the Phase 1–3 review blockers in the same release: public overlay props
no longer reuse engine names (`modal`, `collisionPadding`, `onEscapeKeyDown`,
and the other engine callbacks are removed; Popover reports dismiss intent
through `onDismiss(reason)`), compound namespace objects are constructed in
server-safe index modules so Server Components can render `Field.Root`
directly, portaled content inherits the nearest `data-xui-theme` /
`data-xui-density` scope, unused low-level overlay wrappers are removed in
favor of the engine's high-level Popover/Dialog, and Field/Button accessibility
and composition defects are fixed (`controlId`, SSR-safe describedby,
render-path disabled activation, HTMLElement refs).

Follow-up review fixes: `Radio` renders its children as the visible label;
`RadioGroup` only references an error id when `Field.Error` exists;
`Combobox.Root` accepts `name`/`form` and submits only the selected value
through a hidden input; `Checkbox`/`Switch` support `name`/`form`/`value` and
native required validation; floating content uses the XUI `distance` /
`alignmentOffset` prop names; `Field.Root` accepts explicit
`hasDescription`/`hasError` for Server Component composition and `group` for
group controls.
