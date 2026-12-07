# Phase 10 Trading Terminal Reference Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `examples/trading-terminal` as the v1 architecture-validation application: a dense desktop trading UI composed from public XUI packages plus Tailwind, with an application-owned market-data store, example-only domain widgets, two CSS skins that switch without rebuilding XUI, and a persisted `Resizable` layout. Core must remain free of trading semantics, and the example must not use any Workspace/Docking API.

**Architecture:** The example is a private Vite + React 19 app at `examples/trading-terminal`. Its shell is Tailwind layout + `Toolbar` + nested `Resizable` + `Panel` + `Tabs`; its data surfaces are `Table` (watchlist, log) and `@xui/data-grid` (blotter, positions). Domain widgets (`BuyButton`, `SellButton`, `PriceInput`, `PnLCell`, `OrderBook`, `OrderEntry`, `PositionPanel`, `StrategyEditor`, `SymbolPicker`) live under `src/domain/` and compose public XUI components. An app-owned `MarketDataStore` implements `useSyncExternalStore` and `DataGridRealtimeStore`; XUI never owns it. Theme switching toggles `data-xui-theme` between `trading-dark` and a company override; no rebuild. Layout persistence uses `Resizable.onLayoutCommit` → `localStorage` → `initialLayout` on mount.

**Tech Stack:** React 19.2, TypeScript 5.9 (`NodeNext`, strict), Vite 7.1.12, Tailwind CSS 4.3.3 + `@tailwindcss/vite`, Playwright 1.55, pnpm 11.25, Node >= 22.13, `@xui/react` / `@xui/theme` / `@xui/tailwind` / `@xui/data-grid` from the workspace.

**Spec:** `docs/architecture.md` §1, §35, §58, §60, §61 (terminal bullet), §62 Phase 10; scope `docs/superpowers/plans/2026-09-16-phase-10-trading-terminal-reference.md`; phase index; ARCH-001, ARCH-002, ARCH-016, ARCH-017, ARCH-018; ADR `LAYOUT-001` (resize) and `NAV-001` (tabs).

## Global Constraints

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
- ARCH-011: State vocabulary is semantic and consistent.
- ARCH-012: Generic CSS layout belongs to Tailwind; no Box/Stack/Flex DSL.
- ARCH-013: Correct state boundaries are more important than blanket memoization.
- ARCH-014: Data fetching, persistence, routing, form state and domain state are application responsibilities.
- ARCH-015: Documented CSS classes, data attributes, CSS variables and behavioral defaults are SemVer-governed public contracts.
- ARCH-016: XUI v1 does not implement a Docking / IDE Workspace engine.
- ARCH-017: DataGrid is a separate high-performance subsystem, not an advanced `Table`.
- ARCH-018: XUI does not own the application's realtime / market-data store.
- ARCH-019: Accessibility is default behavior, not an optional feature flag.
- ARCH-020: After Architecture Freeze, implementation evidence takes priority over speculative architecture expansion.
- The example depends on public packages only (`workspace:*` now, packed tarballs in the Phase 11 gate). It must not import `packages/react/src/internal/*`, an engine package (`@radix-ui/*`, `react-resizable-panels`, `@tanstack/*`), or `@xui/workspace`.
- Start only after Phase 8 and the `COMP-001` alignment PR are merged. The reference app uses the final floating vocabulary (`side` / `distance` / `align` / `alignmentOffset`, dismiss `'escape'`), not the pre-alignment names.
- No Workspace/Docking API: no `Workspace`, `WorkspaceTabs`, `DockManager`, `FloatingWindow`, `Popout`, no tab drag between groups, no detach/popout. Layout is Tailwind + `Panel` + `Resizable` + `Tabs` + `Toolbar` + `Table`/`DataGrid` (§35).
- Domain widgets live only under `examples/trading-terminal/src/domain/`. They are never exported from `@xui/react`, never added to `packages/react/src`, and never described as Core.
- The market-data store is app-owned. XUI components may subscribe through their public realtime API; XUI does not own, create, or persist market data.
- Public props use XUI names only (B1). The example must not pass engine props or import engine types. Compound namespaces are server-safe; the example uses `Dialog.Root` / `Tabs.Root` / `Toolbar.Root` from the public barrel and may import individual parts.
- Layout persistence is app-owned: `onLayoutCommit` writes, `initialLayout` reads. No Core persistence API.
- Theme switching is CSS-only: both skins are imported once and selected by `data-xui-theme`; no rebuild, no second app bundle, no JS theme object carrying token values.
- Visual acceptance is part of the phase gate: no screenshots and no written conclusion means Phase 10 does not pass.
- Do not modify `docs/architecture.md`. New decisions are ADRs.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`.
- Do not disable, skip, or `--no-verify` a check.

## Public XUI Surface Used

| Area | Public components |
| --- | --- |
| Shell | `Toolbar`, `Panel`, `Resizable`, `Tabs`, `Separator` |
| Actions | `Button`, `IconButton`, `ToggleGroup`, `Tooltip`, `DropdownMenu` |
| Forms | `Field`, `Input`, `NumberField`, `Select`, `NativeSelect`, `ToggleGroup`, `Checkbox` |
| Overlays | `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `Toast` |
| Data | `Table`, `DataGrid` (`@xui/data-grid`), `Badge`, `EmptyState`, `Spinner` |
| Theme | `@xui/theme/tokens.css`, `trading-dark.css`, `trading-light.css`, example company CSS, `@xui/tailwind` |

