# @xunserver/xui

## 1.0.0-rc.0

### Major Changes

- XUI Core 1.0 release candidate: freeze the component catalog, public props and
  types, semantic tokens, documented CSS variables/classes/data states, behavior
  defaults, and keyboard contracts. The single package also ships the semantic
  theme, the optional Tailwind bridge, and DataGrid as a documented beta.

## Pre-1.0 history

### Core

## 0.1.0

### Minor Changes

- 12c7e58: Align floating-surface public vocabulary before 1.0 (COMP-001). `Tooltip.Content`
  and `DropdownMenu.Content` now use `side`, `distance`, and `align` instead of
  `placement`, `offset`, and `alignment`; submenus use `align`/`distance`;
  `Popover.Content` and `Select.Content` gain `keepInView` and `viewportPadding`.
  `Popover` and `Select` default `viewportPadding` to 8; the engine's previous
  default was 0, so floating content near viewport edges can move. This is an
  intentional public default change. `Popover` dismiss reasons use `'escape'`
  instead of `'escape-key'`. This is a pre-1.0 breaking change: the old names
  are removed, not aliased.
- 0753690: Portal non-modal floating surfaces opened inside Dialog, Drawer, or AlertDialog into that modal content so they stay interactive outside `aria-hidden`; join Combobox to the XUI escape stack; add the `@xui/react/visually-hidden` subpath.
- 21777b5: Add the public `VisuallyHidden` primitive and complete Phase 2 internal
  infrastructure. Composition (`render`), prop/ref/event merging, controlled state
  helpers, allowed context topics, and the §19 overlay adapters now live under
  `packages/react/src/internal/` and are not exported. Complex overlay behavior is
  provided by a pinned behavior engine behind one internal adapter; engine types,
  props, CSS variables, and instances are not part of the public contract.
- 073c92d: Add the first five XUI public components: `Button` (five variants, four sizes,
  loading semantics, `type="button"` default, and `render` composition), native
  `Input`, compound `Field` with label/description/error IDs and ARIA propagation,
  compound `Popover` on the internal floating overlay adapter, and compound
  `Dialog` with the full nine-part surface, focus trap/restore, Escape dismissal,
  scroll lock, and nested-layer behavior. Add `@xui/react/button`, `/input`,
  `/field`, `/popover`, and `/dialog` subpath exports plus component-local CSS
  variables mapped from semantic tokens. No engine types or composition aliases
  are exported.
- a38e7fd: Add the Phase 4 form and choice controls: `IconButton`, `ButtonGroup`,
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
- 240da53: Add the Phase 5 overlay and navigation family: non-interactive `Tooltip`,
  compound `DropdownMenu` and `ContextMenu` with render-composed items, modal
  `AlertDialog` with explicit decision semantics, edge-attached modal `Drawer`,
  string-identity `Tabs` with kept-mounted panels, and `Accordion` /
  `Collapsible` disclosure primitives. Adds eight subpath exports, server-safe
  compound namespaces, and component-local CSS variables mapped from semantic
  tokens. No engine prop names, engine types, composition aliases, routing APIs,
  or workspace types are exported.
- 06b4628: Add the Phase 6 desktop foundation: roving-focus `Toolbar` composed from
  `Button`, the `Panel` visual surface, engine-backed `Resizable` with explicit
  size units, collapse, keyboard resize, and distinct transient/commit layout
  callbacks, and native semantic `Table`. Adds four subpath exports, server-safe
  compound namespaces, and component-local CSS variables mapped from semantic
  tokens. No engine types, layout arrays, group refs, workspace APIs, docking, or
  DataGrid behavior are exported.
- 789ca1e: Add the Phase 7 supporting components: `Alert`, `Toast` (queue + live region),
  `Progress`, `Spinner`, `Skeleton`, `EmptyState`, `Badge`, `Avatar`, `Card`,
  `Kbd`, `Separator`, `DescriptionList`, `Breadcrumb`, and `Pagination`. Adds
  fourteen subpath exports, server-safe compound namespaces, and component-local
  CSS variables mapped from semantic tokens. No engine types, workspace APIs,
  trading semantics, or new token roles are exported.
- ddc3c6f: Pre-release hardening. The XUI Escape stack now marks a handled Escape event
  so lower layers cannot close after the top layer handles the same keypress;
  DataGrid column resize separators expose ARIA values and keyboard resizing,
  empty grids report a single tab stop, virtualized-away focused rows no longer
  leave a focus ring, and the benchmark/contract vocabulary is aligned.
  `Combobox.Root` accepts `disabled` (both inputs are disabled and the value is
  not submitted), and `Combobox.Input` no longer accepts `name`; use
  `Combobox.Root name` for the selected value.

