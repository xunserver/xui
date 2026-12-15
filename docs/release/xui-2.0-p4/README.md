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
| Prior integration commits | `c4dec182e1647a5d858bcbc2e74e12fbb944d3aa` (initial P4 integration) and `adfb9d03a69194e990ea74bec7f96b5226a424f2` (site-localization fix); superseded by `e93b08a`; their snapshots are not used |
| **Integration code SHA** | **`937c3aba04737299fa351af23e503afb8c6743b0`** — all product/UI/test changes through lazy-mounted #grid/#grid-stress showcase, workbench-scoped regression test, company divider probe update, and the 90s docs-project Playwright timeout config; tested UI/evidence snapshot remains `e93b08a` (the only delta is `playwright.config.ts` docs-project timeout, no assertion/coverage/UI change) |
| **Tested snapshot** | Clean working tree at `e93b08a91514e6549f72119d78fe10cef3cd235d` on 2026-12-15T05:00Z–05:20Z UTC; all UI/docs/terminal/bench/stress/contrast `after-e93b08a/` artifacts and logs were re-captured there after `pnpm build`, `pnpm docs:build`, `pnpm terminal:build`, fixture verification, and `pnpm verify`. The browser perf-probe summaries (`after-e93b08a/browser-metrics/`) were measured at `c4dec18`; `adfb9d0`/`e93b08a` only change docs/examples/showcase/tests and the company fixture probe, and the rebuilt public package + external fixture are byte-identical (`main.js` `cb134a3c…`, `main.css` `bd5f160f…`). |
| **Evidence commit** | The commit that updates `docs/release/xui-2.0-p4/` on top of `e93b08a` (documentation/evidence/scripts only; no runtime or product source changes) |

The `before-5d2ce99/` files are copied byte-for-byte from the baseline evidence package collected at `5d2ce99`. The `after-e93b08a/` paired files were re-captured at the integration SHA with the same baseline scripts and the same external fixture source (fixture build verified byte-identical) rebuilt against the integrated public package. No baseline image is reused as an after image, and no trading-light before image is fabricated: `trading-light` is an application-level P4 addition captured only in `after-e93b08a/` and listed as `p4-after-only` where it has no baseline counterpart.

## Environment and fixed inputs

- **Host:** AMD Ryzen 7 5700G (8 vCPU), Ubuntu 24.04.5 LTS, Linux 6.8.0-151-generic x86_64; headless Chromium software rendering, no exposed GPU device.
- **Tools:** Node `v24.21.0`, pnpm `11.25.0`, lockfile SHA-256 `78472d35617353efd318aa35816fa713121441d5c578d5050f841634fe13aa75`, Playwright `1.55.0`, Chromium `140.0.7339.16` (`chromium-1187`), run from the repository workspace.
- **Shared host note:** other Orca worktrees (separate projects) were running tests on the same host during parts of the evidence window; `loadavg` is recorded per round in the raw `/var/tmp` capture JSON and repeated in the performance summaries. Same-condition metrics were repeated (browser probe recheck + 7-round Node benchmark) to separate load noise from regressions.
- **Grid external fixture:** public `@xunserver/xui` dist only (`fixture-source` verified byte-identical when rebuilt at `e93b08a`, hashes in `after-e93b08a/grid/grid-manifest.json` `fixtureVersion`), 100000 rows × 12 columns, rowHeight 28, overscan 8, seed 81, stream 424242, viewport 1440×900, grid height 640, two realtime columns.
- **Terminal:** application seed `20261207`, stream seed `424242`, 250ms ticker, `?static=1` deterministic snapshots, `?fixture=empty-orders` app-owned empty Orders fixture, `?empty=1` positions empty state. Skins: `trading-dark`, `company`, `trading-light`; densities `compact`, `default`, `comfortable`.
- **Capture defaults:** DPR 1 unless marked DPR 2, `reducedMotion: 'reduce'`, animations disabled, caret hidden, `timezoneId: 'UTC'`, bundled Noto Sans SC for docs/terminal, DejaVu for the component visual suite.

## Contents