No component is added or forked for the example.

## File Structure

```text
examples/trading-terminal/
├─ package.json                       # @xui/example-trading-terminal, private
├─ index.html
├─ vite.config.ts
├─ tsconfig.json
├─ README.md
└─ src/
   ├─ main.tsx
   ├─ App.tsx                         # theme/density state, providers, shell
   ├─ index.css                       # theme + XUI CSS + Tailwind + terminal CSS
   ├─ shell/
   │  ├─ AppShell.tsx
   │  ├─ TopToolbar.tsx
   │  ├─ StatusBar.tsx
   │  └─ layout.ts                    # persisted layout groups/defaults
   ├─ panels/
   │  ├─ WatchlistPanel.tsx           # Table + live price + symbol selection
   │  ├─ ChartPanel.tsx               # example-owned SVG sparkline (no chart engine)
   │  ├─ OrderBookPanel.tsx           # domain OrderBook + store
   │  ├─ OrderEntryPanel.tsx          # domain OrderEntry + AlertDialog confirm
   │  ├─ BlotterPanel.tsx             # DataGrid + realtime status
   │  ├─ PositionsPanel.tsx           # DataGrid + PnLCell
   │  ├─ StrategyPanel.tsx            # Drawer + form
   │  └─ LogPanel.tsx                 # Table of app events
   ├─ domain/
   │  ├─ BuyButton.tsx
   │  ├─ SellButton.tsx
   │  ├─ PriceInput.tsx
   │  ├─ PnLCell.tsx
   │  ├─ OrderBook.tsx
   │  ├─ OrderEntry.tsx
   │  ├─ PositionPanel.tsx
   │  ├─ StrategyEditor.tsx
   │  └─ SymbolPicker.tsx
   ├─ store/
   │  ├─ types.ts
   │  ├─ market-data-store.ts
   │  ├─ use-market-data.ts
   │  └─ seed.ts
   └─ styles/
      └─ terminal.css                 # example-only domain tokens/classes
```

Tests and config touched:

```text
tests/architecture/phase-10-contract.test.ts       # CREATE
tests/browser/trading-terminal.spec.ts             # CREATE (E2E flows)
tests/browser/trading-terminal-visual.spec.ts      # CREATE (evidence)
playwright.config.ts                               # MODIFY: trading-terminal project
package.json                                       # MODIFY: terminal scripts
.github/workflows/ci.yml                           # MODIFY: terminal build/e2e/evidence
```

## Domain Boundary Contract

The example proves the §1 layering:

```text
XUI Core (generic)  →  example domain widgets  →  terminal application
```

Rules:

- `packages/react/src` must contain no export, folder, or component named
  `BuyButton`, `SellButton`, `PriceInput`, `PnLCell`, `OrderBook`, `OrderEntry`,
  `PositionPanel`, `StrategyEditor`, or `SymbolPicker`.
