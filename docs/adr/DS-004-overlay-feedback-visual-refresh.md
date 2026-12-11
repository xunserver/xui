# DS-004 — Overlay and feedback visual refresh

- **Status:** Proposed for the third visual refresh
- **Issue:** [#66](https://github.com/xunserver/xui/issues/66), parent [#53](https://github.com/xunserver/xui/issues/53)

The third refresh extends the shared control language to Alert Dialog, Context Menu, Dialog, Drawer, Dropdown Menu, Popover, Tooltip, Alert, Empty State, Progress, Skeleton, Spinner, and Toast. It also expands the bilingual examples for every one of those components.

## Decisions

- **One floating surface.** Popover, menu, tooltip, dialog, alert dialog, and drawer keep their documented background, border, radius, and shadow tokens, and now share the same padding, scrolling, and focus language. Dialog, alert dialog, and drawer lighten the page with a dimmed backdrop plus a 1 px blur.
- **Motion follows the motion contract.** Entry animations use `--xui-duration-*` and `--xui-ease-*`. `prefers-reduced-motion: reduce` disables every entry animation, the skeleton shimmer, the spinner, and indeterminate progress while keeping a static visual state.
- **Triggers are controls.** Plain Dialog, Drawer, Alert Dialog, Popover, Dropdown Menu, and Tooltip triggers use the shared surface, hover, pressed, and focus states. Triggers composed onto Button or the Date Picker keep their own variant, and the context-menu region uses a dashed target surface.
- **Menus carry selection and disabled state explicitly.** Items use a compact radius, a primary check indicator, a muted but readable disabled color, uppercase group labels, and a bounded scroll area. Sub-trigger chevrons stay muted.
- **Alert Dialog actions are real buttons.** Cancel uses the neutral surface and Action uses the primary surface, so the confirmation footer no longer depends on browser defaults. Composed Buttons keep their own variant.
- **Drawers slide from their configured edge.** Right and left entry animations respect `:dir(rtl)`, top and bottom slide vertically, headers get a tinted band, and footer actions remain reachable.
- **Floating content respects narrow viewports.** The internal overlay adapters for Popover, Dropdown Menu, Context Menu (root and submenu), and Tooltip inject `--xui-floating-available-width` from the engine's measured space, and the published stylesheet caps their width with it. Context menus also use the same 8 px collision padding. No engine variable appears in `packages/react/src/styles.css`.
- **Tooltip arrows are engine-positioned.** The tooltip renders the engine Arrow element instead of a fixed `50%` pseudo-element, so the arrow follows the real anchor through alignment, alignment offset, edge shift, and flip; the engine hides it when it cannot point at the anchor.
- **Progress contrast is measured on painted pixels.** The determinate gradient mixes its leading stop with the foreground instead of the page background. Browser pixel sampling confirms both gradient ends, the track, low percentages, and the reduced-motion indeterminate band stay at or above the 3:1 non-text threshold in both official themes.
- **Feedback tones tint without replacing base surfaces.** Alert and Toast keep `--xui-surface` and `--xui-surface-raised` as their background colors and add tone accents through `--alert-accent`, `--toast-accent`, a leading border, and a low-opacity gradient. Skeleton gains a shimmer layer; Spinner gains a track; Empty State gains icon sizing, a readable measure, and wrapping actions.
- **No public API changes.** Props, CSS class hooks, semantic tokens, density heights, and keyboard contracts are preserved. The new `--alert-accent`, `--toast-accent`, `--skeleton-highlight`, `--spinner-track`, and `--xui-floating-available-width` variables are additive theme hooks.

## Consequences

- Visual baselines and `tests/contracts/frozen-visual.json` are regenerated because overlay and feedback surfaces changed intentionally. Layout shifts also move a few neighbouring baseline captures by a pixel.
- `tests/browser/docs-overlays.spec.ts` locks keyboard open/close, focus return, narrow-viewport positioning, reduced motion, tone contrast, and semantic surface resolution in both official themes.
- The bilingual component fragments and published examples grow by one state example per component; the docs manifest, llms artifacts, and generated example registry are regenerated.
- **Follow-up #69:** the Date Picker trigger is excluded from the shared Popover trigger rule. 17 of the 18 Date Picker baselines match `394568e` byte-for-byte, including every closed state; the remaining open state differs only in the calendar popover's round-three shadow/surface, not in the trigger row.
- **Follow-up #68:** `docs-overlays.spec.ts` samples rendered progress pixels instead of the static `--progress-bar` token. Painted contrast is 4.64:1 / 3.84:1 (gradient start/end) in trading-dark, 6.87:1 / 5.96:1 in trading-light, and 3.83:1 / 5.90:1 for the reduced-motion indeterminate band.
- **Follow-up #70:** Context Menu root and submenu now consume the measured available width and 8 px collision padding; long labels stay inside 320 px and 390 px viewports in both themes.
- **Follow-up #71:** Tooltip uses the engine Arrow element; the new `alignment` example covers start/center/end plus a 24 px offset, and the arrow remains inside the trigger range through edge shift and flip.

The [preview and evidence](../release/visual-refresh-round-3/README.md) list the per-component coverage, same-scene before/after screenshots, measured contrast, and regression commands.
