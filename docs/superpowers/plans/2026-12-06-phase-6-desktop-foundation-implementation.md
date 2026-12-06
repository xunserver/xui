# Phase 6 Desktop Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `Toolbar`, `Panel`, `Resizable`, and `Table` so a dense desktop application can be composed from Tailwind layout plus XUI surfaces, splits, tabs, and a semantic table — without a docking/workspace engine. `Panel` is a visual surface, `Resizable` is a geometric region, `Table` is native table semantics, and none of them grows into a DataGrid or a workspace manager. Resizable proves that pointer movement changes geometry without rerendering the application subtree, and exposes distinct transient/commit layout callbacks.

**Architecture:** Each component owns one folder under `packages/react/src/<component>/`. Parts live in `'use client'` modules and are exported individually; namespaces (`Toolbar`, `Panel`, `Resizable`, `Table`) are assembled in server-safe `index.ts` modules (M1). `Toolbar` wraps the Radix Toolbar primitive for roving focus and composes XUI `Button` for visuals. `Panel` and `Table` are native-element surfaces. `Resizable` wraps `react-resizable-panels@4.27.1` behind `internal/engine/adapter.ts` and `internal/layout/resizable.tsx`; no engine prop, type, layout array, group ref, or size object reaches the public API (ARCH-010, B1, LAYOUT-001). Public props use XUI names only; engine names are mapped inside the adapter.

**Tech Stack:** React 19.1, TypeScript 5.9 (`NodeNext`, strict, `exactOptionalPropertyTypes`), pnpm 11.25, Node >= 22.13, Vitest 3.2.4 + jsdom 31.0.1, Playwright 1.55.0, Vite 7.1.12, Next.js 15.5.25, Radix Toolbar behind the Phase 2 adapter, `react-resizable-panels@4.27.1` behind the Phase 6 adapter.

New pinned engine packages (exact versions, direct dependencies of `@xui/react`, imported only by `internal/engine/adapter.ts`):

```text
@radix-ui/react-toolbar   1.2.2
react-resizable-panels    4.27.1
```

`react-resizable-panels` has no runtime dependencies and declares React 18/19 peer support. Confirm with `pnpm install` that no peer warning appears before pinning.

**Spec:** `docs/architecture.md` §§2, 4.4, 8.2–8.5, 9, 11–14, 24, 29–35, 42–43, 52–58, 62 Phase 6; scope `docs/superpowers/plans/2026-09-16-phase-6-desktop-foundation.md`; phase index `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`; ADRs `PRIM-001`, `DS-001`, `LAYOUT-001`, `NAV-001`.

## Global Constraints

Copied from `docs/architecture.md` and the Phase 6 scope. Every task implicitly includes this section.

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
- Implement exactly four public components: `Toolbar`, `Panel`, `Resizable`, `Table`. Do not add `DataGrid`, `Workspace`, `WorkspaceTabs`, `DockManager`, `FloatingWindow`, `Popout`, `Box`, `Stack`, `Flex`, or `Spacer`.
- Start only after Phase 5 is merged to `main`; branch from the latest `main`. Phase 6 composes Tabs in the desktop shell fixture and must not fork or pre-empt Phase 5's contract.
- Public props are XUI's own names. Resizable must not expose `defaultLayout`, `defaultSize`, `minSize`, `maxSize`, `collapsedSize`, `collapsible`, `collapsedThreshold`, `onLayoutChanged`, `panelRef`, `groupRef`, `resizePreviewMode`, `snapBehavior`, `snapSizes`, `groupResizeBehavior`, or `elementRef` (B1). Toolbar must not expose `loop`, `asChild`, or `dir`.
- Do not leak engine packages, types, layout arrays, group refs, panel size objects, CSS variables, or data attributes into public `.d.ts`, documented CSS, or public props.
- Compound namespaces are assembled in a server-safe `index.ts`; every part module is `'use client'` and every part is also exported individually (M1). The root barrel stays server-safe.
- The only composition API is `render={<Element />}`. Do not export `as`, `asChild`, or `component`.
- `Panel.Root` is a visual surface. `Resizable.Panel` is a geometric region. Do not merge them; Panel does not resize, collapse, dock, drag, own tabs, load data, or steal scroll (§30, §34).
- `Resizable` supports horizontal, vertical, and nested splits, min/max constraints, initial size, collapse, keyboard resize, and layout callbacks. It does not support docking, tab drag between groups, floating windows, detach/popout, or a workspace layout tree (§31).
- Pointer-move resize must change DOM/CSS geometry without rerendering the application subtree. Heavy children observe their own viewport with `ResizeObserver`; XUI exposes no measurement API here (§33).
- `Table` is a styled semantic HTML table. It does not own sorting, filtering, selection, virtualization, column state, or a realtime store. No "advanced Table" props (§24, ARCH-017).
- No `window` / `document` / `localStorage` / `ResizeObserver` at module top level. Interactive leaves carry `'use client'` themselves.
- No `!important`, high-specificity selector chains, global resets, or global element styling in XUI CSS. All component rules live in `@layer xui.components`.
- Do not touch `docs/architecture.md`. The resize engine decision is recorded in `LAYOUT-001`; engine packages are covered by `PRIM-001` plus the pinned versions above.
- Visual acceptance is part of the phase gate. A component without the screenshot evidence and a written visual conclusion below is not done, even when its behavior tests pass.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a check.

## Public Prop Naming Rule (B1)

The Phase 1–3 baseline review found engine-named props crossing the public boundary. ARCH-010 and B1 forbid copying an engine prop name into a public type. The following names are XUI's own; the engine names are used only inside `internal/engine/adapter.ts` and `internal/layout/resizable.tsx`.

| XUI public name | Engine name (internal only) | Where |
| --- | --- | --- |
| `initialLayout` | `Group.defaultLayout` | `Resizable.Root` |
| `initialSize` | `Panel.defaultSize` | `Resizable.Panel` |
| `minimum` | `Panel.minSize` | `Resizable.Panel` |
| `maximum` | `Panel.maxSize` | `Resizable.Panel` |
| `collapsed` | `Panel.collapsedSize` | `Resizable.Panel` |
| `allowCollapse` | `Panel.collapsible` | `Resizable.Panel` |
| `onLayoutChange` | `Group.onLayoutChange` | `Resizable.Root` (§32 name) |
| `onLayoutCommit` | `Group.onLayoutChanged` | `Resizable.Root` (§32 name) |

`orientation`, `disabled`, `id`, `aria-label`, and native element props are XUI/native vocabulary and stay public. `onLayoutChange` / `onLayoutCommit` are the §32 contract names even though the engine shares `onLayoutChange`; the engine's other callback name is never exposed.

Forbidden in public types and public modules: `defaultLayout`, `defaultSize`, `minSize`, `maxSize`, `collapsedSize`, `collapsedThreshold`, `collapsible`, `onLayoutChanged`, `panelRef`, `groupRef`, `elementRef`, `resizePreviewMode`, `snapBehavior`, `snapSizes`, `groupResizeBehavior`, `loop`, `asChild`, `dir`, `data-panel`, `data-separator`, `data-group`, `data-resizing`.

## Compound Packaging Contract (M1)

For every compound component:

