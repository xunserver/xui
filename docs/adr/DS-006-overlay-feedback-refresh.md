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
