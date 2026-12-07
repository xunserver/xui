# COMP-001: Public vocabulary alignment before the 1.0 freeze

- **Status:** Accepted (Phase 8/10/11)
- **Date:** 2026-12-07
- **Phase:** 8 (implementation) / 10 (consumer) / 11 (freeze)
- **Spec:** `docs/architecture.md` §§8.3, 11, 13, 54–55; Phase 8 scope (API consistency); Phase 11 scope.
- **Supersedes:** none

## Context

The merged Core components do not use one floating-surface vocabulary:

| Component family | Placement props today |
| --- | --- |
| `Popover` | `side`, `distance`, `align`, `alignmentOffset` |
| `Select` | `side`, `distance`, `align`, `alignmentOffset` |
| `Tooltip` | `placement`, `alignment`, `offset`, `alignmentOffset`, `keepInView`, `viewportPadding` |
| `DropdownMenu` | `placement`, `alignment`, `offset`, `alignmentOffset`, `keepInView`, `viewportPadding` |
| `ContextMenu` | none (pointer-positioned) |
| `Combobox` | none |

Dismiss reasons also drift:

| Component | `onDismiss` reason union |
| --- | --- |
| `Popover` | `'escape-key' \| 'outside-press' \| 'focus-out'` |
| `DropdownMenu` | `'escape' \| 'outside-press'` |
| `ContextMenu` | `'escape' \| 'outside-press'` |
| `Drawer` | `'escape' \| 'outside-press'` |
| `AlertDialog` | `'escape'` |

Phase 8 owns API consistency and Phase 11 freezes public contracts. Leaving two placement vocabularies or two escape names in `1.0.0-rc.0` would make the machine-readable manifest ambiguous and force a post-1.0 breaking change.

## Decision

Adopt **one** floating vocabulary across all Core floating surfaces:

```ts
interface FloatingContentProps {
  side?: 'top' | 'right' | 'bottom' | 'left'   // default is component-specific
  distance?: number                            // gap from the anchor; default 4
  align?: 'start' | 'center' | 'end'           // default is component-specific
  alignmentOffset?: number
  keepInView?: boolean                         // default true where exposed
  viewportPadding?: number | Partial<Record<Side, number>>
}
```

- `Tooltip` and `DropdownMenu`/`ContextMenu` rename `placement` → `side`,
  `alignment` → `align`, and `offset` → `distance`. `keepInView` and
  `viewportPadding` stay (they are XUI names, not engine names).
- `Popover` and `Select` gain `keepInView` and `viewportPadding` (mapped to the
  engine internally) so the same knobs exist everywhere.
- `ContextMenu` remains pointer-positioned and exposes no placement props.
- `Combobox` keeps its non-positioned public Content; its popup placement is
  internal.
- No aliases. `placement`, `offset`, `alignment` are removed from public types;
  no deprecated duplicate props ship in 1.0.

Adopt **one** dismiss reason vocabulary:

```ts
type DismissReason = 'escape' | 'outside-press' | 'focus-out'
```

Each component exposes the subset it can produce, but the names are shared.
`Popover`'s `'escape-key'` becomes `'escape'`.

Ratified defaults (2026-12-07):

- `Popover` and `Select` default `viewportPadding` to `8`, matching Tooltip's
  edge inset. The engine's previous default was `0`; this is an intentional
  public default change, recorded in the changeset.
- Submenu `distance` stays `0`.
- Submenu `align` is `start | end` only; `center` is not supported for
  submenus.

Implementation timing (ratified 2026-12-07):

1. **Immediately after Phase 8 merges, as a separate small PR.**
2. That PR lands **before Phase 10 implementation starts**, so the reference
   application is built against the final vocabulary from day one.
3. The affected components' visual baselines are rebuilt in the same change and
   approved by 测试 Bot. No baseline may silently keep the old prop names.
4. Phase 11 generates freeze snapshots only after this PR is merged. If it is
   not, Phase 11 Task 1 performs the alignment first; no snapshot may be
   generated against the old vocabulary.
5. Phase 11 freezes the unified vocabulary; no reconciliation happens after
   `1.0.0-rc.0`.

This is a pre-1.0 breaking change. It ships with a `minor` changeset while the
packages are still `0.x`; the RC changelog calls it out explicitly.

## Alternatives considered

### Keep `placement` / `offset` and rename Popover/Select

Rejected. `side` and `align` are already the §8.3 `data-side` / `data-align`
vocabulary, and `distance` is the established XUI rename of the engine's
`sideOffset`. Renaming the older, broader surface would create more churn for
the same outcome.

### Keep both vocabularies and document the mapping

Rejected. Two names for one concept violate §13 ("avoid redundant aliases") and
would make `components.json` report two placement schemas. A post-1.0 cleanup
would be a breaking change.

### Keep `'escape-key'` and rename the menus

Rejected for the same churn reason: four components already use `'escape'`.
`'escape'` is also the key name in the XUI keyboard vocabulary.

## Consequences

- `TooltipContentProps`, `DropdownMenuContentProps`, `DropdownMenuSubContentProps`,
  `ContextMenuSubContentProps`, `PopoverContentProps`, and `SelectContentProps`
  change keys; docs, examples, fixtures, and tests update in the same change.
- `PopoverDismissReason` changes `'escape-key'` → `'escape'`; menu/drawer
  reasons are already correct.
- The public prop-key contract test (`tests/architecture/public-props.test.ts`)
  and the Phase 12 manifest generator must both consume the unified names.
- No compatibility shim and no deprecation period: packages are still `0.x`,
  and the RC changelog documents the change.
- The freeze snapshot in Phase 11 records only the unified vocabulary.

## Enforcement

- `tests/architecture/public-props.test.ts` asserts that every public floating
  content interface contains `side`/`distance`/`align`/`alignmentOffset` and
  contains none of `placement`/`offset`/`alignment`.
- `tests/consumer/public-props.tsx` has positive cases for the unified props and
  `@ts-expect-error` cases for the removed names.
- `tests/components/*` and `tests/browser/*` update placement assertions.
- The Phase 12 manifest test fails if a component reports `placement` or
  `alignment` instead of `side`/`align`.
