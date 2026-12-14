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

## Migration from `039f577` (old → new)

Baseline: `039f5771936a0970c2a13f1fa6df9bf8d1ccc2b1` (PR #73 merge, before XUI 2.0).
Values are the public semantic contract; `frozen-tokens.json` is the machine check.

| Public semantic token | Dark old → new | Light old → new | Status | Reason / compatibility |
| --- | --- | --- | --- | --- |
| `--x-background` | `#0b0f14` → `#08090A` | `#f7f9fb` → `#F7F8FA` | changed | Neutral graphite; removes the blue-gray page cast |
| `--x-foreground` | `#eef2f6` → `#F7F8F8` | `#0b0f14` → `#202124` | changed | Graphite text inks; both ≥13.88:1 on every surface |
| `--x-surface` | `#111820` → `#141516` | `#ffffff` → `#FFFFFF` | changed (dark) | Neutral panel; light value unchanged |
| `--x-surface-raised` | `#18212b` → `#1C1D1F` | `#ffffff` → `#FFFFFF` | changed (dark) | Overlay/raised neutral; light unchanged |
| `--x-surface-sunken` | `#070a0e` → `#101112` | `#eef2f6` → `#EDEEF1` | changed | Neutral wells; light slightly neutralized |
| `--x-muted` | `#263341` → `#222326` | `#eef2f6` → `#EDEEF1` | changed | Neutral muted fill |
| `--x-muted-foreground` | `#9aa7b4` → `#A1A3AB` | `#5b6775` → `#626570` | changed | Neutral secondary text; minimum 5.01:1 |
| `--x-border` | `#556a7f` → `#6A6E76` | `#7b8a99` → `#858992` | changed | Control boundary; ≥3.02:1 on all five surfaces |
| `--x-border-strong` | `#7b8a99` → `#8A8F99` | `#657482` → `#6B6F78` | changed | Hover/selected boundary; ≥4.34:1 |
| `--x-divider` | (none) → `#292A2E` | (none) → `#DFE1E5` | **new** | Decorative hairline; custom themes fall back to their `--x-border` |
| `--x-primary` | `#2563eb` → `#5E6AD2` | `#1d4ed8` → `#5E6AD2` | changed | #77 candidate indigo; white text 4.70:1 |
| `--x-primary-foreground` | `#ffffff` → `#FFFFFF` | `#ffffff` → `#FFFFFF` | unchanged | Case-only normalization |
| `--x-danger` | `#f87171` → `#F87171` | `#b91c1c` → `#B91C1C` | unchanged | Case-only normalization |
| `--x-success` | `#4ade80` → `#4ADE80` | `#15803D` → `#166534` | changed (light) | Light 800 value keeps text ≥6.15:1 on sunken/muted |
| `--x-warning` | `#fbbf24` → `#FBBF24` | `#A16207` → `#854D0E` | changed (light) | Light 800 value keeps text ≥5.91:1 on sunken/muted |
| `--x-info` | `#60a5fa` → `#60A5FA` | `#1d4ed8` → `#1D4ED8` | unchanged | Case-only normalization |
| `--x-focus-ring` | `#60a5fa` → `#8994F5` | `#2563eb` → `#505CC4` | changed | Theme-specific ring; ≥5.70:1 dark / ≥4.93:1 light |
| `--x-shadow-floating` | `0 8px 24px rgb(0 0 0 / 0.45)` → `0 8px 24px rgb(0 0 0 / 0.5)` | `0 8px 24px rgb(15 23 32 / 0.12)` → `0 8px 24px rgb(10 12 16 / 0.1)` | changed (color/alpha only) | Offset/blur/spread stay `0 8px 24px`; only the neutral tint and alpha change |
| `--x-shadow-modal` | `0 24px 64px rgb(0 0 0 / 0.6)` → `0 24px 64px rgb(0 0 0 / 0.65)` | `0 24px 64px rgb(15 23 32 / 0.2)` → `0 24px 64px rgb(10 12 16 / 0.18)` | changed (color/alpha only) | Offset/blur/spread stay `0 24px 64px`; only the neutral tint and alpha change |
| `--x-radius-control` | `6px` → `6px` | `6px` → `6px` | unchanged | Contract preserved |
| `--x-radius-surface` | `8px` → `8px` | `8px` → `8px` | unchanged | Contract preserved |
| `--x-radius-overlay` | `12px` → `12px` | `12px` → `12px` | unchanged | Contract preserved |

### Shared public typography and density tokens

These seven public tokens are theme-independent. Values are identical at `039f577` and the current head; they are listed here so the migration is complete rather than only color-focused.

| Public token | `039f577` | Current | Status | Scope |
| --- | --- | --- | --- | --- |
| `--x-font-sans` | `ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif` | same | unchanged | Shared typography contract |
| `--x-font-mono` | `ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace` | same | unchanged | Shared typography contract |
| `--x-font-variant-numeric` | `tabular-nums` | same | unchanged | Shared numeric contract |
| `--x-control-height-xs` | compact/default/comfortable: `1.25rem` / `1.5rem` / `1.75rem` | same | unchanged | Density contract |
| `--x-control-height-sm` | compact/default/comfortable: `1.5rem` / `1.75rem` / `2rem` | same | unchanged | Density contract |
| `--x-control-height-md` | compact/default/comfortable: `1.75rem` / `2rem` / `2.25rem` | same | unchanged | Density contract |
| `--x-control-height-lg` | compact/default/comfortable: `2rem` / `2.25rem` / `2.5rem` | same | unchanged | Density contract |

The four control-height tokens are density-scoped, not theme-scoped. A theme override does not change them; only `data-x-density` does. The machine snapshot is `tests/contracts/frozen-tokens.json`.

Optional domain tokens (`--x-market-up`, `--x-market-down`, `--x-profit`, `--x-loss`, `--x-buy`, `--x-sell`, `--x-bid`, `--x-ask`) keep their existing reference values in both themes. They remain optional and must not be read by Core components.

Internal reference tokens (`--x-gray-*`, `--x-ink-*`, `--x-indigo-*`, `--x-blue-*`, `--x-red-*`, `--x-green-*`, `--x-amber-*`, spacing, radius scale, type scale, motion) are implementation inputs. Applications must consume semantic tokens; reference values may change between releases.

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

## P3 workspace layout tokens (additive)

P3 adds six density-scoped layout metrics. They are additive: no existing token changes value, and components that do not opt in are unaffected. They are not theme-scoped; a theme override does not change them.

| Token | compact | default | comfortable | Consumers |
| --- | --- | --- | --- | --- |
| `--x-nav-row-height` | `2rem` (32px) | `2.25rem` (36px) | `2.5rem` (40px) | Tabs, Accordion, Collapsible |
| `--x-chrome-row-height` | `2.25rem` (36px) | `2.5rem` (40px) | `2.75rem` (44px) | Panel header, Toolbar |
| `--x-table-row-height` | `1.75rem` (28px) | `2rem` (32px) | `2.25rem` (36px) | Table header and short rows |
| `--x-cell-padding-inline` | `0.5rem` (8px) | `0.625rem` (10px) | `0.75rem` (12px) | Table cells |
| `--x-panel-header-padding-inline` | `0.75rem` (12px) | `0.75rem` (12px) | `1rem` (16px) | Panel header |
| `--x-card-padding` | `0.75rem` (12px) | `1rem` (16px) | `1.25rem` (20px) | Card sections |

The shared recipe is documented in [`P3-DESKTOP.md`](./P3-DESKTOP.md) and accepted in [ADR DS-007](../adr/DS-007-desktop-layout-refresh.md). Components consume the variables directly; the token layer always defines them, so no `var()` fallback is required. `tests/architecture/p3-shared-recipe.test.ts` locks the values.

## Compatibility strategy

1. **Same names, new values.** Existing semantic names are preserved; applications that override them keep working.
2. **One additive token.** `--x-divider` has a `--x-border` fallback. A company theme that supplies only the old semantic set still renders.
3. **Control boundaries stay strong.** `--x-border` / `--x-border-strong` remain control-recognition contracts; they are not replaced by the decorative divider.
4. **Light status adjustment.** `--x-success` / `--x-warning` move to 800-level values for text safety. A theme that deliberately supplies its own values is unaffected.
5. **Custom theme divider fallback.** Official themes define `--x-divider`. A custom theme that supplies the old contract but not `--x-divider` keeps its own border: `tokens.css` applies `--x-divider: var(--x-border)` at zero specificity to any non-official `[data-x-theme]` scope. An explicit custom `--x-divider` wins at normal specificity, and nested custom themes no longer inherit an official divider.
6. **Changeset.** This is a public theme-value change; `@xunserver/xui` receives a changeset. No package name, export, prop, density, or behavior change.
6. **Visual baselines.** Every changed baseline is reviewed against the intended palette/state diff before `frozen-visual.json` is updated.