| Path | Contents |
| --- | --- |
| `before-5d2ce99/` | Baseline snapshots: `grid/shots/` 118 PNG + `grid-manifest.json`; `terminal/shots/` 130 PNG + `terminal-manifest.json`; `terminal/shots-d/` 28 PNG + `terminal-d-manifest.json`; D-flow WebM videos; `bench/bench-summary.json`; `browser-metrics/browser-perf-summary.{json,md}`; `baseline-manifest.json` |
| `after-e93b08a/` | Same-key after captures: grid 118, terminal 130, terminal-d 28; **after-only** P4 captures `p4/shots/` 56 + `p4-manifest.json` (scenes A/B, 200% zoom, light skin); `visual/` 61 terminal visual evidence PNGs; `p4-terminal/` 52 Playwright P4 flow screenshots; `perf-probe/`; `bench/`; `browser-metrics/` + `recheck/`; `logs/` (14 logs including verify, architecture, docs, test-docs, site-check, terminal, P4 browser runs, docs-showcase and the fixed regression tests) |
| `pair-diff.json` | 276 same-key pairs (grid 118, terminal 130, terminal-d 28): **240 changed, 36 unchanged, 0 added, 0 removed**; 56 after-only P4 captures listed separately; 0 fabricated pairs |
| `contrast-report.json` | 20 painted text/outline contrast samples (docs scene A dark/light; terminal 3 skins): **20 passed, 0 failed** |
| `perf-report.json` | Same-condition external fixture before/after/recheck, 7-round Node benchmark comparison, and stress showcase scene B multi-round measurement with explanation |
| `capture.mjs` | P4 after-only capture script: scene A blocks, scene B states, real-browser 200% zoom equivalent (`720×450 DPR 2` docs, `640×400 DPR 2` terminal), light skin matrix. Scene A/B lazy-mount on the `#grid` / `#grid-stress` entries or when scrolled into view, so other design-system pages do not pay for the 100000-row grid. |
| `perf-probe.mjs` | Scene B multi-round scroll probe (2 warmup + 5 measured, same 210-frame trajectory) |
| `contrast-report.mjs` | Computed text/outline contrast sampler |
| `pair-diff.mjs`, `perf-report.mjs` | Pair and report generators used for this snapshot |
| `scripts/` | Unchanged copies of the baseline capture scripts (`capture-grid.mjs`, `capture-terminal.mjs`, `capture-terminal-d.mjs`, `collect-browser-perf.mjs`, `run-dg-bench.mjs`, `build-fixture.mjs`, `serve-static.mjs`, `serve-dummies.mjs`, `smoke-fixture.mjs`) used for the paired runs |
| `acceptance.md` | 58-item acceptance matrix (4 demos A–D + 42 DG + 12 T) with results, observations, entry URLs, steps, versions, and evidence paths |
| `manifest.json` / `SHA256SUMS` | Root manifest and checksums for this evidence snapshot |

Image totals: 276 before + 276 after paired + 169 after-only (56 P4 capture + 61 terminal visual + 52 P4 Playwright) = **721 PNGs** (plus 2 before and 2 after D-flow WebM videos).

## Before/after pairing

- `before-5d2ce99/grid/grid-manifest.json` and `after-e93b08a/grid/grid-manifest.json` share 118 identical keys: official double-theme × three densities, custom theme, long header/60px column, focus/selected/hover DPR 1/2, sorting, pinned left/right, resize/reorder, empty state/ReactNode, realtime 250ms + paused, row-height 24/28/32/40 matrix, widths 320/390/640/960/1440, data volumes 0/1/10/10000/100000, docs data-grid pages, design-system workbench, vite fixture.
- `terminal` manifests share 130 keys across the two baseline skins (`trading-dark`, `company`): skin × density matrix, three desktop viewports default/resized, C static set (34 images), domain widget probes (82 images). `terminal-d` shares 28 D-flow step images (13 steps × 2 skins) and videos.
- Pairing compares SHA-256 per key. The 36 unchanged terminal images are expected surfaces not affected by the P4 CSS (for example static/hidden variants); every grid pair changed because the DataGrid visual surface changed intentionally.
- After-only images cover the new P4 surfaces: scene A/B blocks (both themes × three densities plus zh/en and 390 narrow), stress states (middle/last/hidden column/200% zoom), `trading-light` 3 densities, 1280/1920 layouts, empty positions/orders, invalid form, real 200% zoom, plus the 61 terminal visual matrix images (three skins × three densities, states, widgets) and 52 Playwright P4 flow images including `T06-real-browser-200-percent-zoom.png`.

## Performance summary (details in `perf-report.json`)

