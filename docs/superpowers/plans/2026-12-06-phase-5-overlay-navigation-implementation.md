# Phase 5 Overlay and Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the overlay and local navigation/disclosure family — `Tooltip`, `DropdownMenu`, `ContextMenu`, `AlertDialog`, `Drawer`, `Tabs`, `Accordion`, `Collapsible` — on top of the Phase 2 engine adapter and the Phase 3/4 component contracts. Every interaction algorithm (focus trap/restore, outside press, Escape ordering, nested layers, scroll lock, roving focus, typeahead, menu keyboard, collision positioning) stays engine-owned. Every component ships its public contract under XUI's own prop names, a server-safe compound namespace, structural classes, data attributes, component-local CSS variables, browser interaction proof, and the visual acceptance evidence required by the phase gate.

**Architecture:** Each component owns one folder under `packages/react/src/<component>/`. The parts live in a `'use client'` module and are exported individually; the namespace object (`Tabs`, `DropdownMenu`, …) is assembled in a server-safe `index.ts` (M1). Floating overlays (`Tooltip`, `DropdownMenu`, `ContextMenu`) and modal surfaces (`AlertDialog`, `Drawer`) wrap Radix's **high-level** primitives through per-component adapters; `Tabs`, `Accordion`, and `Collapsible` wrap the engine's roving-focus/disclosure primitives. Only `internal/engine/adapter.ts` imports an engine package (PRIM-001). Phase 5 does not build or extend a low-level overlay primitive layer (PRIM-002). Public props use XUI names only; engine prop names are mapped inside the adapters (ARCH-010, B1). Tabs identity and inactive-panel behavior are frozen by `NAV-001`.

**Tech Stack:** React 19.1, TypeScript 5.9 (`NodeNext`, strict, `exactOptionalPropertyTypes`), pnpm 11.25, Node >= 22.13, Vitest 3.2.4 + jsdom 31.0.1, Playwright 1.55.0, Vite 7.1.12, Next.js 15.5.25, Radix UI primitives behind the Phase 2 adapter (ADR `PRIM-001`).

New pinned engine packages (exact versions, direct dependencies of `@xui/react`, imported only by `internal/engine/adapter.ts`):

```text
@radix-ui/react-tooltip        1.4.2
@radix-ui/react-dropdown-menu  2.2.2
@radix-ui/react-context-menu   2.4.2
@radix-ui/react-alert-dialog   1.2.2
@radix-ui/react-tabs           1.2.2
@radix-ui/react-accordion      1.3.2
@radix-ui/react-collapsible    1.2.2
```

Before pinning, confirm each package installs with React 19.1 without peer warnings (`pnpm install`); if a version needs a newer peer range than the existing Radix set, pin the newest release that satisfies React 19 and record the installed version in the commit message.

**Spec:** `docs/architecture.md` §§2, 4.4, 8.2–8.5, 9, 11–14, 19–21, 34, 42, 52–58, 62 Phase 5; scope `docs/superpowers/plans/2026-09-16-phase-5-overlay-and-navigation.md`; phase index `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`; ADRs `PRIM-001`, `PRIM-002` (overlay base decision, landed with the Phase 4 work), `DS-001`, `NAV-001`.

## Global Constraints

Copied from `docs/architecture.md` and the Phase 5 scope. Every task implicitly includes this section.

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
- ARCH-020: After Architecture Freeze, implementation evidence takes priority over speculative architecture expansion.
- Implement exactly these eight public components: `Tooltip`, `DropdownMenu`, `ContextMenu`, `AlertDialog`, `Drawer`, `Tabs`, `Accordion`, `Collapsible`. Do not add `HoverCard`, `NavigationMenu`, `Menubar`, `Tour`, `Coachmark`, `Breadcrumb`, `Pagination`, `Toast`, or `WorkspaceTabs`.
- Start only after Phase 4 is merged to `main` (the Phase 4 branch contains PRIM-002). Branch from the latest `main`; do not layer Phase 5 on a pre-PRIM-002 branch.
- Do not implement or export any Workspace API (`Workspace`, `WorkspaceTabs`, `DockManager`, `FloatingWindow`, `Popout`).
- Public props are XUI's own names. Do not expose `side`, `sideOffset`, `align`, `alignOffset`, `avoidCollisions`, `collisionPadding`, `delayDuration`, `skipDelayDuration`, `disableHoverableContent`, `textValue`, `onSelect`, `loop`, `type`, `collapsible`, `modal`, `forceMount`, `asChild`, `dir`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onOpenAutoFocus`, or `onCloseAutoFocus`. Map them inside the adapter (B1).
- Do not build or extend the low-level overlay primitive layer (`position.tsx`, `dismiss.tsx`, `focus.tsx`, `layer.tsx`, `presence.tsx`, `scroll-lock.tsx`). PRIM-002 makes the high-level Radix primitives the production base; per-component adapters are allowed, a new generic primitive layer is not.
- Do not leak engine packages, types, props, CSS variables, data attributes, instances, middleware, or render APIs into public `.d.ts` or documented CSS. Menu `render` composition is XUI's own API.
- Compound namespaces are assembled in a server-safe `index.ts`; every part is a `'use client'` module and is also exported individually (M1). The root barrel stays server-safe.
- The only composition API is `render={<Element />}`. Do not export `as`, `asChild`, or `component`.
- Tooltip content is non-interactive. Do not add an `interactive` prop, a close button, or a form-control pattern to Tooltip. Popover and menu are the interactive surfaces.
- AlertDialog must not dismiss on outside pointer-down and must not render a default top-right close affordance. Escape closes it as an explicit cancel. Action visual intent comes from a composed `Button`.
- Drawer is an edge-attached **modal**. It is not a Sidebar, DockPanel, persistent Inspector, or resizable region.
- Tabs identity is a caller-supplied string (`NAV-001`). Do not accept or emit numeric indices. Tabs are not routing.
- No `window` / `document` / `localStorage` / `ResizeObserver` at module top level. Interactive leaves carry `'use client'` themselves.
- No `!important`, high-specificity selector chains, global resets, or global element styling in XUI CSS. All component rules live in `@layer xui.components`.
- Do not touch `docs/architecture.md`. New decisions are recorded in `NAV-001`; engine packages are covered by `PRIM-001` / `PRIM-002` plus the pinned versions above.
- Visual acceptance is part of the phase gate. A component without the screenshot evidence and a written visual conclusion below is not done, even when its behavior tests pass.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a check.

## Public Prop Naming Rule (B1)

The Phase 1–3 baseline review found engine-named props crossing the public boundary. ARCH-010 and B1 forbid copying an engine prop name into a public type, even when the value is forwarded unchanged. Each task below lists the public props one by one and the engine props that must not leak.

XUI names and their internal engine mappings:

| Concern | XUI public name | Engine name (internal only) |
| --- | --- | --- |
| Floating placement | `placement: 'top' \| 'right' \| 'bottom' \| 'left'` | `side` |
| Floating alignment | `alignment: 'start' \| 'center' \| 'end'` | `align` |
| Distance from anchor | `offset: number` | `sideOffset` |
| Cross-axis offset | `alignmentOffset: number` | `alignOffset` |
| Collision avoidance | `keepInView: boolean` | `avoidCollisions` |
| Viewport padding | `viewportPadding: number \| Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>` | `collisionPadding` |
| Open delay | `delay: number` | `delayDuration` |
| Skip delay | `skipDelay: number` | `skipDelayDuration` |
| Hoverable tooltip content | `hoverableContent: boolean` | `!disableHoverableContent` |
| Dismiss notification | `onDismiss: (reason: 'escape' \| 'outside-press') => void` | composed `onEscapeKeyDown` / `onPointerDownOutside` |
| Typeahead text | `typeaheadText: string` | `textValue` |
| Item activation | `onActivate: () => void` + `closeOnSelect: boolean` | `onSelect` + `preventDefault()` |
| Menu focus wrapping | `wrapFocus: boolean` | `loop` |
| Accordion selection shape | `selectionMode: 'single' \| 'multiple'` | `type` |
| Accordion collapse allowance | `allowCollapse: boolean` | `collapsible` |
| Resizable initial layout (Phase 6) | `initialLayout` | `defaultLayout` |
| Resizable initial size (Phase 6) | `initialSize` | `defaultSize` |
| Resizable bounds (Phase 6) | `minimum`, `maximum` | `minSize`, `maxSize` |
| Resizable collapsed size (Phase 6) | `collapsed` | `collapsedSize` |

`open`, `defaultOpen`, `onOpenChange`, `value`, `defaultValue`, `onValueChange`, `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, `orientation`, and `activationMode` are XUI's own §13/§11 vocabulary. They are not considered leakage even when the engine happens to share a name. Everything else from the engine is adapted internally and never appears in a public type.

## Compound Packaging Contract (M1)

For every compound component:

```text
packages/react/src/<component>/
├─ <component>.tsx   # 'use client'; exports every part (Button, Root, ...) and its props type
└─ index.ts          # no directive; imports the parts, assembles the namespace object,
                     # and re-exports the parts and types
```

Example (`tabs/index.ts`):

```ts
export {
  TabsRoot,
  TabsList,
  TabsTrigger,
  TabsContent,
  type TabsRootProps,
  type TabsListProps,
  type TabsTriggerProps,
  type TabsContentProps,
} from './tabs.js'

import { TabsRoot, TabsList, TabsTrigger, TabsContent } from './tabs.js'

