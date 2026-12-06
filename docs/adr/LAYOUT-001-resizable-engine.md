# LAYOUT-001: Resizable engine and size contract

- **Status:** Accepted (Phase 6)
- **Date:** 2026-12-06
- **Phase:** 6 (Desktop Foundation)
- **Spec:** `docs/architecture.md` §§29–34, 53, 56, 58; Phase 6 scope.
- **Supersedes:** none

## Context

§31–33 require a `Resizable` compound that supports horizontal, vertical, and
nested splits, min/max constraints, default sizes, collapse, keyboard resize, and
layout callbacks. §32 requires explicit size units (`"30%"`, `"240px"`,
`"20rem"`) and distinguishes transient `onLayoutChange` from persistence-oriented
`onLayoutCommit`. §33 requires pointer movement to change DOM/CSS geometry
without forcing the whole React tree to rerender on every move. §53 says the
resize engine is an implementation detail that must not leak into the public API.

The freeze does not choose an engine. ARCH-009 forbids reimplementing complex
interaction algorithms; pointer capture, constraint solving, collapse thresholds,
nested geometry, and separator keyboard behavior are exactly that class of
algorithm.

## Decision

Use `react-resizable-panels@4.27.1` as the resize engine. The package is
referenced by exactly one file, `packages/react/src/internal/engine/adapter.ts`;
`packages/react/src/internal/layout/resizable.tsx` imports only from that
adapter and never from the package.

Ratified on 2026-12-06:

- The engine stays behind the single adapter file. A second import site is a
  contract violation.
- No engine parameter is forwarded through a public prop. The forbidden list
  (`defaultLayout`, `defaultSize`, `minSize`, `maxSize`, `collapsedSize`,
  `collapsible`, `collapsedThreshold`, `onLayoutChanged`, `panelRef`, `groupRef`,
  `elementRef`, `resizePreviewMode`, `snapBehavior`, `snapSizes`,
  `groupResizeBehavior`) is enforced by public prop-key tests.
- Keyboard resize, size constraints, nesting, collapse, and persistence
  behavior must have explicit tests (unit and browser). Persistence stays
  application-owned; the test proves the round-trip through
  `onLayoutCommit` → `initialLayout`.
- If this exact version proves incompatible with React 19 at implementation
  time, the implementation may pin a newer compatible release and record the
  version and reason in this ADR. A version change must not widen the public
  contract or add a second import site.

The v4 export surface used by XUI is:

```text
Group       orientation, defaultLayout, onLayoutChange, onLayoutChanged, disabled
Panel       id, defaultSize, minSize, maxSize, collapsible, collapsedSize, disabled
Separator   orientation, disabled; role="separator", keyboard resize
```

### Public size contract

```ts
export type ResizableSize = `${number}%` | `${number}px` | `${number}rem`
```

Only explicit-unit strings are accepted. Numeric sizes are rejected at the type
level, and a development-build runtime check rejects them with a
`console.error` naming the prop. XUI never passes a bare number to the engine,
even though the engine would interpret it as pixels.

Public prop names are XUI's own; the engine names never appear in a public type
(B1, ARCH-010):

| XUI public prop | Engine prop |
| --- | --- |
| `initialLayout` | `defaultLayout` |
| `initialSize` | `defaultSize` |
| `minimum` | `minSize` |
| `maximum` | `maxSize` |
| `collapsed` | `collapsedSize` |
| `allowCollapse` | `collapsible` |

`onLayoutChange` and `onLayoutCommit` are the §32 names and stay public; the
commit callback maps to the engine's `onLayoutChanged`. `orientation` and
`disabled` are XUI/native vocabulary.

`initialLayout` is a `Record<panelId, ResizablePercentage>`; panel `id` is required and
is the persistence identity. Persistence itself stays application-owned (§32):
the application stores the record it receives from `onLayoutCommit` and passes it
back as `initialLayout` on the next mount.

### Callback contract

```ts
export type ResizableLayout = Readonly<Record<string, ResizablePercentage>>

onLayoutChange?: (layout: ResizableLayout) => void                    // per pointer move
onLayoutCommit?: (layout: ResizableLayout, detail: {
  isUserInteraction: boolean
}) => void                                                            // after release / keyboard settle / programmatic set
```

Mapping:

| XUI | Engine |
| --- | --- |
| `onLayoutChange` | `Group.onLayoutChange` |
| `onLayoutCommit` | `Group.onLayoutChanged` |
| `initialLayout` | `Group.defaultLayout` (after panel-id resolution) |

