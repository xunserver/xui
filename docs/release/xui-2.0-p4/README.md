# XUI 2.0 P4 evidence — DataGrid and simulation terminal

**Issue:** [#81](https://github.com/xunserver/xui/issues/81) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53) (kept open)
**Branch:** `feat/p4-grid-terminal`
**Design basis:** [P4-REQUIREMENTS.md](../../design/P4-REQUIREMENTS.md), [P4-ARCHITECTURE-TASKS.md](../../design/P4-ARCHITECTURE-TASKS.md), [DS-008](../../adr/DS-008-p4-data-grid-terminal-refresh.md), [DESIGN.md](../../design/DESIGN.md), [TOKENS.md](../../design/TOKENS.md), [MOTION.md](../../design/MOTION.md)

This directory holds the P4 before/after browser evidence, capture scripts, contrast and performance reports, and the 58-item acceptance record.

## Provenance (code SHA, tested snapshot, evidence commit)

| Item | Value |
| --- | --- |
| Baseline code SHA | `5d2ce999990d53d77396937b6df602fb64682de9` (`origin/main`, shared with P3) |
| D1 DataGrid commit | `7100c86979bb221b6185cfabf78ba047fe5c55c2` |
| D2 terminal commit | `db3a92869c7c4265ec89cb92fc6e62024b17b2f5` |
| Planning documents commit | `95a9e68` (`docs/design/P4-REQUIREMENTS.md`, `docs/design/P4-ARCHITECTURE-TASKS.md`, workspace name removed) |
| Prior integration commits | `c4dec182e1647a5d858bcbc2e74e12fbb944d3aa` (initial P4 integration), `adfb9d03a69194e990ea74bec7f96b5226a424f2` (site-localization fix), `e93b08a91514e6549f72119d78fe10cef3cd235d` (lazy-mount/docs timeout), `937c3aba04737299fa351af23e503afb8c6743b0` (docs timeout fix); superseded by the final code SHA below; their snapshots are not used |
| **Integration / tested code SHA** | **`3cb9989e1110352fc1912672da104616d9bc128b`** — all product, showcase, capture-script, and regression-test fixes for review issues #148–#163; UI/docs/terminal/bench/stress/contrast artifacts and all logs under `after-3cb9989/` were re-captured/re-run at this SHA after rebuilding package, docs, terminal, and the external fixture |
| **Test fixes** | `ab1e55256d9a538e648ea16aaf8703b1977d964a` — adds the A→B timer-stop regression assertion in `docs-p4-stress.spec.ts`; `ac4f0b02f0ed7f3008fa9eeee2346f866a3c16c2` — returns the T07 tab-cycle test to the selected rows after its virtualized last-row reachability check. Both are test-only; all suite logs were refreshed on the merged tree. |
| **Main merge** | `2f62b4d794ce6306d8a287e838f05c6bb4bb9417` — merges `origin/main` `490679b` (`chore: version packages for 1.0.0-rc.1`) and resolves the generated docs conflicts with `scripts/docs/build.mjs`; runtime/UI source delta from `3cb9989` is only `packages/xui/package.json` version (`1.0.0-rc.1`) plus CHANGELOG/changeset/docs-generated version metadata |
| **Tested snapshot** | UI/evidence captures at clean working tree `3cb9989e1110352fc1912672da104616d9bc128b` (product/UI/evidence sources) on 2026-12-15T09:10Z–09:40Z UTC; final merged tree (`2f62b4d` + test fixes) verified locally on 2026-12-15T10:03Z–10:20Z UTC with `@xunserver/xui 1.0.0-rc.1`; external fixture rebuilt byte-identically against the integrated public package (`main.js` `b2a13c00…`, `main.css` `c68f3b91…`); perf fixture retested in two controlled 5-round batches plus a contemporaneous baseline recheck, and stress scene B in two 5-round batches; all raw warmup/measured JSON and per-round `loadavg` are preserved under `after-3cb9989/browser-metrics/`, `baseline-recheck/`, and `perf-probe/` |
| **Evidence commit** | The commit on top of `ac4f0b02f0ed7f3008fa9eeee2346f866a3c16c2` that updates `docs/release/xui-2.0-p4/` (documentation/evidence/scripts/logs only; no runtime or product source changes) |

The `before-5d2ce99/` files are copied byte-for-byte from the baseline evidence package collected at `5d2ce99`, except `before-5d2ce99/grid/` which was re-captured against the baseline code with the corrected `capture-grid.mjs` init-script argument order so each labeled theme/density/language actually rendered; `after-3cb9989/` was captured at the integration SHA with the same scripts and the same external fixture source rebuilt against the integrated public package. No baseline image is reused as an after image, and no trading-light before image is fabricated: `trading-light` is an application-level P4 addition captured only in `after-3cb9989/` and listed as `p4-after-only` where it has no baseline counterpart.

## Review remediation (#148–#163)

| Issue | Fix in code/evidence | Regression / evidence |
| --- | --- | --- |
| #148 Watchlist focus | `WatchlistRow` forwards a row ref to `Table.Row`; parent tracks row refs and moves DOM focus on Arrow/Home/End. | `trading-terminal-p4` T03 consecutive ArrowDown/Down/Up/Home/End and `activeElement` through all 8 symbols. |
| #149 OrderEntry precision | Quantity requires finite positive whole number; price requires finite positive 0.01 increment; normalized values used in summary, order, confirm detail, and log. | `trading-terminal-p4` T06 empty/0/negative/1e999/0.5/190.505/0.005/0.01 and post-submit consistency. |
| #150 capture theme/density | `capture-grid.mjs` passes `{ theme, density, lang }` as init-script arg; fixture metrics and docs `data-x-theme` verified in fresh contexts. | Re-captured `after-3cb9989/grid` (118) and corrected baseline `before-5d2ce99/grid` (118); `docs-p4-grid` DG-C02/A07 glyph tests assert `data-x-theme`. |
| #151 evidence logs tracked | `.gitignore` exception keeps `after-*/logs/*.log`. | 25 final logs under `after-3cb9989/logs/`. |
| #152 theme/DPR contrast | `contrast-report.mjs` uses a fresh context/page per theme and asserts theme; glyph test uses fresh contexts and asserts root `data-x-theme` for both themes and DPR 1/2. | `contrast-report.json` 20/20 passed; `docs-p4-grid` DG-C02/A07 and non-sortable-header test. |
| #153 single-selection canonical state | `useGridState` supports a `transform`; DataGrid canonicalizes `rowSelection` for none/single (valid row ids, one row) in initial/internal/controlled snapshots and callbacks. | `tests/components/data-grid.test.tsx` single-mode normalization; `docs-p4-grid` DG-C06/C07/D08. |
| #154 narrow pinned focus | `scrollColumnIntoView` keeps leading edge clear when a column is wider than usable pinned space; columns demo removes pinning under 520px while preserving state. | `docs-p4-grid` DG-D07 at 320/390; DG-C05 pinned overlap assertions; `docs-p4-stress` DG-D01/D02/D05/D06/D08. |
| #155/#157 evidence/report numbers and coverage | Regenerated pair-diff, contrast, perf report, manifests, acceptance, and README from final artifacts; added coverage for every acceptance claim. | `after-3cb9989/`, `pair-diff.json`, `perf-report.json`, `manifest.json`, `SHA256SUMS`. |
| #156 direct B and A→B isolation | `useShowcaseSection` uses a single `none|grid|grid-stress` active state initialized to `none` for hydration; direct `#grid-stress` mounts only scene B; A→B unmounts scene A and stops its 250ms interval. | `docs-p4-stress` direct-entry and A→B jump test, including an instrumented timer probe asserting every pre-jump interval id is cleared/stopped; perf-probe per-round isolation fields all 10 rounds `sceneABasic=0`, `sceneARealtime=0`, `stressGrid=1`; page errors 0. |
| #158 controlled performance retest | Two 5-round after fixture batches plus contemporaneous baseline recheck, two 5-round stress B batches, 7-round Node benchmark; >10% risks enumerated with explanation/retest condition; stress B action cell uses lightweight chip and cached amount formatter, A unmounted; no load reduction. | `perf-report.json` (`unexplainedRiskCount: 0`), raw JSON in `after-3cb9989/browser-metrics/run-*`, `baseline-recheck/`, `perf-probe/run-*`, `bench/`. |
| #159 step while paused/static | Realtime Step is enabled at all times and advances a non-repeating phase; static previews no longer disable the step action. | `docs-p4-grid` DG-F01/F02/F03; `docs-p4-stress` simulation test; `docs/components/examples/data-grid/realtime.tsx`. |
| #160 width demo 1440 | Width demo applies requested width literally and scrolls the outer stage horizontally instead of clamping to 100%. | `docs-p4-grid` widths 320–1440 assertions; recaptured width shots. |
| #161 realtime test stability | Realtime assertions use `expect.poll` around DOM mutation; reduced-motion keeps selection and focus. | `docs-p4-grid` DG-F tests pass locally and in CI. |
| #162 non-sortable action header | Sort-icon padding applies only inside `.x-data-grid-sort`, so non-sortable action headers keep full label in both languages. | `docs-p4-grid` non-sortable header test across themes/densities/DPR/en; recaptured grid shots. |
| #163 real 200% visibility | Stress focus/scroll actions reveal the focused cell or last row in the real `720×450 DPR 2` browser window; capture adds zoom200 focus and last-row shots. | `docs-p4-stress` zoom200 assertions (focused cell and `row-99999` inside `innerHeight`); `p4/shots/p4-scene-b-stress-zoom200*.png`. |

## Environment and fixed inputs

- **Host:** AMD Ryzen 7 5700G (8 vCPU), Ubuntu 24.04.5 LTS, Linux 6.8.0-151-generic x86_64; headless Chromium software rendering, no exposed GPU device.
- **Tools:** Node `v24.21.0`, pnpm `11.25.0`, lockfile SHA-256 `78472d35617353efd318aa35816fa713121441d5c578d5050f841634fe13aa75`, Playwright `1.55.0`, Chromium `140.0.7339.16` (`chromium-1187`), run from the repository workspace.
- **Shared host note:** other Orca worktrees (separate projects) were active on the same host during parts of the evidence window; per-round `loadavg` is preserved in the raw `/var/tmp` captures and repeated in the committed raw JSON. Two controlled fixture batches and a contemporaneous baseline recheck separate host drift from product changes; every >10% metric is enumerated in `perf-report.json` `risks` with explanation, disposition, and retest condition.
- **Grid external fixture:** public `@xunserver/xui` dist only (`fixtureVersion` verified in `after-3cb9989/grid/grid-manifest.json`), 100000 rows × 12 columns, rowHeight 28, overscan 8, seed 81, stream 424242, viewport 1440×900, grid height 640, two realtime columns.
- **Terminal:** application seed `20261207`, stream seed `424242`, 250ms ticker, `?static=1` deterministic snapshots, `?fixture=empty-orders` app-owned empty Orders fixture, `?empty=1` positions empty state. Skins: `trading-dark`, `company`, `trading-light`; densities `compact`, `default`, `comfortable`.
- **Capture defaults:** DPR 1 unless marked DPR 2, `reducedMotion: 'reduce'`, animations disabled, caret hidden, `timezoneId: 'UTC'`, bundled Noto Sans SC for docs/terminal, DejaVu for the component visual suite.

## Contents

| Path | Contents |
| --- | --- |
| `before-5d2ce99/` | Baseline snapshots: `grid/shots/` 118 PNG + `grid-manifest.json` (theme/density-corrected capture); `terminal/shots/` 130 PNG + `terminal-manifest.json`; `terminal/shots-d/` 28 PNG + `terminal-d-manifest.json`; D-flow WebM videos (2); `bench/bench-summary.json`; `browser-metrics/browser-perf-summary.{json,md}`; `baseline-manifest.json` |
| `after-3cb9989/` | Same-key after captures: grid 118, terminal 130, terminal-d 28; **after-only** P4 captures `p4/shots/` 140 + `p4-manifest.json` (scene A/B, 9-widget × 3-skin × 3-density matrix, real-browser 200% zoom focus/last, light skin); `visual/` 61 terminal visual evidence PNGs; `p4-terminal/` 53 Playwright P4 flow screenshots; `perf-probe/` two 5-round batches with raw JSON; `bench/` 7-round raw samples + command log; `browser-metrics/run-1` and `run-2` with raw warmup/measured JSON, traces, summaries, logs, and loadavg; `baseline-recheck/` with raw baseline recheck samples/loadavg; `logs/` (25 logs including verify, architecture, docs check/build, docs tests, site check, visual baselines, P4 browser runs, terminal suites, show-cases/regressions, captures, contrast and benchmark check) |
| `pair-diff.json` | 276 same-key pairs (grid 118, terminal 130, terminal-d 28): **240 changed, 36 unchanged, 0 added, 0 removed**; 140 after-only P4 captures listed separately; 0 fabricated pairs |
| `contrast-report.json` | 20 painted text/outline contrast samples (docs scene A dark/light; terminal 3 skins): **20 passed, 0 failed** |
| `perf-report.json` | Combined two-batch external fixture before/after/recheck with per-run and combined median/p95 and every >10% risk explained, 7-round Node benchmark comparison, and two-batch stress scene B measurement with isolation and explanation |
| `capture.mjs` | P4 after-only capture script: scene A blocks, scene B states, real-browser 200% zoom equivalent (`720×450 DPR 2` docs, `640×400 DPR 2` terminal), light skin matrix, 9 independent widget probes × 3 skins × 3 densities. Scene A/B lazy-mount on the `#grid` / `#grid-stress` entries or when scrolled into view, so other design-system pages do not pay for the 100000-row grid. |
| `perf-probe.mjs` | Scene B multi-round scroll probe (2 warmup + 5 measured, same 210-frame trajectory, records per-round isolation and page errors) |
| `contrast-report.mjs` | Computed text/outline contrast sampler (fresh context per theme) |
| `pair-diff.mjs`, `perf-report.mjs` | Pair and report generators used for this snapshot |
| `scripts/` | Unchanged baseline capture scripts (`capture-grid.mjs`, `capture-terminal.mjs`, `capture-terminal-d.mjs`, `collect-browser-perf.mjs`, `run-dg-bench.mjs`, `build-fixture.mjs`, `serve-static.mjs`, `serve-dummies.mjs`, `smoke-fixture.mjs`) used for the paired runs |
| `acceptance.md` | 58-item acceptance matrix (4 demos A–D + 42 DG + 12 T) with results, observations, entry URLs, steps, versions, and evidence paths |
| `manifest.json` / `SHA256SUMS` | Root manifest and checksums for this evidence snapshot |

Image totals: 276 before + 276 after paired + 254 after-only (140 P4 capture + 61 terminal visual + 53 P4 Playwright) = **806 PNGs** (plus 2 before and 2 after D-flow WebM videos).

## Before/after pairing

- `before-5d2ce99/grid/grid-manifest.json` and `after-3cb9989/grid/grid-manifest.json` share 118 identical keys: official double-theme × three densities, custom theme, long header/60px column, focus/selected/hover DPR 1/2, sorting, pinned left/right, resize/reorder, empty state/ReactNode, realtime 250ms + paused, row-height 24/28/32/40 matrix, widths 320/390/640/960/1440, data volumes 0/1/10/10000/100000, docs data-grid pages, design-system workbench, vite fixture. Both sides were captured with theme/density/language init values passed correctly and verify `theme`, `density`, and `data-x-theme` metadata.
- `terminal` manifests share 130 keys across the two baseline skins (`trading-dark`, `company`): skin × density matrix, three desktop viewports default/resized, C static set (34 images), domain widget probes (82 images). `terminal-d` shares 28 D-flow step images (13 steps × 2 skins) and videos.
- Pairing compares SHA-256 per key. The 36 unchanged terminal images are expected surfaces not affected by the P4 CSS (for example static/hidden variants); every grid pair changed because the DataGrid visual surface changed intentionally.
- After-only images cover the new P4 surfaces: scene A/B blocks (both themes × three densities plus zh/en and 390 narrow), stress states (middle/last/hidden column/200% zoom focus+last), `trading-light` 3 densities, 1280/1920 layouts, empty positions/orders, invalid form, real 200% zoom, plus the 61 terminal visual matrix images (three skins × three densities, states, widgets) and 53 Playwright P4 flow images including `T06-real-browser-200-percent-zoom.png` and `T07-empty-orders-after-submit.png`.

## Performance summary (details in `perf-report.json`)

- **Same-condition external fixture (before → after, 2 after batches × 5 measured + contemporaneous baseline recheck 5 measured; raw JSON and loadavg preserved):**
  - Scroll frame p50 is **16.7 ms** in every round before, recheck, and after; scroll p95 is **16.8 ms** in the original baseline, **33.3 ms** in the contemporaneous baseline recheck, and **33.3/33.4 ms** in the two after batches. Because the recheck reproduces the p95 shift with identical p50, mounted rows (40), range/identity mismatches (0), and no fixture change, this is recorded as a shared-host frame-pacing environment shift (`environment-shift-confirmed-by-contemporaneous-baseline`), with per-round p95 and dropped-frame deltas preserved.
  - Mount-to-visible and navigation-to-visible moved from 10.7/193.1 ms (original baseline) to 14.5/268.5 ms combined after; the contemporaneous baseline recheck measured 14.7/273.4 ms, confirming the same host-load shift. Drag mutation-to-rAF p50/p95 is 14.25/16.25 ms after vs 14.05/15.50 ms before; 250ms tick count 120 and subscription peak 62; 250ms DOM mutation delay p50/p95 9.95/12.32 ms after vs 9.4/10.0 ms before; 20Hz DOM mutation delay p50/p95 13.88/16.36 ms after vs 14.8/16.2 ms before, 600 ticks, long tasks 0–1, subscriptions 80.
  - **All 12 metrics exceeding 10%** in any run/combined median or p95 are enumerated in `perf-report.json` `sameConditionExternalFixture.risks` with disposition, explanation, and retest condition (`unexplainedRiskCount: 0`): mount/nav/scroll-p95 are environment-shift-confirmed by the baseline recheck; dropped-frame counts (after median 28.5 vs original 1, recheck 14, with overlapping ranges and identical p50/p95), sub-millisecond drag pointermove-to-rAF quantization, 250ms publish-to-rAF phase, and 250ms DOM mutation p95 remain explicitly accepted risks with retest conditions; 20Hz publish-to-rAF is the documented phase-sensitive beat metric and is explained-and-retested.
- **Node benchmark (7 rounds at `3cb9989`, frozen `scenario.json`/`baseline.json`):** `bench:data-grid:check` exit 0 (tolerance 50%, final check log calibration 14.7 ms / 7-round summary 14.9 ms, mounted rows 41); all structural metrics exactly `mountedRows=41, visibleCells=492, realtimeSubscriptions=82, frameSubscriptions=1000, updatesPerKeyPerFrame=1`. Raw medians differ by −1.8% to +8.8%; normalized medians by −5.8% to +5.8% (largest `sortMs` +4.5%); raw p95s differ by −9.0% to +3.0%. `sortMs` normalized p95 is +15.1% because one round reached 2.272 vs 2.021 second-highest (all other rounds inside the baseline band); recorded as an explicit risk with retest condition in `nodeBenchmark.risks`.
- **Stress showcase scene B (2 batches × 5 measured, 210-frame trajectory):** scroll frame p50 **16.7–16.8 ms** (combined median 16.725), p95 **33.4 ms** median (run 1 values 33.4, 50, 50, 33.4, 33.4; run 2 all 33.4–33.46; combined p95 50), horizontal p95 median 16.78 ms, vertical p95 median 42.07 ms; dropped-frame estimate median 107/210 (96–123); max mounted 40 rows / 480 cells; subscriptions 62; range/first-row mismatches 0; page errors 0; all 10 rounds report `sceneABasic=0`, `sceneARealtime=0`, `stressGrid=1`. This is a different fixture (docs shell/scene B DOM, pinned action column, always-running 250ms simulation) from the external fixture; optimization includes lightweight action chip (no Button per row), cached amount formatter, and active-section unmounting of scene A.

## Real browser 200% and CSS zoom

- **Docs scene A/B real 200%:** `docs-p4-stress.spec.ts` opens a real browser context at `720×450` CSS viewport with `deviceScaleFactor: 2` (200% of 1440×900) with no CSS `zoom`, verifies page overflow 0, focus outline 2px solid after `focusCell`, and that both the focused cell and `row-99999` are inside `innerHeight`; captures `p4-scene-b-stress-zoom200__...__720x450-dpr2.png` and `p4-scene-b-stress-zoom200-last__...__720x450-dpr2.png` for both themes (`cssZoom: ""`, `innerWidth: 720`, DPR 2 in manifest).
- **Terminal real 200%:** `T06 stays operable at real browser 200% page zoom (640×400 CSS px, DPR 2)` opens a real context at `640×400` DPR 2 (200% of 1280×800, no CSS zoom), fills quantity/price, opens the confirm dialog, verifies Cancel/Confirm visible and reachable, Escape closes and returns focus, confirms once and verifies order count +1; screenshot `p4-terminal/T06-real-browser-200-percent-zoom.png` and `p4/shots/p4-terminal-real-zoom200__trading-light__default__640x400-dpr2.png`.
- **CSS zoom only a stress test:** `T06 CSS zoom stress keeps the minimum panel reachable` sets `document.documentElement.style.zoom = '2'` at the 280×220 minimum panel and is labeled as stress; it is not counted as the 200% browser zoom evidence.

## Font license and contract checks

- Terminal Noto Sans SC Regular/Bold WOFF2 subsets (`examples/trading-terminal/src/assets/fonts/`) are byte-identical to the docs font assets (SHA-256 checked by `tests/architecture/p4-grid-terminal.test.ts`), under SIL Open Font License 1.1. The license text ships in `examples/trading-terminal/public/fonts/OFL.txt` and `apps/docs/public/fonts/OFL.txt` (identical hash), documented in `examples/trading-terminal/README.md` and `scripts/fonts/README.md`.
- Single package `@xunserver/xui`, 49 JS subpaths, public props/exports, DataGrid beta exports, theme names, `x-` prefix, company theme independence, and Core trading-token isolation are locked by `tests/architecture/p4-grid-terminal.test.ts` (6 tests) and existing architecture tests (40 files, 305 tests passed).
- `frozen-css.json` changes only add `.x-data-grid-cell-content` and `data-pinned-edge`; `frozen-exports.json`, `frozen-props.json`, `frozen-tokens.json`, `frozen-data-grid.json`, `frozen-visual.json` (382 baselines) and `frozen-behavior.md` are unchanged. `pnpm contracts:check` passes; `X_VISUAL_BASELINES=1 pnpm test:visual` passes 19 tests / 16 skipped without updating any committed baseline image (DataGrid is not a committed component baseline surface; terminal visuals are evidence output).
- `pnpm docs:build` regenerated docs artifacts; `pnpm docs:check`, `pnpm test:docs` (6 files / 181 tests), and `pnpm site:check` (13 tests incl. English/Chinese language guards and site iframe/axe) pass; `pnpm verify` passes (103 test files / 967 tests + consumer typecheck + pack dry-run + contracts + 4 timezone runs of 150 tests each). Final browser suites: `docs-p4-grid` + `docs-p4-stress` 25 passed; `docs-showcase` 12 passed; company regression 1 passed; docs forms combobox 1 passed; `trading-terminal-p4` 27 passed; terminal existing 16 passed; terminal axe 4 passed; terminal visual 4 passed (61 PNGs).

## Reproduce

```bash
pnpm install --frozen-lockfile
pnpm build && pnpm docs:build && pnpm terminal:build
pnpm --filter "./fixtures/**" run build
# external fixture against integrated public package:
node docs/release/xui-2.0-p4/scripts/build-fixture.mjs "$PWD" \
  /var/tmp/xui-p4-after-3cb9989/fixture-source /var/tmp/xui-p4-after-3cb9989/fixture-dist
# start preview servers on isolated ports, then point the scripts at them:
#   fixture static 4710, docs preview 4290, vite fixture 4273, terminal preview 4280
export X_EVIDENCE_DIR=/var/tmp/xui-p4-after-3cb9989/evidence
export X_FIXTURE_BASE=http://127.0.0.1:4710 X_DOCS_BASE=http://127.0.0.1:4290
export X_VITE_FIXTURE_BASE=http://127.0.0.1:4273 X_TERMINAL_BASE=http://127.0.0.1:4280
export X_FIXTURE_DIST=/var/tmp/xui-p4-after-3cb9989/fixture-dist
node docs/release/xui-2.0-p4/scripts/capture-grid.mjs 3cb9989e1110352fc1912672da104616d9bc128b
node docs/release/xui-2.0-p4/scripts/capture-terminal.mjs 3cb9989e1110352fc1912672da104616d9bc128b
node docs/release/xui-2.0-p4/scripts/capture-terminal-d.mjs 3cb9989e1110352fc1912672da104616d9bc128b
node docs/release/xui-2.0-p4/capture.mjs 3cb9989e1110352fc1912672da104616d9bc128b /var/tmp/xui-p4-after-3cb9989/evidence/p4
node docs/release/xui-2.0-p4/scripts/collect-browser-perf.mjs warmup 3cb9989e1110352fc1912672da104616d9bc128b
node docs/release/xui-2.0-p4/scripts/collect-browser-perf.mjs measured 3cb9989e1110352fc1912672da104616d9bc128b
node docs/release/xui-2.0-p4/scripts/collect-browser-perf.mjs summarize 3cb9989e1110352fc1912672da104616d9bc128b
node docs/release/xui-2.0-p4/perf-probe.mjs 3cb9989e1110352fc1912672da104616d9bc128b /var/tmp/xui-p4-after-3cb9989/evidence/perf-probe/run-1
node docs/release/xui-2.0-p4/contrast-report.mjs 3cb9989e1110352fc1912672da104616d9bc128b docs/release/xui-2.0-p4/contrast-report.json
# paired before/after diff and report:
node docs/release/xui-2.0-p4/pair-diff.mjs docs/release/xui-2.0-p4/before-5d2ce99 docs/release/xui-2.0-p4/after-3cb9989 docs/release/xui-2.0-p4/pair-diff.json
node docs/release/xui-2.0-p4/perf-report.mjs after-3cb9989
# browser suites (isolated offset):
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/docs-p4-grid.spec.ts tests/browser/docs-p4-stress.spec.ts
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/trading-terminal-p4.spec.ts --project=trading-terminal
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/trading-terminal-visual.spec.ts --project=trading-terminal
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/trading-terminal.spec.ts --project=trading-terminal
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/trading-terminal-axe.spec.ts --project=trading-terminal
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/docs-showcase.spec.ts --project=docs
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/design-system-regressions.spec.ts --project=company-theme
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/docs-forms.spec.ts --project=docs -g "combobox allows manual scroll while focused and restores the ring on keyboard navigation"
X_VISUAL_BASELINES=1 pnpm test:visual
pnpm bench:data-grid:check
```

## Known limitations and boundaries

- **T06 failure branch:** the simulated store has no order-rejection/loading-failure path; only client-side validation, cancel/no-submit, single confirmation, and success synchronization exist. Marked N/A for the rejection branch in `acceptance.md`.
- **T10 strategy validation error:** the demo has no existing business validation rule; no error state was invented. Cancel/save/Advanced/scroll/focus are verified; validation error is marked N/A.
- **`docs/architecture.md`:** absent in this tree and not recreated; ADR/design docs/architecture tests remain authoritative (same as P3).
- **Baseline gaps:** scene A/B, the P4 showcase, `trading-light` terminal skin, real-browser 200% zoom proof, and the new P4 interaction states did not exist at `5d2ce99`; they are captured only after and flagged as after-only rather than paired with old images.
- **Shared host load:** other projects ran on the shared host during evidence collection; the two after fixture batches, the contemporaneous baseline recheck, and two stress B batches preserve raw samples and per-round `loadavg`. The 12 >10% fixture risks and 1 benchmark p95 risk are enumerated with explanations and retest conditions in `perf-report.json`; no benchmark scenario, load, shape, or threshold was reduced.
- **No npm publish, no merge, #53 stays open:** only the branch commits and their PR were produced. `pnpm verify`, `docs:check`, `test:docs`, `site:check`, contracts, benchmark check, browser P4 suites, terminal suites, and visual baseline checks passed at `3cb9989`.