export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
}
```

Rules:

- The namespace object is created in the server-safe `index.ts`, never in the `'use client'` part module.
- Every part is exported individually so a Server Component can import one part without touching the namespace.
- The root `src/index.ts` re-exports from the server-safe index (it stays a server-safe barrel).
- `next-rsc` must render at least one compound part from a Server Component page and assert the part's markup is present in the server HTML (Task 9).

## Overlay Base Boundary (PRIM-002)

PRIM-002 (landed by the Phase 4 work) makes Radix's high-level `Dialog` / `Popover` / menu-family primitives the production base and deletes the unused low-level overlay primitives (position, dismiss, focus, layer, presence, scroll lock). Phase 5 follows that boundary:

- Each new component gets a thin adapter over its high-level Radix primitive: `Tooltip`, `DropdownMenu`, `ContextMenu`, `AlertDialog`, `Dialog` (Drawer), `Tabs`, `Accordion`, `Collapsible`.
- Do not import `internal/overlay/{position,dismiss,focus,layer,presence,scroll-lock}.tsx`. If PRIM-002 has already deleted them, do not restore them.
- Do not add new generic primitives (`overlay/floating-base.tsx`, `overlay/dismiss-base.tsx`, …). Per-component adapters are the only new internal layer.
- Do not expose engine positioning or dismissal parameters. Use the XUI names in the table above and the `onDismiss(reason)` callback.
- If PRIM-002 has not landed when Task 1 starts, rebase the phase branch onto it instead of rebuilding the deleted modules.

## Public Contract Decisions

| Component | Public parts | Structural classes | Stable state attributes | Component-local variables | Client |
| --- | --- | --- | --- | --- | --- |
| `Tooltip` | `Provider`, `Root`, `Trigger`, `Content` | `.xui-tooltip-trigger`, `.xui-tooltip-content` | `data-state="open\|closed"` (normalized from engine values), `data-side`, `data-align` | `--tooltip-bg`, `--tooltip-fg`, `--tooltip-border` | yes |
| `DropdownMenu` | `Root`, `Trigger`, `Content`, `Group`, `Label`, `Item`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Separator`, `Sub`, `SubTrigger`, `SubContent` | `.xui-menu-trigger`, `.xui-menu-content`, `.xui-menu-group`, `.xui-menu-label`, `.xui-menu-item`, `.xui-menu-checkbox-item`, `.xui-menu-radio-item`, `.xui-menu-separator`, `.xui-menu-sub-trigger`, `.xui-menu-sub-content`, `.xui-menu-item-indicator` | `data-state`, `data-highlighted`, `data-disabled`, `data-side`, `data-align`; checkbox/radio items use `data-state="checked\|unchecked"` | `--menu-bg`, `--menu-border`, `--menu-item-highlight-bg` | yes |
| `ContextMenu` | `Root`, `Trigger`, `Content`, `Group`, `Label`, `Item`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Separator`, `Sub`, `SubTrigger`, `SubContent` | same menu classes; context trigger uses `.xui-context-menu-trigger` | same as DropdownMenu | same menu variables | yes |
| `AlertDialog` | `Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`, `Description`, `Action`, `Cancel` | `.xui-alert-dialog-overlay`, `-content`, `-header`, `-body`, `-footer`, `-title`, `-description`, `-action`, `-cancel` | `data-state="open\|closed"` | `--alert-dialog-bg`, `--alert-dialog-border` | yes |
| `Drawer` | `Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`, `Description`, `Close` | `.xui-drawer-overlay`, `-content`, `-header`, `-body`, `-footer`, `-title`, `-description`, `-close` | `data-state`, `data-side="top\|right\|bottom\|left"` | `--drawer-bg`, `--drawer-border` | yes |
| `Tabs` | `Root`, `List`, `Trigger`, `Content` | `.xui-tabs`, `.xui-tabs-list`, `.xui-tabs-trigger`, `.xui-tabs-content` | `data-state="active\|inactive"`, `data-orientation`, `data-disabled` | `--tabs-list-bg`, `--tabs-trigger-fg`, `--tabs-trigger-active-bg` | yes |
| `Accordion` | `Root`, `Item`, `Header`, `Trigger`, `Indicator`, `Content` | `.xui-accordion`, `-item`, `-header`, `-trigger`, `-indicator`, `-content` | `data-state="open\|closed"`, `data-disabled`, `data-orientation` | `--accordion-bg`, `--accordion-trigger-hover-bg` | yes |
| `Collapsible` | `Root`, `Trigger`, `Indicator`, `Content` | `.xui-collapsible`, `-trigger`, `-indicator`, `-content` | `data-state="open\|closed"`, `data-disabled` | `--collapsible-trigger-hover-bg` | yes |

Component-local variables map from semantic tokens only. They are documented customization hooks; no global registry is added.

| Component | Local variable | Semantic token |
| --- | --- | --- |
| Tooltip | `--tooltip-bg` / `--tooltip-fg` / `--tooltip-border` | `--xui-foreground` / `--xui-background` / `--xui-border-strong` |
| Menu | `--menu-bg` / `--menu-border` / `--menu-item-highlight-bg` | `--xui-surface-raised` / `--xui-border` / `--xui-muted` |
| AlertDialog | `--alert-dialog-bg` / `--alert-dialog-border` | `--xui-surface-raised` / `--xui-border` |
| Drawer | `--drawer-bg` / `--drawer-border` | `--xui-surface` / `--xui-border` |
| Tabs | `--tabs-list-bg` / `--tabs-trigger-fg` / `--tabs-trigger-active-bg` | `--xui-surface-sunken` / `--xui-muted-foreground` / `--xui-surface-raised` |
| Accordion | `--accordion-bg` / `--accordion-trigger-hover-bg` | `--xui-surface` / `--xui-muted` |
| Collapsible | `--collapsible-trigger-hover-bg` | `--xui-muted` |

`data-side` and `data-align` are documented §8.3 state attributes, so the engine's values pass through unchanged. Only `data-state` is normalized: the engine's tooltip values (`delayed-open` / `instant-open`) are not XUI's two-value vocabulary.

Root `packages/react/src/index.ts` stays a server-safe re-export barrel. Every part module declares `'use client'` itself; consumers never add it to repair packaging.

## Engine Additions

Extend `packages/react/src/internal/engine/adapter.ts` only:

```ts
export * as EngineTooltip from '@radix-ui/react-tooltip'
export * as EngineDropdownMenu from '@radix-ui/react-dropdown-menu'
export * as EngineContextMenu from '@radix-ui/react-context-menu'
export * as EngineAlertDialog from '@radix-ui/react-alert-dialog'
export * as EngineTabs from '@radix-ui/react-tabs'
export * as EngineAccordion from '@radix-ui/react-accordion'
export * as EngineCollapsible from '@radix-ui/react-collapsible'
```

New per-component adapters (no generic primitive layer):

```text
internal/overlay/tooltip.tsx        Tooltip provider/root/trigger/portal/content; XUI prop mapping; data-state/placement/alignment normalization
internal/overlay/dropdown-menu.tsx  dropdown menu parts; XUI positioning mapping; item activation mapping
internal/overlay/context-menu.tsx   context menu parts; pointer positioning; item activation mapping
internal/overlay/alert-dialog.tsx   alert dialog root/trigger/portal/backdrop/content/action/cancel; dismiss notification
internal/overlay/drawer.tsx         modal dialog parts for the edge surface; dismiss notification; side attribute
internal/overlay/tabs.tsx           tabs root/list/trigger/content
internal/overlay/disclosure.tsx     accordion and collapsible parts
```

`tests/architecture/internal-contract.test.ts` already fails if any internal file other than `engine/adapter.ts` imports `@radix-ui/*`, or if an internal overlay module uses `addEventListener`, `requestAnimationFrame`, `getBoundingClientRect`, `ResizeObserver`, `MutationObserver`, `document.activeElement`, `computePosition`, or `tabbable`. Keep new adapters free of those patterns.

## File Structure

```text
xui/
├─ packages/react/
│  ├─ package.json                                      # MODIFY: eight subpath exports + engine deps
│  ├─ README.md                                         # MODIFY: public contract, classes, states, boundaries
│  ├─ src/
│  │  ├─ index.ts                                       # MODIFY: root re-exports (server-safe)
│  │  ├─ styles.css                                     # MODIFY: component CSS
│  │  ├─ internal/
│  │  │  ├─ engine/adapter.ts                           # MODIFY: seven engine namespaces
│  │  │  └─ overlay/
│  │  │     ├─ tooltip.tsx                              # CREATE
│  │  │     ├─ dropdown-menu.tsx                        # CREATE
│  │  │     ├─ context-menu.tsx                         # CREATE
│  │  │     ├─ alert-dialog.tsx                         # CREATE
│  │  │     ├─ drawer.tsx                               # CREATE
│  │  │     ├─ tabs.tsx                                 # CREATE
│  │  │     ├─ disclosure.tsx                           # CREATE
│  │  │     └─ index.ts                                 # MODIFY: export new adapters
│  │  ├─ tooltip/{tooltip.tsx,index.ts}                 # CREATE (client parts + server-safe namespace)
│  │  ├─ dropdown-menu/{dropdown-menu.tsx,index.ts}     # CREATE
│  │  ├─ context-menu/{context-menu.tsx,index.ts}       # CREATE
│  │  ├─ alert-dialog/{alert-dialog.tsx,index.ts}       # CREATE
│  │  ├─ drawer/{drawer.tsx,index.ts}                   # CREATE
│  │  ├─ tabs/{tabs.tsx,index.ts}                       # CREATE
│  │  ├─ accordion/{accordion.tsx,index.ts}             # CREATE
│  │  └─ collapsible/{collapsible.tsx,index.ts}         # CREATE
├─ tests/
│  ├─ components/
│  │  ├─ tooltip.test.tsx                               # CREATE
│  │  ├─ menu.test.tsx                                  # CREATE: dropdown + context
│  │  ├─ alert-dialog.test.tsx                          # CREATE
│  │  ├─ drawer.test.tsx                                # CREATE
│  │  ├─ tabs.test.tsx                                  # CREATE
│  │  └─ disclosure.test.tsx                            # CREATE: accordion + collapsible
│  ├─ browser/
│  │  ├─ phase-5.spec.ts                                # CREATE: behavior + a11y + disabled/loading + SSR
│  │  ├─ next-rsc.spec.ts                               # MODIFY: server-rendered compound parts
│  │  └─ visual.spec.ts                                 # CREATE: visual evidence / baseline runner
│  ├─ architecture/
│  │  ├─ public-surface.test.ts                         # MODIFY: eight exports + subpaths
│  │  ├─ react-package.test.ts                          # MODIFY: subpath export map + engine deps
│  │  └─ phase-5-contract.test.ts                       # CREATE: classes/states/boundaries/packaging/no forbidden props
│  ├─ consumer/
│  │  ├─ public-api.tsx                                 # MODIFY: positive API + negative type tests
│  │  └─ public-props.tsx                               # CREATE: exact own-key unions + engine-prop negatives
│  └─ package-artifact/packed-install.test.ts           # MODIFY: subpath imports from tarball
├─ fixtures/
│  ├─ vite-react/src/Phase5Probe.tsx                    # CREATE: full overlay/navigation probe
│  ├─ vite-react/src/App.tsx                            # MODIFY: mount probe
│  ├─ no-tailwind/src/Phase5Probe.tsx                   # CREATE
│  ├─ no-tailwind/src/App.tsx                           # MODIFY
│  ├─ company-theme/src/Phase5Probe.tsx                 # CREATE
│  ├─ company-theme/src/App.tsx                         # MODIFY
│  ├─ next-rsc/app/Phase5Probe.tsx                      # CREATE: 'use client' demo
│  └─ next-rsc/app/page.tsx                             # MODIFY: server-render compound parts + client probe
├─ docs/
│  ├─ adr/NAV-001-tabs-and-disclosure-identity.md        # ADD (this plan)
│  └─ superpowers/plans/2026-09-16-xui-v1-phase-index.md # MODIFY: plan link
├─ playwright.config.ts                                 # MODIFY: screenshot defaults + snapshot path
├─ package.json                                         # MODIFY: visual scripts
└─ .changeset/phase-5-overlay-and-navigation.md         # CREATE
```

Implementation order is sequential. All eight slices share `package.json`, `src/index.ts`, `styles.css`, the README, the consumer typecheck, and the fixture probes, so parallel subagents would conflict on those files. Each slice is committed separately after its focused tests pass.

---

## Visual Acceptance Contract

The phase gate includes visual evidence. Behavior tests prove interaction; they do not prove that a component renders correctly in every theme and density. This contract is the same one 测试 Bot executes during acceptance.

### V0. State vocabulary used by every checklist

| State | How it is produced | Applies to |
| --- | --- | --- |
| `default` | freshly mounted, no interaction | all |
| `hover` | pointer over the trigger/row/item | interactive surfaces |
| `focus-visible` | keyboard focus (`Tab`, or `:focus-visible`) | buttons, triggers, handles |
| `active` | pointer pressed (`:active`) or `data-highlighted` for menu items | buttons, triggers, menu items |
| `disabled` | `disabled` / `data-disabled` | controls that accept `disabled` |
| `loading` | `loading` (Button only; composed inside dialogs) | composed Button |
| `invalid` | `invalid` (not used by Phase 5 components) | N/A |
| `open` / `closed` | overlay/disclosure state | Tooltip, menus, AlertDialog, Drawer, Accordion, Collapsible |
| `active` / `inactive` | selected tab | Tabs |

### V1. Theme × density matrix

Themes: `trading-dark`, `trading-light`, `company` (the `company-theme` fixture). Densities: `compact`, `default`, `comfortable`.

| Component | Theme | Density | Note |
| --- | --- | --- | --- |
| Tooltip | all three | **N/A** | Tooltip does not consume control-height; capture the 3 themes at `compact` and record density as N/A |
| DropdownMenu / ContextMenu | all three | all three | item height is `--xui-control-height-sm` |
| AlertDialog | all three | all three (chrome fixed, composed Buttons scale) | header/footer padding fixed; action/cancel buttons follow density through Button |
| Drawer | all three | all three (header min-height scales) | content width/height are CSS defaults, overridable by Tailwind |
| Tabs | all three | all three | trigger height is `--xui-control-height-sm` |
| Accordion | all three | all three | trigger min-height is `--xui-control-height-lg` |
| Collapsible | all three | all three | trigger min-height is `--xui-control-height-sm` |

Capture rules:

- **Tier A — theme × density grid:** 9 screenshots of the component's `default` state (or `closed` for overlays) on `vite-react`, one per theme/density pair. Components marked N/A in density capture 3 (one per theme) and state the N/A reason in the visual conclusion.
- **Tier B — state sweep:** every state that applies from V0 at `trading-dark` + `compact` on `vite-react`.
- **Tier C — contrast pair:** `open`/`active` (overlays/disclosure) or the primary selected state at `trading-light` + `default` and `company` + `comfortable`.
- **Fixture coverage:** additionally capture `default` + `open` (where applicable) in `no-tailwind` (trading-dark/compact), `company-theme` (company/comfortable), and `next-rsc` (trading-dark/compact). `next-rsc` proves SSR markup, hydration, and portal placement; it does not repeat the full grid.

### V2. Structural classes, data attributes, and local variables

Every checklist below states, per component, which class or `data-*` attribute produces which visible change and which local variable carries which semantic token. Rules shared by all components:

- State styling must be driven by documented `data-*` attributes, never by engine-private selectors (`[data-radix-*]`, `--radix-*`, `:has([data-*])` chains).
- Public CSS uses the documented `data-side` / `data-align` (§8.3), never an engine-private `data-radix-*` selector.
- Tailwind utilities must override XUI defaults without `!important` (the utilities layer sorts after `xui.components`).
- `no-tailwind` must render the same default appearance from precompiled CSS alone.
- Focus rings use `--xui-focus-ring` with a 2px outline and a visible offset (or inset for triggers inside a bordered list).

### V3. Screenshot contract

- **Runner:** `tests/browser/visual.spec.ts`, driven by the probe pages described in Task 9.
- **Naming:** `{component}--{theme}--{density}--{state}--{viewport}.png`, all lowercase kebab-case. Example: `dropdown-menu--trading-dark--compact--open--1280x800.png`.
- **Committed baseline location (Phase 8+):** `tests/visual/__screenshots__/<playwright-project>/<name>.png`. `playwright.config.ts` sets
  `snapshotPathTemplate: 'tests/visual/__screenshots__/{projectName}/{arg}{ext}'`.
- **Phase 5 evidence location (not committed):** every run writes the same PNGs to the Playwright output directory (`test-results/**/visual-evidence/...`). CI uploads them as the `visual-evidence` artifact; the phase PR and the Orca item attach or link the artifact for 测试 Bot.
- **Modes:** default `pnpm test:browser` captures evidence and asserts the screenshot is non-blank (no baseline required). `XUI_VISUAL_BASELINES=1 pnpm test:visual` compares against committed baselines; this mode becomes a required CI gate in Phase 8. `pnpm test:visual:update` regenerates baselines and is only run deliberately in Phase 8.
- **No pixel baselines in Phase 5:** evidence PNGs plus a written per-component conclusion are the acceptance artifact. Phase 5 does not commit or compare pixel baselines; the PR must list "no committed pixel baseline yet" as a residual risk. Phase 8 establishes and commits the baselines.
- **Determinism:** the visual spec disables animations/transitions/caret, sets `prefers-reduced-motion`, fixes the viewport to `1280x800`, waits for fonts (`document.fonts.ready`) and for overlay `data-state`, and opens/closes overlays by keyboard or a fixed pointer position — never by timing.
- **Maintenance:** a baseline change is a visual-contract change. It needs a note in the PR describing which classes/tokens/state changed, and a changeset when a documented class, data attribute, CSS variable, or behavior default changes. Baselines are never auto-updated by CI.
- **Gate rule:** Phase 5 is not accepted without (a) the evidence PNGs for every checklist row, covering the full state matrix and the 3 themes × 3 densities (or the documented N/A), (b) a written pass/fail conclusion per component in the PR, and (c) confirmation that Tier A/B/C coverage ran. Behavior tests alone do not close the phase.

---

### Task 1: `Tooltip`

**Files:**
- Create: `packages/react/src/internal/overlay/tooltip.tsx`
- Create: `packages/react/src/tooltip/tooltip.tsx` (`'use client'`, all parts)
- Create: `packages/react/src/tooltip/index.ts` (server-safe namespace + part re-exports)
- Modify: `packages/react/src/internal/engine/adapter.ts`
- Modify: `packages/react/src/internal/overlay/index.ts`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/package.json`
- Modify: `packages/react/src/styles.css`
- Create: `tests/components/tooltip.test.tsx`
- Modify: `tests/architecture/public-surface.test.ts`
- Modify: `tests/architecture/react-package.test.ts`