```text
packages/react/src/<component>/
├─ <component>.tsx   # 'use client'; exports every part (Root, Header, ...) and its props type
└─ index.ts          # no directive; imports the parts, assembles the namespace object,
                     # and re-exports the parts and types
```

Example (`panel/index.ts`):

```ts
export { PanelRoot, PanelHeader, PanelBody, type PanelRootProps, type PanelHeaderProps, type PanelBodyProps } from './panel.js'

import { PanelRoot, PanelHeader, PanelBody } from './panel.js'

export const Panel = { Root: PanelRoot, Header: PanelHeader, Body: PanelBody }
```

Rules:

- The namespace object is created in the server-safe `index.ts`, never in the `'use client'` part module.
- Every part is exported individually so a Server Component can import one part without touching the namespace.
- The root `src/index.ts` re-exports from the server-safe index (it stays a server-safe barrel).
- Presentational parts (`Panel`, `Table`) still use a `'use client'` part module in Phase 6 so the packaging contract is uniform; a later ADR may make non-interactive parts server-safe.
- `next-rsc` must render at least one compound part from a Server Component page and assert the part's markup is present in the server HTML (Task 5).

## Public Contract Decisions

| Component | Public parts | Structural classes | Stable state attributes | Component-local variables | Client |
| --- | --- | --- | --- | --- | --- |
| `Toolbar` | `Root`, `Item`, `Link`, `Separator` | `.xui-toolbar`, `.xui-toolbar-item`, `.xui-toolbar-link`, `.xui-toolbar-separator` | `data-orientation`, `data-disabled` (from Button), `data-loading` (from Button) | `--toolbar-bg`, `--toolbar-border` | yes |
| `Panel` | `Root`, `Header`, `Body` | `.xui-panel`, `.xui-panel-header`, `.xui-panel-body` | none beyond native attributes | `--panel-bg`, `--panel-border`, `--panel-header-bg` | yes |
| `Resizable` | `Root`, `Panel`, `Handle` | `.xui-resizable-root`, `.xui-resizable-panel`, `.xui-resizable-handle` | `data-orientation` (root/handle), `data-disabled` (root/panel/handle) | `--resizable-handle-bg`, `--resizable-handle-active-bg` | yes |
| `Table` | `Root`, `Header`, `Body`, `Footer`, `Row`, `Head`, `Cell`, `Caption` | `.xui-table`, `.xui-table-header`, `.xui-table-body`, `.xui-table-footer`, `.xui-table-row`, `.xui-table-head`, `.xui-table-cell`, `.xui-table-caption` | none beyond native table attributes | `--table-header-bg`, `--table-row-hover-bg` | yes |

Component-local variables map from semantic tokens only:

| Component | Local variable | Semantic token |
| --- | --- | --- |
| Toolbar | `--toolbar-bg` / `--toolbar-border` | `--xui-surface` / `--xui-border` |
| Panel | `--panel-bg` / `--panel-border` / `--panel-header-bg` | `--xui-surface` / `--xui-border` / `--xui-surface-raised` |
| Resizable | `--resizable-handle-bg` / `--resizable-handle-active-bg` | `--xui-border` / `--xui-focus-ring` |
| Table | `--table-header-bg` / `--table-row-hover-bg` | `--xui-surface-raised` / `--xui-muted` |

`data-orientation` on Resizable is XUI's own documentation of the group/handle direction. The engine's `data-group`, `data-panel`, `data-separator`, and `data-resizing` attributes are implementation metadata and are never documented, selected in public CSS, or asserted in public contract tests.

Root `packages/react/src/index.ts` stays a server-safe re-export barrel. Every part module declares `'use client'` itself; consumers never add it to repair packaging.

## Engine Additions

Extend `packages/react/src/internal/engine/adapter.ts` only:

```ts
export * as EngineToolbar from '@radix-ui/react-toolbar'
export {
  Group as EngineResizableGroup,
  Panel as EngineResizablePanel,
  Separator as EngineResizableSeparator,
  useGroupRef as EngineResizableUseGroupRef,
} from 'react-resizable-panels'
export type {
  GroupRef as EngineResizableGroupRef,
  Layout as EngineResizableLayout,
} from 'react-resizable-panels'
```

New per-component adapters:

```text
internal/layout/toolbar.tsx       Radix Toolbar root/item/link/separator wrappers
internal/layout/resizable.tsx     engine Group/Panel/Separator wrappers, id registration,
                                  initialLayout application, layout record mapping
```

`Panel` and `Table` need no engine adapter.

`tests/architecture/internal-contract.test.ts` fails if any internal file other than `engine/adapter.ts` imports `@radix-ui/*` or `react-resizable-panels`, or if an internal module uses `addEventListener`, `requestAnimationFrame`, `getBoundingClientRect`, `ResizeObserver`, `MutationObserver`, `document.activeElement`, `computePosition`, or `tabbable`. Keep the new adapters free of those patterns.

## File Structure

```text
xui/
├─ packages/react/
│  ├─ package.json                                      # MODIFY: four subpath exports + engine deps
│  ├─ README.md                                         # MODIFY: four components, boundaries, resize contract
│  ├─ src/
│  │  ├─ index.ts                                       # MODIFY: root re-exports (server-safe)
│  │  ├─ styles.css                                     # MODIFY: component CSS
│  │  ├─ internal/
│  │  │  ├─ engine/adapter.ts                           # MODIFY: toolbar + resizable exports
│  │  │  └─ layout/
│  │  │     ├─ toolbar.tsx                              # CREATE
│  │  │     ├─ resizable.tsx                            # CREATE
│  │  │     └─ index.ts                                 # CREATE
│  │  ├─ toolbar/{toolbar.tsx,index.ts}                 # CREATE
│  │  ├─ panel/{panel.tsx,index.ts}                     # CREATE
│  │  ├─ resizable/{resizable.tsx,index.ts}             # CREATE
│  │  └─ table/{table.tsx,index.ts}                     # CREATE
├─ tests/
│  ├─ components/
│  │  ├─ toolbar.test.tsx                               # CREATE
│  │  ├─ panel.test.tsx                                 # CREATE
│  │  ├─ resizable.test.tsx                             # CREATE
│  │  └─ table.test.tsx                                 # CREATE
│  ├─ browser/
│  │  ├─ phase-6.spec.ts                                # CREATE: behavior + a11y + resize performance
│  │  ├─ next-rsc.spec.ts                               # MODIFY: server-rendered Panel/Table parts
│  │  └─ visual.spec.ts                                 # MODIFY: Phase 6 matrix rows
│  ├─ architecture/
│  │  ├─ public-surface.test.ts                         # MODIFY: four exports + subpaths
│  │  ├─ react-package.test.ts                          # MODIFY: subpath export map + engine deps
│  │  ├─ package-graph.test.ts                          # MODIFY: no virtualizer/DataGrid in @xui/react
│  │  └─ phase-6-contract.test.ts                       # CREATE: classes/states/boundaries/packaging/props
│  ├─ consumer/
│  │  ├─ public-api.tsx                                 # MODIFY: positive API + negative type tests
│  │  └─ public-props.tsx                               # MODIFY: Phase 6 own-key unions + engine negatives
│  └─ package-artifact/packed-install.test.ts           # MODIFY: subpath imports from tarball
├─ fixtures/
│  ├─ vite-react/src/Phase6Probe.tsx                    # CREATE: individual component probe
│  ├─ vite-react/src/DesktopShellProbe.tsx              # CREATE: composed desktop shell
│  ├─ vite-react/src/App.tsx                            # MODIFY: mount probes
│  ├─ no-tailwind/src/Phase6Probe.tsx                   # CREATE
│  ├─ no-tailwind/src/App.tsx                           # MODIFY
│  ├─ company-theme/src/Phase6Probe.tsx                 # CREATE
│  ├─ company-theme/src/App.tsx                         # MODIFY
│  ├─ next-rsc/app/Phase6Probe.tsx                      # CREATE: 'use client' demo
│  └─ next-rsc/app/page.tsx                             # MODIFY: server-render Panel/Table parts
├─ docs/
│  ├─ adr/LAYOUT-001-resizable-engine.md                # ADD (this PR)
│  └─ superpowers/plans/2026-09-16-xui-v1-phase-index.md # MODIFY: plan link
├─ playwright.config.ts                                 # MODIFY: Phase 6 visual rows (config from Phase 5)
├─ package.json                                         # MODIFY: visual scripts (from Phase 5)
└─ .changeset/phase-6-desktop-foundation.md             # CREATE
```

