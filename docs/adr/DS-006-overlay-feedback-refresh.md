# DS-006 — Overlay, menu, and feedback refresh (P2)

- **Status:** Accepted for P2
- **Date:** 2026-12-12
- **Issue:** [#79](https://github.com/xunserver/xui/issues/79), umbrella [#53](https://github.com/xunserver/xui/issues/53)
- **Design basis:** [`DESIGN.md`](../design/DESIGN.md), [`TOKENS.md`](../design/TOKENS.md), [`MOTION.md`](../design/MOTION.md), [`COMPONENTS.md`](../design/COMPONENTS.md), [`P2-OVERLAYS.md`](../design/P2-OVERLAYS.md), and [`DS-005`](./DS-005-xui-2-visual-language.md)

## Context

P0 defined the graphite surface language and the P1 recipe covered basic actions and forms. The 13 overlay, menu, and feedback components still used a mixture of component-local paddings, small menu rows, whole-border tone colors, and trigger rules that could override a composed IconButton. P2 applies the same surface, density, motion, and focus contract to Alert Dialog, Context Menu, Dialog, Drawer, Dropdown Menu, Popover, Tooltip, Alert, Empty State, Progress, Skeleton, Spinner, and Toast.

## Decisions

- **One menu grammar.** Dropdown Menu and Context Menu use the `md` density height (28/32/36px compact/default/comfortable), 4px container padding (6px comfortable), 4px item radius, and 8/12px item inline padding. Group labels, separators, shortcuts, check indicators, and submenu chevrons share one column language.
- **Stable leading column.** Check and radio indicators are force-mounted and hidden with `visibility` when unchecked, so text does not jump when selection changes. Menus that contain an indicator or leading icon reserve the same column for text-only items.
- **Selection is not focus.** Hover and keyboard highlight use `--x-muted`; checked state uses a primary check indicator. A disabled item never paints the highlight fill. Danger items use `color: var(--x-danger)` and a 10% danger tint only on highlight.
- **Additive menu hooks.** `.x-menu-shortcut` aligns a right-side shortcut column, and `data-tone="danger"` on an item provides the restrained danger treatment. Neither changes an existing prop or requires new DOM.
- **Neutral tone surfaces.** Alert and Toast keep `--x-surface` / `--x-surface-raised`, a neutral border, and a 3px leading accent. The semantic tone no longer colors the entire border or adds a gradient; status still carries a text label and, in the showcase, a 16px icon.
- **Shared modal panel.** Dialog, Alert Dialog, and Drawer use the raised surface, overlay radius, modal shadow, 20px content padding (24px comfortable), and divider hairlines. Drawer no longer uses a tinted header band. A close button placed directly in the header is optically aligned to the title and does not overlap it.
- **Composed buttons keep their variant.** Alert Dialog Action/Cancel styling is scoped with `:not(.x-button)`, so `render={<Button variant="danger">}` renders the danger variant instead of the default primary action.
- **Composed triggers keep their own shell.** Plain trigger styling excludes both `.x-button` and `.x-icon-button`, so Tooltip, Popover, Menu, Dialog, Drawer, and Alert Dialog triggers composed onto IconButton retain the icon-button variant, size, and focus ring.
- **Progress uses painted contrast.** The 6px track uses `--x-muted`; the fill keeps the foreground-mixed gradient. Painted samples at 1%, 60%, 3/12, and 100% stay above the 3:1 non-text threshold in both official themes.
- **Quiet placeholders.** Skeleton keeps a low-opacity neutral shimmer and becomes static under reduced motion. Spinner keeps its measurable 12/16/20px sizes and static busy ring. Empty State uses a 32px icon and compact 24px block padding.
- **No public API change.** Props, exports, variants, density tokens, theme names, portal ownership, focus trap/restore, Escape ordering, toast queue semantics, and auto-close behavior are unchanged. `.x-menu-shortcut` and the `data-tone` item hook are additive CSS contracts.

## Consequences

- `frozen-css.json` gains `.x-menu-shortcut`; no public token or behavior snapshot changes.
- Visual baselines for menus, dialogs, drawers, tooltips, alerts, toasts, progress, skeleton, spinner, and empty state move intentionally. Each changed image is reviewed before the frozen visual baseline is accepted.
- Browser coverage is added in `tests/browser/docs-p2-overlays.spec.ts`, including density rows, selection versus highlight, long labels at 320/390, tooltip arrow containment, nested modal escape, toast FIFO, painted progress contrast, reduced motion, and the integrated workspace.
- The bilingual showcase lives at `/design-system/#overlays` and `/en/design-system/#overlays` and uses only published package CSS.

## Review follow-ups (#112–#123)

- **AlertDialog outside press.** The backdrop prevents the pointer default, so an outside press neither dismisses the alert dialog nor moves focus from the active modal control to `body`.
- **Nested density.** Overlay spacing is defined as density-scoped CSS variables (`--x-overlay-padding`, `--x-menu-container-padding`, `--x-menu-item-padding-inline`, `--x-popover-padding`, `--x-alert-padding`, `--x-toast-padding`). An inner `data-x-density` scope overrides the outer scope for both direct rendering and portalled content, including when the root density is comfortable and the inner scope is compact.
- **Header close sizing.** Dialog and Drawer headers place the close action in a grid column instead of forcing an icon-sized absolute button. Icon-only closes keep the 28/32/36px target; text closes expand to their label without covering the title.
- **Menu alignment.** Menu icons and indicators use a 16px leading column. SubTriggers wrap their label separately from the generated chevron, so root and submenu text axes remain aligned for icon, plain, checkbox, radio, and both leading-icon and plain SubTriggers.
- **Toast wrapping.** Toast titles, descriptions, and content use `overflow-wrap: anywhere`, keeping unbroken IDs inside the content column next to the close action.
- **Workspace focus and reset.** Save, cancel, and confirm actions restore focus to the live record row or the next workspace control. Reset clears the failure switch and sync result and cancels in-flight timers; Copy ID executes a real copy and emits a toast.
- **Bilingual examples.** Shared examples resolve their copy through the docs locale, with Chinese copy encoded as escapes so English markdown artifacts remain CJK-free. The EmptyState search example restores real records; the Dialog/Drawer/Progress samples cover nested Combobox, DatePicker, validation error, and indeterminate → determinate → complete.
- **Corner Popover copy.** The four-corner sample describes side/align and collision avoidance without claiming an arrow that Popover does not render.
- **Menu viewport containment.** Menu and submenu height follows the Radix available height, mapped internally as `--x-menu-available-height` for both DropdownMenu and ContextMenu (including `SubContent`). `box-sizing: border-box` on `.x-menu-content` / `.x-menu-sub-content` makes the published outer box obey `max-height` without relying on a consumer reset. A no-Tailwind tarball consumer page asserts root and submenu bounds, internal scroll, `End` reachability, and stepwise Escape focus at 720×450 and 320×400 in both themes; the 30-item DM-05 menu adds a Chinese long label, shortcut, right-edge submenu, and parent refocus. When the available side width is below 96px, a submenu keeps a readable width and shifts horizontally into the viewport instead of collapsing into a clipped column; mouse and keyboard selection plus stepwise Escape remain unchanged. While the fallback is open, adapter writes are tracked separately from consumer updates so exiting the fallback or unmounting restores the latest consumer width/transform, including removals; the real packed-consumer lifecycle test keeps both menu families open across state updates and viewport resizes. The fallback prefers the latest React style over DOM-value comparison, so a consumer width equal to the temporary fallback survives exit; a valid 80px box between 120px side paddings is positioned without repeated animation frames; and focus moves after a resize scroll the item into view. The fallback width is recomputed on resize while the menu stays open (120px to 80px and back), unless the consumer has taken ownership of the width; settled states schedule no further animation frames.
