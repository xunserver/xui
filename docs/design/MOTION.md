# XUI 2.0 Motion

**Status:** P0 motion contract.

## Duration and easing

| Role | Token | Value |
| --- | --- | --- |
| Micro-interaction (hover, pressed, color) | `--x-duration-fast` | 120ms |
| Standard transition / overlay entry | `--x-duration-normal` | 180ms |
| Slow ambient / spinner multiplier | `--x-duration-slow` | 240ms |
| Standard easing | `--x-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| Decelerate | `--x-ease-decelerate` | `cubic-bezier(0, 0, 0.2, 1)` |
| Accelerate | `--x-ease-accelerate` | `cubic-bezier(0.4, 0, 1, 1)` |

Overlays use 180ms (within the 150–200ms target). Do not add a new motion library or a spring dependency.

## Properties

Animate only:

- `opacity`
- `transform` (short distance/scale for overlays, thumb position for switches)
- `background-color`, `border-color`, `color`, `box-shadow`

Never animate:

- `all`
- width/height/padding/margin (layout)
- top/left/right/bottom for layout movement
- per-row long animations in DataGrid or high-frequency tables

Hover and focus must not move the control's box or change its measured height. Active states use background/border/color, not vertical translation.

## Overlays

- Dialog/AlertDialog/Drawer/Popover/Menu entry: 180ms fade or short translate, decelerate.
- Exit is immediate or equally short; no lingering ghost surface.
- No default backdrop blur, glow, long bounce, or full-screen flash.
- Nested overlays use the existing escape stack; motion must not change close order.

## Reduced motion

`prefers-reduced-motion: reduce`:

- Removes non-essential entry animations for dialogs, drawers, popovers, menus, and toasts.
- Stops skeleton shimmer and spinner rotation while keeping a static, identifiable loading state.
- Stops indeterminate progress animation while keeping the band visible.
- Keeps switch state changes instant but visually clear.
- Does not change business timeouts, auto-close delays, or `skipDelay` behavior.

## High-frequency data

- DataGrid and realtime cells must not animate each row or each update.
- Selection, focus, hover, and value changes remain immediate.
- Any cell-level transition must be limited to color and must not cause layout work.

## Verification

- Playwright: emulate `reducedMotion: 'reduce'`, open/close Dialog and Select, toggle Switch, and assert the state remains identifiable.
- Browser pixel evidence: capture an open overlay and a loading state in both themes.
- No `transition: all` in the published stylesheet.