Implementation order is sequential. All four slices share `package.json`, `src/index.ts`, `styles.css`, the README, the consumer typecheck, and the fixtures, so parallel subagents would conflict on those files. Each slice is committed separately after its focused tests pass.

---

## Visual Acceptance Contract

Phase 6 reuses the Phase 5 visual contract (Tier A theme × density, Tier B state sweep, Tier C contrast pair, fixture coverage, naming, baseline location, maintenance, and the rule that no screenshots means no phase pass). The Phase 6-specific applicability:

### V0. State vocabulary

| State | How it is produced | Applies to |
| --- | --- | --- |
| `default` | freshly mounted | all |
| `hover` | pointer over a toolbar item/link, a table row, or a resize handle | Toolbar, Table, Resizable |
| `focus-visible` | keyboard focus | Toolbar items/links, resize handles |
| `active` | pointer pressed or handle dragging | Toolbar, Resizable |
| `disabled` | `disabled` / `data-disabled` | Toolbar items, Resizable root/panel/handle |
| `loading` | `loading` on a composed Button inside Toolbar | Toolbar |
| `open` / `closed` | not a Phase 6 concept | N/A |
| `invalid` | not a Phase 6 concept | N/A |

### V1. Theme × density matrix

| Component | Theme | Density | Note |
| --- | --- | --- | --- |
| Toolbar | all three | all three | item height comes from `Button` (`--xui-control-height-*`); toolbar min-height uses `--xui-control-height-lg` |
| Panel | all three | all three | header min-height uses `--xui-control-height-lg`; body padding is fixed |
| Resizable | all three | **N/A** | geometry is explicit units and the handle hit area is fixed; capture the 3 themes and record density as N/A |
| Table | all three | all three | header height uses `--xui-control-height-sm`; body cell padding is fixed |

### V2. Structural classes, data attributes, variables

Rules are the same as Phase 5: state styling from documented `data-*` only; no engine metadata selectors; `data-orientation` is the only documented orientation attribute; Tailwind utilities override without `!important`; `no-tailwind` renders identically.

### V3. Screenshot contract

Same runner, naming, locations, modes, determinism, maintenance, and gate rule as Phase 5:

- Naming `{component}--{theme}--{density}--{state}--{viewport}.png`.
- Committed baselines in `tests/visual/__screenshots__/<project>/` from Phase 8.
- Phase 6 evidence in `test-results/**/visual-evidence/` uploaded as the `visual-evidence` artifact and attached to the phase item/PR.
- **No pixel baselines in Phase 6:** evidence PNGs plus a written per-component conclusion are the acceptance artifact. Phase 6 does not commit or compare pixel baselines; the PR must list "no committed pixel baseline yet" as a residual risk. Phase 8 establishes and commits the baselines.
- The screenshots must cover the full state matrix and the 3 themes × 3 densities (or the documented N/A).
- No screenshot evidence or written conclusion means Phase 6 does not pass.

---

### Task 1: `Toolbar`

**Files:**
- Create: `packages/react/src/internal/layout/toolbar.tsx`
- Create: `packages/react/src/toolbar/toolbar.tsx` (`'use client'`)
- Create: `packages/react/src/toolbar/index.ts` (server-safe namespace)
- Modify: `packages/react/src/internal/engine/adapter.ts`, `internal/layout/index.ts`
- Modify: `packages/react/src/index.ts`, `packages/react/package.json`, `packages/react/src/styles.css`
- Create: `tests/components/toolbar.test.tsx`
- Modify: `tests/architecture/public-surface.test.ts`, `tests/architecture/react-package.test.ts`

**Public prop keys:**

| Part | Prop | Type | Default | Internal mapping |
| --- | --- | --- | --- | --- |
| `Root` | `aria-label` | `string` (required) | — | native `role="toolbar"` name |
| `Root` | `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | engine `orientation` |
| `Root` | native div props | — | — | engine root |
| `Item` | all `ButtonProps` | `variant`, `size`, `loading`, `disabled`, `render`, native button props | `variant="ghost"`, `size="sm"` | engine toolbar button + `Button` |
| `Link` | native anchor props + `render` | — | — | engine toolbar link / `asChild` |
| `Separator` | `orientation` | `'horizontal' \| 'vertical'` | derived from root | engine separator |
| `Separator` | native div props | — | — | engine separator |

**Must not leak:** `loop`, `asChild`, `dir`, `rovingFocus`.

**Behavior contract:**
- `Root` renders `role="toolbar"` and `aria-orientation`; roving focus (Arrow keys, Home/End) is engine-owned and wraps by default (XUI does not expose `loop`).
- `Item` is a XUI `Button` (`ghost`/`sm` by default) that participates in toolbar roving focus. `loading` keeps `aria-busy` and blocks activation through Button's existing guard; `disabled` removes it from the roving sequence.
- `Link` is a native anchor action inside the toolbar; use it for navigation-like actions, not for business actions.
- `Separator` defaults to the opposite orientation of the root and has `role="separator"`.
- No Buy/Sell or other business action is built in.

- [ ] **Step 1: Write the failing unit test** in `tests/components/toolbar.test.tsx`: parts exist and are individually exported; `Root` has `role="toolbar"` and the required `aria-label`; `Item` renders `.xui-button` + `.xui-toolbar-item` with `data-variant="ghost"` and `data-size="sm"` by default; `Link` renders an anchor; `Separator` gets the derived orientation; `loading` sets `aria-busy` and blocks `onClick`.
- [ ] **Step 2: Add `EngineToolbar` and the internal adapter.** Wrap `Root`, `Button`, `Link`, `Separator`. `ToolbarOverlayItem` renders `EngineToolbar.Button asChild` around the provided Button element; `ToolbarOverlayLink` does the same with `EngineToolbar.Link`.
- [ ] **Step 3: Implement the public compound**, defaulting `variant="ghost"` and `size="sm"`, and assembling the namespace in `toolbar/index.ts`.

```tsx
export const ToolbarItem = forwardRef<HTMLButtonElement, ToolbarItemProps>(
  function ToolbarItem({ className, variant = 'ghost', size = 'sm', ...props }, ref) {
    return (
      <ToolbarOverlayItem
        render={
          <Button
            ref={ref}
            variant={variant}
            size={size}
            {...props}
            className={joinClassNames('xui-toolbar-item', className)}
          />
        }
      />
    )
  },
)
```

`ToolbarOverlayItem` performs the engine `asChild` composition internally; the public module never mentions `asChild`.
- [ ] **Step 4: Add CSS**

```css
  .xui-toolbar {
    --toolbar-bg: var(--xui-surface);
    --toolbar-border: var(--xui-border);

    display: flex;
    align-items: center;
    gap: var(--xui-space-1);
    min-height: var(--xui-control-height-lg);
    padding: var(--xui-space-1);
    border: 1px solid var(--toolbar-border);
    border-radius: var(--xui-radius-surface);
    background-color: var(--toolbar-bg);
  }

  .xui-toolbar[data-orientation='vertical'] {
    flex-direction: column;
    align-items: stretch;
    min-width: var(--xui-control-height-lg);
    min-height: 0;
  }

  .xui-toolbar-item {
    flex: 0 0 auto;
  }

  .xui-toolbar-link {
    display: inline-flex;
    align-items: center;
    min-height: var(--xui-control-height-sm);
    padding-inline: var(--xui-space-2);
    border-radius: var(--xui-radius-control);
    color: var(--xui-foreground);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-sm);
    text-decoration: none;
  }

  .xui-toolbar-link:hover {
    background-color: var(--xui-muted);
  }

  .xui-toolbar-link:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }

  .xui-toolbar-separator {
    flex: 0 0 auto;
    background-color: var(--xui-border);
  }

  .xui-toolbar-separator[data-orientation='vertical'] {
    width: 1px;
    align-self: stretch;
    margin-inline: var(--xui-space-1);
  }

  .xui-toolbar-separator[data-orientation='horizontal'] {
    height: 1px;
    margin-block: var(--xui-space-1);
  }