**Public prop keys:**

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Provider` | `delay` | `number` | `300` | `delayDuration` |
| `Provider` | `skipDelay` | `number` | `300` | `skipDelayDuration` |
| `Provider` | `hoverableContent` | `boolean` | `true` | `disableHoverableContent={!hoverableContent}` |
| `Root` | `open` / `defaultOpen` / `onOpenChange` | §13 vocabulary | — | engine root |
| `Trigger` | native button props + `render` | — | `type="button"` | engine trigger / `asChild` |
| `Content` | `placement` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'top'` | `side` |
| `Content` | `alignment` | `'start' \| 'center' \| 'end'` | `'center'` | `align` |
| `Content` | `offset` | `number` | `4` | `sideOffset` |
| `Content` | `alignmentOffset` | `number` | `0` | `alignOffset` |
| `Content` | `keepInView` | `boolean` | `true` | `avoidCollisions` |
| `Content` | `viewportPadding` | `number \| Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>` | `8` | `collisionPadding` |
| `Content` | native div props | — | — | engine content |

**Must not leak:** `delayDuration`, `skipDelayDuration`, `disableHoverableContent`, `side`, `sideOffset`, `align`, `alignOffset`, `avoidCollisions`, `collisionBoundary`, `collisionPadding`, `arrowPadding`, `sticky`, `hideWhenDetached`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`, `forceMount`, `asChild`, `dir`.

**Behavior contract:**
- `Trigger` is a native `<button type="button">` by default; `render` replaces the element and merges className, refs, handlers, and ARIA.
- `Content` auto-portals and is dismissed by pointer leave, Escape, or blur per the engine. It is not focus-trapped and must not lock scroll.
- Radix reports `data-state="delayed-open"` / `"instant-open"`; the internal adapter normalizes it to `open` / `closed`. `data-side` and `data-align` are already the documented §8.3 attributes and pass through unchanged.
- `disabled` on the trigger prevents the tooltip from opening (native disabled button emits no hover/focus).
- Content is non-interactive by contract. A development-build effect warns once per open when the content subtree contains `button`, `a[href]`, `input`, `select`, `textarea`, or a tabbable custom element.

- [ ] **Step 1: Write the failing unit test**

Create `tests/components/tooltip.test.tsx` (jsdom) asserting:
1. `Tooltip.Provider`, `Root`, `Trigger`, `Content` exist and are individually exported.
2. A closed root renders no content.
3. `defaultOpen` renders content with `role="tooltip"`, class `.xui-tooltip-content`, `data-state="open"`, `data-side="top"`, and the text.
4. `render={<a href="#help" />}` produces an anchor trigger with `.xui-tooltip-trigger` and no `type` attribute.
5. `disabled` on the trigger prevents the open interaction (dispatch focus/hover; content stays absent).
6. A focusable child inside Content triggers the development `console.error` exactly once when opened (spy on `console.error`).

Run: `pnpm test -- tests/components/tooltip.test.tsx`
Expected: FAIL (module missing).

- [ ] **Step 2: Add the engine export and internal adapter**

In `adapter.ts` add `export * as EngineTooltip from '@radix-ui/react-tooltip'`.

Create `internal/overlay/tooltip.tsx`. It accepts XUI-shaped props (`delay`, `skipDelay`, `hoverableContent`, `placement`, `alignment`, `offset`, `alignmentOffset`, `keepInView`, `viewportPadding`) and maps them to the engine names. Normalize data attributes after spreading:

```tsx
export const TooltipOverlayContent = forwardRef<HTMLDivElement, TooltipOverlayContentProps>(
  function TooltipOverlayContent({ 'data-state': engineState, ...props }, ref) {
    const state =
      engineState === undefined ? undefined : engineState === 'closed' ? 'closed' : 'open'
    return <EngineTooltip.Content {...props} ref={ref} data-state={state} />
  },
)
```

The adapter exposes a `render` prop on the trigger and performs the engine `asChild` composition inside the adapter, so no public module contains the string `asChild`. It also exposes a `TooltipOverlayPortal`.

- [ ] **Step 3: Implement the public `Tooltip`**

Create `packages/react/src/tooltip/tooltip.tsx` (`'use client'`). Export `TooltipProvider`, `TooltipRoot`, `TooltipTrigger`, `TooltipContent` individually with their props types. Use the Phase 3 `joinClassNames`, `composeRender`, and `mergeRefs` helpers.

Provider mapping:

```tsx
export function TooltipProvider({
  delay = 300,
  skipDelay = 300,
  hoverableContent = true,
  children,
}: TooltipProviderProps) {
  return (
    <TooltipOverlayProvider
      delay={delay}
      skipDelay={skipDelay}
      hoverableContent={hoverableContent}
    >
      {children}
    </TooltipOverlayProvider>
  )
}
```

Content mapping:

```tsx
<TooltipOverlayContent
  {...props}
  ref={mergeRefs(localRef, forwardedRef)}
  placement={placement}
  alignment={alignment}
  offset={offset}
  alignmentOffset={alignmentOffset}
  keepInView={keepInView}
  viewportPadding={viewportPadding}
  className={joinClassNames('xui-tooltip-content', className)}
>
```

The development warning effect is the only XUI-owned behavior in this component; it queries the content subtree and logs once.

Create `packages/react/src/tooltip/index.ts` without a directive, import the four parts, re-export them and their types, and assemble `export const Tooltip = { Provider, Root, Trigger, Content }`.

- [ ] **Step 4: Add Tooltip CSS**

Append inside `@layer xui.components`:

```css
  .xui-tooltip-content {
    --tooltip-bg: var(--xui-foreground);
    --tooltip-fg: var(--xui-background);
    --tooltip-border: var(--xui-border-strong);

    z-index: 70;
    max-width: 20rem;
    padding: var(--xui-space-1) var(--xui-space-2);
    border: 1px solid var(--tooltip-border);
    border-radius: var(--xui-radius-control);
    background-color: var(--tooltip-bg);
    color: var(--tooltip-fg);
    box-shadow: var(--xui-shadow-floating);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-sm);
    line-height: var(--xui-line-height-tight);
  }
```

No animation in Phase 5. `.xui-tooltip-trigger` has no default paint; it is a consumer button.

- [ ] **Step 5: Export the subpath and root re-export**

Add `"./tooltip"` to `packages/react/package.json`, re-export from `src/index.ts`, and update `tests/architecture/public-surface.test.ts` and `tests/architecture/react-package.test.ts` expectations.

- [ ] **Step 6: Add browser behavior tests**

Append a `tooltip` describe block to `tests/browser/phase-5.spec.ts`:

- Hovering the trigger shows `role="tooltip"`; leaving hides it.
- Keyboard focus shows it; `Escape` hides it and focus stays on the trigger.
- `data-state` is exactly `open` or `closed`; `data-side` / `data-align` are among the documented values; no `data-radix-*` attributes exist.
- `Tab` from the trigger moves to the next page control, never into tooltip content.
- No scroll lock: `document.body` overflow is unchanged while open.
- Disabled trigger: hovering/focusing does not open the tooltip.

- [ ] **Step 7: Visual acceptance checklist**

Probe: `Phase5Probe` section `tooltip`, controlled by query params.

| ID | State | Setup | Expected visual | Screenshot |
| --- | --- | --- | --- | --- |
| T-A1..A3 | closed | fresh mount | trigger renders as a normal button; no content in DOM | `tooltip--{theme}--compact--closed--1280x800.png` for all three themes (density N/A) |
| T-B1 | open | `defaultOpen` | inverted surface (`--tooltip-bg` = foreground), 1px `--tooltip-border`, 4px radius, one-line text, above the trigger | `tooltip--trading-dark--compact--open--1280x800.png` |
| T-B2 | hover trigger | pointer over trigger | no trigger paint change (trigger is consumer-owned); content appears after 300ms | evidence only |
| T-B3 | focus-visible trigger | keyboard focus | consumer button's focus ring is visible; tooltip open | evidence only |
| T-C1 | open, light | `data-xui-theme="trading-light"` | tooltip is dark-on-light inverted correctly; border visible on white | `tooltip--trading-light--compact--open--1280x800.png` |
| T-C2 | open, company | company theme | tooltip follows company foreground/background tokens | `tooltip--company--compact--open--1280x800.png` |

Class/data mapping: `.xui-tooltip-content` carries surface, border, padding, typography, shadow, and z-index; `data-state` is behavioral only; `data-side` / `data-align` position the surface. Local variables map exactly as listed in the contract table.

Fixtures: `vite-react` runs Tier A/B/C; `no-tailwind`, `company-theme`, and `next-rsc` capture closed + open at compact (next-rsc proves the portal and hydration).

Visual conclusion to record: "Tooltip is a non-interactive inverted surface; all three themes render with AA contrast (foreground/background pair from DS-001); density does not apply."

- [ ] **Step 8: Run focused tests and commit**

```bash
pnpm test -- tests/components/tooltip.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts
pnpm exec playwright test tests/browser/phase-5.spec.ts --project=vite-react -g tooltip
git add packages/react/src/tooltip packages/react/src/internal packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/tooltip.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add non-interactive Tooltip with XUI-owned props" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: `DropdownMenu`

**Files:**
- Create: `packages/react/src/internal/overlay/dropdown-menu.tsx`
- Create: `packages/react/src/dropdown-menu/dropdown-menu.tsx` (`'use client'`, all parts)
- Create: `packages/react/src/dropdown-menu/index.ts` (server-safe namespace)
- Modify: `packages/react/src/internal/engine/adapter.ts`
- Modify: `packages/react/src/internal/overlay/index.ts`
- Modify: `packages/react/src/index.ts`, `packages/react/package.json`, `packages/react/src/styles.css`
- Create: `tests/components/menu.test.tsx`
- Modify: `tests/architecture/public-surface.test.ts`, `tests/architecture/react-package.test.ts`