- Domain widgets may use the optional domain tokens (`--xui-buy`, `--xui-sell`,
  `--xui-profit`, `--xui-loss`) through their own local variables; Core
  components never read those tokens.
- A domain widget may override a documented component-local variable (for
  example `.terminal-buy-button { --button-bg: var(--xui-buy); }`) without
  forking the component. This is the intended theming path.
- The example must be buildable from public APIs alone. If a needed primitive is
  missing, stop and file an ADR/Phase change; do not reach into internals.

## Application Store Contract

`src/store/market-data-store.ts` is app-owned and framework-agnostic. It must be
compatible with `useSyncExternalStore` and with `DataGridRealtimeStore`.

```ts
export interface Quote {
  symbol: string
  last: number
  change: number
  changePercent: number
  bid: number
  ask: number
  bidSize: number
  askSize: number
  updatedAt: number
}

export class MarketDataStore {
  subscribe(symbol: string, listener: () => void): () => void
  getSnapshot(symbol: string): Quote
  subscribeCell(key: DataGridCellKey, listener: () => void): () => void
  getCellSnapshot(key: DataGridCellKey): number | string | undefined
  start(intervalMs?: number): () => void
  tick(): void
  getOrders(): readonly Order[]
  placeOrder(input: NewOrder): Order
  getPositions(): readonly Position[]
  subscribeActivity(listener: () => void): () => void
  getActivity(): readonly ActivityEvent[]
}
```

- The store owns all mutation. React components only subscribe.
- `tick()` updates quotes and notifies per-symbol and per-cell listeners. The
  default ticker runs every 250 ms and is stopped on unmount.
- `getServerSnapshot` is not required (the example is a client SPA); the hooks
  pass a stable initial snapshot for safety.
- `DataGrid` realtime uses a thin adapter:

  ```ts
  const realtime: DataGridRealtimeStore<number | string | undefined> = {
    subscribe: (key, listener) => store.subscribeCell(key, listener),
    getSnapshot: (key) => store.getCellSnapshot(key),
  }
  ```

- Seed data is deterministic (`src/store/seed.ts`) so screenshots and E2E are
  stable. The ticker is disabled when `?static=1` is present; visual evidence
  uses `?static=1` and manually ticks once for the realtime state.

## Layout Persistence Contract

```ts
type LayoutGroup = 'main' | 'center' | 'right'

interface PersistedLayout {
  version: 1
  groups: Record<LayoutGroup, ResizableLayout>
}

const DEFAULT_LAYOUT: PersistedLayout = {
  version: 1,
  groups: {
    main: { watchlist: '22%', center: '53%', right: '25%' },
    center: { chart: '62%', blotter: '38%' },
    right: { orderbook: '52%', orderentry: '48%' },
  },
}
```

- `useLayoutPersistence()` reads `localStorage['xui.trading-terminal.layout.v1']`,
  validates that every value matches `^\d+(\.\d+)?%$`, and falls back to
  `DEFAULT_LAYOUT`.
- Each `Resizable.Root` receives `initialLayout={layout.groups[group]}` and
  `onLayoutCommit={(next) => persist(group, next)}`.
- `persist` merges the group into the stored object and writes synchronously.
  No debounce is needed because `onLayoutCommit` already fires after release.
- The toolbar Reset action removes the key and remounts the shell with the
  default layout (`key` state bump), so the user sees the default immediately.
- The test proves the round-trip: drag → reload → same sizes; Reset → defaults.

## Skin Contract

- `src/index.css` imports, in order:

  ```css
  @import "@xui/theme/trading-dark.css";
  @import "@xui/theme/trading-light.css";
  @import "@xui/react/styles.css";
  @import "@xui/data-grid/styles.css";
  @import "tailwindcss";
  @import "@xui/tailwind";
  @import "./styles/terminal.css";
  ```

- `src/styles/company.css` supplies the complete semantic set under
  `[data-xui-theme='company']`, following the Phase 1 contract and the
  `company-theme` fixture pattern. It does not import `trading-dark.css`.