```

- [ ] **Step 5: Export, test, commit** (`feat(react): add roving-focus Toolbar composed from Button`).

**Browser tests:**
- `role="toolbar"` with the accessible name.
- ArrowRight/Left move focus among items; Home/End jump; focus wraps; disabled item is skipped.
- `Enter`/`Space` activate the focused item.
- Loading item does not fire its action and exposes `aria-busy`.
- Vertical orientation uses ArrowUp/ArrowDown and the separator flips.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| TB-A1..A9 | default | bordered surface strip, ghost buttons, centered items | `toolbar--{theme}--{density}--default--1280x800.png` (3×3) |
| TB-B1 | hover item | Button hover fill | evidence |
| TB-B2 | focus-visible item | 2px focus ring | evidence |
| TB-B3 | active item | Button pressed fill | evidence |
| TB-B4 | disabled item | Button 55% opacity; no hover | evidence |
| TB-B5 | loading item | `data-loading`, `aria-busy`, progress cursor | evidence |
| TB-B6 | vertical | column layout, separators horizontal | evidence |
| TB-C1 | default, light | light strip + border | `toolbar--trading-light--default--default--1280x800.png` |
| TB-C2 | default, company | company surface tokens | `toolbar--company--comfortable--default--1280x800.png` |

Class/data mapping: `.xui-toolbar` → surface/border/padding; `data-orientation` → flex direction; `.xui-toolbar-item` inherits Button state visuals; `--toolbar-bg/border` map to semantic tokens.

Visual conclusion to record: "Toolbar is a neutral action strip; item visuals are Button visuals, so state coverage and density come from the Button contract."

---

### Task 2: `Panel`

**Files:**
- Create: `packages/react/src/panel/panel.tsx` (`'use client'`, no hooks)
- Create: `packages/react/src/panel/index.ts` (server-safe namespace)
- Modify shared files
- Create: `tests/components/panel.test.tsx`

**Public prop keys:**

| Part | Prop | Type | Default |
| --- | --- | --- | --- |
| `Root` | native div props | — | — |
| `Header` | native div props | — | — |
| `Body` | native div props | — | — |

No `resizable`, `collapsible`, `tabbed`, `loading`, `title`, `padding`, `width`, or `height` props.

**Must not leak:** none (no engine adapter), but do not add layout props that belong to Tailwind (ARCH-012).

**Behavior contract:**
- `Root` is a visual surface: background, border, radius, flex column, `min-width: 0`, `min-height: 0`.
- `Header` owns the header band, min-height, padding, bottom border, and a flex row for title/actions.
- `Body` owns padding and flex growth. It does **not** set `overflow` (§34): the application or a heavy child decides the scroll owner.
- Panel does not collapse, resize, dock, drag, own tabs, load data, or fetch.
- `Panel.Root` composes inside `Resizable.Panel`; the geometric region remains the Resizable element.

- [ ] **Step 1: Write the failing unit test**: parts exist and are individually exported; Root/Header/Body render the documented classes and native tags; no `overflow` inline style; no resize/collapse props in the public type.
- [ ] **Step 2: Implement the parts and the server-safe namespace.**
- [ ] **Step 3: Add CSS**

```css
  .xui-panel {
    --panel-bg: var(--xui-surface);
    --panel-border: var(--xui-border);
    --panel-header-bg: var(--xui-surface-raised);

    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    border: 1px solid var(--panel-border);
    border-radius: var(--xui-radius-surface);
    background-color: var(--panel-bg);
    color: var(--xui-foreground);
  }

  .xui-panel-header {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    gap: var(--xui-space-2);
    min-height: var(--xui-control-height-lg);
    padding-inline: var(--xui-space-3);
    border-bottom: 1px solid var(--xui-border);
    border-start-start-radius: calc(var(--xui-radius-surface) - 1px);
    border-start-end-radius: calc(var(--xui-radius-surface) - 1px);
    background-color: var(--panel-header-bg);
  }

  .xui-panel-body {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    padding: var(--xui-space-3);
  }
```

- [ ] **Step 4: Export, test, commit** (`feat(react): add Panel visual surface`).

**Browser tests:**
- `.xui-panel-body` computed `overflow` is `visible` (does not steal scroll).
- Inside a fixed-height flex column, the panel does not blow out: `min-width`/`min-height` are 0 and the body shrinks.
- A long body does not scroll unless the application or a child adds an overflow owner.
- Native `className`/`style` merge works; Tailwind utility overrides win.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| P-A1..A9 | default | bordered surface, raised header band, body padding | `panel--{theme}--{density}--default--1280x800.png` (3×3) |
| P-B1 | nested in Resizable | panel fills its geometric region without internal scroll | evidence |
| P-C1 | default, light | light surface + border | `panel--trading-light--default--default--1280x800.png` |
| P-C2 | default, company | company surface tokens | `panel--company--comfortable--default--1280x800.png` |

No hover/focus/disabled/loading/invalid states exist on Panel. Density affects header min-height; body padding is fixed. Visual conclusion: "Panel is a surface with a header band; it never owns scroll or geometry."

---

### Task 3: `Resizable`

**Files:**
- Create: `packages/react/src/internal/layout/resizable.tsx`
- Create: `packages/react/src/resizable/resizable.tsx` (`'use client'`)
- Create: `packages/react/src/resizable/index.ts` (server-safe namespace)
- Modify: `packages/react/src/internal/engine/adapter.ts`, `internal/layout/index.ts`
- Modify shared files
- Create: `tests/components/resizable.test.tsx`
- ADR: `docs/adr/LAYOUT-001-resizable-engine.md` (Accepted)

**Public prop keys:**

```ts
export type ResizableSize = `${number}%` | `${number}px` | `${number}rem`
export type ResizablePercentage = `${number}%`
export type ResizableLayout = Readonly<Record<string, ResizablePercentage>>