**Public prop keys:**

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Root` | `open` / `defaultOpen` / `onOpenChange` | §13 vocabulary | — | engine root |
| `Trigger` | native button props + `render` | — | `type="button"` | engine trigger / `asChild` |
| `Content` | `placement` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | `side` |
| `Content` | `alignment` | `'start' \| 'center' \| 'end'` | `'start'` | `align` |
| `Content` | `offset` | `number` | `4` | `sideOffset` |
| `Content` | `alignmentOffset` | `number` | `0` | `alignOffset` |
| `Content` | `keepInView` | `boolean` | `true` | `avoidCollisions` |
| `Content` | `viewportPadding` | `number \| Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>` | `8` | `collisionPadding` |
| `Content` | `onDismiss` | `(reason: 'escape' \| 'outside-press') => void` | — | composed dismiss callbacks |
| `Item` | `disabled` | `boolean` | `false` | engine item |
| `Item` | `typeaheadText` | `string` | — | `textValue` |
| `Item` | `closeOnSelect` | `boolean` | `true` | `onSelect` + `preventDefault()` |
| `Item` | `onActivate` | `() => void` | — | `onSelect` |
| `Item` | `render` | `ReactElement` | — | engine `asChild` |
| `CheckboxItem` | `checked` / `defaultChecked` / `onCheckedChange` / `disabled` / `typeaheadText` | §13 vocabulary + XUI typeahead | — | engine checkbox item |
| `RadioGroup` | `value` / `defaultValue` / `onValueChange` / `wrapFocus` | §13 vocabulary + XUI focus wrap | — | engine radio group (`loop`) |
| `RadioItem` | `value` / `disabled` / `typeaheadText` | — | — | engine radio item |
| `SubTrigger` | `disabled` / `typeaheadText` / `render` | — | — | engine sub trigger |
| `SubContent` | `placement` / `alignment` / `offset` / `alignmentOffset` / `keepInView` / `viewportPadding` | — | `right` / `start` / `0` / `0` / `true` / `8` | engine sub content |
| `Group` / `Label` / `Separator` | native element props | — | — | native wrappers |

**Must not leak:** `modal`, `textValue`, `onSelect`, `loop`, `side`, `sideOffset`, `align`, `alignOffset`, `avoidCollisions`, `collisionBoundary`, `collisionPadding`, `arrowPadding`, `sticky`, `hideWhenDetached`, `prioritizePosition`, `onCloseAutoFocus`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `forceMount`, `asChild`, `dir`.

**Behavior contract:**
- A menu is not a select: selecting an item performs an action; it does not write a form value. There is no `value` on the menu.
- Menus are modal by default (XUI decision); the `modal` prop is not exposed. Outside pointer-down and Escape close the topmost menu only.
- Keyboard, typeahead, submenu arrows, Escape ordering, and focus return are engine-owned.
- `Item`, `SubTrigger`, and `Trigger` support `render` by cloning the provided element and letting the engine's `asChild` merge its behavior props. The engine item element receives `role="menuitem"` (or `menuitemcheckbox` / `menuitemradio`), `data-highlighted`, and roving focus.
- `CheckboxItem` and `RadioItem` render a leading `.xui-menu-item-indicator` with an inline check SVG; the engine's indicator renders only when checked.
- `SubTrigger` renders a trailing chevron SVG.

- [ ] **Step 1: Write the failing unit test**

In `tests/components/menu.test.tsx` assert:
1. All public parts exist and are individually exported.
2. `defaultOpen` renders `role="menu"`, `.xui-menu-content`, items with `role="menuitem"`.
3. `Item render={<a href="#settings" />}` produces an anchor with `role="menuitem"`, the documented class, and no `type` attribute.
4. `onActivate` fires; `closeOnSelect={false}` keeps the menu open (assert via `defaultOpen` + click, or unit-level handler call).
5. `CheckboxItem` renders `menuitemcheckbox` with `aria-checked` and the indicator class; toggling updates `aria-checked`.
6. `RadioGroup`/`RadioItem` render `menuitemradio` with the selected item `data-state="checked"`; `wrapFocus` maps to the engine's loop behavior.
7. `SubTrigger` renders `aria-haspopup="menu"` and the chevron.
8. A disabled item does not call `onActivate`.

Run: `pnpm test -- tests/components/menu.test.tsx`
Expected: FAIL.

- [ ] **Step 2: Add the engine namespace and internal adapter**

Add `EngineDropdownMenu` to `adapter.ts`.

Create `internal/overlay/dropdown-menu.tsx` with thin wrappers for `Root`, `Trigger`, `Portal`, `Content`, `Group`, `Label`, `Item`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Separator`, `Sub`, `SubTrigger`, `SubContent`, `ItemIndicator`.

The adapter owns the XUI→engine mapping:

```tsx
export const DropdownMenuOverlayContent = forwardRef<HTMLDivElement, DropdownMenuOverlayContentProps>(
  function DropdownMenuOverlayContent(
    {
      placement = 'bottom',
      alignment = 'start',
      offset = 4,
      alignmentOffset = 0,
      keepInView = true,
      viewportPadding = 8,
      ...props
    },
    ref,
  ) {
    return (
      <EngineDropdownMenu.Content
        {...props}
        ref={ref}
        side={placement}
        align={alignment}
        sideOffset={offset}
        alignOffset={alignmentOffset}
        avoidCollisions={keepInView}
        collisionPadding={viewportPadding}
      />
    )
  },
)
```

Item activation mapping:

```tsx
<EngineDropdownMenu.Item
  {...props}
  disabled={disabled}
  textValue={typeaheadText}
  onSelect={(event) => {
    if (closeOnSelect === false) event.preventDefault()
    onActivate?.()
  }}
/>
```

Dismiss notification:

```tsx
onEscapeKeyDown={(event) => { onDismiss?.('escape'); props.onEscapeKeyDown?.(event) }}
onPointerDownOutside={(event) => { onDismiss?.('outside-press'); props.onPointerDownOutside?.(event) }}
```

`onDismiss` is observe-only; it does not prevent the engine from closing.

`DropdownMenuOverlayItem`, `DropdownMenuOverlayTrigger`, and `DropdownMenuOverlaySubTrigger` also accept a `render` element and perform the engine `asChild` composition inside the adapter. The public modules never mention `asChild`.

- [ ] **Step 3: Implement the public `DropdownMenu`**

Create `packages/react/src/dropdown-menu/dropdown-menu.tsx`. Every part is exported individually. `Item`:

```tsx
export const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  function DropdownMenuItem({ className, render, ...props }, ref) {
    const ownProps = { className: joinClassNames('xui-menu-item', className) }
    if (render !== undefined) {
      return (
        <DropdownMenuOverlayItem
          {...props}
          render={composeRender(render, ownProps, ref)}
        />
      )
    }
    return <DropdownMenuOverlayItem {...props} ref={ref} {...ownProps} />
  },
)
```

`CheckboxItem`:

```tsx
export const DropdownMenuCheckboxItem = forwardRef<HTMLDivElement, DropdownMenuCheckboxItemProps>(
  function DropdownMenuCheckboxItem({ className, children, ...props }, ref) {
    return (
      <DropdownMenuOverlayCheckboxItem
        {...props}
        ref={ref}
        className={joinClassNames('xui-menu-checkbox-item', className)}
      >
        <DropdownMenuOverlayItemIndicator className="xui-menu-item-indicator">
          <CheckIcon />
        </DropdownMenuOverlayItemIndicator>
        {children}
      </DropdownMenuOverlayCheckboxItem>
    )
  },
)
```

`RadioItem` uses the same shape with `.xui-menu-radio-item`. `SubTrigger` appends `<ChevronRightIcon />` after children. Both icons are local inline SVGs (`aria-hidden`, 12×12, `currentColor`) — no icon dependency.

Create `dropdown-menu/index.ts` without a directive, re-export every part and type, and assemble the namespace.

- [ ] **Step 4: Add menu CSS**

Append inside `@layer xui.components`:

```css
  .xui-menu-content,
  .xui-menu-sub-content {
    --menu-bg: var(--xui-surface-raised);
    --menu-border: var(--xui-border);
    --menu-item-highlight-bg: var(--xui-muted);

    z-index: 60;
    min-width: 10rem;
    padding: var(--xui-space-1);
    border: 1px solid var(--menu-border);
    border-radius: var(--xui-radius-overlay);
    background-color: var(--menu-bg);
    color: var(--xui-foreground);
    box-shadow: var(--xui-shadow-floating);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    outline: none;
  }

  .xui-menu-sub-content {
    z-index: 61;
  }

  .xui-menu-item,
  .xui-menu-checkbox-item,
  .xui-menu-radio-item,
  .xui-menu-sub-trigger {
    display: flex;
    align-items: center;
    gap: var(--xui-space-2);
    min-height: var(--xui-control-height-sm);
    padding-inline: var(--xui-space-2);
    border-radius: var(--xui-radius-control);
    color: var(--xui-foreground);
    cursor: default;
    outline: none;
    user-select: none;
  }

  .xui-menu-item[data-highlighted],
  .xui-menu-checkbox-item[data-highlighted],
  .xui-menu-radio-item[data-highlighted],
  .xui-menu-sub-trigger[data-highlighted],
  .xui-menu-sub-trigger[data-state='open'] {
    background-color: var(--menu-item-highlight-bg);
  }

  .xui-menu-item[data-disabled],
  .xui-menu-checkbox-item[data-disabled],
  .xui-menu-radio-item[data-disabled],
  .xui-menu-sub-trigger[data-disabled] {
    opacity: 0.55;
  }

  .xui-menu-label {
    padding: var(--xui-space-1) var(--xui-space-2);
    color: var(--xui-muted-foreground);
    font-size: var(--xui-font-size-sm);
  }

  .xui-menu-separator {
    height: 1px;
    margin: var(--xui-space-1) 0;
    background-color: var(--xui-border);
  }

  .xui-menu-item-indicator {
    display: inline-flex;
    flex: 0 0 1rem;
    align-items: center;
    justify-content: center;
  }

  .xui-menu-sub-trigger {
    justify-content: space-between;
  }

  .xui-menu-trigger[aria-expanded='true'] {
    background-color: var(--xui-muted);
  }
```

Menu items use `data-highlighted`, not `:focus-visible`, for keyboard and pointer highlight. The trigger's open state uses `aria-expanded`, not `data-state`, because the trigger is consumer-owned.

- [ ] **Step 5: Export, test, and commit**

Add `"./dropdown-menu"`, update `src/index.ts`, export types, update the architecture expectations, run:

```bash
pnpm test -- tests/components/menu.test.tsx tests/architecture/public-surface.test.ts tests/architecture/react-package.test.ts
pnpm exec playwright test tests/browser/phase-5.spec.ts --project=vite-react -g 'dropdown menu'
git add packages/react/src/dropdown-menu packages/react/src/internal packages/react/src/index.ts packages/react/src/styles.css packages/react/package.json tests/components/menu.test.tsx tests/architecture
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(react): add compound DropdownMenu with render-composed items" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

**Browser tests (add to `tests/browser/phase-5.spec.ts`):**
- Click trigger opens `role="menu"`; `aria-expanded="true"`; focus moves into the menu.
- ArrowDown/ArrowUp move highlight; typeahead selects by prefix; Home/End move to first/last; `wrapFocus={false}` stops at the edges.
- `render={<a href="#settings" />}` item activates the link (assert `location.hash` after Enter).
- Space toggles a checkbox item and updates `aria-checked`; radio selection updates `data-state` without closing the menu.
- ArrowRight opens a submenu; ArrowLeft/Escape closes only the submenu.
- Escape closes the menu and restores trigger focus; outside pointer-down closes it; `onDismiss` receives `'escape'` / `'outside-press'`.
- A disabled item is skipped by arrow navigation and never fires `onActivate`.
- A DropdownMenu opened from inside a Dialog closes first on Escape while the Dialog stays open.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| M-A1..A9 | closed | trigger as normal button; no menu DOM | `dropdown-menu--{theme}--{density}--closed--1280x800.png` (3×3) |
| M-B1 | open | raised surface, 1px border, 12px radius, 4px padding, floating shadow | `dropdown-menu--trading-dark--compact--open--1280x800.png` |
| M-B2 | highlighted | first item `data-highlighted` filled with `--menu-item-highlight-bg` | evidence |
| M-B3 | disabled item | item at 55% opacity, no highlight on hover | evidence |
| M-B4 | checkbox checked | leading check indicator, `data-state="checked"` | evidence |
| M-B5 | radio checked | leading dot/check indicator, selected `data-state="checked"` | evidence |
| M-B6 | submenu open | sub trigger filled, chevron visible, sub content offset right | evidence |
| M-C1 | open, light | light surface, border and shadow readable | `dropdown-menu--trading-light--default--open--1280x800.png` |
| M-C2 | open, company | company surface/border tokens | `dropdown-menu--company--comfortable--open--1280x800.png` |

Class/data mapping: `.xui-menu-content` → surface/border/shadow/typography; `[data-highlighted]` → highlight background; `[data-disabled]` → opacity; `data-state="checked"` → indicator presence; `data-side`/`data-align` → placement. Local variables as in the contract table.

Visual conclusion to record: "Menu surfaces are legible in all 3×3 combinations; highlight is the only interaction fill; disabled items remain readable at 55%."

---

### Task 3: `ContextMenu`

**Files:**
- Create: `packages/react/src/internal/overlay/context-menu.tsx`
- Create: `packages/react/src/context-menu/context-menu.tsx` (`'use client'`)
- Create: `packages/react/src/context-menu/index.ts` (server-safe namespace)
- Modify: the same shared files as Task 2
- Modify: `tests/components/menu.test.tsx`

**Public prop keys:** the same part set as `DropdownMenu`, with these differences:

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Root` | `open` / `defaultOpen` / `onOpenChange` | §13 vocabulary | — | engine root + `useOpenState` for `defaultOpen` |
| `Trigger` | native span props + `disabled` | — | — | engine trigger |
| `Content` | `onDismiss` | `(reason: 'escape' \| 'outside-press') => void` | — | composed dismiss callbacks |
| Items / groups | same as `DropdownMenu` | — | — | same mapping |

