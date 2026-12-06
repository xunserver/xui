# GRID-001: DataGrid Engine Boundary

- **Status:** Accepted
- **Date:** 2026-12-06
- **Phase:** 9 (DataGrid Beta)
- **Supersedes:** none

## Context

`docs/architecture.md` §§24–28 make DataGrid a separate high-performance subsystem, not an advanced `Table`. §25 fixes the internal layering as Public API → XUI Grid Model → Table Engine + Virtualizer + Interaction → XUI Renderer → DOM/ARIA. §26 allows TanStack Table and TanStack Virtual as the initial engines behind XUI adapters, and forbids exposing `ColumnDef`, table instances, or engine-specific types. §53 makes engine packages implementation details rather than consumer peer dependencies. ARCH-009 asks for a mature engine for complex interaction, while ARCH-020 prefers implementation evidence over speculative expansion.

The Phase 9 beta surface is fixed row height, sorting, row selection, column resizing/visibility/reorder/pinning, sticky header, keyboard navigation, controlled state, manual/server sorting, and per-cell realtime subscriptions. It excludes filtering, grouping, aggregation, editing, range selection, clipboard, TreeGrid, column virtualization, and dynamic row height.

## Decision

Use `@tanstack/react-virtual` 3.14.32 for virtualization. It is pinned as a direct dependency of `@xui/data-grid` and imported only by `packages/data-grid/src/engine/adapter.ts`.

XUI owns:

- the column model (order, visibility, sizing, pinning, offsets);
- stable-row sorting and null placement;
- row selection;
- keyboard grid navigation and column resize interaction;
- controlled-state normalization;
- the realtime scheduler and per-cell subscription wiring.

TanStack Table is **evaluated and deferred** for 0.x. It is not a dependency.

### Why virtualize with an engine

Viewport measurement, scroll synchronization, overscan, item measurement, `scrollToIndex`, and scroll-end handling are the parts of grid interaction most likely to accumulate browser edge cases. ARCH-009 points those at a mature engine. Fixed row height stays an XUI configuration (`estimateSize: () => rowHeight`), so the beta keeps the simple size contract.

### Why defer TanStack Table

The beta has no filtering, grouping, aggregation, editing, or column virtualization. The remaining table concerns are a small column model and row ordering. A table engine would allocate a `Row` object for every logical row and rebuild that row model on data changes, which works against §43 ("do not compute unnecessary models") and against the fixed-height target of keeping 100,000-row sorting and mounting costs bounded. The XUI column model is about one hundred lines, deterministic, and directly testable.

This is not a claim that a table engine is unnecessary forever. When grouping/aggregation, editing, or column virtualization enter scope, a new ADR must evaluate TanStack Table (or an equivalent) against these same constraints. The engine adapter is the replacement seam.

## Alternatives considered

### TanStack Table + TanStack Virtual

Aligned with §26's named engines, but its row model cost is unnecessary for the beta surface and it adds a second engine whose types must be kept out of the public contract. Deferred rather than rejected; revisit with advanced row models.

### Custom fixed-row virtualizer

A fixed-height range calculation is small, but it would re-own scroll measurement, overscan, scroll-to-index, and browser scroll edge cases. Rejected by ARCH-009 and §53's engine policy.

### No engine

Rejected for the same reason: the beta needs real viewport virtualization, not a fixed render window.

## Consequences

- Replacing the virtualizer means rewriting `engine/adapter.ts` and `grid/use-grid-virtualizer.ts`, not the public API.
- Engine packages are bundled implementation dependencies; consumers do not install, version-match, or configure them.
- Engine versions are pinned exactly so behavior changes arrive through an explicit XUI change.
- `overscan` is an XUI prop: it means extra rows rendered above and below the viewport, not an engine passthrough. The XUI virtualizer hook translates it to the engine option.
- Engine types, props, CSS variables, data attributes, and instances are not documented and not part of the SemVer contract.
- The public contract remains `DataGridColumn<T>`, `DataGridState`, `DataGridHandle`, and the realtime store types.
- A later table-engine adoption does not change the public API; it changes the grid model internals behind the same seam.

## Enforcement

`tests/architecture/phase-9-contract.test.ts` fails if:

- any `packages/data-grid/src` file other than `engine/adapter.ts` imports `@tanstack/*`;
- the public declaration closure starting at `packages/data-grid/dist/index.d.ts` contains an engine package name or engine type name;
- `styles.css` contains engine CSS variables or class names;
- `@xui/react` gains a DataGrid or virtualization dependency.