export interface ResizableRootProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: 'horizontal' | 'vertical'   // default 'horizontal'
  initialLayout?: ResizableLayout
  onLayoutChange?: (layout: ResizableLayout) => void
  onLayoutCommit?: (layout: ResizableLayout, detail: { isUserInteraction: boolean }) => void
  disabled?: boolean
}

export interface ResizablePanelProps extends ComponentPropsWithoutRef<'div'> {
  id: string                                // required
  initialSize?: ResizableSize
  minimum?: ResizableSize
  maximum?: ResizableSize
  allowCollapse?: boolean                    // default false
  collapsed?: ResizableSize                  // default '0%'
  disabled?: boolean
}

export interface ResizableHandleProps extends ComponentPropsWithoutRef<'div'> {
  'aria-label'?: string
  disabled?: boolean
}

export const Resizable: { Root, Panel, Handle }
```

**Must not leak:** `defaultLayout`, `defaultSize`, `minSize`, `maxSize`, `collapsedSize`, `collapsible`, `collapsedThreshold`, `onLayoutChanged`, `panelRef`, `groupRef`, `elementRef`, `resizePreviewMode`, `snapBehavior`, `snapSizes`, `groupResizeBehavior`, `data-panel`, `data-separator`, `data-group`, `data-resizing`.

**Behavior contract:**
- Sizes accept only explicit-unit strings. A development runtime check logs an error and ignores a numeric `initialSize`/`minimum`/`maximum`/`collapsed`; the type rejects numbers.
- `id` is the persistence identity. Layout callbacks return `Record<id, "NN%">`; engine arrays and `PanelSize` objects never escape.
- `onLayoutChange` fires per pointer move (transient); `onLayoutCommit` fires after pointer release, after keyboard resize settles, and for programmatic/user-interaction changes with `{ isUserInteraction }` (persistence/analytics).
- `initialLayout` values are percentages only; they are applied after panel ids are registered. `initialSize`/`minimum`/`maximum`/`collapsed` accept all explicit units.
- Pointer resize updates DOM/CSS geometry without rerendering application children. The engine uses an external store; XUI does not mirror layout into React state or context during a drag.
- `allowCollapse` enables collapse below `minimum` to `collapsed`; keyboard arrows, Home/End, and Enter follow the engine's separator behavior. `disabled` on the root/panel/handle disables pointer and keyboard resize.
- Nested splits are nested `Resizable.Root` elements. There is no workspace layout tree, serialization format, or docking.
- `Handle` renders the engine separator with `role="separator"`; an accessible name via `aria-label` is recommended and shown in the fixture.

- [ ] **Step 1: Write the failing unit test** in `tests/components/resizable.test.tsx`: parts exist and are individually exported; `id` is required by the type; layout record mapping from engine arrays; `initialLayout` application; numeric size dev error; `allowCollapse`/`collapsed` mapping; no engine prop names in the public types.

Mapping sketch:

```ts
function toLayout(ids: string[], engineLayout: number[]): ResizableLayout {
  return Object.fromEntries(ids.map((id, index) => [id, `${engineLayout[index] ?? 0}%`]))
}

function fromLayout(ids: string[], layout: ResizableLayout): number[] {
  return ids.map((id) => Number.parseFloat(layout[id] ?? '0%'))
}
```

- [ ] **Step 2: Add the engine exports and the internal adapter**

`internal/engine/adapter.ts`:

```ts
export {
  Group as EngineResizableGroup,
  Panel as EngineResizablePanel,
  Separator as EngineResizableSeparator,
} from 'react-resizable-panels'
export type {
  GroupRef as EngineResizableGroupRef,
  Layout as EngineResizableLayout,
} from 'react-resizable-panels'
```

`internal/layout/resizable.tsx` owns:

- a registry context that records panel `id`s in mount order and unregisters on unmount;
- `ResizableOverlayRoot` mapping `orientation`, `initialLayout` (after ids are known), `onLayoutChange`, `onLayoutCommit`, `disabled`, and class `.xui-resizable-root`;
- `ResizableOverlayPanel` mapping `id`, `initialSize`, `minimum`, `maximum`, `allowCollapse`, `collapsed`, `disabled`, class `.xui-resizable-panel`;
- `ResizableOverlayHandle` mapping `aria-label`, `disabled`, class `.xui-resizable-handle`, `data-orientation` derived from the parent group orientation.

Do not add `requestAnimationFrame`, `ResizeObserver`, or manual pointer listeners; the engine owns them.

- [ ] **Step 3: Implement the public compound and size validation**

```ts
function isResizableSize(value: string): value is ResizableSize {
  return /^\d+(\.\d+)?(%|px|rem)$/.test(value)
}

function assertSize(name: string, value: string | number | undefined): string | undefined {
  if (value === undefined) return undefined
  if (typeof value === 'number' || !isResizableSize(value)) {
    if (process.env.NODE_ENV !== 'production') {
      console.error(`[xui] Resizable ${name} must be an explicit size like "30%", "240px", or "20rem".`)
    }
    return undefined
  }
  return value
}
```

The public parts apply `assertSize` and forward the validated strings to the adapter. `initialLayout` is validated the same way and must be percentage-only.

- [ ] **Step 4: Add CSS**

```css
  .xui-resizable-root {
    --resizable-handle-bg: var(--xui-border);
    --resizable-handle-active-bg: var(--xui-focus-ring);

    display: flex;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
  }

  .xui-resizable-panel {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    width: 100%;
    height: 100%;
  }

  .xui-resizable-handle {
    position: relative;
    flex: 0 0 auto;
    background-color: var(--resizable-handle-bg);
    touch-action: none;
  }

  .xui-resizable-handle::before {
    content: '';
    position: absolute;
    inset: -3px;
  }

  .xui-resizable-handle[data-orientation='vertical'] {
    width: 1px;
    cursor: col-resize;
  }

  .xui-resizable-handle[data-orientation='horizontal'] {
    height: 1px;
    cursor: row-resize;
  }

  .xui-resizable-handle:hover,
  .xui-resizable-handle:focus-visible {
    background-color: var(--resizable-handle-active-bg);
  }

  .xui-resizable-handle:focus-visible {
    outline: 2px solid var(--xui-focus-ring);
    outline-offset: 2px;
  }

  .xui-resizable-handle[data-disabled] {
    cursor: default;
    opacity: 0.55;
  }
