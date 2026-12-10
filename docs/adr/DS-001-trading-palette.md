# DS-001 — Trading dark and light palette

- **Status:** Accepted (Phase 1)
- **Date:** 2026-12-06
- **Spec:** `docs/architecture.md` §§4, 5, 7, 8, 55; Phase 1 scope.
- **Supersedes:** none

## Context

The architecture freeze names semantic token roles but deliberately does not
fix RGB values. Phase 1 must ship a concrete trading-dark (default) and
trading-light palette so later components can consume a real public theme
contract. This ADR makes those values normative until a later DS-* ADR
supersedes them.

## Decision

XUI ships a reference palette in `@xui/theme/tokens.css` and maps it into the
semantic contract in `@xui/theme/trading-dark.css` and
`@xui/theme/trading-light.css`. Applications consume semantic names, never
reference names. Theme selection is CSS-only through `data-xui-theme`.

### Defaults

- Default theme: `trading-dark`
- Default density: `compact`
- `trading-dark` is also the no-attribute default through
  `:where(:root:not([data-xui-theme]))`.
- `trading-light` is opt-in through `data-xui-theme="trading-light"`.

### Semantic values

| Semantic token | trading-dark | trading-light |
| --- | --- | --- |
| `background` | `#0b0f14` | `#f7f9fb` |
| `foreground` | `#eef2f6` | `#0b0f14` |
| `surface` | `#111820` | `#ffffff` |
| `surface-raised` | `#18212b` | `#ffffff` |
| `surface-sunken` | `#070a0e` | `#eef2f6` |
| `muted` | `#263341` | `#eef2f6` |
| `muted-foreground` | `#9aa7b4` | `#5b6775` |
| `border` | `#556a7f` | `#7b8a99` |
| `border-strong` | `#7b8a99` | `#657482` |
| `primary` | `#2563eb` | `#1d4ed8` |
| `primary-foreground` | `#ffffff` | `#ffffff` |
| `danger` | `#f87171` | `#b91c1c` |
| `success` | `#4ade80` | `#15803d` |
| `warning` | `#fbbf24` | `#a16207` |
| `info` | `#60a5fa` | `#1d4ed8` |
| `focus-ring` | `#60a5fa` | `#2563eb` |

Status colors (`danger`, `success`, `warning`, `info`, and the optional domain
colors) are specified as accent / foreground colors on theme surfaces.
Components that use them as solid fills must pair them with a foreground that
meets contrast; Phase 3 owns that component decision.

### Measured contrast

All text pairs meet WCAG AA (4.5:1). Border and focus-ring pairs meet WCAG
non-text contrast (3:1). Measured with the WCAG relative-luminance formula:

| Pair | trading-dark | trading-light |
| --- | --- | --- |
| foreground / background | 17.08:1 | 18.21:1 |
| foreground / surface | 15.88:1 | 19.22:1 |
| muted-foreground / background | 7.83:1 | 5.46:1 |
| muted-foreground / muted | 5.24:1 | 5.13:1 |
| primary-foreground / primary | 5.17:1 | 6.70:1 |
| danger / background | 6.95:1 | 6.13:1 |
| success / background | 11.03:1 | 4.75:1 |
| warning / background | 11.51:1 | 4.66:1 |
| info / background | 7.56:1 | 6.35:1 |
| border / background | 3.44:1 | 3.35:1 |
| border / surface | 3.19:1 | 3.54:1 |
| focus-ring / background | 7.56:1 | 4.90:1 |

## Consequences

- Later components must consume semantic tokens only. README and tests enforce
  that reference tokens are internal inputs.
- A company theme must supply the complete semantic set; it is not required to
  import trading-dark or trading-light.
- Changing a value in this table is a public theme-contract change and needs a
  changeset plus a superseding DS-* ADR.
