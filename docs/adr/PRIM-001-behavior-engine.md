# PRIM-001: Behavior Engine

- **Status:** Accepted; low-level overlay strategy superseded by PRIM-002
- **Date:** 2026-12-06
- **Phase:** 2 (Internal Infrastructure)
- **Supersedes:** none

## Context

`docs/architecture.md` §9.2 requires a mature behavior engine for focus trap / restore, outside press, Escape dismissal, nested overlay behavior, modal scroll lock, roving focus, typeahead, menu keyboard navigation, select keyboard behavior, and collision positioning. ARCH-009 forbids implementing those algorithms in XUI-owned code. ARCH-010 and §9.3 forbid leaking engine types, props, CSS variables, internal state, render APIs, middleware arrays, or instance objects into the XUI public contract. §53 makes the engine an implementation dependency rather than a user-facing peer API.

Phase 2 needs the §19 shared overlay infrastructure as unpublished internals: Portal, Position, Focus, Dismiss, Presence, Layer, and Scroll lock. The engine must remain replaceable behind one adapter.

## Decision

Use Radix UI primitives as the XUI behavior engine, pinned as direct dependencies of `@xui/react` and imported only by `packages/react/src/internal/engine/adapter.ts`:

```text
@radix-ui/react-dialog            1.3.2
@radix-ui/react-direction         1.2.1
@radix-ui/react-dismissable-layer 1.2.2
@radix-ui/react-focus-scope       1.3.2
@radix-ui/react-popover           1.3.2
@radix-ui/react-popper            1.4.1
@radix-ui/react-portal            1.2.1
@radix-ui/react-presence          1.1.12
react-remove-scroll               2.7.2
```

Mapping to §19:

| Concern | Engine primitive | XUI internal adapter |
| --- | --- | --- |
| Portal | `@radix-ui/react-portal` | `overlay/portal.tsx` |
| Position / collision positioning | `@radix-ui/react-popper` | `overlay/position.tsx` |
| Focus trap / restore | `@radix-ui/react-focus-scope` | `overlay/focus.tsx` |
| Dismiss (outside press, Escape) | `@radix-ui/react-dismissable-layer` | `overlay/dismiss.tsx` |
| Nested overlay / layer ordering | `@radix-ui/react-dismissable-layer` | `overlay/layer.tsx` |
| Presence | `@radix-ui/react-presence` | `overlay/presence.tsx` |
| Modal scroll lock | `react-remove-scroll` | `overlay/scroll-lock.tsx` |
| Modal integration | `@radix-ui/react-dialog` | `overlay/modal.tsx` |
| Floating integration | `@radix-ui/react-popover` | `overlay/floating.tsx` |
| Direction context | `@radix-ui/react-direction` | `context/direction.tsx` |

**Superseded detail (PRIM-002):** the low-level Portal/Position/Focus/Dismiss/Layer/Presence/ScrollLock wrappers are not a production base. Phase 3 and later overlays consume the engine's high-level Popover and Dialog through `overlay/floating.tsx` and `overlay/modal.tsx`. The unused low-level wrappers were removed.

## Alternatives considered

### Base UI (`@base-ui-components/react`)

Base UI is the architecture's named example, and its component API is a close fit. It was not chosen because its latest release at decision time is `1.0.0-rc.0` (published 2025-12-04), and the low-level focus, dismiss, scroll-lock, and positioning hooks are not exposed through its public export map. Wrapping only its high-level Dialog/Popover would hide those concerns inside one monolithic adapter and make the Phase 2 shared primitives nominal rather than real adapters.

### React Aria

React Aria is mature and accessible, but it is hook-first. Building the §19 primitives would require more XUI-owned composition and state wiring around those hooks, which increases the chance of crossing ARCH-009's line between composition and algorithm implementation. It also carries a larger API surface to keep out of the public contract.

### Custom implementation

Rejected by ARCH-009. It would also create a maintenance burden for focus, dismiss, layer ordering, scroll lock, and collision positioning that this phase explicitly must not own.

## Consequences

- Engine replacement means rewriting `internal/engine/adapter.ts` and the thin adapters that consume it, not the public API.
- Engine packages are bundled implementation dependencies; consumers do not install, version-match, or configure them. They are not peer dependencies.
- Engine versions are pinned to exact versions so behavior changes arrive through an explicit XUI change.
- Engine CSS variables, data attributes, state, props, middleware, and instance objects are not documented and not part of the SemVer contract.
- XUI components keep their own `open` / `defaultOpen` / `onOpenChange` (and `value`, `checked`, `pressed`) vocabulary; engine APIs are normalized inside the adapter.
- Bundle size increases by the engine code that the used adapters pull in. This is accepted because the alternative is reimplementing the algorithms or exposing engine APIs to consumers.

## Enforcement

`tests/architecture/internal-contract.test.ts` fails if any internal file other than `engine/adapter.ts` imports an engine package, if XUI-owned algorithm code appears, if interactive internals lack `'use client'`, or if context modules contain visual tokens. `tests/architecture/public-surface.test.ts` fails if engine types appear in the public declaration closure or if engine CSS variables appear in documented CSS.

## Clarification (2026-12-08): engine isolation verification

Calendar uses `@react-aria/calendar` 3.10.1 with `react-aria` 3.54.0 and
`react-stately` 3.52.0, `@react-stately/calendar` 3.10.1, and
`@internationalized/date` 3.12.4; DatePicker adds `@react-aria/datepicker` 3.17.1 and `@react-stately/datepicker` 3.17.1. All are Apache-2.0. The transitive
`react-aria` 3.54.0 and `react-stately` 3.52.0 versions are pinned by
`pnpm-lock.yaml` as well.

Engine packages remain importable only from the adapter modules under
`internal/engine/*`; PRIM-001/002 are unchanged. Root-entry isolation for a new
engine family is verified on the **final consumer output**, not on the module
graph:

- Bundle a consumer that imports only the root entry and an existing non-date
  primitive (for example `Button`) with the repository's production settings
  (esbuild, minify, browser, React external).
- Compare the root output against the same consumer importing the component
  subpath in the same run and tool version; require raw and gzip deltas within
  1 KB. Do not record an absolute byte baseline.
- Assert the output contains no engine-package names and no component/date code
  markers from the isolated family.
- Bundler metafile `inputs` are diagnostics only. A module may appear as an
  input and still be fully tree-shaken; it is not an isolation failure.

`packages/react/package.json` keeps `sideEffects: ["**/*.css"]` so JavaScript is
tree-shakeable while CSS side effects are preserved. A future change that wants
subpath-only exposure or an adapter-family split needs a PRIM revision, not a
silent exception.

## Clarification (2026-12-08): D2 date subpath gzip budgets

Phase 13 D2 accepts React Aria date primitives behind the adapter. The
tree-shake gate now enforces two gzip increments measured against the same
Button-only baseline in the same esbuild run:

| Subpath | Budget | This review's measurement |
| --- | --- | --- |
| `@xui/react/calendar` | `<= 30 KB` gzip increment | `23.6 KB` |
| `@xui/react/date-picker` | `<= 95 KB` gzip increment | `84.5 KB` |

The Calendar increment covers `@react-aria/calendar`, calendar state, and
`@internationalized/date`. The DatePicker increment additionally carries
`@react-aria/datepicker` and `@react-stately/datepicker`, so DatePicker users
pay the React Aria datepicker cost. Existing applications do not pay it: a
root-only import remains identical to the Button subpath within the existing
1 KB tolerance, and non-date subpaths are unaffected. Both budgets are hard
failures in `tests/architecture/root-import-isolation.test.ts`.
