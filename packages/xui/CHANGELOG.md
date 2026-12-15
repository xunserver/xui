# @xunserver/xui

## 1.0.0-rc.1

### Minor Changes

- 0edafd8: Add the public `@xunserver/xui/calendar` subpath: an APG single-date grid with civil `YYYY-MM-DD` values, today/selected/disabled/outside-month states, min/max, and keyboard navigation. React Aria calendar primitives stay behind the internal adapter.
- 9dcad70: Add `@xunserver/xui/date-picker`: a React Aria segmented civil-date field composed with the Calendar popover, YYYY-MM-DD values, min/max, disabled dates, invalid/clear states, and a client-only RSC boundary.
- 8fb44a2: Expose `LocaleProvider` and `useLocale` at `@xunserver/xui/locale`; the provider supplies a BCP 47 locale tag, defaults to `en`, and adds no direction surface.

### Patch Changes

- e6a0910: Keep floating surfaces opened inside Dialog, Drawer, and AlertDialog anchored in the viewport: modal content provides a fixed portal host, Combobox portals into it, Select keeps its theme scope on a display-contents wrapper, and inner modal overlays keep pointer events.
- 50eba1b: Refresh the published form and action control styles. Toggles and toggle groups get an unmistakable pressed state, grouped actions keep crisp shared edges, selection and text controls gain explicit hover, focus, invalid, read-only, and disabled treatments, and Select, Combobox, Date Picker, and Calendar become denser and easier to scan. Public props, CSS hooks, density tokens, and interactions are unchanged.
- 3070c71: Refine Button, Input, and Field styling. Buttons and field labels have stronger type hierarchy, and inputs distinguish hover, read-only, invalid, and keyboard focus states with existing theme tokens.
- c0bd8c5: Contain menu and submenu panels by the published border box and the available height. ContextMenu submenus now cap to the same available height as DropdownMenu, `box-sizing: border-box` keeps the outer panel inside `max-height` without a consumer reset, and the open-menu visual baselines move by the container padding and border. Public props, exports, portal ownership, and keyboard contracts are unchanged. When the space beside the parent is narrower than a readable label, submenus switch to an in-viewport overlay width and shift horizontally, keeping their text, internal scroll, and focus contract. Leaving the fallback or unmounting restores the newest consumer inline width and transform, including values removed while the menu stayed open. The adapter preserves a consumer width even when it equals the fallback value, positions an 80px valid box between wide side paddings without a frame loop, and scrolls focused menu items into view after resize. While the menu stays open, the fallback recomputes its width when the target shrinks and restores it when the viewport grows, without overriding a consumer-owned width. Recomputing the fallback width also clears the temporary horizontal shift from the element, so the next measurement uses the unshifted box in both resize directions. Recomputing the width restores the consumer base transform and applies the corrected shift in the same animation frame, so resize transitions expose no clipped intermediate frame.
- b248e3c: Refresh the published overlay and feedback styles. Dialog, Alert Dialog, Drawer, Popover, Tooltip, Dropdown Menu, and Context Menu share one floating-surface language with keyboard focus, reduced-motion-aware entry transitions, explicit menu disabled and selection states, real Alert Dialog action buttons, and narrow-viewport width caps. Alert, Toast, Progress, Skeleton, Spinner, and Empty State gain tone accents, loading motion, and tighter typography without changing public props, CSS hooks, density tokens, or interactions. Follow-ups keep the Progress fill above 3:1 in the dark theme, restore the Date Picker trigger shell, cap Context Menu root and submenu labels at the measured viewport width, and position the Tooltip arrow from the real anchor through alignment, edge shift, and flip.
- 7e90b97: Fix the P2 overlay review findings. AlertDialog backdrop presses keep focus inside the modal; density spacing now resolves from the nearest compact/default/comfortable scope in direct and portalled surfaces; Dialog and Drawer text close buttons size to their label instead of overflowing; root and submenu items share one leading icon/check column; unbroken Toast text wraps inside the content column; and composed triggers, menu selection, and progress mode changes keep their existing behavior. The bilingual examples now render localized copy and accessible names, the EmptyState search example restores records, the Dialog/Drawer/Progress samples cover nested Combobox, DatePicker, error, and indeterminate-to-complete flows, and the corner Popover copy no longer claims an arrow. Public props, exports, variants, density tokens, theme names, and interactions are unchanged.
- 695af17: Refresh the published styles for all 13 overlay, menu, and feedback components. Dropdown Menu and Context Menu share density-matched 28/32/36px rows, a stable leading icon/check column, shortcut and danger-item hooks, and independent selection versus highlight states; Alert Dialog actions preserve a composed Button variant; Dialog, Alert Dialog, and Drawer share one raised panel, 20/24px padding, divider hairlines, and header close alignment; Popover and Tooltip tighten their surfaces; Alert and Toast keep neutral surfaces with a small tone accent instead of coloring the whole border; Progress uses a 6px track with painted 3:1 fill contrast; Skeleton, Spinner, and Empty State keep quiet, reduced-motion-safe placeholders. Plain trigger styling no longer overrides a composed IconButton. Public props, exports, variants, density tokens, theme names, queue behavior, and interactions are unchanged.
- 2fe0b20: Refresh the published theme and core component visuals for XUI 2.0. The official trading-dark and trading-light themes move to a neutral graphite surface scale with the XUI indigo signal, stronger accessible control boundaries, a new additive `--x-divider` token with a `--x-border` fallback, and safer light-theme success/warning text values. Button, IconButton, Input, Field, Select, Checkbox, Switch, Tabs, Dialog, and the DataGrid compatibility surface gain the P0 state recipes without changing public props, exports, density heights, size contracts, or behavior. Review fixes keep custom-theme dividers on their own border, keep AlertDialog confirm states above 4.5:1, add an independent selected-row marker, and make the showcase workbench filters and global density real.
- 92de56e: Refresh the published styles for all 18 basic action/form components. Button loading keeps its measured width while showing a reduced-motion-aware spinner; IconButton, ButtonGroup, Toggle, and ToggleGroup share the P0 control recipe; InputGroup keeps one boundary and independent invalid/focus signals; Field renders a required marker; NumberField exposes a compact native stepper; Select and Combobox share a 14px chevron, density-matched rows, and independent selected/highlighted states; Calendar today clears 4.5:1 and is not color-only; Date Picker uses icon trigger/clear buttons with accessible names and a single Calendar surface. Public props, exports, variants, sizes, density tokens, theme names, and interactions are unchanged.
- 3f4c97a: Refresh the published P3 navigation, desktop-layout, and data-display components. Add the density-scoped workspace metrics (`--x-nav-row-height`, `--x-chrome-row-height`, `--x-table-row-height`, `--x-cell-padding-inline`, `--x-panel-header-padding-inline`, `--x-card-padding`) and apply the shared surface, hairline, focus, and selection recipe to Tabs, Accordion, Collapsible, Breadcrumb, Pagination, Panel, Toolbar, Resizable, Table, Card, DescriptionList, Avatar, Badge, Kbd, and Separator. Avatar sizes become the fixed 20/28/36px contract, Panel bodies own their scroll region with a visible focus ring, DescriptionList wraps by container width, and Card/Table seams use the shared divider.
  
  Public props, exports, variants, density names, theme names, and interaction defaults are unchanged; `Toolbar.Item` keeps its existing `sm` default. The visual changes are intentional and reviewed in `docs/release/xui-2.0-p3/acceptance.md`.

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