- **Same-condition external fixture (before → after, 2 warmup + 5 measured at `c4dec18` snapshot with byte-identical public artifacts):** scroll frame p50 **16.7 → 16.7 ms**, p95 **16.8 → 16.8 ms** (no regression); max mounted rows 40 → 40; range/identity mismatch 0; mount-to-visible 10.7 → 11.7 ms (+9.3%); 250ms DOM mutation p50/p95 9.4/10.0 → 6.0/8.9 ms; 250ms ticks 120, subscriptions 62; 20Hz DOM mutation p50/p95 14.8/16.2 → 14.7/16.2 ms, ticks 600, long tasks 0, subscriptions 78 → 80. `20Hz publish→rAF` is a timer/rAF phase-sensitive metric (baseline README documented the same quantization); the recheck run is stored in `after-e93b08a/browser-metrics/recheck/` (publish p50/p95 4.9/8.3 ms vs first run 12.0/13.7 ms and baseline 1.8/8.0 ms, while DOM mutation delay stayed 14.9/16.3 ms and ticks 600). Dropped-frame estimate moved 1 → median 4 per 210 frames while p50/p95 stayed identical; recorded as an observation.
- **Node benchmark (7 rounds, frozen `scenario.json`/`baseline.json`):** `bench:data-grid:check` exit 0; all structural metrics exactly `mountedRows=41, visibleCells=492, realtimeSubscriptions=82, frameSubscriptions=1000, updatesPerKeyPerFrame=1`; normalized medians all under the 50% threshold (largest change `sortMs` +6.6%; `sortedInteractionMs` −1.9%, `columnModelMs` +2.4%, `virtualizerMs` +0.9%, `framePublishMs` +3.8%).
- **Stress showcase scene B (2 warmup + 5 measured, 210-frame trajectory):** scroll frame p50 **16.8 ms**, p95 **33.4 ms** (4 of 5 rounds p95 33.4 ms, one 50 ms; horizontal p95 16.7 ms, vertical p50 ~33.3 ms / p95 ~50 ms; dropped-frame estimate median 108/210); max mounted 40 rows / 480 cells; subscriptions 62; range/first-row mismatches 0; long tasks 0; page errors 0. This is a different fixture (docs shell/scene B DOM, pinned action column, always-running 250ms simulation; scene A is lazy-unmounted on direct `#grid-stress` entry) from the simpler external fixture at 16.8 ms; the same-condition fixture shows no regression. Trace comparison shows higher Layout/Paint/Layerize/FunctionCall time in the docs page context. The D1 single-sample p95 33.4 ms matches this multi-round result; it is documented as a scene-context characteristic rather than a same-condition regression.

## Real browser 200% and CSS zoom

- **Docs scene A/B real 200%:** `docs-p4-stress.spec.ts` opens a real browser context at `720×450` CSS viewport with `deviceScaleFactor: 2` (200% of 1440×900) with no CSS `zoom`, verifies page overflow 0, focus outline 2px solid after `focusCell`, and captures `p4-scene-b-stress-zoom200__...__720x450-dpr2.png` for both themes (`cssZoom: ""`, `innerWidth: 720`, DPR 2 in manifest).
- **Terminal real 200%:** `T06 stays operable at real browser 200% page zoom (640×400 CSS px, DPR 2)` opens a real context at `640×400` DPR 2 (200% of 1280×800, no CSS zoom), fills quantity/price, opens the confirm dialog, verifies Cancel/Confirm visible and reachable, Escape closes and returns focus, confirms once and verifies order count +1; screenshot `p4-terminal/T06-real-browser-200-percent-zoom.png` and `p4/shots/p4-terminal-real-zoom200__trading-light__default__640x400-dpr2.png`.
- **CSS zoom only a stress test:** `T06 CSS zoom stress keeps the minimum panel reachable` sets `document.documentElement.style.zoom = '2'` at the 280×220 minimum panel and is labeled as stress; it is not counted as the 200% browser zoom evidence.

## Font license and contract checks

- Terminal Noto Sans SC Regular/Bold WOFF2 subsets (`examples/trading-terminal/src/assets/fonts/`) are byte-identical to the docs font assets (SHA-256 checked by `tests/architecture/p4-grid-terminal.test.ts`), under SIL Open Font License 1.1. The license text ships in `examples/trading-terminal/public/fonts/OFL.txt` and `apps/docs/public/fonts/OFL.txt` (identical hash), documented in `examples/trading-terminal/README.md` and `scripts/fonts/README.md`.
- Single package `@xunserver/xui`, 49 JS subpaths, public props/exports, DataGrid beta exports, theme names, `x-` prefix, company theme independence, and Core trading-token isolation are locked by `tests/architecture/p4-grid-terminal.test.ts` (6 tests) and existing architecture tests (40 files, 305 tests passed).
- `frozen-css.json` changes only add `.x-data-grid-cell-content` and `data-pinned-edge`; `frozen-exports.json`, `frozen-props.json`, `frozen-tokens.json`, `frozen-data-grid.json`, `frozen-visual.json` (382 baselines) and `frozen-behavior.md` are unchanged. `pnpm contracts:check` passes; `pnpm test:visual` passes all 19 non-skipped visual baseline tests without updating any committed baseline image (DataGrid is not a committed component baseline surface; terminal visuals are evidence output).
- `pnpm docs:build` regenerated docs artifacts; `pnpm docs:check`, `pnpm test:docs` (6 files / 181 tests), and `pnpm site:check` (13 tests incl. English/Chinese language guards and site iframe/axe) pass; `pnpm verify` passes (103 test files / 966 tests + consumer typecheck + pack dry-run + contracts + 4 timezone runs).