- `ContextMenu.Trigger` is a region (`<span>`, engine default) that opens on right-click, Shift+F10, or the platform context-menu key. It has no `render` prop; consumers style it with className/Tailwind (e.g., a table row region).
- Content positions at the pointer; `placement` / `alignment` are not exposed, because the engine chooses placement from the pointer and collision boundaries. No engine positioning props leak either.
- All item parts share the menu classes, prop names, and behavior from Task 2.

**Must not leak:** the full Task 2 list, plus any `side`/`align`/`sideOffset`/`alignOffset`/`avoidCollisions`/`collisionPadding` prop on ContextMenu Content.

- [ ] **Step 1: Extend the unit test** with a context-menu case: assert part existence, trigger element/tag, `defaultOpen` content with `role="menu"`, `Item render={<a />}` behavior, and no positioning props on Content.
- [ ] **Step 2: Add `EngineContextMenu`, create the internal adapter** with `Root` (accepting `open`/`onOpenChange`), `Trigger`, `Portal`, `Content` (dismiss mapping only), and the shared item wrappers with the same XUI→engine mapping.
- [ ] **Step 3: Implement the public compound**, reusing the Task 2 item implementations against the context engine wrappers. Keep the item code identical; do not create a generic factory.
- [ ] **Step 4: CSS** reuses the menu classes; add `.xui-context-menu-trigger { display: contents; }` only if the wrapper must not affect layout. Prefer no rule: the trigger is a normal flow element.
- [ ] **Step 5: Export, test, commit** (`feat(react): add ContextMenu on the shared menu contract`).

**Browser tests:**
- Right-click inside the trigger region opens the menu at the pointer; the menu is portaled.
- Shift+F10 opens it for keyboard users; ArrowDown highlights the first item.
- Selecting an item closes the menu; Escape closes and returns focus to the trigger region; `onDismiss` receives the reason.
- Nested inside a Dialog: Escape closes the menu first, the Dialog second.
- The trigger region does not gain a tab stop.
- Disabled trigger: right-click does not open the menu.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| C-A1..A9 | closed | region renders as surrounding content; no menu | `context-menu--{theme}--{density}--closed--1280x800.png` |
| C-B1 | open | identical menu surface to DropdownMenu, positioned at the pointer | `context-menu--trading-dark--compact--open--1280x800.png` |
| C-B2 | highlighted / disabled / checked | same visual vocabulary as the menu checklist | evidence |
| C-C1 | open, light | light menu surface | `context-menu--trading-light--default--open--1280x800.png` |
| C-C2 | open, company | company menu surface | `context-menu--company--comfortable--open--1280x800.png` |

Visual conclusion to record: "ContextMenu is the same visual object as DropdownMenu; only its invocation and placement differ."

---

### Task 4: `AlertDialog`

**Files:**
- Create: `packages/react/src/internal/overlay/alert-dialog.tsx`
- Create: `packages/react/src/alert-dialog/alert-dialog.tsx` (`'use client'`)
- Create: `packages/react/src/alert-dialog/index.ts` (server-safe namespace)
- Modify shared files
- Create: `tests/components/alert-dialog.test.tsx`

**Public prop keys:**

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Root` | `open` / `defaultOpen` / `onOpenChange` | §13 vocabulary | — | engine root |
| `Trigger` | native button props + `render` | — | `type="button"` | engine trigger / `asChild` |
| `Content` | `onDismiss` | `(reason: 'escape') => void` | — | `onEscapeKeyDown` observation |
| `Content` | native div props | — | — | engine content |
| `Action` | native button props + `render` | — | `type="button"` | engine action / `asChild` |
| `Cancel` | native button props + `render` | — | `type="button"` | engine cancel / `asChild` |
| `Header` / `Body` / `Footer` / `Title` / `Description` | native element props | — | — | native wrappers |

There is deliberately **no** `Close` part, no `modal` prop, and no focus/dismiss engine callback props.

**Must not leak:** `modal`, `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside`, `onFocusOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`, `forceMount`, `asChild`, `dir`.

**Behavior contract:**
- Content renders inside a portal with `.xui-alert-dialog-overlay` and `.xui-alert-dialog-content`.
- Outside pointer-down does not dismiss (engine prevents it). Escape closes as an explicit cancel and notifies `onDismiss('escape')`. There is no top-right close affordance in the DOM.
- Focus is trapped and restored; body scroll is locked; initial focus lands on the first tabbable control, which the documented Footer order makes `Cancel`.
- `Action` and `Cancel` are native buttons with minimal base styling; visual intent comes from a composed `Button`:

```tsx
<AlertDialog.Footer>
  <AlertDialog.Cancel render={<Button variant="ghost" />}>Cancel</AlertDialog.Cancel>
  <AlertDialog.Action render={<Button variant="danger" />}>Delete</AlertDialog.Action>
</AlertDialog.Footer>
```

- A composed `Button` in `loading` state must not close the dialog when activated (Button blocks activation); the dialog stays open.
- `Title` is required by the accessibility contract. `Description` is optional but recommended; when omitted, pass `aria-describedby={undefined}` in the fixture and document the consequence.
- Not a notification, not a red Dialog: no built-in danger tone, no auto-focus on the destructive action.

- [ ] **Step 1: Write the failing unit test** asserting parts, roles (`alertdialog`), `aria-modal`, title/description wiring, the DOM order of `Cancel` before `Action`, composed Button classes on Action/Cancel, no close button, and `onDismiss('escape')`.
- [ ] **Step 2: Add `EngineAlertDialog` and the internal adapter.** Wrap `Root`, `Trigger`, `Portal`, `Overlay`, `Content`, `Title`, `Description`, `Action`, `Cancel`. Expose `asChild` internally for Trigger/Action/Cancel. Map `onDismiss` to `onEscapeKeyDown`; do not accept engine outside/focus props.
- [ ] **Step 3: Implement the public compound** with Header/Body/Footer native divs and composed Action/Cancel.

Action implementation:

```tsx
export const AlertDialogAction = forwardRef<HTMLButtonElement, AlertDialogActionProps>(
  function AlertDialogAction({ className, type = 'button', render, ...props }, ref) {
    const ownProps = {
      ...props,
      className: joinClassNames('xui-alert-dialog-action', className),
    }
    if (render !== undefined) {
      return (
        <AlertDialogOverlayAction
          render={composeRender(render, ownProps, ref)}
        />
      )
    }
    return <AlertDialogOverlayAction {...ownProps} ref={ref} type={type} />
  },
)
```

- [ ] **Step 4: Add CSS**

```css
  .xui-alert-dialog-overlay {
    position: fixed;
    inset: 0;
    z-index: 40;
    background-color: rgb(0 0 0 / 0.5);
  }

  .xui-alert-dialog-content {
    --alert-dialog-bg: var(--xui-surface-raised);
    --alert-dialog-border: var(--xui-border);

    position: fixed;
    top: 50%;
    left: 50%;
    z-index: 50;
    display: flex;
    flex-direction: column;
    width: min(28rem, calc(100vw - 2 * var(--xui-space-4)));
    max-height: min(85vh, 32rem);
    border: 1px solid var(--alert-dialog-border);
    border-radius: var(--xui-radius-overlay);
    background-color: var(--alert-dialog-bg);
    color: var(--xui-foreground);
    box-shadow: var(--xui-shadow-modal);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    outline: none;
    transform: translate(-50%, -50%);
  }

  .xui-alert-dialog-header {
    display: grid;
    gap: var(--xui-space-1);
    padding: var(--xui-space-4);
  }

  .xui-alert-dialog-title {
    margin: 0;
    color: var(--xui-foreground);
    font-size: var(--xui-font-size-lg);
    line-height: var(--xui-line-height-tight);
  }

  .xui-alert-dialog-description {
    margin: 0;
    color: var(--xui-muted-foreground);
    font-size: var(--xui-font-size-sm);
  }

  .xui-alert-dialog-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0 var(--xui-space-4) var(--xui-space-4);
  }

  .xui-alert-dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--xui-space-2);
    padding: var(--xui-space-4);
    border-top: 1px solid var(--xui-border);
  }

  .xui-alert-dialog-action,
  .xui-alert-dialog-cancel {
    font: inherit;
    cursor: pointer;
  }
```

Action/Cancel intentionally carry no color, border, or padding; composed Button supplies them. Standalone use is an unstyled native button and is not the documented pattern.

- [ ] **Step 5: Export, test, commit** (`feat(react): add AlertDialog with explicit decision semantics`).

**Browser tests:**
- Opening locks body scroll; closing restores it.
- Pointer-down on the overlay does **not** close; `Escape` does; `onDismiss` receives `'escape'`.
- No element with `aria-label="Close"` or a top-right close button exists.
- Initial focus is inside the dialog and lands on `Cancel`; Tab cycles inside; Shift+Tab wraps.
- Composed danger Action has `.xui-button[data-variant='danger']` and is not focused initially.
- Focus returns to the trigger after Escape.
- Disabled trigger does not open the dialog.
- A `loading` composed Action does not close the dialog when clicked.
- Nested AlertDialog over a Drawer: Escape closes only the alert dialog.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| A-A1..A9 | closed | trigger as normal button; no overlay | `alert-dialog--{theme}--{density}--closed--1280x800.png` |
| A-B1 | open | centered raised surface, 50% overlay, 28rem max width, modal shadow | `alert-dialog--trading-dark--compact--open--1280x800.png` |
| A-B2 | open, danger action | Cancel ghost, Action danger; no red dialog chrome | evidence |
| A-B3 | focus-visible Cancel | focus ring on the safe action | evidence |
| A-B4 | loading action | Button shows `data-loading` / `aria-busy`; dialog remains open | evidence |
| A-C1 | open, light | light surface + overlay readable | `alert-dialog--trading-light--default--open--1280x800.png` |
| A-C2 | open, company | company surface/border/button tokens | `alert-dialog--company--comfortable--open--1280x800.png` |

Class/data mapping: `.xui-alert-dialog-content` → surface/border/shadow/width; `.xui-alert-dialog-overlay` → dimming; `data-state` → engine presence; local variables map as listed. Action color is not a component decision; it comes from `Button[data-variant]`.

Visual conclusion to record: "AlertDialog reads as a decision surface, not a red dialog: neutral chrome, danger only on the composed action, no corner close."

---

### Task 5: `Drawer`

**Files:**
- Create: `packages/react/src/internal/overlay/drawer.tsx`
- Create: `packages/react/src/drawer/drawer.tsx` (`'use client'`)
- Create: `packages/react/src/drawer/index.ts` (server-safe namespace)
- Modify shared files
- Create: `tests/components/drawer.test.tsx`

**Public prop keys:**

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Root` | `open` / `defaultOpen` / `onOpenChange` | §13 vocabulary | — | engine root |
| `Trigger` | native button props + `render` | — | `type="button"` | engine trigger / `asChild` |
| `Content` | `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'right'` | XUI attribute `data-side` |
| `Content` | `onDismiss` | `(reason: 'escape' \| 'outside-press') => void` | — | composed dismiss callbacks |
| `Content` | native div props | — | — | engine content |
| `Header` / `Body` / `Footer` / `Title` / `Description` / `Close` | native element props | — | — | native wrappers |

**Must not leak:** `modal`, `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside`, `onFocusOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`, `forceMount`, `asChild`, `dir`.

**Behavior contract:**
- Edge-attached modal task surface. Focus trap/restore, Escape, outside dismiss, scroll lock, and nested layer ordering come from the modal adapter.
- `Content` sets `data-side` and is portaled with a backdrop `.xui-drawer-overlay`.
- Content size is CSS/Tailwind-owned: default `min(24rem, 100vw)` for left/right and `min(24rem, 100vh)` for top/bottom. No `size` or `width` prop.
- `Body` is the drawer's task scroll owner when needed (`overflow-y: auto`), but it must not steal scroll from a heavy child that owns its own viewport.
- Not a dock panel: no persistence, no resizing, no layout participation. Closing removes the portal and restores focus; the page layout does not reflow.
- `onDismiss` receives `'escape'` or `'outside-press'`; it is observe-only.

