# XUI Trading Terminal — architecture validation

This example is an **architecture validation**, **not a brokerage product**. It
exists to prove that XUI Core can build a dense desktop trading UI without
forking the design system or adding trading semantics to it. Real market data,
order routing, OMS, authentication, and persistence beyond layout/preferences
are intentionally out of scope. There is **no Workspace**, docking, floating
window, or chart-engine API in this example.

The terminal is a simulation. Every quote, order, fill, and position is
generated locally by `src/store/`; nothing is sent to a broker and no strategy
is executed.

## Run

```bash
pnpm install
pnpm build                  # build the public packages
pnpm terminal:build         # type-check and build the example
pnpm terminal:preview       # http://127.0.0.1:4180
```

Use `?static=1` for a deterministic snapshot (the 250 ms ticker is disabled);
the toolbar's **Tick** action advances one deterministic tick. Manual **Refresh**
(and **View → Refresh quotes**) also advances one tick and appends exactly one
`refresh` activity event. Automatic ticks and **Tick** never write a refresh
log.

## Entry URLs and parameters

| Parameter | Values | Behavior |
| --- | --- | --- |
| `static` | presence (`?static=1`) | Stops the automatic 250 ms stream. Status bar always reads `Static snapshot`; **Tick** and **Refresh** still work. |
| `skin` | `trading-dark`, `trading-light`, `company` | One-load override. A valid value wins over the stored preference; an invalid or absent value restores a valid stored value, then `trading-dark`. |
| `density` | `compact`, `default`, `comfortable` | One-load override with the same precedence; default is `compact`. |
| `empty` | presence (`?empty=1`) | Renders an empty **Positions** state. It does not change orders. |
| `fixture` | `empty-orders` | App-owned demo fixture that starts the blotter with zero simulated orders while keeping the deterministic quotes, positions, and activity. The Orders tab still renders the real `DataGrid` and its real `emptyMessage`; placing a simulated order works normally. |
| `widget` | `buy-button`, `sell-button`, `price-input`, `pnl-cell`, `symbol-picker`, `order-book`, `order-entry`, `position-panel`, `strategy-editor` | Renders one domain widget as an independent probe. |
| `state` | e.g. `hover`, `focus-visible`, `active`, `disabled`, `loading`, `invalid`, `positive`, `negative`, `zero`, `muted`, `empty`, `selected`, `closed`, `open`, `dirty`, `saved`, `filter` | Selects the demo state for a widget probe (states that need real interaction are exercised by the browser tests). |

Examples:

```text
/?static=1&empty=1
/?static=1&fixture=empty-orders
/?static=1&skin=company&density=comfortable&widget=buy-button&state=hover
```

### Skin and density preferences

Storage keys are app-owned:

- `xui.trading-terminal.skin` — one of the three skins
- `xui.trading-terminal.density` — one of the three densities
- `xui.trading-terminal.layout.v1` — percentage layout

Query overrides only affect the current load and are **not** written back to
`localStorage`. A preference is persisted only when the user actively changes
the **Skin** or **Density** selector in the toolbar. A valid stored `company`
value is therefore restored after a one-load `?skin=trading-dark` override, and
an explicit valid query can override a stored value for that load. Switching
skin or density does not reload the app and does not reset the layout.

`trading-light` is an application-level terminal skin layered on the official
`trading-light` theme tokens. `company` remains a complete independent custom
theme (`src/styles/company.css`) and is never implemented as an alias of the
official themes. `company.css` is not modified by the terminal demo.

### Bundled font license

The terminal loads the repository's Noto Sans SC Regular/Bold WOFF2 subsets
(`src/assets/fonts/`), copied byte-for-byte from the docs font assets
documented in `scripts/fonts/README.md`. They are distributed under the SIL
Open Font License 1.1; the license text ships with the app at
`public/fonts/OFL.txt` (served as `/fonts/OFL.txt`). Core theme tokens are not
modified and no new font family is added to `@xunserver/xui`.

## What it proves

