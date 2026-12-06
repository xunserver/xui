# Phase 4 Form and Choice Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add exactly the Phase 4 public surface — `IconButton`, `ButtonGroup`, `Toggle`, `ToggleGroup`, `InputGroup`, `Textarea`, `NumberField`, `Checkbox`, `Switch`, `RadioGroup`, `Radio`, `NativeSelect`, `Select`, `Combobox` — with the §17 state vocabulary intact, the select family split into three distinct components, engine-owned complex behavior behind the Phase 2 adapter, and composition with `Field` that never makes XUI own form state.

**Architecture:** Every public component owns one folder under `packages/react/src/<component>/` plus an explicit subpath export. Presentational actions (`IconButton`, `ButtonGroup`, `Toggle`, `ToggleGroup`) reuse the Phase 3 button visual contract. Text controls (`Textarea`, `NumberField`, `InputGroup`, `NativeSelect`) stay native-first and read the existing `Field` context. Choice controls (`Checkbox`, `RadioGroup`/`Radio`, `Switch`, `Toggle`, `ToggleGroup`) and the custom select family (`Select`, `Combobox`) delegate focus movement, typeahead, menu/select keyboard behavior, outside press, Escape dismissal, and collision positioning to the behavior engine behind `internal/engine/adapter.ts` and thin internal adapters under `internal/controls/`. `Select` is built on Radix Select; `Combobox` is built on Ariakit, because Radix has no combobox primitive. Public modules never import an engine package directly.

**Tech Stack:** React 19.1, TypeScript 5.9 (`NodeNext`, strict, `exactOptionalPropertyTypes`), pnpm 11.25, Node >= 22.13, Vitest 3.2.4 + jsdom 31.0.1, Playwright 1.55.0, Vite 7.1.12, Next.js 15.5.25. Engines: existing Radix 1.x packages from ADR `PRIM-001`; new pinned Radix packages for Checkbox/RadioGroup/Switch/Select/Toggle/ToggleGroup; Ariakit React for Combobox per ADR `PRIM-003`; high-level overlay integration per ADR `PRIM-002`.

**Spec:** `docs/architecture.md` §§2, 8.2–8.3, 9.1–9.3, 10–18, 22, 34, 45–57, 62 Phase 4; scope `docs/superpowers/plans/2026-09-16-phase-4-form-and-choice-controls.md`; phase index `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`; ADRs `PRIM-001`, `PRIM-002`, `PRIM-003`, `DS-001`.

## Global Constraints

Copied from `docs/architecture.md`, the phase index, and the Phase 4 scope. Every task implicitly includes this section.

- ARCH-001: Core Components must not depend on trading business semantics.
- ARCH-002: Trading is the default Theme, not the Component API.
- ARCH-003: Tailwind is an Integration Layer, not a Core runtime/build dependency.
- ARCH-004: Component correctness must not depend on the host Tailwind compiler scanning XUI source or `node_modules`.
- ARCH-005: Semantic Tokens are the stable public Theme Contract.
- ARCH-006: Visual values use CSS Variables + CSS Cascade.
- ARCH-007: React Context must not carry visual token values.
- ARCH-008: Native elements should preserve native semantics and native React APIs whenever practical.
- ARCH-009: Complex interaction algorithms should use a mature Behavior Engine rather than custom reimplementation.
- ARCH-010: Third-party engine APIs/types must not leak into XUI Public API.
- ARCH-011: State vocabulary is semantic and consistent: `open`, `value`, `checked`, `pressed`, `invalid`, etc.
- ARCH-012: Generic CSS layout belongs to Tailwind; XUI should not create a parallel Box/Stack/Flex DSL.
- ARCH-013: Correct state boundaries are more important than blanket memoization.
- ARCH-014: Data fetching, persistence, routing, form state and domain state are application responsibilities.
- ARCH-015: Documented CSS classes, data attributes, CSS variables and behavioral defaults are SemVer-governed public contracts.
- ARCH-016: XUI v1 does not implement a Docking / IDE Workspace engine.
- ARCH-017: DataGrid is a separate high-performance subsystem, not an advanced `Table`.
- ARCH-018: XUI does not own the application's realtime / market-data store.
- ARCH-019: Accessibility is default behavior, not an optional feature flag.
- ARCH-020: After Architecture Freeze, implementation evidence takes priority over further speculative architecture expansion.
- Implement exactly the Phase 4 list. Do not add `MultiSelect`, `TagInput`, `Creatable`, `Freeform`, `VirtualizedCombobox`, `PriceInput`, `SymbolPicker`, `Tooltip`, `Menu`, `AlertDialog`, `Drawer`, or a public `Label`.
- Checkbox public state is `checked | unchecked | indeterminate`. Switch is ON/OFF only. Toggle uses `pressed`, never `checked`. Radio state belongs to the group as `value`.
- `Select` and `Combobox` are separate components with separate state shapes. `Select` has `value` plus `open`; `Combobox` has a selected `value`, an `inputValue`, and `open`. There is no `searchable` prop on `Select`, and `Combobox` is not `<Select searchable />`.
- Async data fetching, filtering policy, form state, persistence, and validation schema stay application-owned.
- Engine-backed components must not hand-roll roving focus, typeahead, menu/select keyboard behavior, outside press, Escape dismissal, or collision positioning. Engine imports live only in `packages/react/src/internal/engine/adapter.ts`.
- No engine package, type, prop, CSS variable, data attribute, middleware array, or instance appears in the public `.d.ts` or documented CSS.
- Only composition API is `render={<Element />}`. Do not export `as`, `asChild`, or `component`.
- Native elements keep native React event APIs (`onChange(event)`); composite widgets use semantic callbacks (`onValueChange`, `onCheckedChange`, `onPressedChange`, `onOpenChange`). See §14.
- No `window` / `document` / `localStorage` / `ResizeObserver` at module top level. Interactive leaves carry `'use client'` themselves.
- Do not use browser `:invalid` as application validation timing. Use `invalid`, `aria-invalid`, and `data-invalid`.
- No `!important`, high-specificity selector chains, global resets, or global element styling in XUI CSS.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a check.

## Engine Decision Summary

The Phase 2 adapter (ADR `PRIM-001`) already pins Radix for overlays. Phase 4 extends that same adapter with the controls Radix covers and adds one second engine for Combobox:

| Component | Engine | Why |
| --- | --- | --- |
| `Checkbox` | `@radix-ui/react-checkbox` | Tri-state `checked`/`unchecked`/`indeterminate`, `aria-checked="mixed"`. |
| `Switch` | `@radix-ui/react-switch` | ON/OFF switch semantics, no indeterminate. |
| `RadioGroup` / `Radio` | `@radix-ui/react-radio-group` | Group-owned value and roving focus. |
| `Toggle` | `@radix-ui/react-toggle` | `pressed` / `aria-pressed` semantics. |
| `ToggleGroup` | `@radix-ui/react-toggle-group` | Single/multiple group value plus roving focus. |
| `Select` | `@radix-ui/react-select` | Typeahead, menu keyboard behavior, collision positioning, portal. |
| `Combobox` | `@ariakit/react/combobox` | Radix has no combobox; Ariakit owns combobox keyboard, typeahead, virtual focus, and popup positioning. |

`IconButton`, `ButtonGroup`, `InputGroup`, `Textarea`, `NumberField`, and `NativeSelect` are not engine-backed; they are native or purely visual. `Toggle`/`ToggleGroup` use the engine even though the Phase 4 scope did not list them as engine-backed, because roving focus is explicitly forbidden in XUI-owned code (§9.2) and Radix models the required `pressed` API exactly.

Decision record: `docs/adr/PRIM-003-combobox-behavior-engine.md`.

## Public Contract Decisions

| Component | Public parts | Structural classes | Stable state attributes |
| --- | --- | --- | --- |
| `IconButton` | simple | `.xui-icon-button` | `data-variant`, `data-size`, `data-loading`, `data-disabled`, `aria-busy` |
| `ButtonGroup` | simple | `.xui-button-group` | `data-orientation` |
| `Toggle` | simple | `.xui-toggle` | `aria-pressed`, `data-state`, `data-variant`, `data-size`, `data-disabled` |
| `ToggleGroup` | `Root`, `Item` | `.xui-toggle-group`, `.xui-toggle-group-item` | `data-orientation`, `data-state` |
| `InputGroup` | `Root`, `Prefix`, `Suffix`, `Addon`, `Action` | `.xui-input-group`, `.xui-input-group-prefix`, `.xui-input-group-suffix`, `.xui-input-group-addon`, `.xui-input-group-action` | `data-focus-within` is CSS-only; no value ownership |
| `Textarea` | simple | `.xui-textarea` | `data-invalid`, `data-disabled` |
| `NumberField` | simple | `.xui-number-field` | `data-invalid`, `data-disabled` |
| `Checkbox` | simple | `.xui-checkbox`, `.xui-checkbox-indicator` | `data-state` (`checked`/`unchecked`/`indeterminate`), `data-invalid`, `data-disabled` |
| `Switch` | simple | `.xui-switch`, `.xui-switch-thumb` | `data-state` (`checked`/`unchecked`), `data-invalid`, `data-disabled` |
| `RadioGroup` | `Root`, `Item` (`Radio`) | `.xui-radio-group`, `.xui-radio`, `.xui-radio-indicator` | `data-orientation`, `data-disabled`, `data-invalid`, `data-state` |
| `NativeSelect` | simple | `.xui-native-select` | `data-invalid`, `data-disabled` |
| `Select` | `Root`, `Trigger`, `Value`, `Content`, `Item` | `.xui-select-trigger`, `.xui-select-value`, `.xui-select-content`, `.xui-select-item` | `data-state`, `data-placeholder`, `data-disabled`, `data-invalid` |
| `Combobox` | `Root`, `Input`, `Content`, `Item` | `.xui-combobox-input`, `.xui-combobox-content`, `.xui-combobox-item` | `data-state`, `data-disabled`, `data-invalid` |

Component-local variables (mapped from semantic tokens, not a global registry):

```text
IconButton    --icon-button-bg --icon-button-fg --icon-button-border
Toggle        --toggle-bg --toggle-fg --toggle-border
InputGroup    --input-group-bg --input-group-border
Textarea      --textarea-bg --textarea-fg --textarea-border
NumberField   --number-field-bg --number-field-fg --number-field-border
Checkbox      --checkbox-bg --checkbox-border --checkbox-indicator
Switch        --switch-bg --switch-thumb
Radio         --radio-bg --radio-border --radio-indicator
NativeSelect  --native-select-bg --native-select-fg --native-select-border
Select        --select-bg --select-border --select-content-bg --select-content-border
Combobox      --combobox-bg --combobox-border --combobox-content-bg --combobox-content-border
```

Client boundaries:

```text
IconButton    'use client' (activation guards)
ButtonGroup   server-safe (no hooks)
Toggle        'use client'
ToggleGroup   'use client'
InputGroup    server-safe (no hooks)
Textarea      'use client' (reads Field context)
NumberField   'use client' (reads Field context)
Checkbox      'use client'
Switch        'use client'
RadioGroup    'use client'
NativeSelect  'use client' (reads Field context)
Select        'use client'
Combobox      'use client'
```

State vocabulary enforced by tests:

```text
Checkbox    checked / defaultChecked / onCheckedChange      (boolean | 'indeterminate')
Switch      checked / defaultChecked / onCheckedChange      (boolean)
Toggle      pressed / defaultPressed / onPressedChange      (boolean)
ToggleGroup value / defaultValue / onValueChange            (string | string[])
RadioGroup  value / defaultValue / onValueChange            (string)
Select      value / defaultValue / onValueChange + open / defaultOpen / onOpenChange
Combobox    value / defaultValue / onValueChange
            inputValue / defaultInputValue / onInputValueChange
            open / defaultOpen / onOpenChange
```

## RSC Field Contract (review D3)

Server Components receive `Field.Description` / `Field.Error` as client
references, so comparing `child.type` cannot establish presence on the server.
The public contract therefore supports both paths:

- Client Component composition: direct `Field.Description` / `Field.Error`
  children are detected automatically.
- Server Component composition: `Field.Root` accepts explicit
  `hasDescription` / `hasError` props. The generated description/error ids stay
  deterministic and the SSR `aria-describedby` points at the rendered elements.
- Group controls such as `RadioGroup` use `Field.Root group`; `Field.Label`
  omits `htmlFor` and the group is associated through `aria-labelledby`.

Evidence: `field.test.tsx` (explicit presence, group), `next-rsc.spec.ts`
(SSR id targets and hydration consistency).

## File Structure