### Patch Changes

- 1feea7b: Publish the XUI design foundation: reference and semantic CSS tokens, scoped
  `trading-dark` / `trading-light` themes, `compact` / `default` / `comfortable`
  densities, typography and motion tokens, the XUI cascade layer order, and the
  namespaced Tailwind v4 bridge. `@xui/react` only declares the layer order and a
  layer-precedence probe; no components or component-local variables are
  included. Applications must import XUI CSS before Tailwind.
- e350a2a: Phase 8 Core hardening: add axe scans, explicit keyboard/ARIA browser tests,
  committed Playwright visual baselines, RSC portal/hydration coverage, packed
  artifact typecheck/SSR proof, and fixture parity checks. Fixes the Badge
  semantic-tone text contrast, deduplicates a controlled `onOpenChange(false)`
  when the engine and XUI both request the same close, and documents the accepted
  engine DOM metadata range, bundler consumption, Escape propagation, and Toast
  scope capture.
  
  - Pagination gains a pressed (`:active`) surface: muted background plus an
    inset strong-border ring, distinguishable from hover and keeping AA text
    contrast in all three themes.
  - Indeterminate Progress paints a deterministic 40% stripe on the WebKit
    track and on Firefox's `-moz-progress-bar`; browsers without those
    pseudo-elements fall back to their native indeterminate animation.

### Theme

## 1.0.0-rc.0

### Major Changes

- XUI Core 1.0 release candidate: freeze the component catalog, public props and
  types, semantic tokens, documented CSS variables/classes/data states, behavior
  defaults, and keyboard contracts. DataGrid remains an independent 0.x beta.

## 0.1.0

### Minor Changes

- 1feea7b: Publish the XUI design foundation: reference and semantic CSS tokens, scoped
  `trading-dark` / `trading-light` themes, `compact` / `default` / `comfortable`
  densities, typography and motion tokens, the XUI cascade layer order, and the
  namespaced Tailwind v4 bridge. `@xui/react` only declares the layer order and a
  layer-precedence probe; no components or component-local variables are
  included. Applications must import XUI CSS before Tailwind.

### Tailwind bridge

## 1.0.0-rc.0

### Major Changes

- XUI Core 1.0 release candidate: freeze the component catalog, public props and
  types, semantic tokens, documented CSS variables/classes/data states, behavior
  defaults, and keyboard contracts. DataGrid remains an independent 0.x beta.

## 0.1.0

### Minor Changes

- 1feea7b: Publish the XUI design foundation: reference and semantic CSS tokens, scoped
  `trading-dark` / `trading-light` themes, `compact` / `default` / `comfortable`
  densities, typography and motion tokens, the XUI cascade layer order, and the
  namespaced Tailwind v4 bridge. `@xui/react` only declares the layer order and a
  layer-precedence probe; no components or component-local variables are
  included. Applications must import XUI CSS before Tailwind.

### DataGrid beta

## 0.1.0

### Minor Changes

- 0fa6b32: Ship the `@xui/data-grid` 0.x beta. The package owns a fixed-row-height grid
  model with stable row identity, stable sorting, row selection, column
  resizing/visibility/reorder/pinning, a sticky header, keyboard grid navigation,
  controlled state, and manual/server sorting. It adds per-cell realtime
  subscriptions with frame-batched visual publication and inactive-view pausing,
  plus a separate `@xui/data-grid/styles.css` import. Core packages are unchanged;
  `Table` remains non-virtualized and Core 1.0 is not blocked by the grid beta.

### Patch Changes

- ddc3c6f: Pre-release hardening. The XUI Escape stack now marks a handled Escape event
  so lower layers cannot close after the top layer handles the same keypress;
  DataGrid column resize separators expose ARIA values and keyboard resizing,
  empty grids report a single tab stop, virtualized-away focused rows no longer
  leave a focus ring, and the benchmark/contract vocabulary is aligned.
  `Combobox.Root` accepts `disabled` (both inputs are disabled and the value is
  not submitted), and `Combobox.Input` no longer accepts `name`; use
  `Combobox.Root name` for the selected value.
- Updated dependencies [12c7e58]
- Updated dependencies [0753690]
- Updated dependencies [1feea7b]
- Updated dependencies [21777b5]
- Updated dependencies [073c92d]
- Updated dependencies [a38e7fd]
- Updated dependencies [240da53]
- Updated dependencies [06b4628]
- Updated dependencies [789ca1e]
- Updated dependencies [e350a2a]
- Updated dependencies [ddc3c6f]
  - @xui/react@0.1.0
