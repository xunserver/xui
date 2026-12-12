# DS-005 — XUI 2.0 visual language and palette

- **Status:** Accepted for P0
- **Date:** 2026-12-12
- **Issue:** [#77](https://github.com/xunserver/xui/issues/77)
- **Supersedes:** the color decision in [`DS-001`](./DS-001-trading-palette.md)
- **Compatible with:** `DS-002` (form control rendering), `DS-003` (form/action refresh), `DS-004` (overlay/feedback refresh)

## Context

The owner paused the previous visual route and asked for an XUI 2.0 design system with its own layout and brand. The P0 brief in #77 selects a Linear-inspired precision direction but explicitly forbids copying Linear's brand, assets, proprietary layout, or commercial identity. The live baseline (`7cd0362`) and the post-#73 migration (`039f577`) both use the retired blue-gray palette.

The design system needs a neutral surface language, a single restrained signal color, accessible control boundaries, and an additive decorative divider so control recognition is not weakened.

## Decision

XUI 2.0 uses neutral graphite surfaces and a single XUI indigo signal. The palette starts from the #77 candidate values and adjusts only where real contrast or state separation requires it.

### Dark / light

| Token | Dark | Light |
| --- | --- | --- |
| background | `#08090A` | `#F7F8FA` |
| surface | `#141516` | `#FFFFFF` |
| surface-raised | `#1C1D1F` | `#FFFFFF` |
| surface-sunken | `#101112` | `#EDEEF1` |
| muted | `#222326` | `#EDEEF1` |
| foreground | `#F7F8F8` | `#202124` |
| muted-foreground | `#A1A3AB` | `#626570` |
| border | `#6A6E76` | `#858992` |
| border-strong | `#8A8F99` | `#6B6F78` |
| divider (new, decorative) | `#292A2E` | `#DFE1E5` |
| primary | `#5E6AD2` | `#5E6AD2` |
| primary-foreground | `#FFFFFF` | `#FFFFFF` |
| danger | `#F87171` | `#B91C1C` |
| success | `#4ADE80` | `#166534` |
| warning | `#FBBF24` | `#854D0E` |
| info | `#60A5FA` | `#1D4ED8` |
| focus-ring | `#8994F5` | `#505CC4` |

### Why these adjustments

- **Graphite instead of blue-gray.** The neutral scale removes the blue cast while keeping a visible surface hierarchy.
- **`#5E6AD2` is kept as the primary fill.** White on it measures 4.70:1, so the candidate is usable without darkening the brand fill.
- **Borders stay control-strength.** `#6A6E76` / `#858992` keep ≥3:1 on every surface (minimum 3.07:1 / 3.02:1). The decorative `#292A2E` / `#DFE1E5` is a separate additive token and must never be the only control boundary.
- **Light success/warning move to 800-level values.** `#166534` / `#854D0E` keep status text ≥4.5:1 even on sunken/muted surfaces; the old values did not.
- **Focus is theme-specific.** `#8994F5` is safe on dark surfaces; `#505CC4` is safe on light surfaces. A single value would fail one theme.
- **Primary is not a text color.** On dark it is 3.34–4.24:1; it is reserved for fills and non-text accents. Use focus/info for text emphasis.

### Measured contrast

All text roles are ≥4.5:1 and all control boundaries/focus rings are ≥3:1 on all five surfaces. The full matrix is in [`TOKENS.md`](../design/TOKENS.md#measured-contrast). Key minima:

| Pair | Dark | Light |
| --- | --- | --- |
| foreground / any surface | 14.77 | 13.88 |
| muted-foreground / any surface | 6.24 | 5.01 |
| border / any surface | 3.07 | 3.02 |
| focus-ring / any surface | 5.70 | 4.93 |
| primary-foreground / primary | 4.70 | 4.70 |

### Brand and layout

- Keep the XUI wordmark and blue-indigo "X" mark.
- The P0 showcase uses an XUI data workbench (toolbar + filter + DataGrid + inspector), not Linear's issue-list/sidebar composition.
- No Linear logo, wordmark, proprietary icon, screenshot, or marketing copy is used.

## Consequences

- `--x-divider` is added as the only new public semantic token, with a `--x-border` fallback for company themes.
- The values are a public theme-contract change and need a changeset.
- Light success/warning values change; components that supplied their own theme values are unaffected.
- The palette change intentionally moves visual baselines; each changed baseline must be reviewed before updating `frozen-visual.json`.
- DataGrid remains a token-only compatibility preview in P0; its engine/API do not change.
- Downstream issues #78–#83 must cite this ADR and `docs/design/*`; they do not invent local palettes.