```text
xui/
├─ packages/react/
│  ├─ package.json                                      # MODIFY: dependencies + subpath exports
│  ├─ README.md                                         # MODIFY: Phase 4 contract
│  ├─ src/
│  │  ├─ index.ts                                       # MODIFY: root re-exports
│  │  ├─ styles.css                                     # MODIFY: component CSS
│  │  ├─ icon-button/{icon-button.tsx,index.ts}         # CREATE
│  │  ├─ button-group/{button-group.tsx,index.ts}       # CREATE
│  │  ├─ toggle/{toggle.tsx,index.ts}                   # CREATE
│  │  ├─ toggle-group/{toggle-group.tsx,index.ts}       # CREATE
│  │  ├─ input-group/{input-group.tsx,index.ts}         # CREATE
│  │  ├─ textarea/{textarea.tsx,index.ts}               # CREATE
│  │  ├─ number-field/{number-field.tsx,index.ts}       # CREATE
│  │  ├─ checkbox/{checkbox.tsx,index.ts}               # CREATE
│  │  ├─ switch/{switch.tsx,index.ts}                   # CREATE
│  │  ├─ radio-group/{radio-group.tsx,index.ts}         # CREATE (exports RadioGroup + Radio)
│  │  ├─ native-select/{native-select.tsx,index.ts}     # CREATE
│  │  ├─ select/{select.tsx,index.ts}                   # CREATE
│  │  ├─ combobox/{combobox.tsx,index.ts}               # CREATE
│  │  └─ internal/
│  │     ├─ engine/adapter.ts                           # MODIFY: engine namespaces
│  │     ├─ controls/checkbox.tsx                       # CREATE
│  │     ├─ controls/switch.tsx                         # CREATE
│  │     ├─ controls/radio-group.tsx                    # CREATE
│  │     ├─ controls/toggle.tsx                         # CREATE
│  │     ├─ controls/select.tsx                         # CREATE
│  │     ├─ controls/combobox.tsx                       # CREATE
│  │     ├─ controls/index.ts                           # CREATE
│  │     └─ index.ts                                    # MODIFY
├─ tests/
│  ├─ components/*.test.tsx                             # CREATE: 13 files
│  ├─ architecture/
│  │  ├─ internal-contract.test.ts                      # MODIFY: Ariakit boundary + controls client directives
│  │  ├─ public-surface.test.ts                         # MODIFY: Phase 4 exports + Ariakit declaration scan
│  │  ├─ phase-3-contract.test.ts                       # MODIFY: exact list becomes Phase 4-inclusive
│  │  ├─ phase-4-contract.test.ts                       # CREATE: vocabulary, classes, forbidden names
│  │  └─ react-package.test.ts                          # MODIFY: new dependencies/subpaths
│  ├─ consumer/public-api.tsx                           # MODIFY: positive/negative types
│  ├─ package-artifact/packed-install.test.ts           # MODIFY: new subpaths + CSS
│  └─ browser/phase-4.spec.ts                           # CREATE
├─ fixtures/
│  ├─ vite-react/src/ComponentProbe.tsx                 # MODIFY: Phase 4 controls
│  ├─ no-tailwind/src/ComponentProbe.tsx                # MODIFY: same
│  ├─ company-theme/src/ComponentProbe.tsx              # MODIFY: same
│  └─ next-rsc/app/ComponentProbe.tsx                   # MODIFY: same ('use client')
├─ docs/adr/PRIM-003-combobox-behavior-engine.md        # CREATE
├─ docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md # MODIFY: plan link
└─ .changeset/phase-4-form-and-choice-controls.md       # CREATE
```

Implementation order is sequential. The slices share `packages/react/package.json`, `src/index.ts`, `src/styles.css`, the engine adapter, the consumer typecheck, and the fixture probes, so parallel subagents would conflict on the same files. Each slice is committed separately after its focused tests pass.

---

### Task 0: Dependencies, ADR, and engine adapter extension