```

The engine applies its own flex geometry to the outer panel element; `.xui-resizable-panel` styles the content surface inside it (LAYOUT-001).

- [ ] **Step 5: Export, test, commit** (`feat(react): add engine-backed Resizable with layout callbacks`).

**Browser tests (`tests/browser/phase-6.spec.ts`):**
- Pointer drag on a handle changes the adjacent panels' bounding boxes on every move, not only on release.
- `onLayoutChange` fires many times during a drag; `onLayoutCommit` fires once after release with `isUserInteraction: true`; the commit payload equals the final change payload.
- Keyboard: focus a handle, ArrowLeft/Right (or Up/Down) resizes; Home/End or Enter collapses/expands when `allowCollapse`; commit fires after the keyboard interaction settles.
- Nested split: resizing the outer group and then the inner group preserves both layouts.
- Constraints: dragging past `minimum`/`maximum` clamps; `allowCollapse` collapses to `collapsed` and restores the previous size.
- Disabled: pointer and keyboard do not change geometry.
- Performance: a child `<RenderCounter>` exposes its render count on `window`; after a 40-step drag the count is unchanged and the panel width changed. A heavy child's `ResizeObserver` measured width updates after the drag (the child observes itself; no Core API).
- No scroll: the resizable root/panels do not create a scroll container.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| R-A1..A3 | default | 1px handle line between panels, surfaces fill regions | `resizable--{theme}--compact--default--1280x800.png` (3 themes; density N/A) |
| R-B1 | hover handle | handle turns `--resizable-handle-active-bg` | evidence |
| R-B2 | focus-visible handle | 2px focus ring around the handle | evidence |
| R-B3 | active drag | handle active color; panels track the pointer | evidence |
| R-B4 | disabled handle | 55% opacity, default cursor | evidence |
| R-B5 | nested split | outer and inner handles both visible, no gaps | evidence |
| R-C1 | default, light | handle visible against light surfaces | `resizable--trading-light--compact--default--1280x800.png` |
| R-C2 | default, company | company border/focus tokens | `resizable--company--compact--default--1280x800.png` |

Class/data mapping: `.xui-resizable-handle[data-orientation]` → line direction and cursor; `[data-disabled]` → opacity; local variables map to border/focus tokens. Geometry is engine-owned; no density scaling.

Visual conclusion: "Handles are 1px lines with a 6px hit area and a visible focus state; the split is legible in all themes and does not add scroll."

---

### Task 4: `Table`

**Files:**
- Create: `packages/react/src/table/table.tsx` (`'use client'`, no hooks)
- Create: `packages/react/src/table/index.ts` (server-safe namespace)
- Modify shared files
- Create: `tests/components/table.test.tsx`
- Modify: `tests/architecture/package-graph.test.ts`

**Public prop keys:**

| Part | Prop | Type | Native element |
| --- | --- | --- | --- |
| `Root` | native table props | — | `<table>` |
| `Header` | native section props | — | `<thead>` |
| `Body` | native section props | — | `<tbody>` |
| `Footer` | native section props | — | `<tfoot>` |
| `Row` | native row props | — | `<tr>` |
| `Head` | native cell props (+ `scope`) | — | `<th>` |
| `Cell` | native cell props (+ `colSpan`, `rowSpan`, `headers`) | — | `<td>` |
| `Caption` | native caption props | — | `<caption>` |

No `columns`, `data`, `rows`, `sortable`, `sortKey`, `onSort`, `filter`, `selection`, `virtualized`, `stickyHeader`, `columnWidth`, or `rowKey` props.

**Must not leak:** no engine; do not add DataGrid-shaped props (ARCH-017).

**Behavior contract:**
- Every part is a native element carrying its documented class; no wrapper div, no implicit scroll container, no virtualization.
- Numeric alignment and tabular numerals are application concerns: use Tailwind utilities (`text-right tabular-nums`) and the `--xui-font-variant-numeric` token; XUI does not infer numeric columns.
- Horizontal overflow belongs to the application's layout container, which becomes the region's single scroll owner (§34). Table never sets `overflow`.
- Sorting, filtering, selection, column state, and realtime data are application-owned.

- [ ] **Step 1: Write the failing unit test** in `tests/components/table.test.tsx`: parts exist and are individually exported; each renders the correct native element and class; `Table.Root` is `<table>` with `<thead>/<tbody>/<tr>/<th>/<td>` semantics; no extra wrapper; no sort/filter/virtualizer props or imports.
- [ ] **Step 2: Implement the parts and the server-safe namespace.**
- [ ] **Step 3: Add CSS**

```css
  .xui-table {
    --table-header-bg: var(--xui-surface-raised);
    --table-row-hover-bg: var(--xui-muted);

    width: 100%;
    border-collapse: collapse;
    color: var(--xui-foreground);
    font-family: var(--xui-font-sans);
    font-size: var(--xui-font-size-md);
  }

  .xui-table-caption {
    caption-side: bottom;
    padding: var(--xui-space-1) var(--xui-space-2);
    color: var(--xui-muted-foreground);
    font-size: var(--xui-font-size-sm);
    text-align: start;
  }

  .xui-table-head,
  .xui-table-cell {
    padding: var(--xui-space-1) var(--xui-space-2);
    border-bottom: 1px solid var(--xui-border);
    text-align: start;
    vertical-align: middle;
  }

  .xui-table-header .xui-table-head {
    height: var(--xui-control-height-sm);
    background-color: var(--table-header-bg);
    color: var(--xui-muted-foreground);
    font-weight: 600;
    white-space: nowrap;
  }

  .xui-table-body .xui-table-row:hover {
    background-color: var(--table-row-hover-bg);
  }

  .xui-table-footer .xui-table-cell {
    border-bottom: 0;
    border-top: 1px solid var(--xui-border);
    color: var(--xui-muted-foreground);
  }
```

- [ ] **Step 4: Export, test, commit** (`feat(react): add native semantic Table`).

**Browser tests:**
- DOM structure is `table > thead > tr > th` and `table > tbody > tr > td`; no wrapper element between the fixture container and the table.
- `getComputedStyle(table).overflow` is `visible`; the application's wrapper is the only scroll owner.
- A long table scrolls inside the application's `overflow-auto` container, not the table.
- Sort/filter/selection/virtualization props do not exist; `@xui/react` has no virtualizer dependency.

**Visual acceptance checklist**

| ID | State | Expected visual | Screenshot |
| --- | --- | --- | --- |
| TBL-A1..A9 | default | header band, row separators, body text | `table--{theme}--{density}--default--1280x800.png` (3×3) |
| TBL-B1 | row hover | row fills `--table-row-hover-bg` | evidence |
| TBL-B2 | footer | top border, muted text | evidence |
| TBL-B3 | caption | bottom caption, muted small text | evidence |
| TBL-C1 | default, light | light header band + borders | `table--trading-light--default--default--1280x800.png` |
| TBL-C2 | default, company | company tokens | `table--company--comfortable--default--1280x800.png` |

No focus/disabled/loading/invalid states exist on Table. Density affects header height; cell padding is fixed. Visual conclusion: "Table is a quiet semantic surface; hierarchy comes from the header band and row separators, not from zebra striping."

---

### Task 5: Desktop shell fixture, SSR proof, and browser contract

**Files:**
- Create `fixtures/vite-react/src/DesktopShellProbe.tsx`, `Phase6Probe.tsx`; mount in `App.tsx`.
- Create the same probes for `no-tailwind`, `company-theme`, `next-rsc`.
- Modify `fixtures/next-rsc/app/page.tsx` and `tests/browser/next-rsc.spec.ts` for the M1 SSR assertion.
- Create `tests/browser/phase-6.spec.ts`.
- Add Phase 6 rows to `tests/browser/visual.spec.ts` (created in Phase 5).
- Modify `.github/workflows/ci.yml` if the Phase 5 visual-evidence step is not already present.

**Desktop shell composition (vite-react):**

```text
<div data-testid="desktop-shell" style="height: 720px">
  Tailwind layout: flex column, h-full
  ├─ Toolbar (top)
  └─ Resizable.Root horizontal
      ├─ Resizable.Panel id="sidebar" initialSize="24%" minimum="200px" maximum="40%"
      │   └─ Panel.Root / Panel.Header / Panel.Body
      │       └─ Tabs.Root (Phase 5) → Table inside an application scroll container
      └─ Resizable.Panel id="main"
          └─ Resizable.Root vertical
              ├─ Resizable.Panel id="chart" initialSize="60%"
              │   └─ Panel.Root / Panel.Body (heavy child with ResizeObserver)
              └─ Resizable.Panel id="positions" initialSize="40%"
                  └─ Panel.Root / Panel.Body
                      └─ application scroll container → Table.Root