- [ ] **Step 1: Write the failing unit test** asserting parts, `data-side` for each side, role `dialog` + `aria-modal`, no resize handles, Body scroll class, and `onDismiss` reasons.
- [ ] **Step 2: Build the internal adapter** from the existing high-level `modal.tsx` parts plus `data-side` and dismiss mapping; no new engine package and no low-level primitives.
- [ ] **Step 3: Implement the public compound** with Header/Body/Footer/Title/Description/Close (same shapes as Dialog).
- [ ] **Step 4: Add CSS**

```css
  .xui-drawer-overlay {
    position: fixed;
    inset: 0;
    z-index: 40;
    background-color: rgb(0 0 0 / 0.5);
  }

  .xui-drawer-content {
    --drawer-bg: var(--xui-surface);
    --drawer-border: var(--xui-border);

    position: fixed;
    z-index: 50;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--drawer-border);
    background-color: var(--drawer-bg);
    color: var(--xui-foreground);
    box-shadow: var(--xui-shadow-modal);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    outline: none;
  }

  .xui-drawer-content[data-side='right'] {
    inset-block: 0;
    inset-inline-end: 0;
    width: min(24rem, 100vw);
    border-block: 0;
    border-inline-end: 0;
  }

  .xui-drawer-content[data-side='left'] {
    inset-block: 0;
    inset-inline-start: 0;
    width: min(24rem, 100vw);
    border-block: 0;
    border-inline-start: 0;
  }

  .xui-drawer-content[data-side='bottom'] {
    inset-inline: 0;
    inset-block-end: 0;
    height: min(24rem, 100vh);
    border-inline: 0;
    border-block-end: 0;
  }

  .xui-drawer-content[data-side='top'] {
    inset-inline: 0;
    inset-block-start: 0;
    height: min(24rem, 100vh);
    border-inline: 0;
    border-block-start: 0;
  }

  .xui-drawer-header {
    display: flex;
    flex-direction: column;
    gap: var(--xui-space-1);
    min-height: var(--xui-control-height-lg);
    padding: var(--xui-space-4);
    border-bottom: 1px solid var(--xui-border);
  }

  .xui-drawer-title {
    margin: 0;
    color: var(--xui-foreground);
    font-size: var(--xui-font-size-lg);
    line-height: var(--xui-line-height-tight);
  }

  .xui-drawer-description {
    margin: 0;
    color: var(--xui-muted-foreground);
    font-size: var(--xui-font-size-sm);
  }

  .xui-drawer-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: var(--xui-space-3) var(--xui-space-4);
  }

  .xui-drawer-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--xui-space-2);
    padding: var(--xui-space-4);
    border-top: 1px solid var(--xui-border);
  }

  .xui-drawer-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--xui-control-height-md);
    padding-inline: var(--xui-space-3);
    border: 1px solid transparent;
    border-radius: var(--xui-radius-control);
    background-color: transparent;
    color: var(--xui-foreground);
    font: inherit;
    cursor: pointer;
  }

  .xui-drawer-close:hover {
    background-color: var(--xui-muted);
  }

  .xui-drawer-close:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }
```

- [ ] **Step 5: Export, test, commit** (`feat(react): add edge-attached modal Drawer`).

**Browser tests:**
- Each side opens attached to that edge with the expected `data-side`.
- Body scroll locks; Escape and outside pointer-down close; `onDismiss` receives the reason; focus returns.
- Initial focus enters the drawer; Tab cycles inside.
- Closing does not change the main content's bounding box (not a dock pane).
- Inside a Dialog: Escape closes the drawer first, the dialog second.
- Body scroll: a long Body scrolls internally; the page behind does not scroll.
- Disabled trigger does not open the drawer.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| D-A1..A9 | closed | no overlay, page unchanged | `drawer--{theme}--{density}--closed--1280x800.png` |
| D-B1 | open right | full-height right panel, 24rem, surface background, modal shadow | `drawer--trading-dark--compact--open-right--1280x800.png` |
| D-B2 | open left/top/bottom | correct edge + border side | evidence (4 sides) |
| D-B3 | open with long body | internal body scrollbar, header/footer fixed | evidence |
| D-C1 | open, light | light surface + overlay | `drawer--trading-light--default--open-right--1280x800.png` |
| D-C2 | open, company | company surface/border tokens | `drawer--company--comfortable--open-right--1280x800.png` |

Class/data mapping: `.xui-drawer-content[data-side]` → edge/geometry; `.xui-drawer-overlay` → dim; `.xui-drawer-header` min-height → density; local variables as listed.

Visual conclusion to record: "Drawer is a modal task surface attached to one edge; it never participates in layout and never exposes resize/dock affordances."

---

### Task 6: `Tabs`

**Files:**
- Create: `packages/react/src/internal/overlay/tabs.tsx`
- Create: `packages/react/src/tabs/tabs.tsx` (`'use client'`)
- Create: `packages/react/src/tabs/index.ts` (server-safe namespace)
- Modify shared files
- Create: `tests/components/tabs.test.tsx`
- ADR: `docs/adr/NAV-001-tabs-and-disclosure-identity.md` (Accepted; link it from the README)

**Public prop keys:**

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Root` | `value` / `defaultValue` / `onValueChange` | §13 vocabulary, string | — | engine root |
| `Root` | `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | engine orientation |
| `Root` | `activationMode` | `'automatic' \| 'manual'` | `'automatic'` | engine activation mode |
| `List` | `wrapFocus` | `boolean` | `true` | engine `loop` |
| `List` | native div props | — | — | engine list |
| `Trigger` | `value` | `string` (required) | — | engine trigger value |
| `Trigger` | `disabled` | `boolean` | `false` | engine trigger |
| `Content` | `value` | `string` (required) | — | engine content value |

**Must not leak:** `loop`, `forceMount`, `asChild`, `dir`, `index`, `activeIndex`, `selectedIndex`, `tabIndex` as an identity prop.

**Behavior contract (NAV-001):**
- `value` is a string; `Trigger` and `Content` require it. There is no index prop and no index in `onValueChange`.
- Neither `value` nor `defaultValue` → no tab selected, first trigger focusable.
- Arrow keys move focus; `activationMode="automatic"` selects on focus, `"manual"` requires Enter/Space. Home/End move to the first/last trigger. Vertical orientation uses ArrowUp/ArrowDown.
- `Tabs.Content` always renders (`forceMount` is internal) and the engine applies the native `hidden` attribute when inactive; `data-state="inactive"` is present. `hidden` removes the panel from the focus order and the accessibility tree, so inactive content is not focusable and is not announced. `aria-controls` / `aria-labelledby` pair correctly in both states.
- The README states the no-implicit-selection rule: no `value` and no `defaultValue` means no selected tab.
- Duplicate values within one root log one development `console.error` per duplicate, using a registration context with effect cleanup so React StrictMode does not produce false positives.
- Disabled triggers are not focusable and cannot be selected.
- No URL/history/router access.

- [ ] **Step 1: Write the failing unit test** covering: no initial selection; string `onValueChange`; inactive content present + `hidden` (not focusable, not in the accessibility tree); `aria-controls`/`aria-labelledby` pairing in both states; state preservation across switches (a controlled input keeps its value); duplicate dev error; disabled trigger; `wrapFocus` prop passes to the adapter.
- [ ] **Step 2: Add `EngineTabs` and the internal adapter** (`Root`, `List`, `Trigger`, `Content`), mapping `wrapFocus` → `loop` and always forcing content mount internally.
- [ ] **Step 3: Implement the public compound and the duplicate registry**

Registry sketch (public module):

```tsx
interface TabsRegistry {
  register: (value: string) => () => void
}

const TabsRegistryContext = createContext<TabsRegistry | null>(null)

// In TabsRoot:
const counts = useRef(new Map<string, number>())
const registry = useMemo<TabsRegistry>(() => ({
  register(value) {
    const next = (counts.current.get(value) ?? 0) + 1
    counts.current.set(value, next)
    if (next > 1 && process.env.NODE_ENV !== 'production') {
      console.error(`[xui] Tabs value "${value}" is duplicated within one Tabs.Root.`)
    }
    return () => {
      const current = (counts.current.get(value) ?? 1) - 1
      if (current <= 0) counts.current.delete(value)
      else counts.current.set(value, current)
    }
  },
}), [])

// In TabsTrigger:
useEffect(() => registry?.register(value), [registry, value])
```

Content:

```tsx
export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  function TabsContent({ className, ...props }, ref) {
    return (
      <TabsOverlayContent
        {...props}
        ref={ref}
        className={joinClassNames('xui-tabs-content', className)}
      />
    )
  },
)
```

`TabsOverlayContent` always forces the engine content to mount and maps the inactive state to `hidden`; the engine prop name never appears in the public module.

- [ ] **Step 4: Add CSS**

```css
  .xui-tabs {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }

  .xui-tabs[data-orientation='vertical'] {
    flex-direction: row;
  }

  .xui-tabs-list {
    --tabs-list-bg: var(--xui-surface-sunken);

    display: inline-flex;
    flex: 0 0 auto;
    gap: var(--xui-space-1);
    padding: var(--xui-space-1);
    border: 1px solid var(--xui-border);
    border-radius: var(--xui-radius-control);
    background-color: var(--tabs-list-bg);
  }

  .xui-tabs-list[data-orientation='vertical'] {
    flex-direction: column;
  }

  .xui-tabs-trigger {
    --tabs-trigger-fg: var(--xui-muted-foreground);
    --tabs-trigger-active-bg: var(--xui-surface-raised);

    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--xui-control-height-sm);
    padding-inline: var(--xui-space-3);
    border: 0;
    border-radius: calc(var(--xui-radius-control) - 1px);
    background-color: transparent;
    color: var(--tabs-trigger-fg);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-sm);
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
  }

  .xui-tabs-trigger:hover:not([data-disabled]) {
    color: var(--xui-foreground);
  }

  .xui-tabs-trigger[data-state='active'] {
    background-color: var(--tabs-trigger-active-bg);
    color: var(--xui-foreground);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.25);
  }

  .xui-tabs-trigger:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: -2px;
  }

  .xui-tabs-trigger[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .xui-tabs-content {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    outline: none;
  }

  .xui-tabs-content:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }
```

- [ ] **Step 5: Export, test, commit** (`feat(react): add string-identity Tabs with kept-mounted panels`).

**Browser tests:**
- ArrowRight/Left (horizontal) and ArrowUp/Down (vertical) move focus; Home/End jump.
- Automatic mode activates on focus; manual mode activates on Enter/Space.
- Inactive panel is in the DOM, `hidden`, and its input value survives a switch.
- `onValueChange` receives the string value; no URL change.
- Inactive panel is skipped by `Tab`, not focusable, and not exposed to assistive technology (`hidden`); its trigger keeps `aria-controls`, the panel keeps `aria-labelledby`; switching back preserves the panel's DOM state.
- A disabled trigger is skipped by arrow navigation and cannot be activated.
- Duplicate value warning appears once in dev (unit test handles this; browser can skip).

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| T-A1..A9 | default (first tab active) | sunken list, active trigger raised, inactive muted | `tabs--{theme}--{density}--active--1280x800.png` (3×3) |
| T-B1 | hover inactive | inactive label brightens to foreground | evidence |
| T-B2 | focus-visible trigger | inset 2px focus ring | evidence |
| T-B3 | disabled trigger | 55% opacity, no hover | evidence |
| T-B4 | vertical orientation | vertical list, active item raised | evidence |
| T-C1 | active, light | light list/surface contrast | `tabs--trading-light--default--active--1280x800.png` |
| T-C2 | active, company | company tokens | `tabs--company--comfortable--active--1280x800.png` |

Class/data mapping: `.xui-tabs-list` → list surface/border/padding; `.xui-tabs-trigger[data-state='active']` → active fill; `[data-disabled]` → opacity; `data-orientation` → flex direction; local variables as listed.

Visual conclusion to record: "Active tab is distinguishable by fill, not color alone; light theme keeps ≥3:1 border and ≥4.5:1 text contrast; density scales trigger height."

---

### Task 7: `Accordion`

**Files:**
- Create: `packages/react/src/accordion/accordion.tsx` (`'use client'`)
- Create: `packages/react/src/accordion/index.ts` (server-safe namespace)
- Reuse/extend: `packages/react/src/internal/overlay/disclosure.tsx` (created here)
- Modify shared files
- Create: `tests/components/disclosure.test.tsx`

