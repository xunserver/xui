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
| Update rate | 30 publications/second across 1,000 keys |
| Updated cell ratio | 20% of the 1,000 keys, so the burst issues 6,000 updates (30 × 1,000 × 0.2) |
| Realtime columns | 2 of the 12 columns |
| Sorting | local, single-column numeric |
| Filtering | none |
| Runs | 5 measured after 2 warmups; raw timings report the median |
| Hardware baseline | GitHub Actions ubuntu-24.04, Node 22, 2 vCPU; the committed local reference was recorded on linux-x64 / Node 24 |

## Metrics

Timing metrics:

- `sortMs` — one stable sort of 100,000 rows by the numeric `price` column.
- `sortedInteractionMs` — 100 selection + resize model updates after the dataset is already sorted. The sort and row-ID map are outside the measured region, matching the component's memoized path.
- `columnModelMs` — 10,000 column-model resolutions for 12 columns with one pinned column.
- `virtualizerMs` — 100 constructions of the virtualizer plus `getVirtualItems()`.
- `framePublishMs` — one frame publication after the scenario's 6,000 store updates across 1,000 keys.

Structural metrics are measured, not derived:

- `mountedRows` — virtual items mounted for the 900 px viewport.
- `visibleCells` — scheduler subscriber count after subscribing every `(mounted row, column)` key.
- `realtimeSubscriptions` — scheduler subscriber count after subscribing the realtime column keys only.
- `frameSubscriptions` — the frame benchmark scheduler's subscriber count.
- `updatesCoalescedPerKey` — must be 1; each dirty key publishes once per frame.

The component test `tests/components/data-grid.test.tsx` separately proves the
rendered grid routes one subscription per mounted realtime cell; the benchmark
measures the scheduler path those cells use.

## Regression rule

`node bench/bench.mjs --check` compares each timing metric to `baseline.json`.
Every run pairs the operation with a fixed 5,000,000-iteration integer
calibration loop, so the comparison follows CPU speed instead of absolute CI
hardware. The check uses the best of the 5 normalized runs: a GC or OS pause can
only make a run slower, while a real regression also raises the best case.

A timing metric fails when the best normalized value is more than **50%** slower
than the baseline. The 50% band catches substantial regressions; smaller timing
drift is not a gate. Structural metrics must match the baseline exactly, so a
change that mounts more rows, loses per-cell subscriptions, or publishes more
than once per key per frame fails regardless of timing noise. Per-cell
subscription granularity is also asserted directly by the component and browser
tests.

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
