# XUI 2.0 Tokens

**Status:** P0 public theme contract. The color values here supersede `DS-001` through `DS-005`; the behavior contracts in `DS-002`–`DS-004` remain valid.

## Public vs internal

Public contract (applications may consume or override):

- Semantic colors: `--x-background`, `--x-foreground`, `--x-surface`, `--x-surface-raised`, `--x-surface-sunken`, `--x-muted`, `--x-muted-foreground`, `--x-border`, `--x-border-strong`, `--x-divider`, `--x-primary`, `--x-primary-foreground`, `--x-danger`, `--x-success`, `--x-warning`, `--x-info`, `--x-focus-ring`.
- Elevation: `--x-shadow-floating`, `--x-shadow-modal`.
- Shape: `--x-radius-control`, `--x-radius-surface`, `--x-radius-overlay`.
- Typography entry: `--x-font-sans`, `--x-font-mono`, `--x-font-variant-numeric`.
- Density: `--x-control-height-xs|sm|md|lg`.

Internal reference inputs (applications must not depend on them):

- `--x-gray-*`, `--x-ink-*`, `--x-indigo-*`, `--x-blue-*`, `--x-red-*`, `--x-green-*`, `--x-amber-*`.
- `--x-space-*`, `--x-radius-xs|sm|md|lg`, `--x-font-size-*`, `--x-line-height-*`, `--x-duration-*`, `--x-ease-*`.

`--x-divider` is the only new public token in P0. It is additive and optional for company themes: component CSS uses `var(--x-divider, var(--x-border))`.

## Semantic values

| Semantic token | trading-dark | trading-light |
| --- | --- | --- |
| `--x-background` | `#08090A` | `#F7F8FA` |
| `--x-foreground` | `#F7F8F8` | `#202124` |
| `--x-surface` | `#141516` | `#FFFFFF` |
| `--x-surface-raised` | `#1C1D1F` | `#FFFFFF` |
| `--x-surface-sunken` | `#101112` | `#EDEEF1` |
| `--x-muted` | `#222326` | `#EDEEF1` |
| `--x-muted-foreground` | `#A1A3AB` | `#626570` |
| `--x-border` | `#6A6E76` | `#858992` |
| `--x-border-strong` | `#8A8F99` | `#6B6F78` |
| `--x-divider` | `#292A2E` | `#DFE1E5` |
| `--x-primary` | `#5E6AD2` | `#5E6AD2` |
| `--x-primary-foreground` | `#FFFFFF` | `#FFFFFF` |
| `--x-danger` | `#F87171` | `#B91C1C` |
| `--x-success` | `#4ADE80` | `#166534` |
| `--x-warning` | `#FBBF24` | `#854D0E` |
| `--x-info` | `#60A5FA` | `#1D4ED8` |
| `--x-focus-ring` | `#8994F5` | `#505CC4` |
| `--x-shadow-floating` | `0 8px 24px rgb(0 0 0 / 0.5)` | `0 8px 24px rgb(10 12 16 / 0.1)` |
| `--x-shadow-modal` | `0 24px 64px rgb(0 0 0 / 0.65)` | `0 24px 64px rgb(10 12 16 / 0.18)` |
| `--x-radius-control` | `6px` | `6px` |
| `--x-radius-surface` | `8px` | `8px` |
| `--x-radius-overlay` | `12px` | `12px` |

Reference implementation:

- Graphite surfaces: `#FFFFFF`, `#F7F8FA`, `#EDEEF1`, `#DFE1E5`, `#C7C9CE`, `#A1A3AB`, `#8A8F99`, `#858992`, `#6A6E76`, `#6B6F78`, `#292A2E`, `#222326`, `#1C1D1F`, `#141516`, `#101112`, `#08090A`.
- Text inks: `#F7F8F8`, `#A1A3AB`, `#626570`, `#202124`.
- Signal: `#5E6AD2` primary, `#8994F5` dark focus, `#505CC4` light focus.
- Light success/warning are intentionally `#166534` / `#854D0E` (not the older `#15803D` / `#A16207`) so status text keeps ≥4.5:1 on `surface-sunken` and `muted`.
- The old blue-gray reference scale (`#0b0f14` / `#111820` / `#18212b` / `#556a7f` / …) is retired.