</div>
```

Scroll ownership contract:

- Each table region has exactly one application-owned scroll container marked `data-scroll-owner="…"`; the Table itself is `overflow: visible`.
- Each Panel.Body is `overflow: visible`.
- The Resizable root/panels create no scroll containers.
- The browser test asserts, for each `[data-scroll-owner]` region, exactly one element with computed `overflow-y: auto|scroll` (or `overflow-x` for horizontal table overflow).

**SSR / M1 proof (next-rsc):**

- `app/page.tsx` stays a Server Component. It renders `Panel.Root/Header/Body` and `Table.Root` parts (as client components) around a `Phase6Probe` client demo.
- `tests/browser/next-rsc.spec.ts` asserts the initial HTML contains `.xui-panel`, `.xui-table`, and the expected header cells; no hydration error; the page module has no `'use client'`.
- It also imports one part individually (`TableRow`) to prove part-level exports.

**Phase 6 visual rows:** add the Toolbar/Panel/Resizable/Table matrix from Tasks 1–4 to `tests/browser/visual.spec.ts`, using the same naming, capture helper, and evidence artifact as Phase 5.

- [ ] **Step 1: Build the shell and probes; make every fixture boot.**
- [ ] **Step 2: Add the SSR assertions and part-level import proof.**
- [ ] **Step 3: Write `tests/browser/phase-6.spec.ts`** covering the DoD: composition, one scroll owner per region, resize pointer/keyboard/change-vs-commit, Table semantics, no workspace API.
- [ ] **Step 4: Capture the Phase 6 visual matrix and record the conclusions.**
- [ ] **Step 5: Commit** (`test: add Phase 6 desktop shell, SSR proof, and resize performance evidence`).

---

### Task 6: Architecture contracts, public prop keys, consumer types, artifact, docs, changeset, index

**Files:**
- Create: `tests/architecture/phase-6-contract.test.ts`
- Modify: `tests/consumer/public-props.tsx`
- Modify: `tests/consumer/public-api.tsx`
- Modify: `tests/package-artifact/packed-install.test.ts`
- Modify: `packages/react/README.md`
- Modify: `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`
- Create: `.changeset/phase-6-desktop-foundation.md`

**`phase-6-contract.test.ts` must assert:**
- Exactly the four new subpaths exist (plus Phase 3–5 subpaths), in sorted order.
- Every part module starts with `'use client'`; every compound `index.ts` is server-safe and contains the namespace plus named part exports (M1).
- No public module imports `@radix-ui`, `react-resizable-panels`, or a virtualizer/DataGrid package.
- No public module contains `asChild`, `component:`, `Workspace`, `DockManager`, `FloatingWindow`, `Popout`, or `DataGrid`.
- Forbidden engine prop **keys** are proven type-first by `public-props.tsx` (exact own-key unions plus `@ts-expect-error`). The source scan additionally looks for unambiguous identifiers as prop declarations inside exported props interfaces: `defaultLayout`, `defaultSize`, `minSize`, `maxSize`, `collapsedSize`, `collapsedThreshold`, `collapsible`, `onLayoutChanged`, `panelRef`, `groupRef`, `elementRef`, `resizePreviewMode`, `snapBehavior`, `snapSizes`, `groupResizeBehavior`, `loop`, `asChild`. Short names that also occur legitimately (`dir` in direction imports, `side` in `data-side`) are not substring-scanned; the type-level tests are authoritative for those.
- No public CSS contains engine metadata selectors (`data-panel`, `data-separator`, `data-group`, `data-resizing`) or engine variables; it uses only the documented classes/data attributes.
- `Panel.Body` CSS has no `overflow` declaration; `Table` CSS has no `overflow` declaration.
- README states: Panel does not resize/collapse/dock/drag/tab; Resizable does not dock/detach/float; Table is not DataGrid; no Workspace APIs.
- Component-local variables map to semantic tokens listed in the contract table.

**`public-props.tsx` additions:**

```tsx
type OwnKeys<T, E extends keyof JSX.IntrinsicElements> = Exclude<
  keyof T,
  keyof ComponentPropsWithoutRef<E>
>
type _ResizablePanelKeys = Expect<
  Equal<
    OwnKeys<ResizablePanelProps, 'div'>,
    'initialSize' | 'minimum' | 'maximum' | 'allowCollapse' | 'collapsed' | 'disabled'
  >
>
type _ResizableRootKeys = Expect<
  Equal<
    OwnKeys<ResizableRootProps, 'div'>,
    'orientation' | 'initialLayout' | 'onLayoutChange' | 'onLayoutCommit' | 'disabled'
  >
>
type _ToolbarRootKeys = Expect<Equal<OwnKeys<ToolbarRootProps, 'div'>, 'orientation'>>

// @ts-expect-error aria-label is required on Toolbar.Root
const missingLabel: ToolbarRootProps = { orientation: 'horizontal' }
// @ts-expect-error id is required on Resizable.Panel
const missingId: ResizablePanelProps = { initialSize: '30%' }
// @ts-expect-error engine layout prop must not be public
const leak1: ResizableRootProps = { defaultLayout: {} }
// @ts-expect-error engine size prop must not be public
const leak2: ResizablePanelProps = { id: 'a', minSize: '200px' }
// @ts-expect-error engine collapse prop must not be public
const leak3: ResizablePanelProps = { id: 'a', collapsible: true }
// @ts-expect-error engine separator metadata is not a prop
const leak4: ResizableHandleProps = { 'data-separator': '' }
```

`id` and `aria-label` are native element keys, so the `OwnKeys` helpers do not include them; their required/forbidden status is asserted by the dedicated `@ts-expect-error` cases.

Add exact-key assertions for `ResizableRootProps`, `ResizablePanelProps`, `ResizableHandleProps`, `ToolbarRootProps`, `ToolbarLinkProps`, `ToolbarSeparatorProps`, `Panel*Props`, and `Table*Props`.

**Consumer API tests:** positive render of all four components; negative `@ts-expect-error` for `Resizable.Panel` without `id`, numeric `initialSize`, `Panel` `resizable`, `Table` `data`, and `Toolbar` `loop`.

**Packed artifact:** import `@xui/react/toolbar`, `/panel`, `/resizable`, `/table` from the installed tarball; assert the modules load in Node and `dist/styles.css` contains the new classes; assert `react-resizable-panels` is **not** a peer dependency.

**README:** document the four components, parts, classes, data attributes, local variables, the explicit-size contract, `onLayoutChange` vs `onLayoutCommit`, persistence being app-owned, scroll ownership, SSR-safe namespaces/part exports, and the hard boundaries (Panel ≠ Resizable region; Table ≠ DataGrid; no workspace APIs).

**Phase index:** change the Phase 6 row's implementation-plan cell from `not written` to the new plan link and add it to "Next action".

**Changeset:**

```md
---
"@xui/react": minor
---