- **Public packages only.** The app imports `@xunserver/xui`, `@xunserver/xui/theme.css`,
  `@xunserver/xui/tailwind`, and `@xunserver/xui/data-grid`; it never imports Core internals or
  engine packages.
- **No docking API.** The shell is Tailwind layout plus `Toolbar`,
  `Panel`, `Resizable`, `Tabs`, `Table`, and `DataGrid`.
- **App-owned market data.** `src/store/market-data-store.ts` is a
  framework-agnostic store compatible with `useSyncExternalStore` and
  `DataGridRealtimeStore`; XUI does not own, create, or persist market data.
  Activity history keeps the latest 100 events with unique ids.
- **Example-owned domain widgets.** `BuyButton`, `SellButton`, `PriceInput`,
  `PnLCell`, `OrderBook`, `OrderEntry`, `PositionPanel`, `StrategyEditor`, and
  `SymbolPicker` live only under `src/domain/`. They compose public components
  and map documented component variables (for example
  `--button-bg: var(--x-market-up)`) without forking Core.
- **CSS-only skins.** `trading-dark`, `trading-light`, and the company override
  are imported once and selected with `data-x-theme`; switching does not reload
  or rebuild the app.
- **Persisted layout.** `Resizable.onLayoutCommit` writes percentage layouts to
  app-owned `localStorage`; `initialLayout` restores them. Invalid or
  wrong-version JSON falls back to the defaults and **Reset layout** restores
  `main 22/53/25`, `center 62/38`, `right 52/48`. Minimums are 200/420/280 px
  horizontally and 180/180 px plus 180/220 px vertically.
- **Keyboard access.** Toolbar actions use roving focus; the symbol picker and
  selectors are separate tab stops. Watchlist rows are reachable with the
  keyboard (`ArrowUp`/`ArrowDown`, `Home`/`End`, `Enter`/`Space`), the blotter
  grid keeps DataGrid keyboard semantics (Space selects, Enter activates), and
  drawers/menus restore focus.
- **Overlays and forms.** The order ticket uses `Field`, `NumberField`,
  `Select`, `NativeSelect`, `AlertDialog`, and `Toast`; the strategy editor uses
  `Drawer`; the view menu uses `DropdownMenu`. Focus, Escape, and scroll-lock
  behavior are XUI-owned. The confirmation dialog never dismisses on an outside
  press, and one confirmation submits exactly one simulated order.

## Verification

```bash
pnpm terminal:test              # Playwright terminal E2E
pnpm terminal:visual:evidence   # screenshots under test-results/**/terminal-visual-evidence
pnpm exec playwright test tests/browser/trading-terminal-axe.spec.ts --project=trading-terminal
pnpm verify                     # includes the terminal type-check/build
```

The visual matrix covers three skins × three densities for the default state,
the trading-dark/compact alert-dialog, drawer, menu, invalid-form, resized,
grid-selected, empty-positions, and paused states, the company/comfortable
modal pair, and domain-widget states (buy/sell hover/focus, symbol picker,
positions PnL, live order book). `tests/browser/trading-terminal-p4.spec.ts`
adds the P4 T01–T12 interaction and evidence pass; F wires it into the
`trading-terminal` Playwright project.

## Known demo limits

- Orders and positions are deterministic simulation data; there is no real
  market feed, routing, or fill engine.
- The strategy editor has no business validation rules (the existing demo had
  none). Cancel never writes an event; Save writes one strategy event and never
  executes anything.
- There is no simulated order-rejection or loading-failure branch to exercise;
  the success path and the client-side validation path are the only defined
  behaviors.
- Mobile layout is not promised. Desktop checks use 1280×800, 1440×900, and
  1920×1080; 200% zoom is exercised as a layout stress case, not a second
  responsive design.

## Out of scope

Real market data, order routing/OMS, authentication, a chart engine or quant
library (the sparkline is example-owned SVG), Workspace/docking/floating
windows, DataGrid features outside the Phase 9 beta, and mobile layout.