`ResizableLayout` values are percentage strings (`"24%"`), produced from the
engine's per-panel percentage and keyed by XUI panel `id`. Engine layout arrays,
`PanelSize` objects, and group refs never appear in the public API.

### Geometry and render discipline

The engine updates panel geometry through its external store and inline flex
styles. XUI does not lift the layout into React state: no `Resizable` component
holds the live layout in `useState`, and no XUI context value changes during a
drag. Application children passed to `Resizable.Panel` must not rerender because
of a drag; the performance gate in the Phase 6 plan measures this directly with a
render counter and fails if a drag increments it.

Heavy children (DataGrid, chart) observe their own box with `ResizeObserver`;
`Resizable` exposes no measurement API, no layout tree, and no imperative sizing
handle.

### Engine metadata

`react-resizable-panels` has no runtime dependencies and supports React 18/19.
Its pinned version is part of the implementation contract, not the public
contract. Replacing it means rewriting `internal/engine/adapter.ts` and
`internal/layout/resizable.tsx`, not the public API.

## Alternatives considered

### `allotment@1.20.6`

VS Code-style split view with excellent visuals. Rejected because its public
sizes are pixel numbers rather than the explicit-unit contract §32 requires,
its min/max model is pixel-oriented, and its layout callbacks do not separate
transient change from commit. Adapting it would require XUI-owned unit
conversion and constraint bookkeeping.

### Custom pointer + CSS-variable engine

Rejected by ARCH-009. Pointer capture, RTL-aware deltas, constraint solving,
collapse thresholds, nested groups, and separator keyboard semantics are a large
surface to own and test; the freeze explicitly wants an engine behind the
adapter.

### CSS container queries only

Rejected as the resize mechanism. Container queries are the recommended tool for
*visual* responsiveness inside a resized region (§33), but they cannot implement
dragging, keyboard resize, collapse, or persistence callbacks.

### Grid-based engine (`Grid`/`Cell` from the same package)

Deferred. Phase 6 needs linear nested splits, not a two-dimensional grid. Using
`Group`/`Panel`/`Separator` keeps the public contract smaller and avoids exposing
grid track semantics. A future `Grid` would be a separate component, not more
props on `Resizable`.

## Consequences

- `Resizable.Panel` `id` is required; it is the only stable identity for layout
  records.
- Nested splits are nested `Resizable.Root` elements; there is no layout tree,
  serialization format, or workspace manager.
- The engine applies `className` for `Panel` to a nested content `div`, not the
  outer flex item. XUI documents `.xui-resizable-panel` as the content surface
  inside the geometric region, which matches §31's surface-vs-region split.
- Percentage `defaultLayout` can produce a small first-paint shift during SSR.
  The Phase 6 fixture renders a fixed-height shell and does not treat that shift
  as a defect.
- No controlled `layout` prop: the engine has no controlled-layout mode that
  preserves drag latency, so XUI exposes `initialLayout` plus callbacks. A future
  controlled mode would need an ADR and a performance budget.
- Engine versions are exact-pinned so behavior changes arrive through an explicit
  XUI change.
- Phase 6 acceptance uses screenshot evidence plus a written visual conclusion,
  not committed pixel baselines. Pixel baselines are established in Phase 8;
  the Phase 6 report must list the absence of a baseline as a residual risk.

## Enforcement

- `tests/architecture/phase-6-contract.test.ts`: no engine package import outside
  `engine/adapter.ts`; public modules and `.d.ts` closure contain no engine
  names; numeric size props rejected by type test.
- `tests/components/resizable.test.tsx`: size normalization, layout record
  mapping, dev error for numeric sizes.
- `tests/browser/phase-6.spec.ts`: pointer drag, keyboard resize, collapse,
  constraints, nested split, persistence round-trip (`onLayoutCommit` payload →
  `initialLayout`), and the render-counter performance assertion.
- `tests/package-artifact/packed-install.test.ts`: `@xui/react/resizable` imports
  from the packed tarball without the engine being a peer dependency.

## Implementation note (2026-12-06)

`react-resizable-panels@4.27.1` references React's `Activity` export only through
a feature-detection path. XUI uses `Group`, `Panel`, and `Separator` and never
takes the hidden-tab path, so React 19.0/19.1 remain supported and the peer
range stays `^19.0.0`. The `next-rsc` fixture is on `next@16.5.0` because its
vendored React exposes `Activity` to the Next/webpack build; this is fixture
tooling, not a consumer runtime requirement. The engine remains a transitive
dependency of `@xui/react` and is not a peer.

`initialLayout` is a record of percentage strings only (`"24%"`); persistence
stores and replays that record. Other size props accept `%`, `px`, or `rem`.
