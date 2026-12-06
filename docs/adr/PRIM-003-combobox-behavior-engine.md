# PRIM-003: Combobox Behavior Engine

- **Status:** Accepted
- **Date:** 2026-12-06
- **Phase:** 4 (Form and Choice Controls)
- **Extends:** PRIM-001 (Radix UI engine), PRIM-002 (high-level overlay integration)

## Context

`docs/architecture.md` §9.2 requires a mature engine for focus movement, typeahead, menu/select keyboard behavior, outside press, Escape dismissal, and collision positioning. §18.3 requires Combobox to own a selected value, an input value, and an open state separately. Radix UI has no combobox primitive, so the Phase 2 adapter cannot cover Combobox.

Phase 4 also adds Checkbox, RadioGroup, Switch, Toggle, ToggleGroup, and Select. Radix covers those directly, so they extend the existing PRIM-001 engine set instead of adding another dependency.

## Decision

Use `@ariakit/react/combobox` 0.4.44 for Combobox only, imported only by `packages/react/src/internal/engine/adapter.ts` and wrapped by `internal/controls/combobox.tsx`. Radix continues to own Checkbox, RadioGroup, Switch, Toggle, ToggleGroup, and Select.

Ariakit supplies editable-combobox keyboard behavior, virtual focus, typeahead, outside press, Escape dismissal, and popup collision positioning. XUI keeps its own `value` / `inputValue` / `open` vocabulary and its own structural classes. Filtering policy, async fetching, and collection data remain application concerns.

## Alternatives considered

- **Radix Popover plus XUI-owned typeahead and keyboard:** rejected by ARCH-009. It would move combobox keyboard and focus algorithms into XUI-owned code.
- **React Aria Combobox:** mature and accessible, but hook-first. Building the component would move more keyboard and focus wiring into XUI-owned composition than Ariakit's component boundary does.
- **Downshift:** a good keyboard state machine, but it has no positioning. Combining it with Radix Popover would put two engines inside one widget.
- **cmdk:** command-menu semantics, not a form combobox. It does not model selected value versus input value for form use.

## Consequences

- A second pinned engine dependency enters `@xui/react`. Engine packages remain bundled implementation dependencies, not peer dependencies.
- Replacing Ariakit means rewriting `internal/controls/combobox.tsx` and one adapter export, not the public API.
- Ariakit types, stores, render props, CSS variables, and data attributes are not documented and not part of the SemVer contract.
- Combobox content owns collection scroll (`docs/architecture.md` §34). The XUI-owned `.xui-combobox-content` sets the bounded height and overflow; app-owned virtualization may replace the collection inside it.

## Enforcement

- `tests/architecture/internal-contract.test.ts` fails if any internal file other than `engine/adapter.ts` imports Ariakit or another engine package.
- `tests/architecture/phase-4-contract.test.ts` fails if a public module imports an engine package.
- `tests/architecture/public-surface.test.ts` fails if Ariakit types appear in the public declaration closure or Ariakit CSS variables appear in documented CSS.