- `App.tsx` keeps `skin: 'trading-dark' | 'company'` and
  `density: 'compact' | 'default' | 'comfortable'` in React state, persisted
  under app-owned keys, and applies them as `data-xui-theme` /
  `data-xui-density` on the shell root.
- Switching is attribute-only. The test asserts the computed
  `--xui-background` changes without a reload and without a second bundle.
- `trading-light` remains available from the theme package but is not a
  terminal skin in Phase 10; the two required skins are `trading-dark` and
  `company`.

---

### Task 1: Scaffold the example and the shell

**Files:** `examples/trading-terminal/{package.json,index.html,vite.config.ts,tsconfig.json,src/main.tsx,src/App.tsx,src/index.css}`, root `package.json`, `playwright.config.ts`.

- [ ] **Step 1: Create the private package.** Use the Vite fixture versions
  (`vite 7.1.12`, `@vitejs/plugin-react 5.1.4`, `tailwindcss 4.3.3`,
  `@tailwindcss/vite 4.3.3`, React 19.2.0). Scripts:

  ```json
  {
    "dev": "vite --host 127.0.0.1 --port 4180 --strictPort",
    "build": "tsc -b --pretty false && vite build",
    "preview": "vite preview --host 127.0.0.1 --port 4180 --strictPort"
  }
  ```

  The package is `"private": true` and has no `publishConfig`.

- [ ] **Step 2: Build the shell skeleton.** `App.tsx` renders the skin/density
  scope, `Toast.Provider`, `Tooltip.Provider`, `TopToolbar`, `AppShell`, and
  `StatusBar`. The shell is a full-height Tailwind flex column
  (`h-dvh flex flex-col overflow-hidden`).

- [ ] **Step 3: Add the Playwright project and scripts.**

  ```ts
  // playwright.config.ts
  {
    command: 'pnpm --filter @xui/example-trading-terminal preview',
    url: 'http://127.0.0.1:4180',
    reuseExistingServer: !process.env.CI,
  }
  // projects: { name: 'trading-terminal', use: { baseURL: 'http://127.0.0.1:4180' } }
  ```

  Root scripts: `terminal:build`, `terminal:preview`, `terminal:test`,
  `terminal:visual:evidence`.

- [ ] **Step 4: Verify boot.** `pnpm terminal:build` then
  `pnpm --filter @xui/example-trading-terminal preview`; the page renders the
  shell with no console errors. Commit (`feat(terminal): scaffold the reference application shell`).

### Task 2: Market store and domain primitives

**Files:** `src/store/*`, `src/domain/{BuyButton,SellButton,PriceInput,PnLCell,SymbolPicker}.tsx`, `src/styles/terminal.css`.

- [ ] **Step 1: Write store unit tests** in `tests/components/trading-terminal-store.test.tsx`:
  subscribe/getSnapshot identity, tick notification, per-cell keys, order
  placement updates positions and activity, duplicate unsubscribe safety.
- [ ] **Step 2: Implement the store and hooks** per the contract above. Seed 8
  symbols, 12 positions, 200 orders, 40 activity events.
- [ ] **Step 3: Implement the domain primitives.**
  - `BuyButton` / `SellButton` wrap `Button` with example classes
    `.terminal-buy-button` / `.terminal-sell-button`; CSS maps `--button-bg`,
    `--button-border`, `--button-fg` to `--xui-buy` / `--xui-sell` and a
    contrast-safe foreground. Loading/disabled pass through.
  - `PriceInput` composes `Field.Root` + `Field.Label` + `NumberField` +
    `Field.Error`; props `{ label, value, onChange, invalid, disabled }`.
  - `PnLCell` formats signed values with `Intl.NumberFormat`, `data-tone` ∈
    `positive | negative | zero`, `font-variant-numeric: tabular-nums`.
  - `SymbolPicker` composes `Combobox` (or `Select` if Combobox is not needed)
    with an app-owned filter; props `{ value, onChange, instruments }`.
- [ ] **Step 4: Run focused tests and commit** (`feat(terminal): add app-owned market store and domain primitives`).

### Task 3: Desktop shell — Toolbar, nested Resizable, Panel, Tabs

