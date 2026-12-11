# DS-004 — Overlay and feedback visual refresh

- **Status:** Proposed for the third visual refresh
- **Issue:** [#66](https://github.com/xunserver/xui/issues/66), parent [#53](https://github.com/xunserver/xui/issues/53)

The third refresh extends the shared control language to Alert Dialog, Context Menu, Dialog, Drawer, Dropdown Menu, Popover, Tooltip, Alert, Empty State, Progress, Skeleton, Spinner, and Toast. It also expands the bilingual examples for every one of those components.

## Decisions

- **One floating surface.** Popover, menu, tooltip, dialog, alert dialog, and drawer keep their documented background, border, radius, and shadow tokens, and now share the same padding, scrolling, and focus language. Dialog, alert dialog, and drawer lighten the page with a dimmed backdrop plus a 1 px blur.
- **Motion follows the motion contract.** Entry animations use `--xui-duration-*` and `--xui-ease-*`. `prefers-reduced-motion: reduce` disables every entry animation, the skeleton shimmer, the spinner, and indeterminate progress while keeping a static visual state.
- **Triggers are controls.** Plain Dialog, Drawer, Alert Dialog, Popover, Dropdown Menu, and Tooltip triggers use the shared surface, hover, pressed, and focus states. Triggers composed onto Button keep their Button variant, and the context-menu region uses a dashed target surface.
- **Menus carry selection and disabled state explicitly.** Items use a compact radius, a primary check indicator, a muted but readable disabled color, uppercase group labels, and a bounded scroll area. Sub-trigger chevrons stay muted.
- **Alert Dialog actions are real buttons.** Cancel uses the neutral surface and Action uses the primary surface, so the confirmation footer no longer depends on browser defaults. Composed Buttons keep their own variant.
- **Drawers slide from their configured edge.** Right and left entry animations respect `:dir(rtl)`, top and bottom slide vertically, headers get a tinted band, and footer actions remain reachable.
- **Floating content respects narrow viewports.** The internal overlay adapters inject `--xui-floating-available-width` from the engine's measured space, and the published stylesheet caps popover, menu, and tooltip width with it. No engine variable appears in `packages/react/src/styles.css`.
- **Feedback tones tint without replacing base surfaces.** Alert and Toast keep `--xui-surface` and `--xui-surface-raised` as their background colors and add tone accents through `--alert-accent`, `--toast-accent`, a leading border, and a low-opacity gradient. Progress gains a semantic gradient and an indeterminate sweep; Skeleton gains a shimmer layer; Spinner gains a track; Empty State gains icon sizing, a readable measure, and wrapping actions.
- **No public API changes.** Props, CSS class hooks, semantic tokens, density heights, and keyboard contracts are preserved. The new `--alert-accent`, `--toast-accent`, `--skeleton-highlight`, `--spinner-track`, and `--xui-floating-available-width` variables are additive theme hooks.

## Consequences

- Visual baselines and `tests/contracts/frozen-visual.json` are regenerated because overlay and feedback surfaces changed intentionally. Layout shifts also move a few neighbouring baseline captures by a pixel.
- `tests/browser/docs-overlays.spec.ts` locks keyboard open/close, focus return, narrow-viewport positioning, reduced motion, tone contrast, and semantic surface resolution in both official themes.
- The bilingual component fragments and published examples grow by one state example per component; the docs manifest, llms artifacts, and generated example registry are regenerated.

The [preview and evidence](../release/visual-refresh-round-3/README.md) list the per-component coverage, same-scene before/after screenshots, measured contrast, and regression commands.