**Public prop keys:**

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Root` | `selectionMode` | `'single' \| 'multiple'` (required) | — | engine `type` |
| `Root` (single) | `allowCollapse` | `boolean` | `false` | engine `collapsible` |
| `Root` | `value` / `defaultValue` / `onValueChange` | `string` for single, `string[]` for multiple | — | engine value props |
| `Root` | `disabled` | `boolean` | `false` | engine root |
| `Root` | `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | engine orientation |
| `Item` | `value` | `string` (required) | — | engine item value |
| `Item` | `disabled` | `boolean` | `false` | engine item |
| `Header` | native h3 props (default `<h3>`) | — | — | engine header |
| `Trigger` | native button props + `render` | — | `type="button"` | engine trigger / `asChild` |
| `Indicator` | native span props | — | — | native span |
| `Content` | native div props | — | — | engine content |

**Must not leak:** `type`, `collapsible`, `forceMount`, `asChild`, `dir`.

**Behavior contract:**
- `selectionMode` is required; `allowCollapse` exists only on `single`.
- String item identity (`NAV-001`); duplicate values warn in development the same way Tabs does.
- Engine owns Enter/Space toggle, ArrowUp/Down between headers, Home/End, and `aria-expanded` / `aria-controls`.
- Closed content unmounts.
- Disabled root/item ignores keyboard and pointer activation.
- `Indicator` is an optional inline SVG chevron rotated by `data-state`.

- [ ] **Step 1: Extend `tests/components/disclosure.test.tsx`** with Accordion: single closes the previous item; multiple keeps both; `allowCollapse` closes the only open item; `onValueChange` shapes; duplicate dev error; disabled item; header/trigger/content roles.
- [ ] **Step 2: Add `EngineAccordion` and the internal adapter** with Root/Item/Header/Trigger/Content. The adapter maps `selectionMode` → `type` and `allowCollapse` → `collapsible`; the public module never sees those names.
- [ ] **Step 3: Implement the public compound**, route `selectionMode` to the appropriate value props, and add the duplicate registry.
- [ ] **Step 4: Add CSS**

```css
  .xui-accordion {
    --accordion-bg: var(--xui-surface);
    --accordion-trigger-hover-bg: var(--xui-muted);

    display: flex;
    flex-direction: column;
    border: 1px solid var(--xui-border);
    border-radius: var(--xui-radius-surface);
    background-color: var(--accordion-bg);
  }

  .xui-accordion-item {
    border-top: 1px solid var(--xui-border);
  }

  .xui-accordion-item:first-child {
    border-top: 0;
  }

  .xui-accordion-header {
    margin: 0;
  }

  .xui-accordion-trigger {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: var(--xui-space-2);
    min-height: var(--xui-control-height-lg);
    padding: 0 var(--xui-space-3);
    border: 0;
    background-color: transparent;
    color: var(--xui-foreground);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    font-weight: 500;
    text-align: start;
    cursor: pointer;
  }

  .xui-accordion-trigger:hover:not([data-disabled]) {
    background-color: var(--accordion-trigger-hover-bg);
  }

  .xui-accordion-trigger:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: -2px;
  }

  .xui-accordion-trigger[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .xui-accordion-indicator {
    flex: 0 0 auto;
    transition: transform var(--xui-duration-fast) var(--xui-ease-standard);
  }

  .xui-accordion-trigger[data-state='open'] .xui-accordion-indicator {
    transform: rotate(90deg);
  }

  .xui-accordion-content {
    padding: var(--xui-space-2) var(--xui-space-3) var(--xui-space-3);
    color: var(--xui-foreground);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-sm);
  }
```

- [ ] **Step 5: Export, test, commit** (`feat(react): add single/multiple Accordion disclosure`).

**Browser tests:** Enter/Space toggle; ArrowDown moves between headers; `aria-expanded` mirrors `data-state`; single/multiple semantics; content unmounts; disabled item does not open.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| A-A1..A9 | closed | bordered grouped surface, chevrons right | `accordion--{theme}--{density}--closed--1280x800.png` (3×3) |
| A-B1 | open | header hover-free, chevron rotated 90°, content padding | evidence |
| A-B2 | hover header | `--accordion-trigger-hover-bg` fill | evidence |
| A-B3 | focus-visible header | inset focus ring | evidence |
| A-B4 | disabled item | 55% opacity | evidence |
| A-C1 | open, light | light grouped surface | `accordion--trading-light--default--open--1280x800.png` |
| A-C2 | open, company | company tokens | `accordion--company--comfortable--open--1280x800.png` |

Visual conclusion to record: "Open state is signaled by chevron rotation and content presence; trigger height follows density."

---

### Task 8: `Collapsible`

**Files:**
- Reuse: `internal/overlay/disclosure.tsx`
- Create: `packages/react/src/collapsible/collapsible.tsx` (`'use client'`)
- Create: `packages/react/src/collapsible/index.ts` (server-safe namespace)
- Modify shared files
- Extend: `tests/components/disclosure.test.tsx`

**Public prop keys:**

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Root` | `open` / `defaultOpen` / `onOpenChange` | §13 vocabulary | — | engine root |
| `Root` | `disabled` | `boolean` | `false` | engine root |
| `Trigger` | native button props + `render` | — | `type="button"` | engine trigger / `asChild` |
| `Indicator` | native span props | — | — | native span |
| `Content` | `keepMounted` | `boolean` | `false` | engine `forceMount` |
| `Content` | native div props | — | — | engine content |

**Must not leak:** `forceMount`, `asChild`, `dir`.

**Behavior contract:** engine owns Enter/Space, `aria-expanded`, `aria-controls`; content unmounts unless `keepMounted`, in which case it renders with `hidden` and `data-state="closed"`. Disabled root ignores activation. No height animation in Phase 5.

- [ ] **Step 1: Extend the unit test** for open/close, `keepMounted` (present + hidden), disabled, and trigger class.
- [ ] **Step 2: Add `EngineCollapsible` and extend the internal adapter.**
- [ ] **Step 3: Implement the public compound** with `keepMounted` passed to the internal adapter, which maps it to the engine's `forceMount` internally; add an optional indicator.
- [ ] **Step 4: Add CSS**

```css
  .xui-collapsible {
    --collapsible-trigger-hover-bg: var(--xui-muted);
  }

  .xui-collapsible-trigger {
    display: inline-flex;
    align-items: center;
    gap: var(--xui-space-1);
    min-height: var(--xui-control-height-sm);
    padding-inline: var(--xui-space-2);
    border: 0;
    border-radius: var(--xui-radius-control);
    background-color: transparent;
    color: var(--xui-foreground);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
    cursor: pointer;
  }

  .xui-collapsible-trigger:hover:not([data-disabled]) {
    background-color: var(--collapsible-trigger-hover-bg);
  }

  .xui-collapsible-trigger:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }

  .xui-collapsible-trigger[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .xui-collapsible-indicator {
    flex: 0 0 auto;
    transition: transform var(--xui-duration-fast) var(--xui-ease-standard);
  }

  .xui-collapsible-trigger[data-state='open'] .xui-collapsible-indicator {
    transform: rotate(90deg);
  }

  .xui-collapsible-content {
    padding: var(--xui-space-1) var(--xui-space-2);
    color: var(--xui-foreground);
    font-size: var(--xui-font-size-sm);
  }
```

- [ ] **Step 5: Export, test, commit** (`feat(react): add independent Collapsible disclosure`).

**Browser tests:** toggles via Enter/Space and pointer; `keepMounted` content is present but hidden when closed; no scroll or focus trap; disabled root does not toggle.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| C-A1..A9 | closed | trigger only, muted chevron | `collapsible--{theme}--{density}--closed--1280x800.png` (3×3) |
| C-B1 | open | chevron rotated, content visible | evidence |
| C-B2 | hover | hover fill | evidence |
| C-B3 | focus-visible / disabled | focus ring / 55% opacity | evidence |
| C-C1 | open, light | light trigger/content | `collapsible--trading-light--default--open--1280x800.png` |
| C-C2 | open, company | company tokens | `collapsible--company--comfortable--open--1280x800.png` |

Visual conclusion to record: "Collapsible is a bare disclosure primitive: no border or surface of its own; consumers compose it inside Panel or Accordion-style chrome."

---

### Task 9: Fixtures, SSR proof, browser proof, and visual probe

**Files:**
- Create the four `Phase5Probe.tsx` files and mount them.
- Modify `fixtures/next-rsc/app/page.tsx` and `tests/browser/next-rsc.spec.ts` for the M1 SSR assertion.
- Create `tests/browser/visual.spec.ts`.
- Modify `playwright.config.ts` and root `package.json`.
- Modify `.github/workflows/ci.yml` to upload visual evidence.

**Probe contract:**
- `Phase5Probe` reads `?component=<tooltip|dropdown-menu|context-menu|alert-dialog|drawer|tabs|accordion|collapsible>&theme=<trading-dark|trading-light|company>&density=<compact|default|comfortable>&state=<...>`.
- It sets `data-xui-theme` / `data-xui-density` on its scope wrapper (the `company` theme only inside the company fixture).
- Each section uses stable `data-testid`s: `p5-tooltip-trigger`, `p5-menu-trigger`, `p5-context-region`, `p5-alert-trigger`, `p5-drawer-trigger`, `p5-tabs`, `p5-accordion`, `p5-collapsible`.
- The probe includes a state-preservation input inside the first tab panel, a scrollable Drawer body, and nested cases (menu inside dialog, dialog inside drawer).
- No Tailwind is required for the probe to render; Tailwind classes are additive in `vite-react` to prove override.

**SSR / M1 proof (next-rsc):**
- `app/page.tsx` stays a Server Component (no `'use client'`). It imports `{ Tabs }` (or `{ TabsRoot }`) from `@xui/react` and renders at least one compound part server-side, e.g.:

```tsx
<Tabs.Root defaultValue="overview">
  <Tabs.List>
    <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
    <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="overview">Server-rendered panel</Tabs.Content>
</Tabs.Root>
```

- `tests/browser/next-rsc.spec.ts` asserts the initial server HTML contains `.xui-tabs-trigger`, the expected labels, and the panel markup; no hydration error appears in the console; the page module has no `'use client'`.
- The test also imports one part individually in the server page (e.g. `TabsList`) to prove part-level exports work.

**Visual spec contract:**

```ts
const requireBaselines = process.env.XUI_VISUAL_BASELINES === '1'
const evidenceMode = process.env.XUI_VISUAL_EVIDENCE === '1'

async function capture(page: Page, testInfo: TestInfo, name: string) {
  const path = testInfo.outputPath('visual-evidence', name)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path, fullPage: false })
  if (requireBaselines) {
    await expect(page).toHaveScreenshot(name)
  } else {
    const buffer = await page.screenshot()
    expect(buffer.byteLength).toBeGreaterThan(1000)
  }
}
```

`playwright.config.ts` additions:

```ts
expect: {
  toHaveScreenshot: {
    animations: 'disabled',
    caret: 'hide',
    maxDiffPixelRatio: 0.001,
  },
},
snapshotPathTemplate: 'tests/visual/__screenshots__/{projectName}/{arg}{ext}',
```

Root scripts:

```json
"test:visual": "XUI_VISUAL_BASELINES=1 playwright test tests/browser/visual.spec.ts",
"test:visual:evidence": "XUI_VISUAL_EVIDENCE=1 playwright test tests/browser/visual.spec.ts",
"test:visual:update": "XUI_VISUAL_BASELINES=1 playwright test tests/browser/visual.spec.ts --update-snapshots"
```

CI: after `pnpm test:browser`, run `pnpm test:visual:evidence` and upload `test-results/**/visual-evidence/**/*.png` as artifact `visual-evidence` with `if: always()`. Do not add `test:visual` (baseline comparison) to CI in Phase 5; Phase 8 flips it on.

**Matrix table to implement in the spec:** one parameterized case per row from each component's:

- Tier A: 3 themes × 3 densities (or 3 themes when density is N/A) for the default/closed state.
- Tier B: the component state sweep at trading-dark/compact.
- Tier C: light/default and company/comfortable for the primary open/active state.
- Fixture coverage: closed + open in `no-tailwind`, `company-theme`, and `next-rsc` at the documented compact settings.

- [ ] **Step 1: Create the four probes and mount them.** Run each fixture build.
- [ ] **Step 2: Add the server-rendered compound parts to `next-rsc` and the SSR assertions.**
- [ ] **Step 3: Create `tests/browser/visual.spec.ts`** with the parameter matrix and the capture helper.
- [ ] **Step 4: Run evidence capture locally** for `vite-react` and one other project; open the PNGs and verify each checklist row.
- [ ] **Step 5: Record the visual conclusions** for all eight components in the PR body (one short paragraph each, naming the screenshots).
- [ ] **Step 6: Commit** (`test: add Phase 5 overlay/navigation probes, SSR proof, and visual evidence runner`).

---

### Task 10: Architecture contracts, public prop keys, consumer types, artifact, docs, changeset, index

**Files:**
- Create: `tests/architecture/phase-5-contract.test.ts`
- Create: `tests/consumer/public-props.tsx`
- Modify: `tests/consumer/public-api.tsx`
- Modify: `tests/package-artifact/packed-install.test.ts`
- Modify: `packages/react/README.md`
- Modify: `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`
- Create: `.changeset/phase-5-overlay-and-navigation.md`

**`phase-5-contract.test.ts` must assert:**
- Exactly the eight new subpaths exist (plus the Phase 3/4 subpaths), in sorted order.
- Every part module starts with `'use client'`; every compound `index.ts` does **not** start with `'use client'` and contains the namespace object plus named part exports (M1).
- No public module imports `@radix-ui`, `react-remove-scroll`, or `@floating-ui`, and no public module imports `internal/overlay/{position,dismiss,focus,layer,presence,scroll-lock}`.
- No public module contains `asChild`, `forceMount`, `component:`, `Workspace`, `DockManager`, `FloatingWindow`, `Popout`, `history.pushState`, or `location.href`.
- Forbidden engine prop **keys** are proven type-first by `public-props.tsx` (exact own-key unions plus `@ts-expect-error`). The source scan additionally looks for unambiguous engine identifiers as prop declarations inside exported props interfaces: `sideOffset`, `alignOffset`, `avoidCollisions`, `collisionPadding`, `delayDuration`, `skipDelayDuration`, `disableHoverableContent`, `textValue`, `onSelect`, `forceMount`, `asChild`, `defaultSize`, `minSize`, `maxSize`, `collapsedSize`, `defaultLayout`, `onLayoutChanged`, `collapsible`, `loop`, `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus`. Short names that also occur legitimately (`side` in `data-side`, `type` in `type="button"`, `dir` in direction imports, `align` in text-align) are not substring-scanned; the type-level tests are authoritative for those.
- Tabs has no `index`/`activeIndex`/`selectedIndex` prop; `TabsTrigger` requires `value`.
- Tooltip has no `interactive` prop and the README states the non-interactive boundary.
- The README states the Tabs no-implicit-selection rule, mounted-hidden inactive panels, and the Accordion/Collapsible string identity.
- Drawer's README states it is not a Sidebar/DockPanel/Inspector and has no resize/dock props.
- AlertDialog has no `Close` part in its public namespace and no documented outside-dismiss behavior.
- CSS contains the documented classes/data attributes (including `data-side` / `data-align` from §8.3) and no `--radix-`, `--floating-ui-`, `data-radix-`, or `!important`.
- All new component-local variables map to semantic tokens listed in the contract table.

**`public-props.tsx` (typecheck) must assert the exact own-key set per part and reject engine props:**

```tsx
import type { ComponentPropsWithoutRef } from 'react'
import type {
  TooltipContentProps,
  TooltipProviderProps,
  DropdownMenuItemProps,
  TabsListProps,
  AccordionRootProps,
} from '@xui/react'