**Files:** `src/shell/*`, `src/panels/*` (skeletons), `src/App.tsx`.

- [ ] **Step 1: Implement the persisted layout hook** and unit-test validation
  (malformed JSON, wrong units, missing group, reset).
- [ ] **Step 2: Compose the shell** exactly as the layout tree below; every
  `Resizable.Panel` has a stable `id`, explicit units, and a minimum; every
  `Resizable.Handle` has an `aria-label`.

  ```text
  Resizable.Root (main, horizontal)
  ├─ Panel id=watchlist 22% / 200px..35%
  ├─ Handle "Resize watchlist"
  ├─ Panel id=center 53% / 420px..
  │   └─ Resizable.Root (center, vertical)
  │       ├─ Panel id=chart 62%
  │       ├─ Handle "Resize chart and blotter"
  │       └─ Panel id=blotter 38%
  ├─ Handle "Resize right column"
  └─ Panel id=right 25% / 280px..
      └─ Resizable.Root (right, vertical)
          ├─ Panel id=orderbook 52%
          ├─ Handle "Resize order book and order entry"
          └─ Panel id=orderentry 48%
  ```

- [ ] **Step 3: Toolbar.** `Toolbar.Root aria-label="Terminal actions"` with
  `Toolbar.Item` actions (symbol picker trigger, timeframe `ToggleGroup`,
  refresh, layout reset), `Toolbar.Separator`, a `DropdownMenu` for view
  actions, and `Tooltip` on icon-only items. No business actions in Toolbar
  itself; Buy/Sell live in OrderEntry.
- [ ] **Step 4: Tabs in the bottom region.** `Tabs.Root defaultValue="positions"`
  with `positions`, `orders`, `log`; inactive panels stay mounted (NAV-001);
  each panel has one scroll owner.
- [ ] **Step 5: Panel composition.** Every pane is
  `Panel.Root > Panel.Header + Panel.Body`; headers carry a title and actions;
  bodies never set `overflow` (the DataGrid or the table wrapper owns scroll).
- [ ] **Step 6: Commit** (`feat(terminal): compose the resizable desktop shell`).

### Task 4: Watchlist, blotter, positions, log

**Files:** `src/panels/{WatchlistPanel,BlotterPanel,PositionsPanel,LogPanel}.tsx`.

- [ ] **Step 1: Watchlist.** `Table.Root` with symbol, last, change, and a
  selected row state; live prices from `useQuote`; clicking a row sets the
  selected symbol for the order book/entry. The table wrapper is the single
  scroll owner (`data-scroll-owner="watchlist"`).
- [ ] **Step 2: Blotter.** `DataGrid` with 200 orders, `selectionMode="multiple"`,
  sortable columns, `onRowActivate` opens the order detail `Drawer`; realtime
  status/price cells subscribe through the store adapter. Fixed `rowHeight=32`.
- [ ] **Step 3: Positions.** `DataGrid` with 12 positions, `PnLCell` in the PnL
  column, realtime market price; empty state via `emptyMessage`.
- [ ] **Step 4: Log.** `Table` of activity events, newest first, capped at 100.
- [ ] **Step 5: Scroll ownership tests.** For each region, assert exactly one
  element with `overflow-y: auto|scroll`; `Panel.Body` is `visible`; the grid
  viewport is the owner inside its panel.
- [ ] **Step 6: Commit** (`feat(terminal): add watchlist, blotter, positions, and activity tables`).

### Task 5: Order book, order entry, overlays, and forms

**Files:** `src/domain/{OrderBook,OrderEntry,PositionPanel,StrategyEditor}.tsx`, `src/panels/{OrderBookPanel,OrderEntryPanel,StrategyPanel}.tsx`.

- [ ] **Step 1: OrderBook.** A depth ladder with 5 bid and 5 ask rows, spread,
  and a last-price row. `data-side="bid|ask"`, depth bars via CSS custom
  properties; values update from `useQuote`. Rows are keyboard-focusable only
  if they are interactive; the ladder itself is a list, not a grid.