## Reproduce

```bash
pnpm install --frozen-lockfile
pnpm build && pnpm docs:build && pnpm terminal:build
pnpm --filter "./fixtures/**" run build
# external fixture against integrated public package:
node docs/release/xui-2.0-p4/scripts/build-fixture.mjs "$PWD" \
  /var/tmp/xui-p4-after-e93b08a/fixture-source /var/tmp/xui-p4-after-e93b08a/fixture-dist
# start preview servers on isolated ports, then point the scripts at them:
#   fixture static 4710, docs preview 4290, vite fixture 4273, terminal preview 4280
export X_EVIDENCE_DIR=/var/tmp/xui-p4-after-e93b08a
export X_FIXTURE_BASE=http://127.0.0.1:4710 X_DOCS_BASE=http://127.0.0.1:4290
export X_VITE_FIXTURE_BASE=http://127.0.0.1:4273 X_TERMINAL_BASE=http://127.0.0.1:4280
export X_FIXTURE_DIST=/var/tmp/xui-p4-after-e93b08a/fixture-dist
node docs/release/xui-2.0-p4/scripts/capture-grid.mjs e93b08a91514e6549f72119d78fe10cef3cd235d
node docs/release/xui-2.0-p4/scripts/capture-terminal.mjs e93b08a91514e6549f72119d78fe10cef3cd235d
node docs/release/xui-2.0-p4/scripts/capture-terminal-d.mjs e93b08a91514e6549f72119d78fe10cef3cd235d
node docs/release/xui-2.0-p4/capture.mjs e93b08a91514e6549f72119d78fe10cef3cd235d /var/tmp/xui-p4-after-e93b08a/p4
node docs/release/xui-2.0-p4/scripts/collect-browser-perf.mjs warmup e93b08a91514e6549f72119d78fe10cef3cd235d
node docs/release/xui-2.0-p4/scripts/collect-browser-perf.mjs measured e93b08a91514e6549f72119d78fe10cef3cd235d
node docs/release/xui-2.0-p4/scripts/collect-browser-perf.mjs summarize e93b08a91514e6549f72119d78fe10cef3cd235d
node docs/release/xui-2.0-p4/perf-probe.mjs e93b08a91514e6549f72119d78fe10cef3cd235d /var/tmp/xui-p4-after-e93b08a/perf-probe
node docs/release/xui-2.0-p4/contrast-report.mjs e93b08a91514e6549f72119d78fe10cef3cd235d docs/release/xui-2.0-p4/contrast-report.json
# paired before/after diff and report:
node docs/release/xui-2.0-p4/pair-diff.mjs docs/release/xui-2.0-p4/before-5d2ce99 docs/release/xui-2.0-p4/after-e93b08a docs/release/xui-2.0-p4/pair-diff.json
node docs/release/xui-2.0-p4/perf-report.mjs
# browser suites (isolated offset):
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/docs-p4-grid.spec.ts tests/browser/docs-p4-stress.spec.ts
X_PW_PORT_OFFSET=3000 pnpm exec playwright test tests/browser/trading-terminal-p4.spec.ts tests/browser/trading-terminal-axe.spec.ts --project=trading-terminal
X_PW_PORT_OFFSET=3000 pnpm terminal:test && X_PW_PORT_OFFSET=3000 pnpm terminal:visual:evidence
```

## Known limitations and boundaries

- **T06 failure branch:** the simulated store has no order-rejection/loading-failure path; only client-side validation, cancel/no-submit, single confirmation, and success synchronization exist. Marked N/A for the rejection branch in `acceptance.md`.
- **T10 strategy validation error:** the demo has no existing business validation rule; no error state was invented. Cancel/save/Advanced/scroll/focus are verified; validation error is marked N/A.
- **`docs/architecture.md`:** absent in this tree and not recreated; ADR/design docs/architecture tests remain authoritative (same as P3).
- **Baseline gaps:** scene A/B, the P4 showcase, `trading-light` terminal skin, real-browser 200% zoom proof, and the new P4 interaction states did not exist at `5d2ce99`; they are captured only after, and flagged as after-only rather than paired with old images.
- **Shared host load:** other projects ran on the shared host during evidence collection; repeat runs and per-round loadavg are preserved. All key same-condition scroll p50/p95 values are unchanged.
- **No npm publish, no merge, #53 stays open:** only the branch commits and their PR were produced. `pnpm verify`, `docs:check`, `test:docs`, `site:check`, contracts, browser P4 suites, terminal suites, and visual baseline checks passed.