Add the Phase 6 desktop foundation: roving-focus `Toolbar` composed from
`Button`, the `Panel` visual surface, engine-backed `Resizable` with explicit
size units, collapse, keyboard resize, and distinct transient/commit layout
callbacks, and native semantic `Table`. Adds four subpath exports, server-safe
compound namespaces, and component-local CSS variables mapped from semantic
tokens. No engine types, layout arrays, group refs, workspace APIs, docking, or
DataGrid behavior are exported.
```

- [ ] **Step 1: Write the contract test.**
- [ ] **Step 2: Extend the public prop-key type tests and consumer tests.**
- [ ] **Step 3: Update the packed artifact test; run `pnpm pack:check`.**
- [ ] **Step 4: Update README, phase index, changeset.**
- [ ] **Step 5: Run `pnpm verify`; commit** (`docs: record the Phase 6 public contract and evidence`).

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
pnpm test:visual:evidence
git status --short
```

Expected: `pnpm verify` PASS; `pnpm test:browser` PASS on all four projects; the visual evidence run produces PNGs for every Phase 6 row; `git status` shows only intended files.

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
git push -u origin xui/phase-6-desktop-foundation
gh pr create --base main --head xui/phase-6-desktop-foundation \
  --title "Phase 6: desktop foundation (Toolbar, Panel, Resizable, Table)" \
  --body "<DoD checklist with evidence, commands, resize performance result, visual conclusions, ADR link, deferred items>"
```

The PR body must include the scope's Definition-of-Done checklist (each line tied to a test/command), the resize performance evidence (render count, callback counts, geometry change), the persistence round-trip, the visual conclusions, the "no committed pixel baseline yet" residual risk, the `LAYOUT-001` link, the commands run with results, and the deferred list. It must end with:

```text
🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

- [ ] **Step 5: Watch checks and keep the PR green**

`gh pr checks --watch`. Fix failures locally, push, repeat. Do not merge.

---

## Definition of Done Evidence Map

| Scope DoD line | Evidence |
| --- | --- |
| A fixture page composes Tailwind layout + Toolbar + nested Resizable + Panel + Tabs + Table with one primary scroll owner per region | `fixtures/vite-react/src/DesktopShellProbe.tsx` plus `tests/browser/phase-6.spec.ts`: shell renders all six; each `[data-scroll-owner]` region has exactly one scrolling element; Panel.Body and the root/panels are `overflow: visible`. |
| Resizable keyboard and pointer tests exist; layout callbacks distinguish change vs commit | `phase-6.spec.ts`: pointer drag changes bounding boxes per move; `onLayoutChange` fires many times; `onLayoutCommit` fires once after release with `isUserInteraction: true`; keyboard arrows/Home/End resize and commit; drag past constraints clamps. |
| Pointer resize does not rerender the application subtree | `RenderCounter` child count is unchanged after a 40-step drag while panel width changes; heavy child `ResizeObserver` width updates. |
| `Table` markup is native table semantics; no virtualizer dependency in `@xui/react` | `table.test.tsx` and `phase-6.spec.ts` assert `table > thead > tr > th` / `tbody > tr > td`; `package-graph.test.ts` and `phase-6-contract.test.ts` assert no virtualizer/DataGrid dependency. |
| Public API has no Workspace types | `public-surface.test.ts` and `phase-6-contract.test.ts` reject `Workspace`, `WorkspaceTabs`, `DockManager`, `FloatingWindow`, `Popout` in sources and declaration closure. |
| Public props use XUI names only (B1) | `tests/consumer/public-props.tsx` exact own-key unions and `@ts-expect-error` for every forbidden engine prop; source scan; declaration closure contains no engine names. |
| Compound namespaces are server-safe, parts individually exported (M1) | `phase-6-contract.test.ts` checks directives/exports; `next-rsc` server page renders Panel/Table parts and `next-rsc.spec.ts` asserts server HTML; packed artifact imports the namespace and a part subpath. |
| Disabled and loading behavior is tested | Toolbar disabled item is skipped and loading item blocks activation; Resizable disabled root/handle ignores pointer and keyboard; Panel/Table have no such states and the checklist records N/A. |
| Every component works in all four fixtures | `pnpm test:browser` runs `phase-6.spec.ts` and the visual probe in all four projects. |
| Packed artifact ships the four subpaths | `tests/package-artifact/packed-install.test.ts` imports all four from the tarball and asserts the resize engine is not a peer. |
| Visual acceptance (supplement) | Phase 6 rows in `visual.spec.ts` cover Tier A/B/C per component, CI `visual-evidence` artifact, and written conclusions in the PR. A missing row or conclusion fails acceptance. The PR lists the absence of committed pixel baselines as a residual risk; Phase 8 establishes them. |
| Resize engine is an implementation detail | `LAYOUT-001`; no engine name appears in public types, props, CSS, or `.d.ts`; contract test enforces. |

## Deferred

- `DataGrid` (Phase 9, `@xui/data-grid`), all sorting/filtering/selection/virtualization/column-state behavior, and any "advanced Table" props.
- Docking, tab drag between groups, floating windows, detach/popout, and `@xui/workspace` (never in v1).
- Box / Stack / Flex / Spacer layout components (ARCH-012 — use Tailwind).
- Resizable controlled layout, serialization format, and built-in persistence. `LAYOUT-001` keeps persistence application-owned.
- Resizable snap points, two-dimensional grids, and tab-set/workspace features from the engine package. Only linear nested splits ship in Phase 6.
- Panel collapse, tabs, loading states, and data fetching. Those compose outside Panel.
- Table sticky headers, zebra striping, numeric-column inference, and column width APIs. Applications use Tailwind and native semantics.
- Enter/exit resize animations and visual regression baselines. Phase 8 owns visual hardening.
- Making presentational Panel/Table parts server-safe (they stay `'use client'` in Phase 6 to keep the M1 packaging contract uniform).

## Self-Review

- Every task writes a failing test first, implements, reruns the focused tests, captures visual evidence, and commits.
- Exactly four public components are added; no DataGrid, workspace, docking, or layout-DSL surface appears.
- Public props use XUI names only; the B1 forbidden list appears in no public type; the type-level own-key tests prove it.
- Every part module is `'use client'`, every compound `index.ts` is server-safe, and no public module imports an engine package.
- Resizable geometry, layout callbacks, and performance behavior match §32–33 and `LAYOUT-001`.
- All CSS is in `@layer xui.components`, uses documented data attributes, and contains no engine variables, `!important`, or global element selectors.
- The gate is `pnpm install`, `pnpm verify`, `pnpm test:browser`, `pnpm test:visual:evidence`, and a clean `git status`; the PR is opened only when all pass.