- [ ] **Step 2: OrderEntry.** `Field.Root` + `NumberField` (quantity, limit
  price), `Select` (order type), `NativeSelect`/`ToggleGroup` (TIF), and
  `BuyButton`/`SellButton`. Validation is app-owned; invalid fields set
  `invalid` and `Field.Error`; submit opens `AlertDialog` with
  `Action render={<Button variant="danger" />}` (buy) or the primary variant
  (sell). On confirm, `store.placeOrder` and `useToast().show`.
- [ ] **Step 3: StrategyEditor.** `Drawer side="right"` with a generic form
  (name, threshold, enabled switch), Save/Cancel; saving appends activity and
  shows a Toast. Focus trap/restore and Escape are engine-owned; the example
  asserts them.
- [ ] **Step 4: PositionPanel.** A domain wrapper around `DataGrid` used inside
  the positions tab; no Core changes.
- [ ] **Step 5: Overlay/keyboard tests.** Dialog focus trap and Escape, Drawer
  focus trap and outside press, menu Escape ordering, form error focus, Toast
  announcement.
- [ ] **Step 6: Commit** (`feat(terminal): add order book, order ticket, and strategy drawer`).

### Task 6: Theme switching, density, and persistence

**Files:** `src/App.tsx`, `src/styles/company.css`, `src/shell/TopToolbar.tsx`.

- [ ] **Step 1: Add the skin/density controls** (Select or ToggleGroup) with
  values `trading-dark` / `company` and `compact` / `default` / `comfortable`;
  persist the choice under app-owned keys.
- [ ] **Step 2: Add the company skin** with the complete semantic contract
  under `[data-xui-theme='company']`. Do not import `trading-dark.css` from it.
- [ ] **Step 3: Verify attribute-only switching.** Browser test asserts
  `data-xui-theme` changes, computed `--xui-background` changes, no navigation,
  no new script request, and the same JS bundle.
- [ ] **Step 4: Verify layout persistence.** Drag → `onLayoutCommit` writes →
  reload → sizes restored; Reset → defaults; malformed storage → defaults.
- [ ] **Step 5: Commit** (`feat(terminal): add CSS-only skins and persisted layout`).

### Task 7: Architecture, E2E, and visual evidence

**Files:** `tests/architecture/phase-10-contract.test.ts`, `tests/browser/trading-terminal.spec.ts`, `tests/browser/trading-terminal-visual.spec.ts`, `.github/workflows/ci.yml`.

- [ ] **Step 1: Write `phase-10-contract.test.ts`:**
  - example package is private and depends on public packages only;
  - no `@xui/workspace`, `Workspace`, `DockManager`, `FloatingWindow`,
    `Popout`, `@radix-ui`, `react-resizable-panels`, `@tanstack/*`, or
    `packages/react/src/internal` import;
  - Core source has no domain component export/folder for the nine domain
    names;
  - `Resizable` persistence uses `onLayoutCommit` + `initialLayout`;
  - the example imports no engine types and no `asChild`;
  - README contains the architecture-validation statement and "not a brokerage
    product".
- [ ] **Step 2: Write the E2E flow** (single project `trading-terminal`):
  1. boot: toolbar, watchlist, chart, order book, blotter, positions visible;
  2. theme: switch to company → attribute and computed background change; switch
     back;
  3. density: switch compact → comfortable → a button's height changes;
  4. resize: drag the watchlist handle → width changes; reload → restored;
     Reset → default; keyboard resize on the handle;
  5. overlays: open order ticket → AlertDialog traps focus, Escape closes;
     open strategy Drawer → focus trap, outside press, Escape; toolbar menu
     Escape order;
  6. form: invalid quantity → Field error and `aria-invalid`; valid submit →
     Toast + a new blotter row;
  7. data: sort the blotter by price; select rows; open order detail; watchlist
     live price changes after a tick; order book bid/ask update;
  8. keyboard: toolbar arrows, tabs arrows, grid arrows, focus visibility;
  9. no page scrollbars on the shell; one scroll owner per region.