type OwnKeys<T, E extends keyof JSX.IntrinsicElements> = Exclude<
  keyof T,
  keyof ComponentPropsWithoutRef<E>
>
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2)
  ? true
  : false
type Expect<T extends true> = T

type _TooltipContentKeys = Expect<
  Equal<
    OwnKeys<TooltipContentProps, 'div'>,
    'placement' | 'alignment' | 'offset' | 'alignmentOffset' | 'keepInView' | 'viewportPadding'
  >
>

const provider: TooltipProviderProps = { delay: 200, skipDelay: 200, hoverableContent: false }
const item: DropdownMenuItemProps = {
  typeaheadText: 'Settings',
  closeOnSelect: false,
  onActivate: () => {},
}

// @ts-expect-error engine positioning props must not be public
const leak1: TooltipContentProps = { side: 'top' }
// @ts-expect-error engine delay props must not be public
const leak2: TooltipProviderProps = { delayDuration: 200 }
// @ts-expect-error engine typeahead prop must not be public
const leak3: DropdownMenuItemProps = { textValue: 'Settings' }
// @ts-expect-error engine loop prop must not be public
const leak4: TabsListProps = { loop: true }
// @ts-expect-error engine accordion mode prop must not be public
const leak5: AccordionRootProps = { type: 'single' }
```

Add the equivalent exact-key assertions for every public part in the eight components (Root props, Item props, Content props, and native-wrapper parts). The typecheck must pass with `pnpm typecheck:consumer`.

**Consumer API tests (positive and negative):**

```tsx
<Tabs.Root defaultValue="positions" onValueChange={(value: string) => value} />
<Tabs.Trigger value="positions">Positions</Tabs.Trigger>
<DropdownMenu.Item render={<a href="#settings" />} typeaheadText="Settings">
  Settings
</DropdownMenu.Item>
<AlertDialog.Action render={<Button variant="danger" />}>Delete</AlertDialog.Action>
```

Negative (`@ts-expect-error`): `<Tabs.Root defaultValue={0} />`, `<Tabs.Trigger value={0} />`, `<TooltipContent interactive />`, `<Drawer docked />`.

**Packed artifact:** import each new subpath from the installed tarball, assert the module loads in Node, and assert `dist/styles.css` contains the new classes. Keep engine packages non-peer.

**README:** document the eight components, their parts, classes/data attributes, local variables, keyboard contracts, boundaries (Tooltip non-interactive, menu ≠ select, AlertDialog ≠ notification, Drawer ≠ dock panel, Tabs ≠ router), the compound import forms (`import { Tabs }` and `import { TabsRoot }`), and the `render` example on a menu item.

**Phase index:** change the Phase 5 row's implementation-plan cell from `not written` to the new plan link, and add the plan to the "Next action" list.

**Changeset:**

```md
---
"@xui/react": minor
---

Add the Phase 5 overlay and navigation family: non-interactive `Tooltip`,
compound `DropdownMenu` and `ContextMenu` with render-composed items, modal
`AlertDialog` with explicit decision semantics, edge-attached modal `Drawer`,
string-identity `Tabs` with kept-mounted panels, and `Accordion` /
`Collapsible` disclosure primitives. Adds eight subpath exports, server-safe
compound namespaces, and component-local CSS variables mapped from semantic
tokens. No engine prop names, engine types, composition aliases, routing APIs,
or workspace types are exported.
```

- [ ] **Step 1: Write the contract test** and make it pass.
- [ ] **Step 2: Write the public prop-key type tests** and the consumer API tests.
- [ ] **Step 3: Update the packed artifact test** and run `pnpm pack:check`.
- [ ] **Step 4: Update README, phase index, changeset.**
- [ ] **Step 5: Run `pnpm verify`; commit** (`docs: record the Phase 5 public contract and evidence`).

---

### Task 11: Full gate and pull request

- [ ] **Step 1: Install Chromium if needed**

```bash
pnpm exec playwright install chromium
```

- [ ] **Step 2: Run the full gate from a clean state**

```bash
pnpm install
pnpm verify
pnpm test:browser
pnpm test:visual:evidence
git status --short
```

Expected: `pnpm verify` PASS; `pnpm test:browser` PASS on all four projects; the visual evidence run produces PNGs for every matrix row; `git status` shows only intended files.

- [ ] **Step 3: Re-run a failed browser project in isolation**

```bash
pnpm exec playwright test --project=vite-react
pnpm exec playwright test --project=no-tailwind
pnpm exec playwright test --project=company-theme
pnpm exec playwright test --project=next-rsc
```

Fix the root cause. Never skip or weaken a test to get green.

- [ ] **Step 4: Open the pull request**

```bash
git push -u origin xui/phase-5-overlay-and-navigation
gh pr create --base main --head xui/phase-5-overlay-and-navigation \
  --title "Phase 5: overlay and navigation (Tooltip, menus, AlertDialog, Drawer, Tabs, disclosure)" \
  --body "<DoD checklist with evidence, commands, visual conclusions, ADR link, deferred items>"
```

The PR body must include the scope's Definition-of-Done checklist (each line tied to a test/command), the public prop-key contract result, the SSR result, the visual conclusions, the "no committed pixel baseline yet" residual risk, the `NAV-001` link, the commands run with results, and the deferred list. It must end with:

```text
🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

- [ ] **Step 5: Watch checks and keep the PR green**

`gh pr checks --watch`. Fix failures locally, push, repeat. Do not merge.

---

## Definition of Done Evidence Map

| Scope DoD line | Evidence |
| --- | --- |
| Browser tests cover focus, keyboard, pointer, nested overlay, Escape, and modal scroll lock for AlertDialog and Drawer | `tests/browser/phase-5.spec.ts` alarm/drawer blocks: focus trap/restore, Tab cycle, Escape order, outside pointer-down, `document.body` overflow assertions; run `pnpm exec playwright test tests/browser/phase-5.spec.ts`. |
| Tooltip cannot host interactive controls as a supported pattern | README boundary text; `phase-5-contract.test.ts` asserts no `interactive` prop; `tooltip.test.tsx` asserts the development `console.error`; browser test asserts Tab skips content. |
| Tabs do not take a numeric index as the public identity | `tabs.test.tsx` string values and `onValueChange` payload; consumer `@ts-expect-error` for numeric `value`/`defaultValue`; `phase-5-contract.test.ts` rejects index-named props; `NAV-001`. |
| Drawer docs/tests state it is not a dock panel | README boundary text; contract test scans for the statement and for absence of resize/dock props; browser test asserts the page layout does not reflow and no handle exists. |
| No Workspace APIs exist | `public-surface.test.ts` and `phase-5-contract.test.ts` reject `Workspace`, `WorkspaceTabs`, `DockManager`, `FloatingWindow`, `Popout` in public sources and declaration closure. |
| Overlay boundaries (§19) hold | Menu ≠ Select (no `value` on menu; `menu.test.tsx`), Popover ≠ Menu (separate public modules and classes), Tooltip non-interactive, AlertDialog not a red Dialog, Drawer not a dock panel. |
| Tabs are not a router | Browser test asserts `location.href` unchanged; contract test rejects history/router APIs. |
| Public props use XUI names only (B1) | `tests/consumer/public-props.tsx` exact own-key unions and `@ts-expect-error` for every forbidden engine prop; `phase-5-contract.test.ts` source scan; declaration closure contains no engine names. |
| Compound namespaces are server-safe, parts individually exported (M1) | `phase-5-contract.test.ts` checks directives and exports; `next-rsc` server page renders a compound part and `next-rsc.spec.ts` asserts server HTML; packed artifact imports both the namespace and a part subpath. |
| Disabled and loading behavior is tested | Per-component browser tests for disabled triggers/items/roots; AlertDialog loading Action stays open; unit tests for disabled activation. |
| Every new component works in all four fixtures | `pnpm test:browser` runs `phase-5.spec.ts` and the visual probe against all four projects; `phase-5-contract.test.ts` asserts the probes exist. |
| Packed artifact ships the new subpaths | `tests/package-artifact/packed-install.test.ts` imports all eight from the tarball. |
| Visual acceptance (supplement) | `visual.spec.ts` Tier A/B/C screenshots per component, CI `visual-evidence` artifact, and written conclusions in the PR. A missing matrix row or conclusion fails acceptance. The PR lists the absence of committed pixel baselines as a residual risk; Phase 8 establishes them. |

## Deferred

- `HoverCard`, `NavigationMenu`, `Menubar`, `Tour`, `Coachmark` (§23), `Breadcrumb`, `Pagination` (Phase 7), and `Toast` (Phase 7).
- Enter/exit animations for overlays and disclosure content. Phase 5 uses presence only; Phase 8 owns motion and visual regression baselines.
- `Collapsible.Content` height animation and Accordion content animation. A future ADR may add a grid-template-rows transition; engine CSS variables must not be used for it.
- RTL-specific positioning tests beyond what the Phase 2 `DirectionProvider` already proves.
- Menu virtualization and very large menus; not a v1 Core concern.
- A controlled `layout`/persistence API for menus or tabs; `NAV-001` keeps selection application-owned.
- `Tooltip.Arrow`. The surface is arrowless in Phase 5; adding an arrow is a visual change and a new documented part.
- Low-level overlay primitives. PRIM-002 removes them; Phase 5 adds only per-component adapters over high-level primitives.

## Self-Review

- Every task writes a failing test first, implements, reruns the focused tests, captures visual evidence, and commits.
- Exactly eight public components are added; no §23, §18.4, DataGrid, or workspace surface appears.
- Every part module is `'use client'`, every compound `index.ts` is server-safe, and no public module imports an engine package or a low-level overlay primitive.
- Public props use XUI names only; the B1 forbidden list appears in no public type; the type-level own-key tests prove it.
- Tabs identity and inactive-panel behavior match `NAV-001`; AlertDialog and Drawer match §20; Tooltip stays non-interactive.
- All CSS is in `@layer xui.components`, uses documented data attributes, and contains no engine variables, `!important`, or global element selectors.
- The gate is `pnpm install`, `pnpm verify`, `pnpm test:browser`, `pnpm test:visual:evidence`, and a clean `git status`; the PR is opened only when all pass.
