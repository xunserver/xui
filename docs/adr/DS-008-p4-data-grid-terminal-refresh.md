# DS-008 — P4 DataGrid and simulation terminal refresh

- **Status:** Accepted for P4
- **Date:** 2026-12-15
- **Issue:** [#81](https://github.com/xunserver/xui/issues/81), umbrella [#53](https://github.com/xunserver/xui/issues/53)
- **Design basis:** [`P4-REQUIREMENTS.md`](../design/P4-REQUIREMENTS.md), [`P4-ARCHITECTURE-TASKS.md`](../design/P4-ARCHITECTURE-TASKS.md), [`DESIGN.md`](../design/DESIGN.md), [`TOKENS.md`](../design/TOKENS.md), [`MOTION.md`](../design/MOTION.md), [`DS-005`](./DS-005-xui-2-visual-language.md), [`DS-007`](./DS-007-desktop-layout-refresh.md)
- **Baseline:** `5d2ce999990d53d77396937b6df602fb64682de9`

## Context

P4 raises the existing beta DataGrid to a dense, Linear-inspired data surface
and refreshes the simulation trading terminal without changing the DataGrid
public API, the engine boundary, or the single `@xunserver/xui` package.
The DataGrid CSS rewrite and the P4 docs showcase introduce one internal cell
wrapper class and one pinned-edge data attribute, so the frozen CSS surface
moves even though exports, props, tokens, and behavior contracts do not.

## Decisions

- **Additive internal CSS hooks only.** `packages/xui/src/data-grid/styles.css`
  adds `.x-data-grid-cell-content` for truncation/layout inside a cell and
  `data-pinned-edge` (`left`/`right`) on pinned cells and headers for the
  hairline boundary. Existing `.x-data-grid-*`, `--data-grid-*`,
  `data-selected`, `data-focused`, and `data-pinned` hooks remain valid.
- **No public API or package change.** Single package `@xunserver/xui`,
  all 49 JS subpaths, public props, DataGrid beta exports, theme names, and
  density contracts stay frozen. No Core trading semantics are added.
- **Semantic tokens only.** DataGrid consumes existing `--x-*` tokens and
  existing `--data-grid-*` component variables. No new global palette or font
  contract is introduced.
- **Terminal skin remains application-level.** `trading-light` is a terminal
  demo skin over the official `trading-light` tokens. `company.css` stays an
  independent complete theme and does not import official theme files.
- **Bundled CJK font provenance.** The terminal copies the docs Noto Sans SC
  Regular/Bold subsets byte-for-byte; both are distributed under the SIL Open
  Font License 1.1 documented in `apps/docs/public/fonts/OFL.txt` and
  `scripts/fonts/README.md`.
- **Docs and test routing centralized in the integrator role.** The
  DesignSystemPage wires `P4GridShowcase` at `#grid`/`#grid-stress`, and
  `playwright.config.ts` routes `docs-p4-*.spec.ts` to the docs project and
  `trading-terminal-p4.spec.ts` to the terminal project.
- **Generated contracts and visual baselines reviewed before update.**
  `frozen-css.json` gains the two additive hooks. DataGrid/design-system
  visual baselines change only where the P4 visual refresh is intentional and
  are reviewed with before/after evidence in `docs/release/xui-2.0-p4/`.

## Consequences

- `frozen-css.json` gains `.x-data-grid-cell-content` and `data-pinned-edge`;
  no export, prop, token, DataGrid contract, or behavior snapshot changes.
- Existing custom themes and consumers using documented hooks keep working;
  `--data-grid-header-height` and other component variables remain overridable.
- P4 browser specs run through the existing docs and terminal Playwright
  projects; no extra project is added.
- `docs/architecture.md` remains absent and is not recreated.
- No npm publish or merge is performed in this phase; #53 stays open.