- [ ] **Step 3: Write the visual evidence spec.** `?static=1` for determinism;
  screenshot matrix:
  - Tier A: `trading-dark` and `company` × `compact`/`default`/`comfortable`
    × `default` (6);
  - Tier B at `trading-dark/compact`: `alert-dialog`, `drawer`, `menu`,
    `invalid-form`, `resized`, `grid-selected`, `empty-positions` (7);
  - Tier C: `company/comfortable` × `drawer` and `alert-dialog` (2).
  Naming: `trading-terminal--{skin}--{density}--{state}--1440x900.png`.
  Evidence goes to `test-results/**/terminal-visual-evidence/`; CI uploads it
  as `terminal-visual-evidence`.
- [ ] **Step 4: Wire CI.** Add terminal build + E2E + visual evidence steps and
  the artifact upload. Keep the Core fixture jobs unchanged.
- [ ] **Step 5: Run the full flow** and commit
  (`test(terminal): add architecture, E2E, and visual evidence`).

### Task 8: README, full gate, and pull request

- [ ] **Step 1: README.** State: this validates the architecture, is not a
  brokerage product; how to run; the two skins; the app-owned store; the
  persisted layout; the domain-widget boundary; the no-Workspace rule; what is
  intentionally out of scope (OMS, auth, chart engine, market data).
- [ ] **Step 2: Full gate.**

  ```bash
  pnpm install
  pnpm verify
  pnpm test:browser
  pnpm terminal:build
  pnpm exec playwright test tests/browser/trading-terminal.spec.ts --project=trading-terminal
  pnpm terminal:visual:evidence
  git status --short
  ```

- [ ] **Step 3: Open the PR** (`Phase 10: trading terminal reference app`) with
  the DoD checklist, the visual conclusions, the no-baseline risk, and the
  commands. End with the generated-with line.
- [ ] **Step 4: Watch checks** (`gh pr checks --watch`), fix, push, do not merge.

---

## Visual Acceptance Contract

Phase 10 is an application, so its visual contract has two layers: the app
surfaces and the example-only domain widgets. Core components keep their own
Phase 5–8 baselines; Phase 10 does not re-baseline Core.

### App surfaces

| ID | Skin | Density | State | Screenshot |
| --- | --- | --- | --- | --- |
| A1–A3 | trading-dark | compact/default/comfortable | default | `trading-terminal--trading-dark--{density}--default--1440x900.png` |
| A4–A6 | company | compact/default/comfortable | default | `trading-terminal--company--{density}--default--1440x900.png` |
| B1 | trading-dark | compact | alert dialog open | `...--trading-dark--compact--alert-dialog--1440x900.png` |
| B2 | trading-dark | compact | strategy drawer open | `...--trading-dark--compact--drawer--1440x900.png` |
| B3 | trading-dark | compact | toolbar menu open | `...--trading-dark--compact--menu--1440x900.png` |
| B4 | trading-dark | compact | invalid order form | `...--trading-dark--compact--invalid-form--1440x900.png` |
| B5 | trading-dark | compact | resized layout | `...--trading-dark--compact--resized--1440x900.png` |
| B6 | trading-dark | compact | grid sorted + selected | `...--trading-dark--compact--grid-selected--1440x900.png` |
| B7 | trading-dark | compact | empty positions | `...--trading-dark--compact--empty-positions--1440x900.png` |
| C1 | company | comfortable | drawer open | `...--company--comfortable--drawer--1440x900.png` |
| C2 | company | comfortable | alert dialog open | `...--company--comfortable--alert-dialog--1440x900.png` |

Rules: full state matrix at trading-dark/compact; both skins × all three
densities for the default state; the company/comfortable contrast pair for the
two modal states. `trading-light` is not a terminal skin (N/A); Core's light
theme is already covered by the Core visual suite.

### Domain widget checklists

Each domain widget is example-owned; its checklist uses the example's domain
tokens, not Core tokens.