**Files:**
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/internal/engine/adapter.ts`
- Modify: `packages/react/src/internal/index.ts`
- Modify: `tests/architecture/internal-contract.test.ts`
- Modify: `tests/architecture/public-surface.test.ts`
- Create: `docs/adr/PRIM-003-combobox-behavior-engine.md`

**Interfaces:**
- Adds engine namespaces consumed only by `internal/controls/*`:
  - `EngineCheckbox`, `EngineRadioGroup`, `EngineSelect`, `EngineSwitch`, `EngineToggle`, `EngineToggleGroup` from pinned Radix packages.
  - `EngineCombobox` from `@ariakit/react/combobox`.

- [ ] **Step 1: Write the failing engine-boundary test**

In `tests/architecture/internal-contract.test.ts`, extend the engine package list:

```ts
const enginePackages = ['@radix-ui/', 'react-remove-scroll', '@floating-ui/', '@ariakit/']
```

Extend the client-directive assertion so `internal/controls/` is covered:

```ts
if (!/\/(overlay|state|context|controls)\//.test(relative)) continue
```

Extend `tests/architecture/public-surface.test.ts`'s forbidden declaration strings with `@ariakit` and `ariakit`:

```ts
for (const forbidden of [
  '@radix-ui', 'react-remove-scroll', '@floating-ui', '@ariakit', 'ariakit',
  'DismissableLayer', 'FocusScope', 'PopperContent', 'asChild',
]) { ... }
```

Run: `pnpm test tests/architecture/internal-contract.test.ts tests/architecture/public-surface.test.ts`

Expected: public-surface fails because new dependencies/subpaths are not present yet once later tasks land; the engine list test still passes because no file imports Ariakit yet. This step is the guard, not the red test.

- [ ] **Step 2: Add the pinned dependencies**

Run:

```bash
pnpm --filter @xui/react add --save-exact \
  @radix-ui/react-checkbox@1.4.2 \
  @radix-ui/react-radio-group@1.5.2 \
  @radix-ui/react-select@2.4.2 \
  @radix-ui/react-switch@1.4.2 \
  @radix-ui/react-toggle@1.2.2 \
  @radix-ui/react-toggle-group@1.2.2 \
  @ariakit/react@0.4.44
```

Expected: `packages/react/package.json` gains exact versions and `pnpm-lock.yaml` is regenerated by pnpm, never by hand.

- [ ] **Step 3: Extend the adapter**

`packages/react/src/internal/engine/adapter.ts`:

```ts
'use client'

export * as EngineCheckbox from '@radix-ui/react-checkbox'
export * as EngineRadioGroup from '@radix-ui/react-radio-group'
export * as EngineSelect from '@radix-ui/react-select'
export * as EngineSwitch from '@radix-ui/react-switch'
export * as EngineToggle from '@radix-ui/react-toggle'
export * as EngineToggleGroup from '@radix-ui/react-toggle-group'
export * as EngineCombobox from '@ariakit/react/combobox'

// existing Phase 2 exports stay unchanged
```

`packages/react/src/internal/index.ts` adds:

```ts
export * from './controls/index.js'
```

- [ ] **Step 4: Record the Combobox engine decision**

Create `docs/adr/PRIM-003-combobox-behavior-engine.md`:

```md
# PRIM-003: Combobox Behavior Engine

- **Status:** Accepted
- **Date:** 2026-12-06
- **Phase:** 4 (Form and Choice Controls)
- **Extends:** PRIM-001 (Radix UI for overlays and selection primitives)

## Context

§9.2 requires a mature engine for focus movement, typeahead, menu/select
keyboard behavior, and collision positioning. §18.3 requires Combobox to own a
selected value, an input value, and open state separately. Radix UI has no
combobox primitive, so the Phase 2 adapter cannot cover Combobox.

## Decision

Use `@ariakit/react/combobox` 0.4.44 for Combobox only, imported only by
`internal/engine/adapter.ts` and wrapped by `internal/controls/combobox.tsx`.
Radix continues to own Checkbox, RadioGroup, Switch, Toggle, ToggleGroup, and
Select.

Ariakit supplies editable-combobox keyboard behavior, virtual focus,
typeahead, outside press, Escape dismissal, and popup collision positioning.
XUI keeps its own `value` / `inputValue` / `open` vocabulary and its own
structural classes; filtering policy and async fetching remain application
concerns.

## Alternatives considered

- Radix Popover plus XUI-owned typeahead/keyboard: rejected by ARCH-009.
- React Aria Combobox: mature, but hook-first; would move more keyboard wiring
  into XUI-owned composition than Ariakit's component boundary.
- Downshift: good keyboard state machine, but no positioning; would combine two
  engines for one widget.
- cmdk: command-menu semantics, not a form combobox.

## Consequences

- A second pinned engine dependency enters `@xui/react`; engine packages remain
  bundled implementation dependencies, not peers.
- Replacing it means rewriting `internal/controls/combobox.tsx` and one adapter
  export, not the public API.
- Ariakit types, stores, render props, and data attributes are not documented
  and not part of the public contract.
```

- [ ] **Step 5: Install and run the boundary tests**

```bash
pnpm install
pnpm test tests/architecture/internal-contract.test.ts
```

Expected: PASS. Ariakit is imported only by the adapter.

- [ ] **Step 6: Commit**

```bash
git add packages/react/package.json pnpm-lock.yaml packages/react/src/internal/engine/adapter.ts packages/react/src/internal/index.ts tests/architecture/internal-contract.test.ts tests/architecture/public-surface.test.ts docs/adr/PRIM-003-combobox-behavior-engine.md
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "chore: add Phase 4 engines behind the adapter" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 1: Actions slice — IconButton, ButtonGroup, Toggle, ToggleGroup

**Files:**
- Create: `packages/react/src/icon-button/{icon-button.tsx,index.ts}`
- Create: `packages/react/src/button-group/{button-group.tsx,index.ts}`
- Create: `packages/react/src/toggle/{toggle.tsx,index.ts}`
- Create: `packages/react/src/toggle-group/{toggle-group.tsx,index.ts}`
- Create: `packages/react/src/internal/controls/toggle.tsx`
- Create: `tests/components/{icon-button,button-group,toggle,toggle-group}.test.tsx`
- Modify: `packages/react/src/internal/controls/index.ts`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`
- Modify: `tests/architecture/phase-3-contract.test.ts` (exact list → Phase 3 inclusion)
- Modify: `tests/architecture/public-surface.test.ts` (exact list → inclusion)

**Interfaces:**
- `IconButtonProps`: native button props minus `color`, plus `label: string`, `variant?: ButtonVariant`, `size?: ButtonSize`, `loading?: boolean`, `render?`.
- `ButtonGroupProps`: native div props plus `orientation?: 'horizontal' | 'vertical'`.
- `ToggleProps`: native button props minus `value`, plus `pressed?`, `defaultPressed?`, `onPressedChange?`, `variant?`, `size?`.
- `ToggleGroupProps`: discriminated union on `type: 'single' | 'multiple'` with `value` / `defaultValue` / `onValueChange` in group-value vocabulary.
- `ToggleGroupItemProps`: native button props minus `value`, plus `value: string`, `variant?`, `size?`.

- [ ] **Step 1: Write the failing action tests**

`tests/components/icon-button.test.tsx` must prove:

```tsx
it('renders an accessible square button with the Button variant contract')
it('uses aria-label from label and lets an explicit aria-label win')
it('keeps loading focusable and blocks activation')
it('supports render composition')
```

`tests/components/button-group.test.tsx` must prove `role="group"`, `.xui-button-group`, `data-orientation="horizontal"` by default, vertical override, and that it does not pass a value/state API.

`tests/components/toggle.test.tsx` must prove:

```tsx
it('renders a native button with aria-pressed and data-state off by default')
it('supports uncontrolled pressed state and calls onPressedChange')
it('supports controlled pressed state')
it('never exposes a checked prop')
```

`tests/components/toggle-group.test.tsx` must prove single selection (`type="single"` + string value), multiple selection (`type="multiple"` + string[]), roving-focus markup (`role="group"` or Radix's group semantics), and item values.

Use the same `act` + `createRoot` harness as `tests/components/button.test.tsx`; add `// @vitest-environment jsdom`.

Run: `pnpm test tests/components/icon-button.test.tsx tests/components/button-group.test.tsx tests/components/toggle.test.tsx tests/components/toggle-group.test.tsx`

Expected: FAIL because modules do not exist.

- [ ] **Step 2: Implement the internal toggle adapters**

`internal/controls/toggle.tsx` wraps `EngineToggle` and `EngineToggleGroup`; it accepts XUI-shaped props and casts the discriminated union to the matching engine branch. No local keyboard, focus, or typeahead code.

- [ ] **Step 3: Implement the public action components**

- `IconButton` mirrors `Button`'s variant/size/loading/render behavior but renders the `.xui-icon-button` square class and defaults `aria-label` to `label`.
- `ButtonGroup` is a pure div wrapper with `role="group"` and `data-orientation`.
- `Toggle` renders the engine button with `.xui-toggle`, `data-variant`, `data-size`.
- `ToggleGroup` exposes `Root` and `Item`; `Item` renders `.xui-toggle-group-item`.
- Add all four `index.ts` files and root barrel exports.
- Add subpath exports `./button-group`, `./icon-button`, `./toggle`, `./toggle-group`.

Run the focused tests. Expected: PASS.

- [ ] **Step 4: Add the action CSS**

Add to `@layer xui.components`:

- `.xui-icon-button` and size/variant rules matching `.xui-button`.
- `.xui-button-group[data-orientation='horizontal'|'vertical']` with shared inner borders and radius collapse.
- `.xui-toggle`, `.xui-toggle[data-state='on']`, `.xui-toggle-group`, `.xui-toggle-group-item`.
- Component variables listed in the public contract table.

Run: `pnpm test tests/components/icon-button.test.tsx tests/components/button-group.test.tsx tests/components/toggle.test.tsx tests/components/toggle-group.test.tsx`

Expected: PASS.

- [ ] **Step 5: Keep the Phase 3 contract honest**

The Phase 3 exact-export-list assertions legitimately become Phase 4-inclusive. In `tests/architecture/phase-3-contract.test.ts`, replace the exact `Object.keys(...)` equality with `expect(Object.keys(pkg.exports)).toEqual(expect.arrayContaining([...phase-3 subpaths...]))` and keep a comment that exactness moves to `phase-4-contract.test.ts`. In `tests/architecture/public-surface.test.ts`, do the same for its export-map assertion.

Run: `pnpm test tests/architecture/phase-3-contract.test.ts tests/architecture/public-surface.test.ts`

Expected: PASS once the four subpaths exist.

- [ ] **Step 6: Commit**

```bash
git add packages/react/src/icon-button packages/react/src/button-group packages/react/src/toggle packages/react/src/toggle-group packages/react/src/internal/controls packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json pnpm-lock.yaml tests/components/icon-button.test.tsx tests/components/button-group.test.tsx tests/components/toggle.test.tsx tests/components/toggle-group.test.tsx tests/architecture/phase-3-contract.test.ts tests/architecture/public-surface.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add Phase 4 action controls" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: Text slice — InputGroup, Textarea, NumberField

**Files:**
- Create: `packages/react/src/input-group/{input-group.tsx,index.ts}`
- Create: `packages/react/src/textarea/{textarea.tsx,index.ts}`
- Create: `packages/react/src/number-field/{number-field.tsx,index.ts}`
- Create: `tests/components/{input-group,textarea,number-field}.test.tsx`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`

**Interfaces:**
- `InputGroup` parts: `Root`, `Prefix`, `Suffix`, `Addon`, `Action`.
- `TextareaProps extends ComponentPropsWithoutRef<'textarea'>`.
- `NumberFieldProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'>`; always renders `type="number"`.

- [ ] **Step 1: Write the failing text tests**

`tests/components/input-group.test.tsx` must prove:

```tsx
it('renders prefix, suffix, addon, and action slots without owning a value')
it('keeps the nested native input uncontrolled and its onChange intact')
it('adds no value/defaultValue/onValueChange props to InputGroup')
```

`tests/components/textarea.test.tsx` must prove native `onChange(event)`, `name`, `rows`, Field context id / `aria-invalid` / `aria-describedby` / `data-invalid`, and no value ownership.

`tests/components/number-field.test.tsx` must prove `type="number"`, native `onChange(event)`, `min`/`max`/`step` pass through, `.xui-number-field`, and Field context propagation.

Run the three focused tests. Expected: FAIL.

- [ ] **Step 2: Implement the text components**

- `InputGroup` is purely presentational: five parts, no context, no state.
- `Textarea` mirrors `Input`'s Field-context and native-prop handling with `.xui-textarea`.
- `NumberField` mirrors the same handling, forces `type="number"`, adds `.xui-number-field`; no parsing, formatting, steppers, or `PriceInput` semantics.
- Add subpaths `./input-group`, `./number-field`, `./textarea` and root exports.

Run the focused tests. Expected: PASS.

- [ ] **Step 3: Add the text CSS**

- `.xui-input-group` shared border, `:focus-within` ring, inner `.xui-input` / `.xui-textarea` / `.xui-number-field` border reset.
- `.xui-input-group-prefix`, `-suffix`, `-addon`, `-action`.
- `.xui-textarea` sizing and focus.
- `.xui-number-field` with `font-variant-numeric: tabular-nums`.
- `data-invalid` / `data-disabled` rules.

Run the focused tests. Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add packages/react/src/input-group packages/react/src/textarea packages/react/src/number-field packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/input-group.test.tsx tests/components/textarea.test.tsx tests/components/number-field.test.tsx
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add Phase 4 text and number controls" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: Choice slice — Checkbox, Switch, RadioGroup, Radio

**Files:**
- Create: `packages/react/src/checkbox/{checkbox.tsx,index.ts}`
- Create: `packages/react/src/switch/{switch.tsx,index.ts}`
- Create: `packages/react/src/radio-group/{radio-group.tsx,index.ts}`
- Create: `packages/react/src/internal/controls/{checkbox,switch,radio-group}.tsx`
- Create: `tests/components/{checkbox,switch,radio-group}.test.tsx`
- Modify: `packages/react/src/internal/controls/index.ts`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`

**Interfaces:**
- `CheckboxProps`: `checked?: boolean | 'indeterminate'`, `defaultChecked?: boolean | 'indeterminate'`, `onCheckedChange?: (checked: boolean | 'indeterminate') => void`.
- `SwitchProps`: `checked?: boolean`, `defaultChecked?: boolean`, `onCheckedChange?: (checked: boolean) => void`.
- `RadioGroupProps`: `value?: string`, `defaultValue?: string`, `onValueChange?: (value: string) => void`, `orientation?`, `loop?`.
- `RadioProps`: native button props minus `value`, plus `value: string`.

- [ ] **Step 1: Write the failing choice tests**

`tests/components/checkbox.test.tsx` must prove tri-state markup (`aria-checked="mixed"` and `data-state="indeterminate"`), uncontrolled toggle via `onCheckedChange`, controlled mode, Field context id/invalid/describedby, and `data-disabled`.

`tests/components/switch.test.tsx` must prove `role="switch"`, boolean-only `checked`/`defaultChecked`/`onCheckedChange`, `data-state`, and no indeterminate state in source or types.

`tests/components/radio-group.test.tsx` must prove group-owned string `value`, `defaultValue`, `onValueChange` on selection, `Radio` value prop, `role="radio"`, and that the group owns state rather than each radio.

Run the focused tests. Expected: FAIL.

- [ ] **Step 2: Implement the internal choice adapters**

`internal/controls/checkbox.tsx`, `switch.tsx`, and `radio-group.tsx` wrap the corresponding `Engine*` namespaces. They expose only XUI-shaped props and never re-export engine types.

- [ ] **Step 3: Implement the public choice components**

- `Checkbox` renders engine Root + Indicator with `.xui-checkbox` / `.xui-checkbox-indicator`; Field context supplies id, required, disabled, invalid, describedby.
- `Switch` renders engine Root + Thumb with `.xui-switch` / `.xui-switch-thumb`; no indeterminate path.
- `RadioGroup` exports `Root` and `Item`; `Radio` is the public name for `RadioGroup.Item`. Root reads Field context for `required`/`disabled`/`invalid`/`aria-describedby` and `aria-labelledby`.
- Add subpaths `./checkbox`, `./radio-group`, `./switch`; root exports `Checkbox`, `Switch`, `RadioGroup`, `Radio`.

Run the focused tests. Expected: PASS.

- [ ] **Step 4: Add the choice CSS**

- `.xui-checkbox`, `.xui-checkbox-indicator` with checked/indeterminate glyphs and focus ring.
- `.xui-switch`, `.xui-switch-thumb`, checked translate, focus ring.
- `.xui-radio-group`, `.xui-radio`, `.xui-radio-indicator`.
- `data-invalid`, `data-disabled`, and shared focus treatment.
- Component variables from the contract table.

Run the focused tests. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/react/src/checkbox packages/react/src/switch packages/react/src/radio-group packages/react/src/internal/controls packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/checkbox.test.tsx tests/components/switch.test.tsx tests/components/radio-group.test.tsx
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add Phase 4 choice controls" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: Select family — NativeSelect, Select, Combobox

**Files:**
- Create: `packages/react/src/native-select/{native-select.tsx,index.ts}`
- Create: `packages/react/src/select/{select.tsx,index.ts}`
- Create: `packages/react/src/combobox/{combobox.tsx,index.ts}`
- Create: `packages/react/src/internal/controls/{select,combobox}.tsx`
- Create: `tests/components/{native-select,select,combobox}.test.tsx`
- Modify: `packages/react/src/internal/controls/index.ts`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`

**Interfaces:**
- `NativeSelectProps extends Omit<ComponentPropsWithoutRef<'select'>, 'multiple'>`; native `onChange`, Field context, `.xui-native-select`.
- `Select` parts: `Root`, `Trigger`, `Value`, `Content`, `Item`.
  - `Root`: `value`, `defaultValue`, `onValueChange`, `open`, `defaultOpen`, `onOpenChange`, `disabled`, `required`, `name`, `form`.
  - `Item`: `value: string`, `textValue?: string`, native div props minus `value`.
- `Combobox` parts: `Root`, `Input`, `Content`, `Item`.
  - `Root`: selected `value`/`defaultValue`/`onValueChange`, `inputValue`/`defaultInputValue`/`onInputValueChange`, `open`/`defaultOpen`/`onOpenChange`, `disabled`.
  - `Item`: `value: string`, native div props minus `value`.
- No `searchable` prop on any select-family component.

- [ ] **Step 1: Write the failing select-family tests**

`tests/components/native-select.test.tsx` must prove native `<select>` markup, native `onChange(event)`, option children, Field context id/invalid/disabled, and no custom popup/listbox markup.

`tests/components/select.test.tsx` must prove the five shallow parts, a native button trigger with `.xui-select-trigger`, closed content absent, placeholder rendering in `Select.Value`, and that `Select.Root` accepts the `value` + `open` pairs. Open/keyboard behavior is proven in the browser test because jsdom does not implement the pointer-capture/positioning surface Radix Select needs.

`tests/components/combobox.test.tsx` must prove the four shallow parts, a native input with `.xui-combobox-input` and `role="combobox"`, closed content absent, and that Root separates `value`, `inputValue`, and `open` props. Type-level separation is completed in Task 6's consumer typecheck.

Run the focused tests. Expected: FAIL.

- [ ] **Step 2: Implement the internal select-family adapters**

- `internal/controls/select.tsx` wraps `EngineSelect.Root/Trigger/Value/Portal/Content/Viewport/Item/ItemText/ItemIndicator` with XUI props. Content uses `position="popper"` and passes only visual `side`/`align`/offsets.
- `internal/controls/combobox.tsx` wraps `EngineCombobox.ComboboxProvider/Combobox/ComboboxPopover/ComboboxItem`. No filtering; items are rendered as given.

- [ ] **Step 3: Implement the public select-family components**

- `NativeSelect` is a native single `<select>` with Field context.
- `Select.Root` passes value/open state straight to the engine; `Select.Content` portals internally; `Select.Item` renders ItemText plus a check indicator and passes `textValue` for typeahead.
- `Combobox.Root` resolves selected value, input value, and open state through the existing `useValueState`/`useOpenState` helpers, then passes them to the provider. The component does not filter; the application owns filtering and async data.
- Add subpaths `./native-select`, `./select`, `./combobox`; root exports `NativeSelect`, `Select`, `Combobox`.

Run the focused tests. Expected: PASS.

- [ ] **Step 4: Add the select-family CSS**

- `.xui-native-select` matches input styling and keeps a native arrow.
- `.xui-select-trigger`, `.xui-select-value`, `.xui-select-content`, `.xui-select-item`.
- `.xui-combobox-input`, `.xui-combobox-content` with `max-height` and `overflow-y: auto` (Combobox content owns collection scroll, §34), `.xui-combobox-item`.
- Open/selected/placeholder/disabled/invalid state rules.
- No `search` input styling and no engine variables.

Run the focused tests. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/react/src/native-select packages/react/src/select packages/react/src/combobox packages/react/src/internal/controls packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/native-select.test.tsx tests/components/select.test.tsx tests/components/combobox.test.tsx
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add the Phase 4 select family" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: Fixtures and browser interaction proof

**Files:**
- Modify: `fixtures/vite-react/src/ComponentProbe.tsx`
- Modify: `fixtures/no-tailwind/src/ComponentProbe.tsx`
- Modify: `fixtures/company-theme/src/ComponentProbe.tsx`
- Modify: `fixtures/next-rsc/app/ComponentProbe.tsx`
- Create: `tests/browser/phase-4.spec.ts`

**Interfaces:**
- All four probes render the same Phase 4 test IDs so one browser spec runs against every Playwright project.
- The probe exercises each phase slice: IconButton, ButtonGroup, Toggle, ToggleGroup, InputGroup with Input, Textarea, NumberField, Checkbox (including indeterminate), Switch, RadioGroup, NativeSelect, Select, and Combobox.
- The Combobox fixture owns filtering: it renders items filtered from the current `inputValue`, proving filtering/async policy is application-owned.
- The Select and Combobox fixtures expose the resolved state through `<output data-testid="...-state">` so the browser test can assert state without depending on engine internals.

- [ ] **Step 1: Extend the shared probe**

Add the Phase 4 section to all four probes. Keep `next-rsc/app/ComponentProbe.tsx` as a `'use client'` module; do not add `'use client'` to `next-rsc/app/page.tsx`.

The probe must include stable test IDs for:

```text
icon-button, button-group, toggle, toggle-group, input-group-input,
textarea, number-field, checkbox, switch, radio-group, native-select,
select-trigger, select-content, select-state, combobox-input,
combobox-content, combobox-state
```

- [ ] **Step 2: Build the fixtures**

```bash
pnpm --filter "./fixtures/**" run build
```

Expected: all four builds succeed.

- [ ] **Step 3: Write the failing browser spec**

`tests/browser/phase-4.spec.ts` must cover:

```ts
test('IconButton exposes its accessible name and variant contract')
test('Toggle flips aria-pressed and ToggleGroup reports group value')
test('Field + InputGroup + Textarea + NumberField compose without XUI owning value')
test('Checkbox exposes checked and indeterminate states')
test('Switch flips checked state without indeterminate')
test('RadioGroup owns the value and moves selection with the keyboard')
test('NativeSelect uses the native select element')
test('Select opens a listbox, selects by keyboard, and keeps value plus open state separate')
test('Combobox keeps selected value, input value, and open state separate and filters app-side')
test('Combobox content owns collection scroll')
```

The Select test must assert no search input appears inside the content. The Combobox test must assert typing changes only `combobox-state.input`, ArrowDown/Enter selects an item, `selected` and `open` update, Escape closes, and content scroll is `overflow-y: auto` with a bounded height.

Run: `pnpm exec playwright test tests/browser/phase-4.spec.ts --project=vite-react`

Expected: FAIL before the probes are correct; PASS after.

- [ ] **Step 4: Make the spec pass on all four projects**

```bash
pnpm exec playwright test tests/browser/phase-4.spec.ts
```

Fix handlers/tests rather than weakening assertions. Do not skip a project.

- [ ] **Step 5: Commit**

```bash
git add fixtures/vite-react/src/ComponentProbe.tsx fixtures/no-tailwind/src/ComponentProbe.tsx fixtures/company-theme/src/ComponentProbe.tsx fixtures/next-rsc/app/ComponentProbe.tsx tests/browser/phase-4.spec.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "test: prove Phase 4 controls across all four fixtures" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: Architecture contracts, consumer types, artifact, docs, changeset

**Files:**
- Create: `tests/architecture/phase-4-contract.test.ts`
- Modify: `tests/consumer/public-api.tsx`
- Modify: `tests/package-artifact/packed-install.test.ts`
- Modify: `tests/architecture/react-package.test.ts`
- Modify: `packages/react/README.md`
- Modify: `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`
- Create: `.changeset/phase-4-form-and-choice-controls.md`

- [ ] **Step 1: Add the Phase 4 contract test**

`tests/architecture/phase-4-contract.test.ts` must assert:

- The exact subpath export map (components alphabetically, then `./styles.css`, `./package.json`):

```text
., ./button, ./button-group, ./checkbox, ./combobox, ./dialog, ./field,
./icon-button, ./input, ./input-group, ./native-select, ./number-field,
./popover, ./radio-group, ./select, ./switch, ./textarea, ./toggle,
./toggle-group, ./styles.css, ./package.json
```

- The root barrel exports all Phase 4 names.
- No public module imports `@radix-ui`, `@ariakit`, `react-remove-scroll`, or `@floating-ui`.
- Client directives are present exactly on the interactive leaves listed in the contract table; `ButtonGroup` and `InputGroup` stay server-safe.
- State vocabulary: `Checkbox` declares `'indeterminate'`; `Switch` source has no `indeterminate`; `Toggle` uses `pressed`/`defaultPressed`/`onPressedChange` and no `checked`; `Select` has `open`/`defaultOpen`/`onOpenChange` and no `searchable`; `Combobox` has separate `inputValue`/`defaultInputValue`/`onInputValueChange`.
- Forbidden names never appear under `packages/react/src`: `MultiSelect`, `TagInput`, `Creatable`, `Freeform`, `VirtualizedCombobox`, `PriceInput`, `SymbolPicker`.
- CSS contains every structural class/component variable in the contract table and no `!important`, `:invalid`, `--radix-`, `--floating-ui-`, `--ariakit-`, or `data-radix-`.
- `InputGroup` source contains no `value` ownership API (`value?:`, `defaultValue`, `onValueChange`).

- [ ] **Step 2: Update the consumer typecheck**

Extend `tests/consumer/public-api.tsx` with positive cases for all 14 exports and subpath imports, plus negative cases:

```tsx
// @ts-expect-error -- Toggle uses pressed, not checked
export const checkedToggle = <Toggle checked />

// @ts-expect-error -- Select has no searchable prop
export const searchableSelect = <Select.Root searchable />

// @ts-expect-error -- Switch has no indeterminate state
export const indeterminateSwitch = <Switch checked="indeterminate" />

// @ts-expect-error -- RadioGroup values are strings in Phase 4
export const numericRadio = <RadioGroup value={1} />

// @ts-expect-error -- InputGroup does not own a value
export const valueInputGroup = <InputGroup.Root value="x" />

// @ts-expect-error -- Combobox is not a Select alias
export const selectCombobox = <Select.Root inputValue="x" />

// @ts-expect-error -- MultiSelect is out of scope
import { MultiSelect } from '@xui/react'
```

- [ ] **Step 3: Update the packed-artifact test**

Import every new subpath from the installed tarball and assert the five Phase 4 key modules:

```text
@xui/react/icon-button, /button-group, /toggle, /toggle-group,
/input-group, /textarea, /number-field, /checkbox, /switch,
/radio-group, /native-select, /select, /combobox
```

Also assert the installed `dist/styles.css` contains `.xui-select-content`, `.xui-combobox-content`, `.xui-checkbox`, `.xui-switch`, `.xui-radio`, `.xui-input-group`, `.xui-textarea`, `.xui-number-field`, `.xui-native-select`, `.xui-toggle`.

- [ ] **Step 4: Update README, phase index, and changeset**

README: document every Phase 4 component, its parts, subpath, class names, state attributes, component variables, client boundary, and these boundaries:

- `Select` has `value` + `open`; typeahead is allowed; it is not searchable.
- `Combobox` has separate selected value, input value, and open state; filtering/async are application-owned; content owns collection scroll.
- `Checkbox` is tri-state; `Switch` is ON/OFF; `Toggle` uses `pressed`; `RadioGroup` owns its string value.
- `InputGroup` is visual only. `NumberField` is generic numeric, not `PriceInput`.
- Engine decision link to `PRIM-003`.

Phase index: change the Phase 4 row's implementation-plan cell from `not written` to this plan, and add it to the next-action list.

Changeset:

```md
---
"@xui/react": minor
---

Add the Phase 4 form and choice controls: `IconButton`, `ButtonGroup`,
`Toggle`, `ToggleGroup`, `InputGroup`, `Textarea`, `NumberField`, tri-state
`Checkbox`, `Switch`, `RadioGroup`/`Radio`, `NativeSelect`, `Select`, and
`Combobox`. Add explicit subpath exports, component-local CSS variables mapped
from semantic tokens, and state vocabulary that keeps `pressed`, `checked`,
group `value`, and the separate Select/Combobox state shapes distinct.
```

- [ ] **Step 5: Update package metadata assertions**

Add the new dependencies and subpaths to `tests/architecture/react-package.test.ts`. Assert exact versions for every new engine dependency so an engine bump stays an explicit change.

- [ ] **Step 6: Run the verify suite**

```bash
pnpm verify
```

Expected: PASS (build, typecheck, unit/architecture tests, consumer typecheck, pack dry-run).

- [ ] **Step 7: Commit**

```bash
git add tests/architecture/phase-4-contract.test.ts tests/architecture/react-package.test.ts tests/consumer/public-api.tsx tests/package-artifact/packed-install.test.ts packages/react/README.md docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md .changeset/phase-4-form-and-choice-controls.md
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "docs: record the Phase 4 public contract and artifact evidence" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 7: Full gate and pull request

- [ ] **Step 1: Install Chromium if needed**

```bash
pnpm exec playwright install chromium
```

- [ ] **Step 2: Run the full gate from a clean state**

```bash
pnpm install
pnpm verify
pnpm test:browser
git status --short
```

Expected:

- `pnpm verify` PASS.
- `pnpm test:browser` PASS on `vite-react`, `no-tailwind`, `company-theme`, and `next-rsc`.
- `git status --short` empty. Generated `dist`, `.next`, `playwright-report`, `test-results`, and `*.tgz` stay ignored.

- [ ] **Step 3: Rebase if main moved**

```bash
git fetch origin
git rebase origin/main
pnpm install
```

Resolve `pnpm-lock.yaml` conflicts by regenerating with `pnpm install`, never by hand-merging. Re-run the gate after a rebase.

- [ ] **Step 4: Push and open the PR**

```bash
git push -u origin xui/phase-4-form-choice-controls
gh pr create --base main --head xui/phase-4-form-choice-controls \
  --title "Phase 4: form and choice controls" \
  --body "<DoD checklist with evidence, engine/ADR decision, commands/results, deferred items>"
```

The PR body must include:

- The Phase 4 Definition-of-Done checklist, each line tied to a test or command.
- The Combobox engine decision and a link to `docs/adr/PRIM-003-combobox-behavior-engine.md`.
- Every command run with its result.
- Deferred items and why.

End the body with:

```text
🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

- [ ] **Step 5: Watch checks and keep the PR green**

```bash
gh pr checks --watch
```

Fix failures locally, push, and repeat. Do not merge the PR.

---

## Definition of Done Evidence Map

| Scope line | Evidence |
| --- | --- |
| Field + InputGroup + Input/Textarea/NumberField compose without XUI owning form state | `tests/components/input-group.test.tsx`, `textarea.test.tsx`, `number-field.test.tsx`; `tests/browser/phase-4.spec.ts` Field composition test. |
| Checkbox / Switch / Toggle / Radio state names match §17 exactly | `tests/components/checkbox.test.tsx`, `switch.test.tsx`, `toggle.test.tsx`, `radio-group.test.tsx`; `tests/architecture/phase-4-contract.test.ts` vocabulary assertions; consumer negative types. |
| Select and Combobox are different components with different state shapes; no `searchable` | `tests/components/select.test.tsx`, `combobox.test.tsx`; `phase-4-contract.test.ts`; consumer negatives; browser state outputs. |
| NativeSelect works without the behavior-engine popup path | `tests/components/native-select.test.tsx` (native `<select>`, native `onChange`); browser test. |
| No engine types leak | `tests/architecture/internal-contract.test.ts`, `public-surface.test.ts` declaration closure, `phase-4-contract.test.ts` public-module scan. |
| No-tailwind and company-theme fixtures still pass with Phase 4 controls | `pnpm test:browser` runs `phase-4.spec.ts` against both projects; existing fixture/theme specs stay green. |
| Combobox content owns collection scroll (§34) | `tests/browser/phase-4.spec.ts` computed `overflow-y: auto` and bounded height assertion. |
| Public state vocabulary | `phase-4-contract.test.ts` source and type assertions. |
| Packed artifact | `tests/package-artifact/packed-install.test.ts` imports all new subpaths and checks CSS. |
| RSC/client boundaries | `next-rsc` build plus `phase-4-contract.test.ts` directive assertions; `rsc-boundary.test.ts` stays green. |

## Deferred

- `MultiSelect`, `TagInput`, `Creatable`, `Freeform`, `VirtualizedCombobox` (§18.4), `PriceInput`, `SymbolPicker`, form state managers, schema validation, Tooltip, Menu, AlertDialog, Drawer.
- Combobox item virtualization; only collection scroll ownership is implemented.
- Select grouping/separators beyond the five documented parts. Phase 5 may add composition only if a real overlay need appears.
- NumberField steppers, formatting, and locale parsing. Phase 4 is a generic native numeric input.
- Automatic `aria-live` announcements for `Field.Error`; linked through `aria-describedby`, application owns validation timing.
- Visual regression snapshots; Phase 8 owns visual hardening.

## Self-Review

- Every task writes a failing test first, then implements, then reruns the focused test and commits.
- No slice adds a component outside the Phase 4 scope.
- `pressed`, `checked`, group `value`, selected `value`, `inputValue`, and `open` stay distinct.
- Engine imports live only in `internal/engine/adapter.ts`; public modules import internal adapters only.
- All CSS stays in `@layer xui.components` with no `!important`, no global element selectors, and no engine variables.
- The gate is `pnpm install`, `pnpm verify`, `pnpm test:browser`, and a clean `git status`; the PR opens only when all pass.
