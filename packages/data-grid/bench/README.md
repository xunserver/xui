# DataGrid benchmark

This directory freezes the Phase 9 performance scenario. It is a regression gate,
not a marketing claim. Every number below has a fixed input.

## Frozen scenario

`scenario.json` fixes the §58 knobs:

| Knob | Value |
| --- | --- |
| Logical rows | 100,000 |
| Columns | 12 |
| Row height | 28 px (fixed) |
| Cell complexity | text + number, no nested widgets |
| Visible viewport | 1440 × 900 px |
| Overscan | 8 rows |
| Update rate | 30 updates/second equivalent; the frame benchmark issues 5,000 updates across 1,000 cell keys |
| Updated cell ratio | 20% of the viewport |
| Sorting | local, single-column numeric |
| Filtering | none |
| Runs | 5 measured after 2 warmups; raw timings report the median |
| Hardware baseline | GitHub Actions ubuntu-24.04, Node 22, 2 vCPU; the committed local reference was recorded on linux-x64 / Node 24 |

## Metrics

Timing metrics:

- `sortMs` — one stable sort of 100,000 rows by the numeric `price` column.
- `columnModelMs` — 10,000 column-model resolutions for 12 columns with one pinned column.
- `virtualizerMs` — 100 constructions of the virtualizer plus `getVirtualItems()`.
- `framePublishMs` — one frame publication after 5,000 store updates across 1,000 keys.

Structural metrics (hardware-independent, exact):

- `mountedRows` — virtual items mounted for the 900 px viewport.
- `visibleCells` — `mountedRows × 12`.
- `realtimeSubscriptions` — `mountedRows × 2` realtime columns.
- `frameSubscriptions` — 1,000 store keys subscribed by the frame benchmark.
- `updatesCoalescedPerKey` — must be 1; each dirty key publishes once per frame.

## Regression rule

`node bench/bench.mjs --check` compares each timing metric to `baseline.json`.
Every run pairs the operation with a fixed 5,000,000-iteration integer
calibration loop, so the comparison follows CPU speed instead of absolute CI
hardware. The check uses the best of the 5 normalized runs: a GC or OS pause can
only make a run slower, while a real regression also raises the best case.

A timing metric fails when the best normalized value is more than **50%** slower
than the baseline. Structural metrics must match the baseline exactly. A change
that mounts more rows, subscribes whole rows instead of cells, or publishes more
than once per key per frame fails regardless of timing noise.

The check prints the metric, baseline, actual, and tolerance on failure and exits
non-zero.

## Commands

```bash
pnpm bench:data-grid        # build, run, print the JSON report
pnpm bench:data-grid:check  # build, run, compare with the baseline
```

CI runs `pnpm bench:data-grid:check` after `pnpm verify`.

Regenerating `baseline.json` is a deliberate change: run on the reference
machine, record the machine and Node version, and explain in the PR why the
baseline moved. Do not update the baseline to hide a regression.

## Deferred

Paint/layout cost, long tasks, frame drops, and CSS containment are not in this
gate. §44 permits containment only after paint benchmarks; the beta does not
apply containment. The current gate covers model cost, virtualization cost,
mounted DOM count, subscription count, and frame publication.
