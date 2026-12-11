# XUI Trading Terminal — architecture validation

This example is an **architecture validation**, **not a brokerage product**. It
exists to prove that XUI Core can build a dense desktop trading UI without
forking the design system or adding trading semantics to it. Real market data,
order routing, OMS, authentication, and persistence beyond layout/preferences
are intentionally out of scope.

## Run

```bash
pnpm install
pnpm build                  # build the public packages
pnpm terminal:build         # type-check and build the example
pnpm terminal:preview       # http://127.0.0.1:4180
```

Use `?static=1` for a deterministic snapshot (the 250 ms ticker is disabled);
the toolbar's **Tick** action advances one deterministic tick.

## What it proves

- **Public packages only.** The app imports `@xunserver/xui`, `@xunserver/xui/theme.css`,
  `@xunserver/xui/tailwind`, and `@xunserver/xui/data-grid`; it never imports Core internals or
  engine packages.
- **No Workspace/Docking API.** The shell is Tailwind layout plus `Toolbar`,
  `Panel`, `Resizable`, `Tabs`, `Table`, and `DataGrid`.
- **App-owned market data.** `src/store/market-data-store.ts` is a
  framework-agnostic store compatible with `useSyncExternalStore` and
  `DataGridRealtimeStore`; XUI does not own, create, or persist market data.
- **Example-owned domain widgets.** `BuyButton`, `SellButton`, `PriceInput`,
  `PnLCell`, `OrderBook`, `OrderEntry`, `PositionPanel`, `StrategyEditor`, and
  `SymbolPicker` live only under `src/domain/`. They compose public components
  and map documented component variables (for example
  `--button-bg: var(--xui-market-up)`) without forking Core.
- **CSS-only skins.** `trading-dark` and the company override are imported once
  and selected with `data-xui-theme`; switching does not reload or rebuild the
  app. `trading-light` is available from the theme package but is not a
  terminal skin.
- **Persisted layout.** `Resizable.onLayoutCommit` writes percentage layouts to
  app-owned `localStorage`; `initialLayout` restores them. The toolbar resets
  to the defaults.
- **Overlays and forms.** The order ticket uses `Field`, `NumberField`,
  `Select`, `NativeSelect`, `AlertDialog`, and `Toast`; the strategy editor uses
  `Drawer`; the view menu uses `DropdownMenu`. Focus, Escape, and scroll-lock
  behavior are XUI-owned.

## Evidence

```bash
pnpm terminal:test              # Playwright terminal E2E
pnpm terminal:visual:evidence   # screenshots under test-results/**/terminal-visual-evidence
pnpm verify                     # includes the terminal type-check/build
```

The visual matrix covers both skins × three densities for the default state,
the trading-dark/compact alert-dialog, drawer, menu, invalid-form, resized,
grid-selected, and empty-positions states, the company/comfortable modal pair,
and domain-widget states (buy hover/focus, symbol picker, positions PnL, live
order book). There are no committed pixel baselines for the example in Phase
10; the PR lists that as residual risk, and Core's baselines are unchanged.

## Out of scope

Real market data, order routing/OMS, authentication, a chart engine or quant
library (the sparkline is example-owned SVG), Workspace/docking/floating
windows, DataGrid features outside the Phase 9 beta, and mobile layout.