## Measured contrast

WCAG 2.x relative luminance. Columns are `background / surface / surface-raised / surface-sunken / muted`.

| Role | trading-dark | trading-light |
| --- | --- | --- |
| foreground | 18.73 / 17.18 / 15.85 / 17.77 / 14.77 | 15.15 / 16.10 / 16.10 / 13.88 / 13.88 |
| muted-foreground | 7.92 / 7.26 / 6.70 / 7.51 / 6.24 | 5.47 / 5.81 / 5.81 / 5.01 / 5.01 |
| border | 3.90 / 3.57 / 3.30 / 3.69 / 3.07 | 3.30 / 3.51 / 3.51 / 3.02 / 3.02 |
| border-strong | 6.14 / 5.63 / 5.20 / 5.82 / 4.84 | 4.74 / 5.04 / 5.04 / 4.34 / 4.34 |
| focus-ring | 7.23 / 6.63 / 6.12 / 6.86 / 5.70 | 5.39 / 5.72 / 5.72 / 4.93 / 4.93 |
| danger | 7.20 / 6.61 / 6.10 / 6.83 / 5.68 | 6.09 / 6.47 / 6.47 / 5.58 / 5.58 |
| success | 11.44 / 10.49 / 9.68 / 10.85 / 9.02 | 6.71 / 7.13 / 7.13 / 6.15 / 6.15 |
| warning | 11.94 / 10.95 / 10.10 / 11.32 / 9.41 | 6.45 / 6.85 / 6.85 / 5.91 / 5.91 |
| info | 7.84 / 7.19 / 6.63 / 7.43 / 6.18 | 6.31 / 6.70 / 6.70 / 5.78 / 5.78 |
| divider (decorative only) | 1.39 / 1.28 / 1.18 / 1.32 / 1.10 | 1.23 / 1.31 / 1.31 / 1.13 / 1.13 |
| white on primary | 4.70 | 4.70 |

Rules:

- Text ≥4.5:1; non-text boundaries/focus ≥3:1. Both tables pass on every surface.
- `--x-primary` is a fill and non-text accent. On dark it is 3.34–4.24:1 against surfaces, so it must not be used as normal text. Use `--x-focus-ring` or `--x-info` for text accents.
- `--x-divider` is decorative and below 3:1 by design. It cannot be the only state or control-boundary signal.
- Disabled text uses `--x-muted-foreground`; Button/IconButton may add a restrained 0.7 opacity fallback so consumer color overrides still read as disabled.
- Painted-pixel checks are still required in browser tests; token math alone is not acceptance.

## Density and typography

| Density | xs | sm | md | lg |
| --- | --- | --- | --- | --- |
| compact | 20px | 24px | 28px | 32px |
| default | 24px | 28px | 32px | 36px |
| comfortable | 28px | 32px | 36px | 40px |

- Type: 11 / 12 / 13 / 15 / 18px, plus a 16px heading token in P0.
- Radii: 6 / 8 / 12px.
- Motion: fast 120ms, normal 180ms, slow 240ms (spinners may use a multiple); overlay entry uses normal.

## Compatibility strategy

1. **Same names, new values.** Existing semantic names are preserved; applications that override them keep working.
2. **One additive token.** `--x-divider` has a `--x-border` fallback. A company theme that supplies only the old semantic set still renders.
3. **Control boundaries stay strong.** `--x-border` / `--x-border-strong` remain control-recognition contracts; they are not replaced by the decorative divider.
4. **Light status adjustment.** `--x-success` / `--x-warning` move to 800-level values for text safety. A theme that deliberately supplies its own values is unaffected.
5. **Changeset.** This is a public theme-value change; `@xunserver/xui` receives a changeset. No package name, export, prop, density, or behavior change.
6. **Visual baselines.** Every changed baseline is reviewed against the intended palette/state diff before `frozen-visual.json` is updated.