| Widget | States to capture | What proves it |
| --- | --- | --- |
| `BuyButton` | default, hover, focus-visible, active, disabled, loading | `.terminal-buy-button` maps `--button-*` to `--xui-buy`; Button semantics preserved |
| `SellButton` | same as Buy | `.terminal-sell-button` maps to `--xui-sell` |
| `PriceInput` | default, focus-visible, invalid, disabled | Field label/error/ARIA; NumberField native API |
| `PnLCell` | positive, negative, zero, muted | `data-tone` colors; tabular numerals |
| `OrderBook` | default, bid hover, ask hover, live tick | `data-side` rows; depth bars; last price |
| `OrderEntry` | default, invalid, submitting/loading, success toast | Field errors; AlertDialog confirm; Toast |
| `PositionPanel` | rows, empty, selected, PnL tones | DataGrid + PnLCell; empty message |
| `StrategyEditor` | closed, open, dirty, saved | Drawer focus/escape; form state |
| `SymbolPicker` | closed, open, filter, selected, empty | Combobox/Select semantics; live filter |

Screenshots: `trading-terminal--{skin}--compact--widget-{name}--{state}--1440x900.png`
for the widget states that are visible in the shell; states that require a
component-level probe use a small `?widget=<name>` mode in the example and the
same naming. Every row must have evidence and a written conclusion.

Gate rule: Phase 10 is not accepted without the app matrix, the domain-widget
matrix, and a written visual conclusion per area. There are no committed pixel
baselines for the example in Phase 10; the PR lists that as a residual risk.
Core pixel baselines from Phase 8 are re-run unchanged.

## Definition of Done Evidence Map

| Scope DoD line | Evidence |
| --- | --- |
| Example lives in `examples/trading-terminal` and depends on public packages only | `phase-10-contract.test.ts` asserts the path, private package, and allowed imports; `pnpm terminal:build` from the workspace; Phase 11 re-runs from tarballs. |
| Core source still has no `buy`/`sell`/`pnl`/`order-book` component APIs | `phase-10-contract.test.ts` scans `packages/react/src` exports/folders for the nine domain names and fails on any hit. |
| User can switch theme | E2E theme flow: `data-xui-theme` changes, computed `--xui-background` changes, no reload/new bundle; visual A1–A6/C1–C2. |
| Resize panes and persist | E2E drag + keyboard + reload + Reset; unit tests for storage validation; B5 evidence. |
| Open a dialog/popover | E2E AlertDialog, Drawer, menu; focus trap/restore, Escape order; B1–B3 evidence. |
| Submit a generic form | E2E invalid → Field error/`aria-invalid`; valid → Toast + blotter row; B4 evidence. |
| See a Table and a DataGrid | E2E asserts watchlist Table rows and blotter/positions grid rows, sorting and selection. |
| See a live updating value from an app store | E2E ticks the store and polls the watchlist/order book value; the store unit test proves subscription identity; no XUI store is used. |
| README states architecture validation, not a brokerage product | `phase-10-contract.test.ts` asserts both statements. |
| Visual acceptance | App matrix + domain-widget matrix + written conclusions; CI `terminal-visual-evidence` artifact. |
| No Workspace/Docking APIs | Contract test rejects `@xui/workspace` and the five Workspace identifiers; the shell uses only Tailwind + Panel + Resizable + Tabs + Toolbar + Table/DataGrid. |

## Deferred

- Real market data, order routing, OMS, auth, and persistence beyond layout and
  preferences. The example is a reference, not a brokerage.
- A chart engine or quant library. `ChartPanel` is a static SVG sparkline owned
  by the example.
- Workspace/docking/floating windows/tab drag between groups (never in v1).
- DataGrid features outside the Phase 9 beta.
- Committed example pixel baselines; Phase 10 uses evidence + conclusion, and a
  later hardening pass may baseline the app.
- Mobile layout. The terminal is desktop-first by design.

## Self-Review

- The example imports only public packages and Tailwind; no internal or engine
  import exists.
- The nine domain widgets live under `src/domain` and never appear in Core.
- The store is app-owned and drives both React values and DataGrid realtime.
- Theme switching is CSS-only; layout persistence uses `onLayoutCommit` /
  `initialLayout`.
- Every scope DoD line has a command or test in the evidence map.
- The visual matrix covers both skins, three densities, the required states,
  and every domain widget; no evidence means no phase pass.
- The gate is `pnpm verify`, `pnpm test:browser`, the terminal E2E, the terminal
  visual evidence, and a clean `git status`.
